# ContourStress Web 🔬

> **Ferramenta Científica Avançada de Pré-Processamento para o Método do Contorno (Tensões Residuais) executada inteiramente no Navegador.**

O **ContourStress Web** é um assistente interativo e premium que converte medições de nuvens de pontos experimentais (Face A e Face B do corte) em condições de fronteira prescritas prontas para análise numérica de Elementos Finitos (Abaqus).

A aplicação foi desenhada com uma estética *cyber dark*, utilizando *glassmorphism* e gráficos tridimensionais interativos, proporcionando uma experiência de utilizador altamente fluida e profissional.

---

## 🌟 Principais Características

- **Execução 100% no Cliente (Wasm)**: Graças ao **Pyodide**, executamos as bibliotecas científicas originais em C/Fortran do `scipy`, `numpy` e `pandas` em WebAssembly diretamente no navegador. Isso garante zero custos de servidor, total privacidade dos dados experimentais e precisão matemática idêntica às rotinas originais de desktop.
- **Visualizador 3D Split-Screen**: Exibição em tempo real das nuvens de pontos originais e recortadas. O ecrã divide-se para mostrar o alinhamento sobreposto à esquerda e as formas tridimensionais individuais de cada scan à direita (Lado A em cima, Lado B em baixo).
- **Alinhamento SVD Inteligente**: Regressão planar automatizada utilizando a Decomposição em Valores Singulares para nivelamento perfeito das faces do corte em Z=0.
- **Suavização B-Spline Cúbica Interativa**: Ajuste bivariado live com cálculo imediato do indicador GOF (Goodness-of-Fit) e controlo bidirecional por barras deslizantes ou caixas de texto com auto-expansão dinâmica de escala.
- **Mapeamento de Nós FEM**: Projeta com precisão os deslocamentos nos nós da superfície Abaqus (sintética ou importada do ficheiro `.inp` do Abaqus).
- **Totalmente Multilingue**: Interface com alternador instantâneo Português / Inglês para controlos e relatórios.

---

## 🛠️ Como Executar Localmente

Se pretender correr a aplicação offline ou localmente no seu computador, existem duas formas simples:

### Opção 1: Atalho Rápido (Windows)
1. Dê um duplo clique no ficheiro **`Iniciar_ContourStress.bat`** na raiz da pasta `contour-stress-web`.
2. O servidor local será iniciado e a aplicação abrirá automaticamente no seu navegador.
3. Mantenha a janela do terminal aberta enquanto utiliza a aplicação e feche-a ou prima `Ctrl+C` para parar.

### Opção 2: Linha de Comandos (Qualquer Sistema Operativo)
1. Abra um terminal na pasta do projeto:
   ```bash
   cd contour-stress-web
   ```
2. Inicie o micro-servidor local em Python:
   ```bash
   python serve.py
   ```
3. A aplicação abrirá automaticamente o seu navegador predefinido no endereço:
   👉 **`http://localhost:8000`**

---

## 📜 Licença

Este projeto está licenciado sob a **Apache License 2.0**. Consulte o ficheiro [LICENSE](LICENSE) para obter mais detalhes.
