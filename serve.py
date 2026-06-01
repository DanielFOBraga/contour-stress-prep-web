import http.server
import socketserver
import webbrowser
import threading
import os
import sys

PORT = 8000
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class MyHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

def open_browser():
    try:
        webbrowser.open(f"http://localhost:{PORT}")
    except Exception as e:
        print(f"Erro ao abrir o navegador automaticamente: {e}")

def main():
    # Garantir que o diretório de trabalho é o diretório deste script
    os.chdir(DIRECTORY)
    
    # Configurar o servidor
    handler = MyHTTPRequestHandler
    socketserver.TCPServer.allow_reuse_address = True
    
    try:
        with socketserver.TCPServer(("", PORT), handler) as httpd:
            print("=========================================================")
            print("          SERVIDOR LOCAL DO CONTOUR METHOD INICIADO      ")
            print("=========================================================")
            print(f" Endereço local: http://localhost:{PORT}")
            print(f" Pasta de ficheiros: {DIRECTORY}")
            print(" Pressione Ctrl+C para encerrar o servidor.")
            print("=========================================================\n")
            
            # Abrir o navegador em uma thread separada para não bloquear o servidor
            threading.Thread(target=open_browser, daemon=True).start()
            
            # Iniciar o loop de serviço
            httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nServidor encerrado com sucesso.")
        sys.exit(0)
    except Exception as e:
        print(f"Erro ao iniciar o servidor: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main()
