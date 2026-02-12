#!/bin/bash

# Retail Media Analytics Dashboard Setup Script
echo "🚀 Setting up Retail Media Analytics Dashboard..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm version: $(npm --version)"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Check if .env file exists
if [ ! -f .env ]; then
    echo ""
    echo "⚙️  Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created. Please update it with your GCP credentials."
    echo ""
    echo "Required environment variables:"
    echo "  - GCP_PROJECT_ID: Your Google Cloud project ID"
    echo "  - GOOGLE_APPLICATION_CREDENTIALS: Path to your service account key"
    echo "  - BQ_DATASET_MARTS: BigQuery marts dataset name (default: retail_media_marts)"
    echo "  - BQ_DATASET_RAW: BigQuery raw dataset name (default: retail_media_raw)"
else
    echo "✅ .env file already exists"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Update .env file with your GCP credentials"
echo "  2. Run 'npm run dev' to start the development server"
echo "  3. Open http://localhost:3000 in your browser"
echo ""
echo "For production build:"
echo "  npm run build"
echo "  npm start"
echo ""
