import qrcode
import base64
import io
import uuid
import os
import threading
from flask import Flask, jsonify, request, send_file
from flask_cors import CORS
from dotenv import load_dotenv
from supabase import create_client, Client
from functools import wraps
from jose import jwt
from PIL import Image, ImageDraw, ImageFont
from werkzeug.utils import secure_filename
from generator import process_certificates, process_direct_send, process_promotions

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

# Detect Supabase credentials (supporting standard and VITE_ prefixes for SaaS portability)
SUPABASE_URL = os.environ.get("SUPABASE_URL") or os.environ.get("VITE_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY") or os.environ.get("VITE_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("CRITICAL WARNING: Missing Supabase environment variables! Backend will fail.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

app = Flask(__name__)
CORS(app)

DB_PATH = 'hcas.db'
UPLOAD_FOLDER = 'uploads'
OUTPUT_FOLDER = 'output'
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check for Docker/Cloud monitoring."""
    return jsonify({"status": "healthy", "service": "himte-hub-backend"}), 200

# Authentication Decorator
def require_auth(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token:
            return jsonify({"error": "Missing Authorization header"}), 401
        
        try:
            # Token is "Bearer <jwt>"
            jwt_token = token.split(" ")[1]
            # Verify with Supabase (In a real PROD app, use JWT secret from Supabase dashboard)
            # For this agentic demo, we'll trust the token if supabase.auth.get_user(jwt_token) works
            user = supabase.auth.get_user(jwt_token)
            if not user or not user.user:
                return jsonify({"error": "Invalid token"}), 401
            
            request.user_id = user.user.id
            return f(*args, **kwargs)
        except Exception as e:
            return jsonify({"error": str(e)}), 401
    return decorated

@app.route('/api/smtp', methods=['GET', 'POST'])
@require_auth
def manage_smtp():
    if request.method == 'GET':
        try:
            # Daily reset logic for Postgres (Atomic) safely wrapped
            try:
                supabase.table("smtp_accounts").update({"sent_today": 0, "last_reset": "now()"})\
                    .neq("last_reset", "now()::date").execute()
            except Exception as e:
                print("Warning: Failed to reset daily SMTP limits:", e)
                
            res = supabase.table("smtp_accounts").select("*").eq("user_id", request.user_id).execute()
            return jsonify(res.data)
        except Exception as e:
            error_msg = getattr(e, 'message', str(e))
            return jsonify({'error': error_msg}), 400
    elif request.method == 'POST':
        data = request.json
        try:
            res = supabase.table("smtp_accounts").insert({
                "user_id": request.user_id,
                "email": data['email'],
                "password": data['password'],
                "smtp_server": data.get('server', 'smtp.zoho.in'),
                "smtp_port": data.get('port', 587),
                "daily_limit": data.get('daily_limit', 50)
            }).execute()
            
            # Catch Supabase errors that don't raise exceptions (older patterns)
            if hasattr(res, 'error') and res.error:
                 return jsonify({'error': str(res.error)}), 400
                 
            return jsonify({"message": "Account added", "data": res.data})
        except Exception as e:
            error_msg = str(e)
            if hasattr(e, 'message'):
                error_msg = e.message
            elif hasattr(e, 'details') and e.details:
                error_msg = str(e.details)
            print(f"SMTP Error: {e}")
            return jsonify({'error': error_msg}), 400

@app.route('/api/smtp/<int:id>', methods=['DELETE'])
@require_auth
def delete_smtp(id):
    supabase.table("smtp_accounts").delete().eq("id", id).eq("user_id", request.user_id).execute()
    return jsonify({"message": "Account deleted"})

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
@require_auth
def manage_templates():
    if request.method == 'GET':
        res = supabase.table("saved_templates").select("*").eq("user_id", request.user_id).execute()
        return jsonify(res.data)
        
    elif request.method == 'POST':
        name = request.form.get('name')
        template_config = request.form.get('template_config', '{}')
        
        # Support existing template paths or fresh uploads
        if 'template' in request.files:
            template_file = request.files['template']
            template_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(f"{uuid.uuid4()}_{template_file.filename}"))
            template_file.save(template_path)
        else:
            template_path = request.form.get('template_path')
            
        if not name or not template_path:
            return jsonify({'error': 'Missing name or template file'}), 400
            
        try:
            res = supabase.table("saved_templates").upsert({
                "user_id": request.user_id,
                "name": name,
                "template_path": template_path,
                "config_json": template_config
            }).execute()
            return jsonify({'message': 'Template saved successfully', 'data': res.data})
        except Exception as e:
            return jsonify({'error': str(e)}), 400

@app.route('/api/tasks', methods=['GET'])
@require_auth
def list_tasks():
    res = supabase.table("running_tasks").select("*").eq("user_id", request.user_id).order("created_at", desc=True).execute()
    return jsonify(res.data)

@app.route('/api/status/<task_id>', methods=['GET'])
@require_auth
def get_task_status(task_id):
    task_res = supabase.table("running_tasks").select("*").eq("id", task_id).eq("user_id", request.user_id).single().execute()
    log_res = supabase.table("task_logs").select("*").eq("task_id", task_id).eq("user_id", request.user_id).execute()
    
    return jsonify({
        "task": task_res.data,
        "logs": log_res.data
    })

@app.route('/api/templates/<int:id>', methods=['DELETE'])
@require_auth
def delete_template(id):
    supabase.table("saved_templates").delete().eq("id", id).eq("user_id", request.user_id).execute()
    return jsonify({'message': 'Template deleted successfully'})

@app.route('/api/process', methods=['POST'])
@require_auth
def start_process():
    import json
    if 'csv' not in request.files:
        return jsonify({'error': 'Missing CSV file'}), 400
        
    csv_file = request.files['csv']
    # If template is uploaded, use it. Otherwise, use template_path from preset.
    template_path = request.form.get('template_path')
    
    if 'template' in request.files:
        template_file = request.files['template']
        template_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(f"{uuid.uuid4()}_{template_file.filename}"))
        template_file.save(template_path)
    
    template_config = json.loads(request.form.get('template_config', '{}'))
    email_subject = request.form.get('email_subject', 'Your Certificate')
    email_body = request.form.get('email_body', 'Dear {name}, please find attached your certificate.')
    sender_mode = request.form.get('sender_mode', 'auto')
    selected_smtp = request.form.get('selected_smtp')
    
    csv_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(f"{uuid.uuid4()}_{csv_file.filename}"))
    csv_file.save(csv_path)
    
    task_id = str(uuid.uuid4())
    thread = threading.Thread(target=process_certificates, args=(
        task_id, request.user_id, csv_path, template_path, sender_mode, selected_smtp, template_config, email_subject, email_body, OUTPUT_FOLDER
    ))
    thread.daemon = True
    thread.start()
    
    return jsonify({'task_id': task_id, 'message': 'Processing started'})

@app.route('/api/process_direct', methods=['POST'])
@app.route('/api/process_zip', methods=['POST'])
@require_auth
def start_process_zip():
    if 'csv' not in request.files or 'zip' not in request.files:
        return jsonify({'error': 'Missing CSV or ZIP file'}), 400
        
    csv_file = request.files['csv']
    zip_file = request.files['zip']
    
    email_subject = request.form.get('email_subject', 'Your Certificate')
    email_body = request.form.get('email_body', 'Dear {name}, please find attached your certificate.')
    sender_mode = request.form.get('sender_mode', 'auto')
    selected_smtp = request.form.get('selected_smtp')
    
    csv_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(f"{uuid.uuid4()}_{csv_file.filename}"))
    zip_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(f"{uuid.uuid4()}_{zip_file.filename}"))
    
    csv_file.save(csv_path)
    zip_file.save(zip_path)
    
    task_id = str(uuid.uuid4())
    thread = threading.Thread(target=process_direct_send, args=(
        task_id, request.user_id, csv_path, zip_path, sender_mode, selected_smtp, email_subject, email_body, OUTPUT_FOLDER
    ))
    thread.daemon = True
    thread.start()
    
    return jsonify({'task_id': task_id, 'message': 'Direct processing started'})

@app.route('/api/promote', methods=['POST'])
@require_auth
def promote():
    if 'csv' not in request.files:
        return jsonify({'error': 'Missing CSV file'}), 400
        
    csv_file = request.files['csv']
    poster_file = request.files.get('poster')
    
    subject = request.form.get('subject', 'Workshop Invitation')
    body = request.form.get('body', 'Hello {name}, you are invited!')
    sender_mode = request.form.get('sender_mode', 'auto')
    selected_smtp = request.form.get('selected_smtp')
    
    csv_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(f"{uuid.uuid4()}_{csv_file.filename}"))
    csv_file.save(csv_path)
    
    poster_path = None
    if poster_file:
        poster_path = os.path.join(app.config['UPLOAD_FOLDER'], secure_filename(f"{uuid.uuid4()}_{poster_file.filename}"))
        poster_file.save(poster_path)
        
    task_id = str(uuid.uuid4())
    thread = threading.Thread(target=process_promotions, args=(
        task_id, request.user_id, csv_path, poster_path, sender_mode, selected_smtp, subject, body, OUTPUT_FOLDER
    ))
    thread.daemon = True
    thread.start()
    
    return jsonify({'task_id': task_id, 'message': 'Promotional campaign started'})

@app.route('/api/preview', methods=['POST'])
@require_auth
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
        res = supabase.table("saved_templates").select("template_path").eq("id", preset_id).eq("user_id", request.user_id).single().execute()
        if res.data and os.path.exists(res.data['template_path']):
            img = Image.open(res.data['template_path'])
            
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
                "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
                "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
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
@require_auth
def get_status(task_id):
    task_res = supabase.table("running_tasks").select("*").eq("id", task_id).eq("user_id", request.user_id).single().execute()
    
    if not task_res.data:
        return jsonify({'error': 'Task not found'}), 404
        
    log_res = supabase.table("task_logs").select("*").eq("task_id", task_id).eq("user_id", request.user_id).execute()
    
    return jsonify({
        'task': task_res.data,
        'logs': log_res.data
    })

@app.route('/api/download_zip/<task_id>', methods=['GET'])
@require_auth
def download_zip(task_id):
    # Verify ownership
    res = supabase.table("running_tasks").select("id").eq("id", task_id).eq("user_id", request.user_id).execute()
    if not res.data:
        return jsonify({'error': 'Unauthorized or Not Found'}), 401
        
    zip_path = os.path.join(OUTPUT_FOLDER, f"{task_id}_certificates.zip")
    if os.path.exists(zip_path):
        return send_file(zip_path, as_attachment=True)
    return jsonify({'error': 'ZIP not found or processing not complete'}), 404

@app.route('/api/download_csv/<task_id>', methods=['GET'])
@require_auth
def download_csv(task_id):
    # Verify ownership
    res = supabase.table("running_tasks").select("id").eq("id", task_id).eq("user_id", request.user_id).execute()
    if not res.data:
        return jsonify({'error': 'Unauthorized or Not Found'}), 401

    csv_path = os.path.join(OUTPUT_FOLDER, f"{task_id}_verified.csv")
    if os.path.exists(csv_path):
        return send_file(csv_path, as_attachment=True)
    return jsonify({'error': 'CSV not found or processing not complete'}), 404

if __name__ == '__main__':
    # Use Waitress in production to listen on all interfaces (0.0.0.0)
    # This prevents the 502 Bad Gateway Nginx error in Docker
    from waitress import serve
    serve(app, host='0.0.0.0', port=5000)
