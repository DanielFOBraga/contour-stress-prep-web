@echo off
title Configurar Repositorio Git/GitLab/GitHub
color 0E
echo =========================================================================
echo               CONTOURSTRESS WEB - CONFIGURADOR DE GIT
echo =========================================================================
echo.
echo [1/3] A inicializar o repositorio Git local...
echo.

:: Inicializa o repositório
git init

echo.
echo [2/3] A registar ficheiros no Git local...
echo.

:: Adiciona todos os ficheiros (respeitando o .gitignore)
git add .

echo.
echo [3/3] A efetuar o commit inicial...
echo.

:: Faz o commit inicial local
git commit -m "Initial commit: ContourStress Web - Wasm/3D Point Cloud Preprocessor"

echo.
echo =========================================================================
echo   🎉 SUCESSO: Repositorio Git local criado e commit efetuado!
echo =========================================================================
echo.
echo Para enviar este projeto para o GITHUB e GITLAB, siga os passos abaixo:
echo.
echo 1. Crie um novo repositorio vazio no GITHUB com o nome "contour-stress-web"
echo 2. Crie um novo repositorio vazio no GITLAB com o nome "contour-stress-web"
echo.
echo 3. Execute os seguintes comandos nesta janela (ou cole-os no seu terminal):
echo.
echo    --- ADICIONAR E ENVIAR PARA O GITHUB ---
echo    git remote add origin https://github.com/O-SEU-USER-GITHUB/contour-stress-web.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo    --- ADICIONAR E ENVIAR PARA O GITLAB ---
echo    git remote add gitlab https://gitlab.com/O-SEU-USER-GITLAB/contour-stress-web.git
echo    git push -u gitlab main
echo.
echo =========================================================================
echo Pressione qualquer tecla para fechar esta janela...
pause >nul
