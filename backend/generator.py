import os
import pandas as pd
from PIL import Image, ImageDraw, ImageFont
import qrcode
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from email.mime.base import MIMEBase
from email import encoders
import uuid
import time
import zipfile
import shutil
import io
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '..', '.env'))

# Detect Supabase credentials (supporting standard and VITE_ prefixes for SaaS portability)
SUPABASE_URL = os.environ.get("SUPABASE_URL") or os.environ.get("VITE_SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY") or os.environ.get("VITE_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("CRITICAL: Missing Supabase credentials (SUPABASE_URL/KEY or VITE_ versions). Check .env file.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

def get_next_smtp(user_id, sender_mode, selected_smtp):
    try:
        if sender_mode == 'manual' and selected_smtp:
            res = supabase.table("smtp_accounts").select("*").eq("id", selected_smtp).eq("user_id", user_id).execute()
            if res.data:
                account = res.data[0]
                if account['sent_today'] < account['daily_limit']:
                    return account
            return None
        else:
            # Auto mode: Find available accounts and pick the least used
            res = supabase.table("smtp_accounts").select("*").eq("user_id", user_id).eq("is_active", True).execute()
            if not res.data:
                return None
            
            # Filter in Python to avoid complex SQL syntax issues
            available = [acc for acc in res.data if acc['sent_today'] < acc['daily_limit']]
            if not available:
                return None
            
            # Sort by least used today
            available.sort(key=lambda x: x['sent_today'])
            return available[0]
    except Exception as e:
        print(f"Error in get_next_smtp: {e}")
        return None

def process_certificates(task_id, user_id, csv_path, template_path, sender_mode, selected_smtp, template_config, email_subject, email_body, output_folder):
    try:
        df = pd.read_csv(csv_path)
        total_records = len(df)
        
        supabase.table("running_tasks").insert({
            "id": task_id,
            "user_id": user_id,
            "total_records": total_records,
            "status": "Running",
            "csv_path": csv_path,
            "template_path": template_path
        }).execute()
        
        task_output_dir = os.path.join(output_folder, task_id)
        os.makedirs(task_output_dir, exist_ok=True)
        
        verify_csv_records = []
        processed = 0
        failed = 0
        
        for index, row in df.iterrows():
            try:
                record_id = str(row.get('id', '')).strip()
                name = str(row.get('name', '')).strip()
                record_type = str(row.get('type', '')).strip()
                course = str(row.get('event', '')).strip()
                issued_by = str(row.get('issued_by', '')).strip()
                date_str = str(row.get('issued_on', '')).strip()
                verify_id = str(row.get('verify_id', '')).strip()
                email = str(row.get('email', '')).strip()
                
                if not name or not email:
                    raise Exception("Missing name or email")

                # Generate PDF (Simplification for SaaS - using existing logic)
                template = Image.open(template_path).convert("RGB")
                draw = ImageDraw.Draw(template)
                def get_font(size):
                    font_paths = [
                        "arial.ttf",
                        "C:\\Windows\\Fonts\\arial.ttf",
                        "C:\\Windows\\Fonts\\Arial.ttf",
                        "C:\\Windows\\Fonts\\segoeui.ttf",
                        "C:\\Windows\\Fonts\\Calibri.ttf",
                        "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
                        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
                    ]
                    for path in font_paths:
                        try:
                            return ImageFont.truetype(path, int(size))
                        except:
                            continue
                    return ImageFont.load_default()

                def draw_text(text, conf):
                    if not text: return
                    f = get_font(conf['size'])
                    width, height = template.size
                    nx = width * (conf['x'] / 100)
                    ny = height * (conf['y'] / 100)
                    
                    # Center the text at the coordinates
                    # Use 'anchor' if Pillow version supports it (8.0.0+), else calculate
                    try:
                        draw.text((nx, ny), text, fill=conf.get('color', '#000000'), font=f, anchor="mm") # mm = middle middle
                    except TypeError:
                        # Fallback for older Pillow
                        bbox = draw.textbbox((0, 0), text, font=f) if hasattr(draw, 'textbbox') else (0, 0, f.getsize(text)[0], f.getsize(text)[1])
                        w = bbox[2] - bbox[0]
                        h = bbox[3] - bbox[1]
                        draw.text((nx - w/2, ny - h/2), text, fill=conf.get('color', '#000000'), font=f)

                # Mock ID if missing
                cert_id = verify_id or f"CERT-{uuid.uuid4().hex[:8].upper()}"

                # Draw Texts
                # Default configs if missing
                name_conf = template_config.get('name', {'x': 50, 'y': 45, 'size': 60, 'color': '#000000'})
                course_conf = template_config.get('course', {'x': 50, 'y': 55, 'size': 40, 'color': '#000000'})
                date_conf = template_config.get('date', {'x': 50, 'y': 65, 'size': 40, 'color': '#000000'})
                verify_conf = template_config.get('verify_id', {'x': 50, 'y': 75, 'size': 30, 'color': '#000000'})
                qr_conf = template_config.get('qr', {'x': 85, 'y': 85, 'size': 4})

                draw_text(name, name_conf)
                draw_text(course, course_conf)
                draw_text(date_str, date_conf)
                draw_text(cert_id, verify_conf)

                # Add QR Code
                qr = qrcode.QRCode(box_size=int(qr_conf['size']), border=2)
                qr.add_data(f"https://verify.prmitr.in/?cert={cert_id}")
                qr.make(fit=True)
                qr_img = qr.make_image(fill_color="black", back_color="white")
                
                width, height = template.size
                qx = int((width * (qr_conf['x'] / 100)) - (qr_img.size[0] / 2))
                qy = int((height * (qr_conf['y'] / 100)) - (qr_img.size[1] / 2))
                template.paste(qr_img.get_image(), (qx, qy))
                # Save as PDF
                cert_filename = f"{name.replace(' ', '_')}_{cert_id}.pdf"
                cert_filepath = os.path.join(task_output_dir, cert_filename)
                template.save(cert_filepath, "PDF", resolution=100.0)
                
                # Email Logic
                smtp_account = get_next_smtp(user_id, sender_mode, selected_smtp)
                if not smtp_account:
                    raise Exception("No available SMTP accounts")
                
                smtp_acc = dict(smtp_account)
                msg = MIMEMultipart()
                msg['From'] = smtp_acc['email']
                msg['To'] = email
                msg['Subject'] = email_subject.format(name=name, course=course, cert_id=cert_id)
                msg.attach(MIMEText(email_body.format(name=name, course=course, cert_id=cert_id), 'html'))
                
                with open(cert_filepath, "rb") as attachment:
                    part = MIMEBase("application", "pdf")
                    part.set_payload(attachment.read())
                    encoders.encode_base64(part)
                    part.add_header("Content-Disposition", f"attachment; filename= {cert_filename}")
                    msg.attach(part)
                
                server_type = smtplib.SMTP_SSL if int(smtp_acc.get('smtp_port', 587)) == 465 else smtplib.SMTP
                with server_type(smtp_acc.get('smtp_server', 'smtp.zoho.in'), int(smtp_acc.get('smtp_port', 587))) as server:
                    if int(smtp_acc.get('smtp_port', 587)) != 465: server.starttls()
                    server.login(smtp_acc['email'], smtp_acc['password'])
                    server.send_message(msg)

                # Update limits
                supabase.table("smtp_accounts").update({"sent_today": smtp_acc['sent_today'] + 1}).eq("id", smtp_acc['id']).execute()
                supabase.table("task_logs").insert({
                    "task_id": task_id,
                    "user_id": user_id,
                    "email": email,
                    "status": "Sent"
                }).execute()
                
                processed += 1
                verify_csv_records.append({
                    'id': record_id, 'name': name, 'type': record_type, 'event': course,
                    'issued_by': issued_by, 'issued_on': date_str, 'verify_id': cert_id, 'email': email
                })
                time.sleep(1)
                
            except Exception as e:
                failed += 1
                supabase.table("task_logs").insert({
                    "task_id": task_id,
                    "user_id": user_id,
                    "email": row.get('email', 'Unknown'),
                    "status": "Failed",
                    "error_msg": str(e)
                }).execute()
        
        # ZIP
        zip_path = os.path.join(output_folder, f"{task_id}_certificates.zip")
        with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for root, dirs, files in os.walk(task_output_dir):
                for file in files:
                    zipf.write(os.path.join(root, file), file)
        
        # Save output CSV
        verify_df = pd.DataFrame(verify_csv_records)
        verify_csv_path = os.path.join(output_folder, f"{task_id}_verified.csv")
        verify_df.to_csv(verify_csv_path, index=False)
        
        supabase.table("running_tasks").update({
            "status": "Completed",
            "processed_records": processed,
            "failed_records": failed,
            "csv_path": verify_csv_path
        }).eq("id", task_id).execute()
        
    except Exception as e:
        supabase.table("running_tasks").update({"status": f"Failed: {str(e)}"}).eq("id", task_id).execute()

def process_direct_send(task_id, user_id, csv_path, zip_path, sender_mode, selected_smtp, email_subject, email_body, output_folder):
    try:
        df = pd.read_csv(csv_path)
        total_records = len(df)
        
        supabase.table("running_tasks").insert({
            "id": task_id,
            "user_id": user_id,
            "total_records": total_records,
            "status": "Running"
        }).execute()
        
        extract_dir = os.path.join(output_folder, f"temp_{task_id}")
        os.makedirs(extract_dir, exist_ok=True)
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(extract_dir)
            
        processed = 0
        failed = 0
        
        for index, row in df.iterrows():
            try:
                name = str(row.get('name', 'User')).strip()
                course = str(row.get('event', '')).strip()
                date_str = str(row.get('issued_on', '')).strip()
                verify_id = str(row.get('verify_id', '')).strip()
                email = str(row.get('email', '')).strip()
                
                # Find PDF in ZIP
                cert_filename = f"{name.replace(' ', '_')}_{verify_id}.pdf"
                cert_filepath = os.path.join(extract_dir, cert_filename)
                
                if not os.path.exists(cert_filepath):
                    # Try alternate matches
                    all_files = os.listdir(extract_dir)
                    match = next((f for f in all_files if name in f or verify_id in f), None)
                    if match:
                        cert_filepath = os.path.join(extract_dir, match)
                        cert_filename = match
                    else:
                        raise Exception(f"PDF not found for {name}")

                smtp_account = get_next_smtp(user_id, sender_mode, selected_smtp)
                if not smtp_account:
                    raise Exception("No available SMTP accounts")
                
                smtp_acc = dict(smtp_account)
                msg = MIMEMultipart()
                msg['From'] = smtp_acc['email']
                msg['To'] = email
                msg['Subject'] = email_subject.format(name=name, course=course, cert_id=verify_id)
                msg.attach(MIMEText(email_body.format(name=name, course=course, cert_id=verify_id), 'html'))
                
                with open(cert_filepath, "rb") as attachment:
                    part = MIMEBase("application", "pdf")
                    part.set_payload(attachment.read())
                    encoders.encode_base64(part)
                    part.add_header("Content-Disposition", f"attachment; filename= {cert_filename}")
                    msg.attach(part)
                
                server_type = smtplib.SMTP_SSL if int(smtp_acc.get('smtp_port', 587)) == 465 else smtplib.SMTP
                with server_type(smtp_acc.get('smtp_server', 'smtp.zoho.in'), int(smtp_acc.get('smtp_port', 587))) as server:
                    if int(smtp_acc.get('smtp_port', 587)) != 465: server.starttls()
                    server.login(smtp_acc['email'], smtp_acc['password'])
                    server.send_message(msg)
                
                supabase.table("smtp_accounts").update({"sent_today": smtp_acc['sent_today'] + 1}).eq("id", smtp_acc['id']).execute()
                supabase.table("task_logs").insert({ "task_id": task_id, "user_id": user_id, "email": email, "status": "Sent" }).execute()
                processed += 1
                time.sleep(1)
                
            except Exception as e:
                failed += 1
                supabase.table("task_logs").insert({ "task_id": task_id, "user_id": user_id, "email": row.get('email', 'Unknown'), "status": "Failed", "error_msg": str(e) }).execute()
        
        supabase.table("running_tasks").update({ "status": "Completed", "processed_records": processed, "failed_records": failed }).eq("id", task_id).execute()
        shutil.rmtree(extract_dir)
        
    except Exception as e:
        supabase.table("running_tasks").update({"status": f"Failed: {str(e)}"}).eq("id", task_id).execute()

def process_promotions(task_id, user_id, csv_path, poster_path, sender_mode, selected_smtp, email_subject, email_body, output_folder):
    try:
        df = pd.read_csv(csv_path)
        total_records = len(df)
        
        supabase.table("running_tasks").insert({
            "id": task_id,
            "user_id": user_id,
            "total_records": total_records,
            "status": "Running"
        }).execute()
        
        processed = 0
        failed = 0
        
        for index, row in df.iterrows():
            try:
                name = str(row.get('name', 'User')).strip()
                email = str(row.get('email', '')).strip()
                
                smtp_account = get_next_smtp(user_id, sender_mode, selected_smtp)
                if not smtp_account: raise Exception("No accounts available")
                
                smtp_acc = dict(smtp_account)
                msg = MIMEMultipart()
                msg['From'] = smtp_acc['email']
                msg['To'] = email
                msg['Subject'] = email_subject.format(name=name, email=email)
                msg.attach(MIMEText(email_body.format(name=name, email=email), 'html'))
                
                if poster_path and os.path.exists(poster_path):
                    with open(poster_path, "rb") as f:
                        part = MIMEBase("image", "jpeg")
                        part.set_payload(f.read())
                        encoders.encode_base64(part)
                        part.add_header("Content-Disposition", f"attachment; filename= {os.path.basename(poster_path)}")
                        msg.attach(part)
                
                server_type = smtplib.SMTP_SSL if int(smtp_acc.get('smtp_port', 587)) == 465 else smtplib.SMTP
                with server_type(smtp_acc.get('smtp_server', 'smtp.zoho.in'), int(smtp_acc.get('smtp_port', 587))) as server:
                    if int(smtp_acc.get('smtp_port', 587)) != 465: server.starttls()
                    server.login(smtp_acc['email'], smtp_acc['password'])
                    server.send_message(msg)
                
                supabase.table("smtp_accounts").update({"sent_today": smtp_acc['sent_today'] + 1}).eq("id", smtp_acc['id']).execute()
                supabase.table("task_logs").insert({ "task_id": task_id, "user_id": user_id, "email": email, "status": "Sent" }).execute()
                processed += 1
                time.sleep(1)
            except Exception as e:
                failed += 1
                supabase.table("task_logs").insert({ "task_id": task_id, "user_id": user_id, "email": row.get('email', 'Unknown'), "status": "Failed", "error_msg": str(e) }).execute()
        
        supabase.table("running_tasks").update({ "status": "Completed", "processed_records": processed, "failed_records": failed }).eq("id", task_id).execute()
        
    except Exception as e:
        supabase.table("running_tasks").update({"status": f"Failed: {str(e)}"}).eq("id", task_id).execute()
