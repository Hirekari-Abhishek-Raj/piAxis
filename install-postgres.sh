#!/bin/bash

# PostgreSQL Installation Script for macOS
# Run this script to install and set up PostgreSQL

echo "=== PiAxis PostgreSQL Setup ==="
echo ""

# Check if PostgreSQL is already installed
if command -v psql &> /dev/null; then
    echo "✓ PostgreSQL is already installed"
    psql --version
else
    echo "Installing PostgreSQL via Homebrew..."
    brew install postgresql@15
    
    echo ""
    echo "Starting PostgreSQL service..."
    brew services start postgresql@15
    
    echo ""
    echo "Adding PostgreSQL to PATH..."
    # Detect if Apple Silicon or Intel
    if [[ $(uname -m) == "arm64" ]]; then
        POSTGRES_PATH="/opt/homebrew/opt/postgresql@15/bin"
    else
        POSTGRES_PATH="/usr/local/opt/postgresql@15/bin"
    fi
    
    if [[ ":$PATH:" != *":$POSTGRES_PATH:"* ]]; then
        echo "export PATH=\"$POSTGRES_PATH:\$PATH\"" >> ~/.zshrc
        export PATH="$POSTGRES_PATH:$PATH"
        echo "✓ Added to ~/.zshrc"
    fi
fi

echo ""
echo "=== Creating Database ==="
createdb Piaxis_local 2>/dev/null && echo "✓ Database 'Piaxis_local' created" || echo "Database may already exist or there was an error"

echo ""
echo "=== Running Schema ==="
cd "$(dirname "$0")"
psql -d Piaxis_local -f database/schema.sql && echo "✓ Schema and seed data loaded successfully" || echo "✗ Error loading schema"

echo ""
echo "=== Setup Complete ==="
echo ""
echo "Next steps:"
echo "1. cd backend"
echo "2. npm install"
echo "3. Create .env file with your database credentials"
echo "4. npm start"
echo ""
echo "For detailed instructions, see SETUP.md"
