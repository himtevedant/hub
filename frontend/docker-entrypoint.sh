#!/bin/sh

# Exit on error
set -e

echo "Starting Himte Hub Dynamic Environment Injection..."

# Find all JS files in the assets directory
for file in /usr/share/nginx/html/assets/*.js;
do
  if [ -f "$file" ]; then
    echo "Processing $file..."
    
    # Use sed to replace placeholders with actual environment variables
    # We use | as a delimiter because the URL contains slashes /
    sed -i "s|PLACEHOLDER_SUPABASE_URL|${VITE_SUPABASE_URL}|g" "$file"
    sed -i "s|PLACEHOLDER_SUPABASE_ANON_KEY|${VITE_SUPABASE_ANON_KEY}|g" "$file"
  fi
done

echo "Injection Complete. Starting Nginx..."

# Execute the original Nginx command
exec nginx -g "daemon off;"
