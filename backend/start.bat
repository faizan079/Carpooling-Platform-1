@echo off
echo ========================================
echo   Carpool Platform Backend
echo ========================================
echo.

REM Activate virtual environment
call venv\Scripts\activate

REM Install dependencies (if needed)
echo Installing dependencies...
pip install -r requirements.txt

REM Run seed data
echo.
echo Seeding database...
python seed.py

REM Start backend server
echo.
echo Starting backend server...
echo Backend will be available at: http://localhost:8000
echo API Documentation: http://localhost:8000/docs
echo.
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
