#!/bin/bash
set -e

# Extract version securely from package.json
VERSION=$(grep '"version"' package.json | head -1 | awk -F: '{ print $2 }' | sed 's/[", ]//g')
ZIP_NAME="dns-resolver-v${VERSION}.zip"

echo "Building and packaging version $VERSION..."

# Clean up previous builds
rm -rf build
mkdir -p build

cp package.json lambda.js utils.js ./build/
cd build

# Install production dependencies using NPM (no yarn required)
npm install --production

# Zip the package
zip -rq "../${ZIP_NAME}" *
cd ..

echo "Build complete! Package ready for Terraform: ${ZIP_NAME} ✅"