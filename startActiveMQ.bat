@echo off
call "%~dp0apache-activemq-5.16.4\bin\activemq.bat" start
exit /b %errorlevel%
