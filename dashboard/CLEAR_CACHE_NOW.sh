#!/bin/bash

echo "🧹 COMPLETE CACHE CLEARING SCRIPT"
echo "=================================="
echo ""

# Stop any running servers
echo "1. Stopping all Next.js servers..."
pkill -f "next dev" 2>/dev/null
sleep 2
echo "   ✅ Servers stopped"
echo ""

# Clear Next.js cache
echo "2. Clearing Next.js build cache..."
cd /Users/payal/Downloads/files/retail-media-analytics/dashboard
rm -rf .next
echo "   ✅ Build cache cleared"
echo ""

# Start fresh server on new port
echo "3. Starting fresh server on port 3001..."
echo "   🚀 Server starting..."
echo ""
echo "=================================="
echo "NEXT STEPS:"
echo "=================================="
echo ""
echo "1. ⚠️  CLOSE all browser tabs with localhost:3000"
echo ""
echo "2. 🧹 CLEAR browser cache:"
echo "   - Chrome: Cmd+Shift+Delete → Select 'Cached images and files' → Clear"
echo "   - Safari: Safari menu → Clear History → All History"
echo "   - Firefox: Cmd+Shift+Delete → Cache → Clear Now"
echo ""
echo "3. 🕵️  OPEN in INCOGNITO/PRIVATE mode:"
echo "   - Chrome: Cmd+Shift+N"
echo "   - Safari: Cmd+Shift+N"
echo "   - Firefox: Cmd+Shift+P"
echo ""
echo "4. 🌐 GO TO: http://localhost:3001"
echo ""
echo "=================================="
echo ""

npx next dev -p 3001
