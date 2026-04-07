#!/bin/sh

# Exit on error
set -e

echo "--------------------------------------------------------"
echo "Himte Hub | Dynamic Environment Injection starting..."
echo "--------------------------------------------------------"

# Debug Check: Are the variables even here?
# We print the first 5 characters for security, or 'Empty' 
URL_CHECK=$(echo "$VITE_SUPABASE_URL" | cut -c 1-8)
KEY_CHECK=$(echo "$VITE_SUPABASE_ANON_KEY" | cut -c 1-8)

if [ -z "$VITE_SUPABASE_URL" ]; then
  echo "[⚠️ WARNING] VITE_SUPABASE_URL is missing from environment!"
else
  echo "[✅ INFO] VITE_SUPABASE_URL detected (Prefix: $URL_CHECK...)"
fi

if [ -z "$VITE_SUPABASE_ANON_KEY" ]; then
  echo "[⚠️ WARNING] VITE_SUPABASE_ANON_KEY is missing from environment!"
else
  echo "[✅ INFO] VITE_SUPABASE_ANON_KEY detected (Prefix: $KEY_CHECK...)"
fi

# --------------------------------------------------------
# Recursive Replacement
# --------------------------------------------------------
echo "[⚡] Starting recursive scan for Javascript assets..."

# Find ALL .js files in the Nginx root (not just assets subfolder)
find /usr/share/nginx/html -name "*.js" | while read -r file; do
  echo "Processing: $file"
  
  # Inject the actual keys into the placeholders
  # Using | as delimiter to handle URLs correctly
  sed -i "s|PLACEHOLDER_SUPABASE_URL|${VITE_SUPABASE_URL}|g" "$file"
  sed -i "s|PLACEHOLDER_SUPABASE_ANON_KEY|${VITE_SUPABASE_ANON_KEY}|g" "$file"
done

echo "--------------------------------------------------------"
echo "[✅ SUCCESS] Injection complete. Handing over to Nginx..."
echo "--------------------------------------------------------"

# Execute Nginx
exec nginx -g "daemon off;"
