#!/bin/sh
# --------------------------------------------------------
# Himte Hub | Dynamic Environment Configuration Script
# --------------------------------------------------------

echo "--------------------------------------------------------"
echo "Himte Hub | Generating Runtime Configuration..."
echo "--------------------------------------------------------"

# Create the config file
cat <<EOF > /usr/share/nginx/html/env-config.js
window._env_ = {
  VITE_SUPABASE_URL: "${VITE_SUPABASE_URL}",
  VITE_SUPABASE_ANON_KEY: "${VITE_SUPABASE_ANON_KEY}"
};
EOF

echo "[✅ SUCCESS] env-config.js generated. Starting Nginx..."
echo "--------------------------------------------------------"

# Give control back to Nginx
exec nginx -g 'daemon off;'
