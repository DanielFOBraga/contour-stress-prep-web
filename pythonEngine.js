/**
 * CONTOURSTRESS WEB - PYTHON COMPUTATION ENGINE (PYODIDE WASM)
 * This engine runs real SciPy, NumPy, and Pandas in the browser.
 */

class PythonEngine {
    constructor() {
        this.pyodide = null;
        this.initialized = false;
        this.onProgressCallback = null;
    }

    // Set callback to report load progress
    setProgressCallback(callback) {
        this.onProgressCallback = callback;
    }

    reportProgress(percent, status) {
        if (this.onProgressCallback) {
            this.onProgressCallback(percent, status);
        }
        console.log(`[Pyodide Load ${percent}%]: ${status}`);
    }

    // Initialize Pyodide runtime and load science packages
    async init() {
        if (this.initialized) return;

        this.reportProgress(15, "A inicializar o motor WebAssembly...");
        
        try {
            // Load main Pyodide Wasm script from CDN
            this.pyodide = await loadPyodide({
                indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.1/full/"
            });

            this.reportProgress(30, "A carregar as bibliotecas científicas (numpy)...");
            await this.pyodide.loadPackage("numpy");

            this.reportProgress(50, "A carregar as bibliotecas científicas (pandas)...");
            await this.pyodide.loadPackage("pandas");

            this.reportProgress(75, "A carregar as bibliotecas científicas (scipy)...");
            await this.pyodide.loadPackage("scipy");

            this.reportProgress(90, "A compilar os algoritmos do Contour Method...");
            
            // Inject and compile our core Python modules in Wasm memory
            await this.injectPythonCode();

            this.initialized = true;
            this.reportProgress(100, "Motor científico ativado com sucesso!");
        } catch (error) {
            console.error("Erro catastrófico ao iniciar o Pyodide:", error);
            this.reportProgress(-1, `Falha: ${error.message}`);
            throw error;
        }
    }

    // Core mathematical equations compiled directly inside Pyodide's Python runtime
    async injectPythonCode() {
        const pythonCode = `
import numpy as np
import pandas as pd
from scipy.interpolate import griddata, RectBivariateSpline
import json

# Armazenamento em memória para dados de sessão
session_data = {
    'A_raw': None,   # tuple (x, y, z)
    'B_raw': None,   # tuple (x, y, z)
    'A_leveled': None,
    'B_leveled': None,
    'x_grid': None,
    'y_grid': None,
    'X_mesh': None,
    'Y_mesh': None,
    'Z_average': None,
    'Z_average_filled': None,
    'spline': None,
    'fem_nodes': None,  # (id, x, y, z)
}

def parse_input_file(csv_text, is_excel=False):
    """Lê dados CSV/Excel e devolve arrays numéricos numpy x, y, z."""
    import io
    try:
        # Lê a string csv como IO de ficheiro
        df = pd.read_csv(io.StringIO(csv_text), header=None)
        df_numeric = df.apply(pd.to_numeric, errors='coerce').dropna()
        x = df_numeric.iloc[:, 0].values.astype(float)
        y = df_numeric.iloc[:, 1].values.astype(float)
        z = df_numeric.iloc[:, 2].values.astype(float)
        return json.dumps({
            'success': True,
            'count': len(x),
            'x_min': float(np.min(x)), 'x_max': float(np.max(x)),
            'y_min': float(np.min(y)), 'y_max': float(np.max(y)),
            'z_min': float(np.min(z)), 'z_max': float(np.max(z))
        }), x, y, z
    except Exception as e:
        return json.dumps({'success': False, 'error': str(e)}), None, None, None

def preencher_nans(Z):
    """Preenche valores NaN em um array 2D utilizando griddata nearest."""
    Z_preenchido = Z.copy()
    mascara = np.isnan(Z)
    if np.any(mascara):
        y_idx, x_idx = np.indices(Z.shape)
        coords_validas = np.column_stack((x_idx[~mascara], y_idx[~mascara]))
        valores_validos = Z[~mascara]
        coords_nan = np.column_stack((x_idx[mascara], y_idx[mascara]))
        Z_preenchido[mascara] = griddata(coords_validas, valores_validos, coords_nan, method='nearest')
    return Z_preenchido

def calculate_svd_alignment(x, y, z, x_min, x_max, y_min, y_max, excl_min, excl_max, mirror_y=False):
    """Executa a máscara espacial, alinhamento por SVD e devolução dos pontos corrigidos."""
    X, Y, Z = x.copy(), y.copy(), z.copy()
    
    # 1. Aplicar limites de recorte (Máscara Espacial)
    mascara = (X >= x_min) & (X <= x_max) & (Y >= y_min) & (Y <= y_max)
    
    # Aplicar zona de exclusão se ativada
    if excl_min != -1 and excl_max != -1:
        e_min = min(excl_min, excl_max)
        e_max = max(excl_min, excl_max)
        mascara &= ~((X >= e_min) & (X <= e_max))
        
    X, Y, Z = X[mascara], Y[mascara], Z[mascara]
    
    if len(X) < 10:
        return json.dumps({'success': False, 'error': 'Poucos pontos restantes após filtragem.'}), None, None, None
        
    # 2. Espelhamento do Lado A
    if mirror_y:
        y_max_val = np.max(Y)
        Y = -Y + y_max_val
        
    # 3. Alinhamento por Mínimos Quadrados via SVD
    XYZ = np.column_stack((X, Y, Z))
    centroide = np.mean(XYZ, axis=0)
    XYZ_trans = XYZ - centroide
    
    # Executa a SVD
    U, S, Vt = np.linalg.svd(XYZ_trans, full_matrices=False)
    a, b, c = Vt[-1, :] # Vetor normal do plano ajustado
    
    # Equação do plano: ax + by + cz = d -> z_plano = cz - a(x-x0) - b(y-y0)
    Z_plano = centroide[2] - (a/c)*(X - centroide[0]) - (b/c)*(Y - centroide[1])
    
    # Subtrai o plano para nivelar os pontos em Z=0 (Relaxamento puro)
    Z_leveled = Z - Z_plano
    
    plan_eq_str = f"Z = {-a/c:.4f}*(X - {centroide[0]:.1f}) + {-b/c:.4f}*(Y - {centroide[1]:.1f}) + {centroide[2]:.2f}"
    
    stats = {
        'success': True,
        'count': len(X),
        'centroid': [float(centroide[0]), float(centroide[1]), float(centroide[2])],
        'normal': [float(a), float(b), float(c)],
        'plane_equation': plan_eq_str
    }
    
    return json.dumps(stats), X, Y, Z_leveled

def process_grids(x_min, x_max, y_min, y_max):
    """Gera grelhas e interpola os dados nivelados dos dois lados."""
    xA, yA, zA = session_data['A_leveled']
    xB, yB, zB = session_data['B_leveled']
    
    # Grelha retangular padrão 265 x 45
    x_grid = np.linspace(x_min, x_max, 265)
    y_grid = np.linspace(y_min, y_max, 45)
    X_mesh, Y_mesh = np.meshgrid(x_grid, y_grid)
    
    session_data['x_grid'] = x_grid
    session_data['y_grid'] = y_grid
    session_data['X_mesh'] = X_mesh
    session_data['Y_mesh'] = Y_mesh
    
    # Interpolação griddata (método vizinho mais próximo como original)
    gridA = griddata((xA, yA), zA, (X_mesh, Y_mesh), method='nearest')
    gridB = griddata((xB, yB), zB, (X_mesh, Y_mesh), method='nearest')
    
    # Superfície Média (Coração do Contour Method)
    Z_average = (gridA + gridB) / 2.0
    
    # Eliminar ruídos absurdos extremos
    Z_average[Z_average > 0.04] = np.nan
    Z_average[Z_average < -0.04] = np.nan
    
    # Preencher NaNs
    Z_filled = preencher_nans(Z_average)
    
    session_data['Z_average'] = Z_average
    session_data['Z_filled'] = Z_filled
    
    return json.dumps({
        'success': True,
        'grid_shape': Z_filled.shape,
        'z_avg_min': float(np.nanmin(Z_average)),
        'z_avg_max': float(np.nanmax(Z_average))
    })

def run_spline_smoothing(s_val, k_val):
    """Calcula a suavização B-Spline da malha média em tempo real."""
    x_grid = session_data['x_grid']
    y_grid = session_data['y_grid']
    Z_filled = session_data['Z_filled']
    Z_average = session_data['Z_average']
    
    # Executa a interpolação B-Spline
    spline = RectBivariateSpline(y_grid, x_grid, Z_filled, kx=int(k_val), ky=int(k_val), s=float(s_val))
    session_data['spline'] = spline
    
    # Avalia a spline na nossa grelha para obter a superfície lisa
    superficie_suave = spline(y_grid, x_grid)
    
    # Cálculo da Qualidade do Ajuste (Goodness of Fit - GOF)
    soma_suave = np.nansum((superficie_suave - Z_average)**2)
    soma_origem = np.nansum((Z_average - np.nanmean(superficie_suave))**2)
    GOF = 1.0 - (soma_suave / soma_origem)
    
    # Devolver as coordenadas da malha e da spline para desenhar em Plotly
    return json.dumps({
        'success': True,
        'gof': float(GOF),
        'z_smooth': superficie_suave.tolist()
    })

def map_fem_nodes(nodes_csv_text, surface_set_text=None, is_synthetic=False, synth_count=1000):
    """Lê e mapeia os nós de malha do Abaqus, avaliando as deformações com a Spline final."""
    import io
    
    # 1. Gerar nós (Reais ou Sintéticos)
    if is_synthetic:
        # Gera malha retangular de nós fictícios para simular Abaqus
        x_min, x_max = float(np.min(session_data['x_grid'])), float(np.max(session_data['x_grid']))
        y_min, y_max = float(np.min(session_data['y_grid'])), float(np.max(session_data['y_grid']))
        
        count = int(synth_count)
        ids = np.arange(1, count + 1)
        node_x = np.random.uniform(x_min, x_max, count)
        node_y = np.random.uniform(y_min, y_max, count)
        node_z = np.zeros(count) # Plano z=0
        
        nos_fem = np.column_stack((ids, node_x, node_z, node_y)) # ID, X, Y(0), Z(espessura) do Abaqus
    else:
        try:
            allnodes = pd.read_csv(io.StringIO(nodes_csv_text), skiprows=1, header=None).values
            
            # Se for fornecido surface set filtramos por ID
            if surface_set_text:
                lista_nos = []
                for linha in surface_set_text.split('\\n'):
                    linha = linha.strip()
                    if not linha or linha.startswith('*'): continue
                    valores = [float(v) for v in linha.split(',') if v.strip()]
                    lista_nos.extend(valores)
                
                nodeset = np.unique(np.array(lista_nos))
                mascara_nodes = np.isin(allnodes[:, 0], nodeset)
                nos_fem = allnodes[mascara_nodes]
            else:
                # Caso contrário assume todos
                nos_fem = allnodes
        except Exception as e:
            return json.dumps({'success': False, 'error': f"Falha na leitura dos nós FEM: {str(e)}"})
            
    session_data['fem_nodes'] = nos_fem
    
    return json.dumps({
        'success': True,
        'count': len(nos_fem),
        'x': nos_fem[:, 1].tolist(),
        'z': nos_fem[:, 3].tolist() # Z no Abaqus corresponde ao Y da spline física
    })

def generate_abaqus_boundary():
    """Avalia a spline nos nós FEM e gera o ficheiro displacement.inp."""
    nos_fem = session_data['fem_nodes']
    spline = session_data['spline']
    
    if nos_fem is None or spline is None:
        return json.dumps({'success': False, 'error': 'Nós ou Spline não inicializados.'})
        
    # Mapeamento do Abaqus: Spline X -> FEM X, Spline Y -> FEM Z (Espessura)
    resultados_suaves_fem = spline(nos_fem[:, 3], nos_fem[:, 1], grid=False)
    resultados_suaves_fem = resultados_suaves_fem - np.mean(resultados_suaves_fem)
    
    # Gera a string do ficheiro .inp
    inp_lines = ["*BOUNDARY, TYPE=DISPLACEMENT, OP=MOD\\n"]
    for idx in range(len(resultados_suaves_fem)):
        node_id = int(nos_fem[idx, 0])
        val = float(resultados_suaves_fem[idx])
        inp_lines.append(f"\\t{node_id},\\t2,\\t,\\t{val:.6f} \\n")
        
    inp_string = "".join(inp_lines)
    
    return json.dumps({
        'success': True,
        'file_content': inp_string,
        'count': len(resultados_suaves_fem),
        'disp_min': float(np.min(resultados_suaves_fem)),
        'disp_max': float(np.max(resultados_suaves_fem))
    })
`;
        await this.pyodide.runPythonAsync(pythonCode);
    }

    // High performance JS Wrapper to parse point cloud file using Wasm
    async parsePointCloudFile(fileText, side) {
        const parseFunc = this.pyodide.globals.get('parse_input_file');
        
        try {
            const results = parseFunc(fileText);
            const jsonMeta = JSON.parse(results.get(0));
            
            if (jsonMeta.success) {
                // Store raw coordinate arrays in Python session data
                const xArr = results.get(1);
                const yArr = results.get(2);
                const zArr = results.get(3);
                
                this.pyodide.globals.set("this_x", xArr);
                this.pyodide.globals.set("this_y", yArr);
                this.pyodide.globals.set("this_z", zArr);
                this.pyodide.runPython(`session_data['${side.toUpperCase()}_raw'] = (this_x, this_y, this_z)`);

                return {
                    success: true,
                    count: jsonMeta.count,
                    x: xArr.toJs(),
                    y: yArr.toJs(),
                    z: zArr.toJs(),
                    bounds: {
                        x: [jsonMeta.x_min, jsonMeta.x_max],
                        y: [jsonMeta.y_min, jsonMeta.y_max],
                        z: [jsonMeta.z_min, jsonMeta.z_max]
                    }
                };
            } else {
                return { success: false, error: jsonMeta.error };
            }
        } catch (e) {
            return { success: false, error: e.message };
        }
    }

    // Level coordinates using SVD planar regression
    async alignFace(side, xMin, xMax, yMin, yMax, exclMin, exclMax, mirrorY = false) {
        const alignFunc = this.pyodide.globals.get('calculate_svd_alignment');
        
        try {
            // Retrieve raw inputs
            const rawTuple = this.pyodide.runPython(`session_data['${side.toUpperCase()}_raw']`);
            if (!rawTuple) return { success: false, error: "Nuvem de pontos não carregada na memória." };
            
            const rawX = rawTuple.get(0);
            const rawY = rawTuple.get(1);
            const rawZ = rawTuple.get(2);
            
            const result = alignFunc(
                rawX, rawY, rawZ,
                parseFloat(xMin), parseFloat(xMax),
                parseFloat(yMin), parseFloat(yMax),
                parseFloat(exclMin), parseFloat(exclMax),
                mirrorY
            );
            
            const meta = JSON.parse(result.get(0));
            if (meta.success) {
                const fitX = result.get(1).toJs();
                const fitY = result.get(2).toJs();
                const fitZLeveled = result.get(3).toJs();
                
                // Store leveled coords in session_data for next grid step
                this.pyodide.globals.set("this_x", result.get(1));
                this.pyodide.globals.set("this_y", result.get(2));
                this.pyodide.globals.set("this_z", result.get(3));
                this.pyodide.runPython(`session_data['${side.toUpperCase()}_leveled'] = (this_x, this_y, this_z)`);

                return {
                    success: true,
                    count: meta.count,
                    centroid: meta.centroid,
                    normal: meta.normal,
                    equation: meta.plane_equation,
                    x: fitX,
                    y: fitY,
                    zLeveled: fitZLeveled
                };
            } else {
                return { success: false, error: meta.error };
            }
        } catch (e) {
            return { success: false, error: e.message };
        }
    }

    // Grid coordinates, average both sides, and fill NaNs
    async interpolateAverages(xMin, xMax, yMin, yMax) {
        const gridFunc = this.pyodide.globals.get('process_grids');
        
        try {
            const resultStr = gridFunc(parseFloat(xMin), parseFloat(xMax), parseFloat(yMin), parseFloat(yMax));
            const meta = JSON.parse(resultStr);
            
            if (meta.success) {
                const xGrid = this.pyodide.runPython("session_data['x_grid'].tolist()").toJs();
                const yGrid = this.pyodide.runPython("session_data['y_grid'].tolist()").toJs();
                const zAvg = this.pyodide.runPython("session_data['Z_average'].tolist()").toJs();
                const zFilled = this.pyodide.runPython("session_data['Z_filled'].tolist()").toJs();
                
                return {
                    success: true,
                    xGrid,
                    yGrid,
                    zAverage: zAvg,
                    zFilled: zFilled,
                    zMin: meta.z_avg_min,
                    zMax: meta.z_avg_max
                };
            } else {
                return { success: false, error: "Falha ao interpolar grelha." };
            }
        } catch (e) {
            return { success: false, error: e.message };
        }
    }

    // Execute B-Spline smoothing over averaged grid
    async calculateSpline(s, k) {
        const splineFunc = this.pyodide.globals.get('run_spline_smoothing');
        
        try {
            const resultStr = splineFunc(parseFloat(s), parseInt(k));
            const meta = JSON.parse(resultStr);
            
            if (meta.success) {
                return {
                    success: true,
                    gof: meta.gof,
                    zSmooth: meta.z_smooth
                };
            } else {
                return { success: false, error: "Falha na B-Spline." };
            }
        } catch (e) {
            return { success: false, error: e.message };
        }
    }

    // Map FE nodes and compute deformation displacements
    async mapFemNodes(nodesCsv, surfaceNodesCsv = null, isSynthetic = false, synthCount = 1000) {
        const mapFunc = this.pyodide.globals.get('map_fem_nodes');
        
        try {
            const resultStr = mapFunc(nodesCsv, surfaceNodesCsv, isSynthetic, parseInt(synthCount));
            const meta = JSON.parse(resultStr);
            
            if (meta.success) {
                return {
                    success: true,
                    count: meta.count,
                    x: meta.x,
                    z: meta.z
                };
            } else {
                return { success: false, error: meta.error };
            }
        } catch (e) {
            return { success: false, error: e.message };
        }
    }

    // Export Abaqus boundary conditions inp file
    async generateAbaqusInp() {
        const exportFunc = this.pyodide.globals.get('generate_abaqus_boundary');
        
        try {
            const resultStr = exportFunc();
            const meta = JSON.parse(resultStr);
            
            if (meta.success) {
                return {
                    success: true,
                    fileContent: meta.file_content,
                    count: meta.count,
                    dispMin: meta.disp_min,
                    dispMax: meta.disp_max
                };
            } else {
                return { success: false, error: meta.error };
            }
        } catch (e) {
            return { success: false, error: e.message };
        }
    }

    // Direct helper to inject custom raw files for manual loads
    async loadDirectRawCoordinates(side, x, y, z) {
        this.pyodide.globals.set("this_x", this.pyodide.toPy(x));
        this.pyodide.globals.set("this_y", this.pyodide.toPy(y));
        this.pyodide.globals.set("this_z", this.pyodide.toPy(z));
        this.pyodide.runPython(`session_data['${side.toUpperCase()}_raw'] = (np.array(this_x), np.array(this_y), np.array(this_z))`);
        return { success: true, count: x.length };
    }
}

// Global engine singleton
const pythonEngine = new PythonEngine();
