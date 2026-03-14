#!/bin/bash

# PTT App Deployment Script
# Quick deployment to ZeppOS emulator

set -e  # Exit on error

echo "=========================================="
echo "PTT App - Quick Deploy to Emulator"
echo "=========================================="
echo ""

# Check if zeus is installed
if ! command -v zeus &> /dev/null; then
    echo "❌ Error: zeus CLI not found"
    echo "Please install zeus CLI first"
    exit 1
fi

# Build the app
echo "📦 Building app..."
zeus build

if [ $? -eq 0 ]; then
    echo "✅ Build successful"
else
    echo "❌ Build failed"
    exit 1
fi

echo ""
echo "🚀 Starting development mode..."
echo "The app will be deployed to the emulator"
echo "Press Ctrl+C to stop"
echo ""

# Start development mode with auto-refresh
zeus dev
