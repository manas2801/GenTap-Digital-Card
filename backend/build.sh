#!/usr/bin/env bash
set -e

echo "=========================================="
echo "Building GenTap Backend"
echo "=========================================="

echo "Installing Python dependencies..."
pip install --upgrade pip
pip install -r requirements.txt

echo "Checking Django configuration..."
python manage.py check --deploy

echo "Collecting static files..."
python manage.py collectstatic --noinput

echo "=========================================="
echo "GenTap Backend Build Completed"
echo "=========================================="