@echo off
echo Starting TechTrade...
echo.
echo [1/2] Starting Django backend on http://localhost:8000
start cmd /k "cd backend && venv\Scripts\activate && python manage.py runserver"
timeout /t 3
echo [2/2] Starting React frontend on http://localhost:5173
start cmd /k "cd frontend && npm run dev"
echo.
echo TechTrade is starting. Open http://localhost:5173 in your browser.
echo Demo login: demo / demo1234
pause
