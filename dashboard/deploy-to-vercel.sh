#!/bin/bash

echo "🚀 Retail Media Dashboard - Vercel Deployment"
echo "=============================================="
echo ""

# Check if vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo "❌ Vercel CLI not found."
    echo "📦 Installing Vercel CLI..."
    npm install -g vercel
    echo "✅ Vercel CLI installed!"
    echo ""
fi

# Check if user is logged in
echo "🔐 Checking Vercel authentication..."
if ! vercel whoami &> /dev/null; then
    echo "📝 Please login to Vercel..."
    vercel login
else
    echo "✅ Already logged in to Vercel"
fi

echo ""
echo "📋 Deployment Options:"
echo "1. Deploy to preview (development)"
echo "2. Deploy to production"
echo ""
read -p "Choose option (1 or 2): " choice

case $choice in
    1)
        echo ""
        echo "🔨 Deploying to preview..."
        vercel
        ;;
    2)
        echo ""
        echo "🚀 Deploying to production..."
        vercel --prod
        ;;
    *)
        echo "❌ Invalid choice. Exiting."
        exit 1
        ;;
esac

echo ""
echo "✅ Deployment complete!"
echo ""
echo "📝 Next steps:"
echo "  1. Visit your Vercel dashboard: https://vercel.com/dashboard"
echo "  2. Set environment variables if needed (DEMO_MODE=true)"
echo "  3. Access your deployed dashboard"
echo ""
