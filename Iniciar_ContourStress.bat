@echo off
title Iniciar ContourStress Web
color 0B
echo =========================================================================
echo               CONTOURSTRESS WEB - INICIADOR AUTOMATICO
echo =========================================================================
echo.
echo [1/2] A detetar ambiente local...
echo.

:: Verificar se o Python esta instalado
where python >nul 2>nul
if %errorlevel% equ 0 (
    echo [OK] Python detetado com sucesso no seu sistema!
    echo.
    echo [2/2] A iniciar o servidor web local e a abrir o seu navegador...
    echo.
    echo =========================================================================
    echo   👉 A APLICACAO FOI ABERTA NO SEU NAVEGADOR (http://localhost:8000)
    echo   👉 Mantenha esta janela preta aberta enquanto usa o programa.
    echo   👉 Pressione CTRL+C nesta janela preta quando quiser encerrar o servidor.
    echo =========================================================================
    echo.
    
    :: Executa o micro-servidor serve.py
    python serve.py
) else (
    echo [AVISO] Python nao foi encontrado no seu computador.
    echo.
    echo [2/2] A abrir a aplicacao diretamente no seu navegador predefinido...
    echo.
    echo =========================================================================
    echo   👉 A carregar interface local (offline)...
    echo   👉 Nota: O carregamento do motor tridimensional e do processamento 
    echo      matematico requer conexao ativa a Internet (CDNs de Pyodide/Plotly).
    echo =========================================================================
    echo.
    
    :: Abre o index.html diretamente no navegador predefinido
    start index.html
    echo Pressione qualquer tecla para fechar esta janela...
    pause >nul
)
