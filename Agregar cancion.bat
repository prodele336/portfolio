@echo off
cd /d "%~dp0"
echo Pega los enlaces de la cancion (Spotify y/o YouTube), separados por un espacio, y pulsa Enter.
set "LINKS="
set /p "LINKS=> "
if not defined LINKS goto fin
rem La variable va entre comillas: los "&" de los enlaces no rompen el comando.
node actualizar.mjs agregar "%LINKS%"
:fin
pause
