@echo off
cd /d "%~dp0"
git add canciones.txt sitio
git commit -m "Cambios desde mi PC"
rem Si GitHub actualizo cifras mientras tanto, ganan las de tu PC.
git pull --rebase -X theirs && git push
pause
