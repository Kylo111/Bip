#!/bin/bash

# PTT App Deployment Script for ZeppPlayer
# This script builds and deploys the app to the emulator

echo "=== PTT App Deployment ==="
echo ""

# Check if zeus-cli is available
if ! command -v zeus &> /dev/null; then
    echo "Error: zeus-cli not found. Please install Zepp OS CLI tools."
    echo "Visit: https://docs.zepp.com/docs/guides/tools/cli/"
    exit 1
fi

# Build the project
echo "Building project..."
zeus build

# Check build status
if [ $? -eq 0 ]; then
    echo ""
    echo "=== Build Successful ==="
    echo ""
    
    # Find the generated .zab file
    ZAB_FILE=$(find dist -name "*.zab" | head -n 1)
    
    if [ -n "$ZAB_FILE" ]; then
        echo "Build output: $ZAB_FILE"
        echo ""
        echo "To load in ZeppPlayer:"
        echo "1. Open ZeppPlayer emulator"
        echo "2. Select device: Amazfit Bip 6"
        echo "3. Click 'Install App' or drag and drop"
        echo "4. Select file: $ZAB_FILE"
        echo "5. Install and launch the app"
        echo ""
        echo "Note: You can also scan QR code using 'zeus preview' command"
    else
        echo "Warning: Build completed but .zab file not found in dist/"
    fi
else
    echo ""
    echo "=== Build Failed ==="
    echo "Check the error messages above"
    exit 1
fi
