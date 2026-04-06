import os
import sqlite3
import threading
from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from werkzeug.utils import secure_filename
from generator import process_certificates, process_direct_send, process_promotions
import uuid
import io
import base64
from PIL import Image, ImageDraw, ImageFont
import qrcode

app = Flask(__name__)
CORS(app)

DB_PATH = 'hcas.db'
UPLOAD_FOLDER = 'uploads'
OUTPUT_FOLDER = 'output'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''
        CREATE TABLE IF NOT EXISTS smtp_accounts (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE,
            password TEXT,
            smtp_server TEXT DEFAULT 'smtp.zoho.in',
            smtp_port INTEGER DEFAULT 587,
            daily_limit INTEGER DEFAULT 50,
            sent_today INTEGER DEFAULT 0,
            is_active BOOLEAN DEFAULT 1,
            last_reset DATE DEFAULT CURRENT_DATE
        )
    ''')
    
    # Try logic to upgrade existing table for new columns easily if they don't exist
    try:
        c.execute("ALTER TABLE smtp_accounts ADD COLUMN smtp_server TEXT DEFAULT 'smtp.zoho.in'")
        c.execute("ALTER TABLE smtp_accounts ADD COLUMN smtp_port INTEGER DEFAULT 587")
    except:
        pass
        
    c.execute('''
        CREATE TABLE IF NOT EXISTS running_tasks (
            id TEXT PRIMARY KEY,
            total_records INTEGER,
            processed_records INTEGER DEFAULT 0,
            failed_records INTEGER DEFAULT 0,
            status TEXT DEFAULT 'Pending',
            csv_path TEXT,
            template_path TEXT
        )
    ''')
    c.execute('''
        CREATE TABLE IF NOT EXISTS saved_templates (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE,
            template_path TEXT,
            config_json TEXT
        )
    ''')
    c.execute('''
        CREATE TABLE IF NOT EXISTS task_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            task_id TEXT,
            email TEXT,
            status TEXT,
            error_msg TEXT
        )
    ''')
    conn.commit()
    conn.close()

init_db()

@app.route('/api/smtp', methods=['GET', 'POST'])
def manage_smtp():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    
    if request.method == 'GET':
        # Reset counts if it's a new day
        c.execute("UPDATE smtp_accounts SET sent_today = 0, last_reset = CURRENT_DATE WHERE last_reset != CURRENT_DATE")
        conn.commit()
        
        c.execute("SELECT * FROM smtp_accounts")
        accounts = [dict(row) for row in c.fetchall()]
        conn.close()
        return jsonify(accounts)
        
    elif request.method == 'POST':
        data = request.json
        try:
            c.execute('INSERT INTO smtp_accounts (email, password, smtp_server, smtp_port, daily_limit) VALUES (?, ?, ?, ?, ?)',
                      (data['email'], data['password'], data.get('server', 'smtp.zoho.in'), int(data.get('port', 587)), data.get('daily_limit', 50)))
            conn.commit()
            conn.close()
            return jsonify({'message': 'Account added successfully'})
        except sqlite3.IntegrityError:
            conn.close()
            return jsonify({'error': 'Email already exists'}), 400

@app.route('/api/smtp/<int:id>', methods=['DELETE'])
def delete_smtp(id):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('DELETE FROM smtp_accounts WHERE id = ?', (id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Account deleted successfully'})

@app.route('/api/upload', methods=['POST'])
def upload_files():
    csv_file = request.files.get('csv')
    template_file = request.files.get('template')
    
    if not csv_file:
        return jsonify({'error': 'Missing CSV file'}), 400
        
    csv_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(csv_file.filename))
    csv_file.save(csv_path)
    
    template_path = None
    if template_file:
        template_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(template_file.filename))
        template_file.save(template_path)
    
    zip_path = None
    zip_file = request.files.get('zip')
    if zip_file:
        zip_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(zip_file.filename))
        zip_file.save(zip_path)
    
    return jsonify({
        'message': 'Files uploaded successfully',
        'csv_path': csv_path,
        'template_path': template_path,
        'zip_path': zip_path
    })

@app.route('/api/public/uploads/<path:filename>')
def serve_upload(filename):
    return send_file(os.path.join(app.config['UPLOAD_FOLDER'], filename))

@app.route('/api/templates', methods=['GET', 'POST'])
def manage_templates():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    
    if request.method == 'GET':
        c.execute("SELECT * FROM saved_templates")
        templates = [dict(row) for row in c.fetchall()]
        conn.close()
        # Convert config_json back to dict for the frontend
        import json
        for t in templates:
            try:
                t['config'] = json.loads(t['config_json'])
            except:
                t['config'] = {}
        return jsonify(templates)
        
    elif request.method == 'POST':
        import json
        name = request.form.get('name')
        template_config = request.form.get('template_config', '{}')
        
        # Support existing template paths or fresh uploads
        if 'template' in request.files:
            template_file = request.files['template']
            template_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(template_file.filename))
            template_file.save(template_path)
        else:
            template_path = request.form.get('template_path')
            
        if not name or not template_path:
            conn.close()
            return jsonify({'error': 'Missing name or template file'}), 400
            
        try:
            c.execute('INSERT INTO saved_templates (name, template_path, config_json) VALUES (?, ?, ?)', (name, template_path, template_config))
            conn.commit()
            conn.close()
            return jsonify({'message': 'Template saved successfully'})
        except sqlite3.IntegrityError:
            conn.close()
            return jsonify({'error': 'Template name already exists'}), 400

@app.route('/api/templates/<int:id>', methods=['DELETE'])
def delete_template(id):
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('DELETE FROM saved_templates WHERE id = ?', (id,))
    conn.commit()
    conn.close()
    return jsonify({'message': 'Template deleted successfully'})

@app.route('/api/process', methods=['POST'])
def process():
    data = request.json
    csv_path = data.get('csv_path')
    template_path = data.get('template_path')
    sender_mode = data.get('sender_mode', 'auto')
    selected_smtp = data.get('selected_smtp', None)
    template_config = data.get('template_config', {})
    email_subject = data.get('email_subject', 'Congratulations on your Certificate')
    email_body = data.get('email_body', 'Dear {name},<br><br>Please find attached your certificate for completing {course}.<br><br>Certificate ID: {cert_id}<br><br>Best Regards,<br>HIMTE Team')
    
    if not csv_path or not template_path:
        return jsonify({'error': 'Missing file paths'}), 400
        
    task_id = str(uuid.uuid4())
    
    # Run in background
    thread = threading.Thread(target=process_certificates, args=(task_id, csv_path, template_path, sender_mode, selected_smtp, template_config, email_subject, email_body, DB_PATH, OUTPUT_FOLDER))
    thread.daemon = True
    thread.start()
    
    return jsonify({'task_id': task_id, 'message': 'Processing started'})

@app.route('/api/process_direct', methods=['POST'])
def process_direct():
    data = request.json
    csv_path = data.get('csv_path')
    zip_path = data.get('zip_path')
    sender_mode = data.get('sender_mode', 'auto')
    selected_smtp = data.get('selected_smtp', None)
    email_subject = data.get('email_subject', 'Your Certificate')
    email_body = data.get('email_body', 'Hello {name}, your certificate is attached.')
    
    if not csv_path or not zip_path:
        return jsonify({'error': 'Missing files'}), 400
        
    task_id = str(uuid.uuid4())
    thread = threading.Thread(target=process_direct_send, args=(task_id, csv_path, zip_path, sender_mode, selected_smtp, email_subject, email_body, DB_PATH, OUTPUT_FOLDER))
    thread.daemon = True
    thread.start()
    
    return jsonify({'task_id': task_id, 'message': 'Direct processing started'})

@app.route('/api/promote', methods=['POST'])
def promote():
    if 'csv' not in request.files:
        return jsonify({'error': 'Missing CSV file'}), 400
        
    csv_file = request.files['csv']
    poster_file = request.files.get('poster')
    
    subject = request.form.get('subject', 'Workshop Invitation')
    body = request.form.get('body', 'Hello {name}, you are invited!')
    sender_mode = request.form.get('sender_mode', 'auto')
    selected_smtp = request.form.get('selected_smtp')
    
    csv_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(csv_file.filename))
    csv_file.save(csv_path)
    
    poster_path = None
    if poster_file:
        poster_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(poster_file.filename))
        poster_file.save(poster_path)
        
    task_id = str(uuid.uuid4())
    thread = threading.Thread(target=process_promotions, args=(
        task_id, csv_path, poster_path, sender_mode, selected_smtp, subject, body, DB_PATH, OUTPUT_FOLDER
    ))
    thread.daemon = True
    thread.start()
    
    return jsonify({'task_id': task_id, 'message': 'Promotional campaign started'})

@app.route('/api/preview', methods=['POST'])
def preview():
    import json
    import pandas as pd
    
    template_config_str = request.form.get('template_config', '{}')
    template_config = json.loads(template_config_str)
    preset_id = request.form.get('preset_id')
    csv_file = request.files.get('csv')
    
    # Resolve Template Image
    img = None
    if preset_id:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute("SELECT template_path FROM saved_templates WHERE id = ?", (preset_id,))
        row = c.fetchone()
        conn.close()
        if row and os.path.exists(row['template_path']):
            img = Image.open(row['template_path'])
            
    if not img and 'template' in request.files:
        template_file = request.files['template']
        img = Image.open(template_file)
        
    if not img:
        return jsonify({'error': 'Missing template file or valid preset ID'}), 400
        
    # Resolve Preview Data
    preview_name = "John Doe"
    preview_course = "Masterclass Workshop"
    preview_date = "April 6, 2026"
    preview_id = "DEMO-CERT-1234"
    
    if csv_file:
        try:
            df = pd.read_csv(csv_file)
            if not df.empty:
                row = df.iloc[0]
                preview_name = str(row.get('name', preview_name)).strip()
                preview_course = str(row.get('event', preview_course)).strip()
                preview_date = str(row.get('issued_on', preview_date)).strip()
                preview_id = str(row.get('verify_id', preview_id)).strip()
                if not preview_id or preview_id == "nan":
                    preview_id = "AUTO-GEN-ID"
        except:
            pass

    try:
        # Load Configs
        name_conf = template_config.get('name', {'x': 50, 'y': 40, 'size': 60, 'color': '#000000'})
        course_conf = template_config.get('course', {'x': 50, 'y': 50, 'size': 40, 'color': '#000000'})
        date_conf = template_config.get('date', {'x': 50, 'y': 60, 'size': 40, 'color': '#000000'})
        verify_conf = template_config.get('verify_id', {'x': 50, 'y': 70, 'size': 30, 'color': '#000000'})
        qr_conf = template_config.get('qr', {'x': 80, 'y': 80, 'size': 4})
        
        draw = ImageDraw.Draw(img)
        width, height = img.size
        
        def get_font(size):
            font_paths = [
                "arial.ttf",
                "C:\\Windows\\Fonts\\arial.ttf",
                "C:\\Windows\\Fonts\\Arial.ttf",
                "C:\\Windows\\Fonts\\segoeui.ttf",
                "C:\\Windows\\Fonts\\Calibri.ttf"
            ]
            for path in font_paths:
                try:
                    return ImageFont.truetype(path, int(size))
                except:
                    continue
            return ImageFont.load_default()
                
        def draw_text(text, conf):
            f = get_font(conf['size'])
            nx = width * (conf['x'] / 100)
            ny = height * (conf['y'] / 100)
            draw.text((nx, ny), text, fill=conf['color'], font=f)

        # Draw Texts
        draw_text(preview_name, name_conf)
        draw_text(preview_course, course_conf)
        draw_text(preview_date, date_conf)
        draw_text(preview_id, verify_conf)
        
        # Add QR Code
        qr = qrcode.QRCode(box_size=int(qr_conf['size']), border=2)
        qr.add_data(f"https://verify.prmitr.in/?cert={preview_id}")
        qr.make(fit=True)
        qr_img = qr.make_image(fill_color="black", back_color="white")
        
        qx = int((width * (qr_conf['x'] / 100)) - (qr_img.size[0] / 2))
        qy = int((height * (qr_conf['y'] / 100)) - (qr_img.size[1] / 2))
        img.paste(qr_img.get_image(), (qx, qy))
        
        buffered = io.BytesIO()
        img.save(buffered, format="PNG")
        img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")
        
        return jsonify({'preview_base64': f"data:image/png;base64,{img_str}"})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/status/<task_id>', methods=['GET'])
def get_status(task_id):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    
    c.execute("SELECT * FROM running_tasks WHERE id = ?", (task_id,))
    task = c.fetchone()
    
    if not task:
        conn.close()
        return jsonify({'error': 'Task not found'}), 404
        
    c.execute("SELECT * FROM task_logs WHERE task_id = ?", (task_id,))
    logs = [dict(row) for row in c.fetchall()]
    
    conn.close()
    return jsonify({
        'task': dict(task),
        'logs': logs
    })

@app.route('/api/download_zip/<task_id>', methods=['GET'])
def download_zip(task_id):
    zip_path = os.path.join(OUTPUT_FOLDER, f"{task_id}_certificates.zip")
    if os.path.exists(zip_path):
        return send_file(zip_path, as_attachment=True)
    return jsonify({'error': 'ZIP not found or processing not complete'}), 404

@app.route('/api/download_csv/<task_id>', methods=['GET'])
def download_csv(task_id):
    csv_path = os.path.join(OUTPUT_FOLDER, f"{task_id}_certificateverifyformate.csv")
    if os.path.exists(csv_path):
        return send_file(csv_path, as_attachment=True)
    return jsonify({'error': 'CSV not found or processing not complete'}), 404

if __name__ == '__main__':
    app.run(debug=True, port=5000)
