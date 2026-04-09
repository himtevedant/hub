import os
from PIL import ImageFont, ImageDraw

def get_font(size):
    """Robust font loader with fallbacks for both Windows and Linux."""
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
        except Exception:
            continue
    return ImageFont.load_default()

def draw_text_centered(draw, text, conf, template_size):
    """Draws text centered at the specified percentage coordinates."""
    if not text:
        return
    
    font_size = conf.get('size', 40)
    color = conf.get('color', '#000000')
    x_pct = conf.get('x', 50)
    y_pct = conf.get('y', 50)
    
    f = get_font(font_size)
    width, height = template_size
    nx = width * (x_pct / 100)
    ny = height * (y_pct / 100)
    
    # Use 'anchor' if Pillow version supports it (8.0.0+), else calculate manually
    try:
        draw.text((nx, ny), text, fill=color, font=f, anchor="mm") # mm = middle middle
    except TypeError:
        # Fallback for older Pillow versions
        bbox = draw.textbbox((0, 0), text, font=f) if hasattr(draw, 'textbbox') else (0, 0, f.getsize(text)[0], f.getsize(text)[1])
        w = bbox[2] - bbox[0]
        h = bbox[3] - bbox[1]
        draw.text((nx - w/2, ny - h/2), text, fill=color, font=f)
