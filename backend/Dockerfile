FROM python:3.10-slim

WORKDIR /app

# Install system dependencies for PDF/Pillow if needed
RUN apt-get update && apt-get install -y \
    libjpeg-dev \
    zlib1g-dev \
    fonts-liberation \
    fontconfig \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Expose Flask port
EXPOSE 5000

# Start Flask via Waitress (production ready)
CMD ["python", "app.py"]
