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
import sqlite3
import zipfile
import shutil
import io

def get_next_smtp(conn, sender_mode, selected_smtp):
    c = conn.cursor()
    if sender_mode == 'manual' and selected_smtp:
        c.execute("SELECT * FROM smtp_accounts WHERE id = ? AND sent_today < daily_limit", (selected_smtp,))
        account = c.fetchone()
        return account
    else:
        # Auto mode: Find first available
        c.execute("SELECT * FROM smtp_accounts WHERE sent_today < daily_limit ORDER BY sent_today ASC LIMIT 1")
        account = c.fetchone()
        return account

def process_certificates(task_id, csv_path, template_path, sender_mode, selected_smtp, template_config, email_subject, email_body, db_path, output_folder):
    try:
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        
        df = pd.read_csv(csv_path)
        total_records = len(df)
        
        c.execute("INSERT INTO running_tasks (id, total_records, status) VALUES (?, ?, 'Running')", (task_id, total_records))
        conn.commit()
        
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
                    
                cert_id = verify_id if verify_id else str(uuid.uuid4()).split('-')[0].upper()
                
                # Load Configs
                if template_config is None:
                    template_config = {}
                name_conf = template_config.get('name', {'x': 50, 'y': 40, 'size': 60, 'color': '#000000'})
                course_conf = template_config.get('course', {'x': 50, 'y': 50, 'size': 40, 'color': '#000000'})
                date_conf = template_config.get('date', {'x': 50, 'y': 60, 'size': 40, 'color': '#000000'})
                verify_conf = template_config.get('verify_id', {'x': 50, 'y': 70, 'size': 30, 'color': '#000000'})
                qr_conf = template_config.get('qr', {'x': 80, 'y': 80, 'size': 4})
                
                # Image Generation
                img = Image.open(template_path)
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
                draw_text(name, name_conf)
                draw_text(course, course_conf)
                draw_text(date_str, date_conf)
                draw_text(cert_id, verify_conf)
                
                # Add QR Code
                qr = qrcode.QRCode(box_size=int(qr_conf['size']), border=2)
                qr.add_data(f"https://verify.prmitr.in/?cert={cert_id}")
                qr.make(fit=True)
                qr_img = qr.make_image(fill_color="black", back_color="white")
                
                qx = int((width * (qr_conf['x'] / 100)) - (qr_img.size[0] / 2))
                qy = int((height * (qr_conf['y'] / 100)) - (qr_img.size[1] / 2))
                img.paste(qr_img.get_image(), (qx, qy))
                
                # Save Certificate as PDF
                cert_filename = f"{cert_id}.pdf"
                cert_filepath = os.path.join(task_output_dir, cert_filename)
                img.convert('RGB').save(cert_filepath, "PDF")
                
                # Email Sending
                smtp_account = get_next_smtp(conn, sender_mode, selected_smtp)
                
                if not smtp_account:
                    raise Exception("No available SMTP accounts with remaining limit")
                
                smtp_account_dict = dict(smtp_account)
                sender_email = smtp_account_dict['email']
                sender_password = smtp_account_dict['password']
                smtp_server = smtp_account_dict.get('smtp_server') or 'smtp.zoho.in'
                smtp_port = smtp_account_dict.get('smtp_port') or 587
                account_id = smtp_account_dict['id']
                
                msg = MIMEMultipart()
                msg['From'] = sender_email
                msg['To'] = email
                
                # Format Subject and Body securely handling missing keys just in case
                try:
                    formatted_subject = email_subject.format(name=name, course=course, date=date_str, cert_id=cert_id)
                except Exception:
                    formatted_subject = email_subject
                    
                try:
                    formatted_body = email_body.format(name=name, course=course, date=date_str, cert_id=cert_id)
                except Exception:
                    formatted_body = email_body
                    
                msg['Subject'] = formatted_subject
                msg.attach(MIMEText(formatted_body, 'html'))
                
                with open(cert_filepath, "rb") as attachment:
                    part = MIMEBase("application", "pdf")
                    part.set_payload(attachment.read())
                    encoders.encode_base64(part)
                    part.add_header("Content-Disposition", f"attachment; filename= {cert_filename}")
                    msg.attach(part)
                
                smtp_port_int = int(smtp_port)
                if smtp_port_int == 465:
                    server = smtplib.SMTP_SSL(smtp_server, smtp_port_int)
                else:
                    server = smtplib.SMTP(smtp_server, smtp_port_int)
                    server.starttls()
                    
                server.login(sender_email, sender_password)
                server.send_message(msg)
                server.quit()
                
                # Update DB limits
                c.execute("UPDATE smtp_accounts SET sent_today = sent_today + 1 WHERE id = ?", (account_id,))
                
                c.execute("INSERT INTO task_logs (task_id, email, status) VALUES (?, ?, 'Sent')", (task_id, email))
                
                processed += 1
                
                # Save to verify_records
                verify_csv_records.append({
                    'id': record_id,
                    'name': name,
                    'type': record_type,
                    'event': course,
                    'issued_by': issued_by,
                    'issued_on': date_str,
                    'verify_id': cert_id,
                    'email': email
                })
                
                conn.commit()
                
                # 2 second delay between emails
                time.sleep(2)
                
            except Exception as e:
                failed += 1
                c.execute("INSERT INTO task_logs (task_id, email, status, error_msg) VALUES (?, ?, 'Failed', ?)", (task_id, row.get('email', 'Unknown'), str(e)))
                conn.commit()
        
        # Save output CSV for Supabase mapping
        verify_df = pd.DataFrame(verify_csv_records)
        verify_csv_path = os.path.join(output_folder, f"{task_id}_certificateverifyformate.csv")
        verify_df.to_csv(verify_csv_path, index=False)
        
        # Create ZIP of all certificates
        zip_path = os.path.join(output_folder, f"{task_id}_certificates.zip")
        with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
            for root, dirs, files in os.walk(task_output_dir):
                for file in files:
                    zipf.write(os.path.join(root, file), file)
        
        # Final Task Update
        c.execute("UPDATE running_tasks SET status = 'Completed', processed_records = ?, failed_records = ?, csv_path = ? WHERE id = ?", 
                  (processed, failed, verify_csv_path, task_id))
        conn.commit()
        
    except Exception as e:
        c = conn.cursor()
        c.execute("UPDATE running_tasks SET status = 'Failed with Error' WHERE id = ?", (task_id,))
        conn.commit()
    finally:
        if conn:
            conn.close()

def process_direct_send(task_id, csv_path, zip_path, sender_mode, selected_smtp, email_subject, email_body, db_path, output_folder):
    try:
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        
        df = pd.read_csv(csv_path)
        total_records = len(df)
        
        c.execute("INSERT INTO running_tasks (id, total_records, status) VALUES (?, ?, 'Running')", (task_id, total_records))
        conn.commit()
        
        # Extract files
        extract_dir = os.path.join(output_folder, f"temp_{task_id}")
        os.makedirs(extract_dir, exist_ok=True)
        with zipfile.ZipFile(zip_path, 'r') as zip_ref:
            zip_ref.extractall(extract_dir)
            
        processed = 0
        failed = 0
        
        for index, row in df.iterrows():
            try:
                name = str(row.get('name', '')).strip()
                course = str(row.get('event', '')).strip()
                date_str = str(row.get('issued_on', '')).strip()
                verify_id = str(row.get('verify_id', '')).strip()
                email = str(row.get('email', '')).strip()
                
                if not verify_id or not email:
                    raise Exception("Missing verify_id or email")
                
                cert_filename = f"{verify_id}.pdf"
                cert_filepath = os.path.join(extract_dir, cert_filename)
                
                # Check different possible nesting in ZIP
                if not os.path.exists(cert_filepath):
                    # Try finding in subfolders
                    found = False
                    for r, d, f in os.walk(extract_dir):
                        if cert_filename in f:
                            cert_filepath = os.path.join(r, cert_filename)
                            found = True
                            break
                    if not found:
                        raise Exception(f"Certificate file {cert_filename} not found in ZIP")

                # Email Logic (Duplicated for simplicity in thread)
                smtp_account = get_next_smtp(conn, sender_mode, selected_smtp)
                if not smtp_account:
                    raise Exception("No available SMTP accounts")
                
                smtp_acc = dict(smtp_account)
                msg = MIMEMultipart()
                msg['From'] = smtp_acc['email']
                msg['To'] = email
                msg['Subject'] = email_subject.format(name=name, course=course, date=date_str, cert_id=verify_id)
                msg.attach(MIMEText(email_body.format(name=name, course=course, date=date_str, cert_id=verify_id), 'html'))
                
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
                
                c.execute("UPDATE smtp_accounts SET sent_today = sent_today + 1 WHERE id = ?", (smtp_acc['id'],))
                c.execute("INSERT INTO task_logs (task_id, email, status) VALUES (?, ?, 'Sent')", (task_id, email))
                processed += 1
                conn.commit()
                time.sleep(1)
                
            except Exception as e:
                failed += 1
                c.execute("INSERT INTO task_logs (task_id, email, status, error_msg) VALUES (?, ?, 'Failed', ?)", (task_id, row.get('email', 'Unknown'), str(e)))
                conn.commit()
        
        c.execute("UPDATE running_tasks SET status = 'Completed', processed_records = ?, failed_records = ? WHERE id = ?", (processed, failed, task_id))
        conn.commit()
        
        # Cleanup
        shutil.rmtree(extract_dir)
        
    except Exception as e:
        c = conn.cursor()
        c.execute("UPDATE running_tasks SET status = 'Failed with Error' WHERE id = ?", (task_id,))
        conn.commit()
    finally:
        if conn:
            conn.close()

def process_promotions(task_id, csv_path, poster_path, sender_mode, selected_smtp, email_subject, email_body, db_path, output_folder):
    try:
        conn = sqlite3.connect(db_path)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        
        df = pd.read_csv(csv_path)
        total_records = len(df)
        
        c.execute("INSERT INTO running_tasks (id, total_records, status) VALUES (?, ?, 'Running')", (task_id, total_records))
        conn.commit()
        
        processed = 0
        failed = 0
        
        for index, row in df.iterrows():
            try:
                name = str(row.get('name', 'User')).strip()
                email = str(row.get('email', '')).strip()
                
                if not email:
                    raise Exception("Missing email address")
                
                smtp_account = get_next_smtp(conn, sender_mode, selected_smtp)
                if not smtp_account:
                    raise Exception("No available SMTP accounts")
                
                smtp_acc = dict(smtp_account)
                msg = MIMEMultipart()
                msg['From'] = smtp_acc['email']
                msg['To'] = email
                
                try:
                    formatted_subject = email_subject.format(name=name, email=email)
                except:
                    formatted_subject = email_subject
                    
                msg['Subject'] = formatted_subject
                
                try:
                    formatted_body = email_body.format(name=name, email=email)
                except:
                    formatted_body = email_body
                    
                msg.attach(MIMEText(formatted_body, 'html'))
                
                # Attach Poster if exists
                if poster_path and os.path.exists(poster_path):
                    with open(poster_path, "rb") as f:
                        ext = os.path.splitext(poster_path)[1].lower()
                        mime_main = "image"
                        mime_sub = ext.replace(".", "")
                        if mime_sub == "jpg": mime_sub = "jpeg"
                        
                        part = MIMEBase(mime_main, mime_sub)
                        part.set_payload(f.read())
                        encoders.encode_base64(part)
                        part.add_header("Content-Disposition", f"attachment; filename= {os.path.basename(poster_path)}")
                        msg.attach(part)
                
                smtp_port_int = int(smtp_acc.get('smtp_port', 587))
                smtp_server = smtp_acc.get('smtp_server', 'smtp.zoho.in')
                
                if smtp_port_int == 465:
                    server = smtplib.SMTP_SSL(smtp_server, smtp_port_int)
                else:
                    server = smtplib.SMTP(smtp_server, smtp_port_int)
                    server.starttls()
                    
                server.login(smtp_acc['email'], smtp_acc['password'])
                server.send_message(msg)
                server.quit()
                
                c.execute("UPDATE smtp_accounts SET sent_today = sent_today + 1 WHERE id = ?", (smtp_acc['id'],))
                c.execute("INSERT INTO task_logs (task_id, email, status) VALUES (?, ?, 'Sent')", (task_id, email))
                processed += 1
                conn.commit()
                time.sleep(1)
                
            except Exception as e:
                failed += 1
                c.execute("INSERT INTO task_logs (task_id, email, status, error_msg) VALUES (?, ?, 'Failed', ?)", (task_id, row.get('email', 'Unknown'), str(e)))
                conn.commit()
        
        c.execute("UPDATE running_tasks SET status = 'Completed', processed_records = ?, failed_records = ? WHERE id = ?", (processed, failed, task_id))
        conn.commit()
        
    except Exception as e:
        c = conn.cursor()
        c.execute("UPDATE running_tasks SET status = 'Failed with Error' WHERE id = ?", (task_id,))
        conn.commit()
    finally:
        if conn:
            conn.close()
