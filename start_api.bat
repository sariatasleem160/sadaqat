@echo off
cd /d "%~dp0"

echo ============================================
echo  VerifyMe - ML API Setup ^& Start
echo ============================================

:: Check model files exist
if not exist "python-api\model\fake_news_model.pkl" (
    echo ERROR: Model files not found in python-api\model\
    echo.
    echo Ask the project owner for:
    echo   - fake_news_model.pkl
    echo   - label_encoder.pkl
    echo Place them inside: python-api\model\
    pause
    exit /b 1
)

:: Create virtual environment if it doesn't exist
if not exist "python-api\.venv" (
    echo [1/4] Creating virtual environment...
    python -m venv python-api\.venv
) else (
    echo [1/4] Virtual environment found.
)

:: Activate virtual environment
call python-api\.venv\Scripts\activate.bat

:: Install Python packages
echo [2/4] Installing dependencies...
pip install -r python-api\requirements.txt --quiet

:: Download spaCy language model reliably
echo [3/4] Checking spaCy language model...
python -c "import spacy; spacy.load('en_core_web_sm'); print('spaCy model OK')" 2>nul
if errorlevel 1 (
    echo      Downloading spaCy language model en_core_web_sm...
    python -m spacy download en_core_web_sm
    echo      spaCy model downloaded.
)

:: Start FastAPI server
echo [4/4] Starting ML API on http://localhost:8000 ...
echo.
echo  Press Ctrl+C to stop the server.
echo ============================================
cd python-api
uvicorn main:app --port 8000
