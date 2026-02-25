#!/bin/bash
# Ensure we are in the backend directory
cd "$(dirname "$0")"

# Check for python3
if ! command -v python3 &> /dev/null; then
    echo "python3 could not be found"
    exit 1
fi

# Create a virtual environment to avoid system path issues
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
fi

# Activate venv
source venv/bin/activate

# Install requirements
echo "Installing dependencies..."
pip install -r requirements.txt

# Run server
echo "Starting backend server..."
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
