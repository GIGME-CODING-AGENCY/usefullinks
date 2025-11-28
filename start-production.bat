@echo off
echo Building application for production...
call npm run build

if %ERRORLEVEL% EQU 0 (
    echo Build successful! Starting production server...
    call npm start
) else (
    echo Build failed! Check the errors above.
    pause
)
