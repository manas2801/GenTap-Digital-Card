@echo off
title GenTap Backend Automated Tests

echo ==========================================
echo       GENTAP BACKEND TEST SUITE
echo ==========================================
echo.

echo [1/3] Checking Django configuration...
python manage.py check

if errorlevel 1 (
    echo Django configuration check failed.
    exit /b 1
)

echo.
echo [2/3] Running automated tests...
coverage run manage.py test accounts profiles cards --verbosity=2

if errorlevel 1 (
    echo.
    echo Automated tests failed.
    exit /b 1
)

echo.
echo [3/3] Generating coverage report...
coverage report -m

echo.
echo ==========================================
echo       ALL BACKEND TESTS PASSED
echo ==========================================
echo.

pause