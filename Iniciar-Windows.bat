@echo off
rem Doble clic para jugar en Windows.
title Riftblade
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0servidor.ps1" %*
