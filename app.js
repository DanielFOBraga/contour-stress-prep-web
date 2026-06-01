/**
 * CONTOURSTRESS WEB - APP CONTROLLER
 * Manages the state, step workflow, localization, UI events, and Plotly 3D charts.
 */

// Application State
const state = {
    currentStep: 1,
    lang: 'pt',
    importMode: 'demo', // 'demo' or 'upload'
    femMode: 'synthetic', // 'synthetic' or 'upload'
    
    // File inputs
    files: {
        a: null,
        b: null,
        femNodes: null,
        femSurface: null
    },
    fileTexts: {
        a: "",
        b: "",
        femNodes: "",
        femSurface: ""
    },
    
    // Computational cache
    parsedData: {
        a: null,
        b: null
    },
    alignedData: {
        a: null,
        b: null
    },
    gridData: null,
    splineData: null,
    femData: null,
    displacementData: null,
    
    // Specimen cropping boundaries
    bounds: {
        xMin: 0.0,
        xMax: 105.0,
        yMin: 0.0,
        yMax: 32.0,
        exclMin: -1.0,
        exclMax: -1.0
    },
    
    // B-Spline Parameters
    splineParams: {
        s: 0.02,
        k: 3
    }
};

// Multilingual Translations Dictionary
const translations = {
    'pt': {
        'header-subtitle': "Pré-Processamento do Contour Method para Tensões Residuais",
        'step1-title': "Importar",
        'step2-title': "Limpeza",
        'step3-title': "Alinhamento",
        'step4-title': "Malha FEM",
        'step5-title': "Suavização",
        'step6-title': "Exportar",
        'panel-controls-title': "Painel de Controlo",
        's1-info': "Selecione os ficheiros de medição de nuvens de pontos correspondentes aos dois lados da face cortada (Lado A e Lado B).",
        's1-load-method': "Método de Carregamento",
        'mode-demo': "Dados de Demonstração",
        'mode-upload': "Carregar Ficheiros",
        's1-select-demo': "Selecionar Provete de Exemplo",
        'demo-std': "Provete Retangular Padrão (265x45 mm)",
        'demo-sml': "Mini-Provete Compacto (105x32 mm)",
        'btn-load-demo': "Carregar Dados Demo",
        'upload-side-a': "Lado A (Nuvem de Pontos)",
        'upload-side-b': "Lado B (Nuvem de Pontos)",
        'upload-hint': "Clique ou arraste (.csv, .xlsx)",
        'no-file': "Sem ficheiro",
        'btn-prev': "Anterior",
        'btn-next': "Seguinte",
        'tab-3d-view': "Modelo 3D Interativo",
        'tab-residuals': "Gráfico de Desvios",
        'processing-math': "A processar geometria...",
        'hud-side-a': "Lado A:",
        'hud-side-b': "Lado B:",
        'hud-mesh': "Malha Grid:",
        'hud-nodes': "Nós FEM:",
        's2-info': "Recorte as margens da medição e estabeleça as caixas de exclusão para remover ruídos na linha de corte.",
        'xmin': "X Mínimo",
        'xmax': "X Máximo",
        'ymin': "Y Mínimo",
        'ymax': "Y Máximo",
        'exclusion-zones': "Zonas de Exclusão (X)",
        'excl-min': "Início Exclusão",
        'excl-max': "Fim Exclusão",
        's3-info': "Ajuste dos planos de referência utilizando a Decomposição em Valores Singulares (SVD). Os pontos são transladados e rodados para que o plano de corte fique posicionado em Z=0.",
        'align-status-title': "Resultados de Alinhamento SVD",
        'centroid': "Centróide:",
        'plane-eq': "Equação do Plano:",
        'plane-normal': "Vetor Normal:",
        's3-mirror-y': "Espelhamento (Face A)",
        's3-mirror-hint': "Inverte automaticamente o eixo Y na Face A para compensar o acoplamento espelhado do corte.",
        'active': "Ativo",
        's4-info': "Carregue a malha do modelo de Elementos Finitos (Abaqus) para mapear os deslocamentos de relaxamento nos nós corretos.",
        's4-load-method': "Nós do Elemento Finito",
        'mode-synthetic': "Malha Sintética",
        's4-density': "Densidade de Nós",
        'nodes-file': "Ficheiro de Nós (nodes.inp)",
        'nodes-file-hint': "Define todos os nós (*.inp, *.txt)",
        'surface-file': "Superfície Set (surface.inp)",
        'surface-file-hint': "Define IDs da face cortada (*.inp, *.txt)",
        's5-info': "Ajuste os parâmetros da Spline Bivariada. Aumentar a suavização (s) reduz ruídos, mas arredonda picos de tensão locais.",
        'spline-s': "Fator de Suavização (s)",
        's-hint': "Valor zero força a spline a interpolar exatamente todos os pontos medidos.",
        'spline-k': "Grau do Polinómio (k)",
        'k-hint': "k=3 representa uma Spline Cúbica (curvatura contínua estável).",
        'gof-score': "Qualidade do Ajuste (Goodness-of-Fit)",
        'gof-hint': "Abaixo de 95% indica perda excessiva de dados físicos. Acima de 99.8% indica interpolação de ruído.",
        's6-info': "Todo o processamento geométrico foi concluído com sucesso. Transfira os resultados finais abaixo.",
        'btn-dl-abaqus': "Descarregar displacement.inp",
        'dl-abaqus-hint': "Ficheiro de condições de fronteira Abaqus contendo os deslocamentos prescritos nos nós.",
        'btn-dl-report': "Relatório de Sumário (.txt)",
        'btn-dl-images': "Exportar Gráficos PNG",
        'btn-compute-spline': "Calcular Suavização Spline",
        'subplot-a-title': "Lado A - Medição Individual",
        'subplot-b-title': "Lado B - Medição Individual"
    },
    'en': {
        'header-subtitle': "Contour Method Preprocessing for Residual Stress Measurements",
        'step1-title': "Import",
        'step2-title': "Cropping",
        'step3-title': "Alignment",
        'step4-title': "FEM Mesh",
        'step5-title': "Smoothing",
        'step6-title': "Export",
        'panel-controls-title': "Control Panel",
        's1-info': "Select the point cloud measurement files corresponding to both sides of the cut face (Side A and Side B).",
        's1-load-method': "Data Loading Method",
        'mode-demo': "Demo Datasets",
        'mode-upload': "Upload Files",
        's1-select-demo': "Select Sample Specimen",
        'demo-std': "Standard Rectangular Specimen (265x45 mm)",
        'demo-sml': "Compact Mini-Specimen (105x32 mm)",
        'btn-load-demo': "Load Demo Data",
        'upload-side-a': "Side A (Point Cloud)",
        'upload-side-b': "Side B (Point Cloud)",
        'upload-hint': "Click or drag (.csv, .xlsx)",
        'no-file': "No file selected",
        'btn-prev': "Previous",
        'btn-next': "Next",
        'tab-3d-view': "Interactive 3D Model",
        'tab-residuals': "Deviation Plot",
        'processing-math': "Processing geometry...",
        'hud-side-a': "Side A:",
        'hud-side-b': "Side B:",
        'hud-mesh': "Grid Mesh:",
        'hud-nodes': "FEM Nodes:",
        's2-info': "Crop the margins of the measurement and establish exclusion boxes to remove cutting boundary noise.",
        'xmin': "Minimum X",
        'xmax': "Maximum X",
        'ymin': "Minimum Y",
        'ymax': "Maximum Y",
        'exclusion-zones': "Exclusion Zones (X)",
        'excl-min': "Exclusion Start",
        'excl-max': "Exclusion End",
        's3-info': "Reference plane alignment using Singular Value Decomposition (SVD). Points are translated and rotated to align the cut plane on Z=0.",
        'align-status-title': "SVD Alignment Results",
        'centroid': "Centroid:",
        'plane-eq': "Plane Equation:",
        'plane-normal': "Normal Vector:",
        's3-mirror-y': "Mirroring (Face A)",
        's3-mirror-hint': "Automatically mirror the Y-axis of Side A to compensate for opposing perspectives of the cut.",
        'active': "Active",
        's4-info': "Upload the Finite Element model mesh (Abaqus) to map the relaxation displacements onto the correct nodes.",
        's4-load-method': "Finite Element Nodes",
        'mode-synthetic': "Synthetic Mesh",
        's4-density': "Nodes Density",
        'nodes-file': "Nodes File (nodes.inp)",
        'nodes-file-hint': "Defines all nodes (*.inp, *.txt)",
        'surface-file': "Surface Set (surface.inp)",
        'surface-file-hint': "Defines cut face IDs (*.inp, *.txt)",
        's5-info': "Adjust the Bivariate Spline parameters. Increasing smoothing (s) reduces noise but rounds out local stress peaks.",
        'spline-s': "Smoothing Factor (s)",
        's-hint': "A zero value forces the spline to pass exactly through every average grid point.",
        'spline-k': "Polynomial Degree (k)",
        'k-hint': "k=3 represents a Cubic Spline (continuous stable curvature).",
        'gof-score': "Goodness-of-Fit (GOF)",
        'gof-hint': "Below 95% indicates excessive loss of physical data. Above 99.8% indicates overfitting of noise.",
        's6-info': "All geometrical processing has been successfully completed. Download the final outputs below.",
        'btn-dl-abaqus': "Download displacement.inp",
        'dl-abaqus-hint': "Abaqus boundary conditions file containing prescribed displacements at surface nodes.",
        'btn-dl-report': "Summary Report (.txt)",
        'btn-dl-images': "Export PNG Plots",
        'btn-compute-spline': "Compute Spline Smoothing",
        'subplot-a-title': "Side A - Individual Scan",
        'subplot-b-title': "Side B - Individual Scan"
    }
};

// Initialize Application on DOM Load
document.addEventListener("DOMContentLoaded", async () => {
    // Initialize Lucide Icons
    lucide.createIcons();
    
    // Set up language toggle listener
    document.getElementById("lang-btn").addEventListener("click", toggleLanguage);
    
    // Initialize localization
    updateLocalization();
    
    // Step loader listener triggers
    showStepLoading(true, "A carregar o ambiente...", "A descarregar as bibliotecas Scipy e NumPy via WebAssembly...");
    
    try {
        pythonEngine.setProgressCallback((percent, text) => {
            const bar = document.getElementById("loading-progress");
            const status = document.getElementById("loading-status");
            const title = document.getElementById("loading-title");
            
            if (bar && status) {
                bar.style.width = `${percent}%`;
                status.innerText = text;
                
                if (state.lang === 'en') {
                    if (percent < 30) title.innerText = "Initializing Wasm Engine...";
                    else if (percent < 90) title.innerText = "Loading Scientific Libraries...";
                    else if (percent < 100) title.innerText = "Compiling Contour Math...";
                    else title.innerText = "Ready!";
                } else {
                    if (percent < 30) title.innerText = "A Inicializar o Motor Wasm...";
                    else if (percent < 90) title.innerText = "A carregar bibliotecas...";
                    else if (percent < 100) title.innerText = "A compilar algoritmos...";
                    else title.innerText = "Concluído!";
                }
            }
        });

        // Start Wasm Engine
        await pythonEngine.init();
        
        // Hide loading screen
        document.getElementById("loading-overlay").classList.add("hidden");
        
        // Initialize sliders based on initial spec dimensions
        initSpecimenSliders();
        
        // Render initial blank demo chart
        loadDemoDataset();
    } catch (e) {
        showStepLoading(true, "Erro de Carregamento", `Falha ao carregar motor: ${e.message}. Por favor recarregue a página.`);
        document.getElementById("loading-progress").style.background = "var(--color-red)";
    }
});

// Localization Handlers
function toggleLanguage() {
    state.lang = state.lang === 'pt' ? 'en' : 'pt';
    document.getElementById("lang-label").innerText = state.lang.toUpperCase();
    updateLocalization();
    
    // Update active visual elements
    updateSlidersLabels();
    updateActiveStepDisplays();
}

function updateLocalization() {
    const dict = translations[state.lang];
    document.querySelectorAll("[data-localize]").forEach(el => {
        const key = el.getAttribute("data-localize");
        if (dict[key]) {
            if (el.tagName === 'INPUT' && el.type === 'placeholder') {
                el.placeholder = dict[key];
            } else {
                el.innerHTML = dict[key];
            }
        }
    });
}

function updateSlidersLabels() {
    // Synchronize states to inputs
    const inXmin = document.getElementById("input-xmin");
    const inXmax = document.getElementById("input-xmax");
    const inYmin = document.getElementById("input-ymin");
    const inYmax = document.getElementById("input-ymax");
    const inExclMin = document.getElementById("input-excl-min");
    const inExclMax = document.getElementById("input-excl-max");
    const inSplineS = document.getElementById("input-spline-s");
    const inSplineK = document.getElementById("input-spline-k");
    
    if (inXmin) inXmin.value = state.bounds.xMin.toFixed(1);
    if (inXmax) inXmax.value = state.bounds.xMax.toFixed(1);
    if (inYmin) inYmin.value = state.bounds.yMin.toFixed(1);
    if (inYmax) inYmax.value = state.bounds.yMax.toFixed(1);
    
    if (inExclMin) inExclMin.value = state.bounds.exclMin.toFixed(1);
    if (inExclMax) inExclMax.value = state.bounds.exclMax.toFixed(1);
    
    if (inSplineS) inSplineS.value = state.splineParams.s.toFixed(3);
    if (inSplineK) inSplineK.value = state.splineParams.k;
}

// Bidirectional Handler: Synchronize Crops from Text Input
function updateCropFromInput(axis) {
    const inputEl = document.getElementById(`input-${axis}`);
    const sliderEl = document.getElementById(`slider-${axis}`);
    if (!inputEl || !sliderEl) return;
    
    let val = parseFloat(inputEl.value);
    if (isNaN(val)) val = 0.0;
    
    if (val < 0) val = 0.0;
    
    // Dynamically expand slider maximum if typed value exceeds it
    const currentMax = parseFloat(sliderEl.max) || 300.0;
    if (val > currentMax) {
        const newMax = Math.ceil(val * 1.2); // Give 20% extra sliding room
        sliderEl.max = newMax;
        inputEl.max = newMax;
    }
    
    inputEl.value = val.toFixed(1);
    sliderEl.value = val;
    
    // Sync state boundaries
    if (axis === 'xmin') state.bounds.xMin = val;
    else if (axis === 'xmax') state.bounds.xMax = val;
    else if (axis === 'ymin') state.bounds.yMin = val;
    else if (axis === 'ymax') state.bounds.yMax = val;
    
    if (state.currentStep === 2) {
        drawCropLimitsOnPlot();
    }
}

// Bidirectional Handler: Synchronize Exclusions from Text Input
function updateExclusionFromInput(boundary) {
    const axis = boundary === 'min' ? 'input-excl-min' : 'input-excl-max'; // Wait, correction of IDs
    const inputEl = document.getElementById(`input-excl-${boundary === 'min' ? 'min' : 'max'}`);
    const sliderEl = document.getElementById(`slider-excl-${boundary === 'min' ? 'min' : 'max'}`);
    if (!inputEl || !sliderEl) return;
    
    let val = parseFloat(inputEl.value);
    if (isNaN(val)) val = -1.0;
    
    if (val < -1.0) val = -1.0;
    
    // Dynamically expand slider maximum if typed value exceeds it
    const currentMax = parseFloat(sliderEl.max) || 300.0;
    if (val > currentMax) {
        const newMax = Math.ceil(val * 1.2);
        
        // Update both exclusion sliders to keep scales uniform
        const inMin = document.getElementById("input-excl-min");
        const inMax = document.getElementById("input-excl-max");
        const slMin = document.getElementById("slider-excl-min");
        const slMax = document.getElementById("slider-excl-max");
        
        if (inMin) inMin.max = newMax;
        if (inMax) inMax.max = newMax;
        if (slMin) slMin.max = newMax;
        if (slMax) slMax.max = newMax;
    }
    
    inputEl.value = val.toFixed(1);
    sliderEl.value = val;
    
    if (boundary === 'min') state.bounds.exclMin = val;
    else state.bounds.exclMax = val;
    
    if (state.currentStep === 2) {
        drawCropLimitsOnPlot();
    }
}

// Bidirectional Handler: Synchronize Splines from Text Input
function updateSplineFromInput(param) {
    const inputEl = document.getElementById(`input-spline-${param}`);
    const sliderEl = document.getElementById(`slider-spline-${param}`);
    if (!inputEl || !sliderEl) return;
    
    let val = parseFloat(inputEl.value);
    if (isNaN(val)) val = param === 's' ? 0.02 : 3.0;
    
    const minLimit = parseFloat(sliderEl.min) || 0.0;
    if (val < minLimit) val = minLimit;
    
    // Dynamically expand spline factor maximum, but keep k (degree) capped at 5 for SciPy mathematical limits
    const currentMax = parseFloat(sliderEl.max) || 1.0;
    if (val > currentMax) {
        const newMax = param === 's' ? val : 5;
        sliderEl.max = newMax;
        inputEl.max = newMax;
    }
    
    inputEl.value = param === 's' ? val.toFixed(3) : val;
    sliderEl.value = val;
    
    if (param === 's') state.splineParams.s = val;
    else state.splineParams.k = parseInt(val);
    
    calculateAndPlotSplineSmoothing();
}

// Navigation Step Controller
function navigateToStep(stepNum) {
    if (stepNum === state.currentStep) return;
    
    // Validation barriers
    if (stepNum > 1 && !state.parsedData.a && !state.parsedData.b) {
        alert(state.lang === 'pt' ? "Por favor, selecione ou carregue dados de entrada no Passo 1 primeiro." : "Please load or import input data in Step 1 first.");
        return;
    }
    
    if (stepNum > 3 && (!state.alignedData.a || !state.alignedData.b)) {
        alert(state.lang === 'pt' ? "Por favor, execute o alinhamento SVD no Passo 3." : "Please execute SVD alignment in Step 3.");
        return;
    }
    
    if (stepNum > 4 && !state.femData) {
        alert(state.lang === 'pt' ? "Por favor, configure ou gere a malha FEM no Passo 4." : "Please configure or generate the FEM mesh in Step 4.");
        return;
    }
    
    if (stepNum > 5 && !state.splineData) {
        alert(state.lang === 'pt' ? "Por favor, compute a spline no Passo 5." : "Please compute the spline in Step 5.");
        return;
    }

    // Move step index
    document.getElementById(`step-node-${state.currentStep}`).classList.remove("active");
    document.getElementById(`step-node-${state.currentStep}`).classList.add("completed");
    
    document.getElementById(`controls-step-${state.currentStep}`).classList.remove("active");
    
    state.currentStep = stepNum;
    
    document.getElementById(`step-node-${state.currentStep}`).classList.add("active");
    document.getElementById(`controls-step-${state.currentStep}`).classList.add("active");
    
    // Enable/disable navigation buttons
    document.getElementById("btn-prev").disabled = state.currentStep === 1;
    
    const nextBtn = document.getElementById("btn-next");
    if (state.currentStep === 6) {
        nextBtn.innerHTML = `<span>${state.lang === 'pt' ? "Concluir" : "Finish"}</span> <i data-lucide="check"></i>`;
        nextBtn.disabled = true;
    } else {
        nextBtn.innerHTML = `<span>${state.lang === 'pt' ? "Seguinte" : "Next"}</span> <i data-lucide="chevron-right"></i>`;
        nextBtn.disabled = false;
    }
    lucide.createIcons();

    // Trigger step operations
    executeStepTransitionOperations();
}

function prevStep() {
    if (state.currentStep > 1) {
        navigateToStep(state.currentStep - 1);
    }
}

function nextStep() {
    if (state.currentStep < 6) {
        navigateToStep(state.currentStep + 1);
    }
}

// Toggle Load Inputs Mode
function setImportMode(mode) {
    state.importMode = mode;
    
    const demoBtn = document.getElementById("btn-mode-demo");
    const uploadBtn = document.getElementById("btn-mode-upload");
    const demoPanel = document.getElementById("demo-options");
    const uploadPanel = document.getElementById("upload-options");
    
    if (mode === 'demo') {
        demoBtn.classList.add("active");
        uploadBtn.classList.remove("active");
        demoPanel.classList.add("active");
        uploadPanel.classList.remove("active");
    } else {
        demoBtn.classList.remove("active");
        uploadBtn.classList.add("active");
        demoPanel.classList.remove("active");
        uploadPanel.classList.add("active");
    }
}

// Toggle FEM Mode
function setFemMode(mode) {
    state.femMode = mode;
    
    const synthBtn = document.getElementById("btn-fem-synthetic");
    const uploadBtn = document.getElementById("btn-fem-upload");
    const synthPanel = document.getElementById("fem-synthetic-options");
    const uploadPanel = document.getElementById("fem-upload-options");
    
    if (mode === 'synthetic') {
        synthBtn.classList.add("active");
        uploadBtn.classList.remove("active");
        synthPanel.classList.add("active");
        uploadPanel.classList.remove("active");
        generateSyntheticFemNodes();
    } else {
        synthBtn.classList.remove("active");
        uploadBtn.classList.add("active");
        synthPanel.classList.remove("active");
        uploadPanel.classList.add("active");
    }
}

// Slider Initializations
function initSpecimenSliders() {
    // Sets ranges of crop sliders based on typical ranges
    updateSlidersLabels();
}

function updateCropBounds() {
    state.bounds.xMin = parseFloat(document.getElementById("slider-xmin").value);
    state.bounds.xMax = parseFloat(document.getElementById("slider-xmax").value);
    state.bounds.yMin = parseFloat(document.getElementById("slider-ymin").value);
    state.bounds.yMax = parseFloat(document.getElementById("slider-ymax").value);
    
    updateSlidersLabels();
    
    // Dynamic overlay update on step 2 chart
    if (state.currentStep === 2) {
        drawCropLimitsOnPlot();
    }
}

function updateExclusionBounds() {
    const minVal = parseFloat(document.getElementById("slider-excl-min").value);
    const maxVal = parseFloat(document.getElementById("slider-excl-max").value);
    
    state.bounds.exclMin = minVal === -1 ? -1 : minVal;
    state.bounds.exclMax = maxVal === -1 ? -1 : maxVal;
    
    updateSlidersLabels();
    
    if (state.currentStep === 2) {
        drawCropLimitsOnPlot();
    }
}

// Load Demo Dataset Trigger
function loadDemoDataset() {
    const setType = document.getElementById("demo-dataset").value;
    
    if (setType === "standard") {
        state.bounds.xMin = 0.0;
        state.bounds.xMax = 265.0;
        state.bounds.yMin = 0.0;
        state.bounds.yMax = 45.0;
        
        // Specimen dimensions 265 x 45
        document.getElementById("slider-xmin").max = 280;
        document.getElementById("slider-xmax").max = 280;
        document.getElementById("slider-ymin").max = 60;
        document.getElementById("slider-ymax").max = 60;
        
        document.getElementById("slider-excl-min").max = 280;
        document.getElementById("slider-excl-max").max = 280;
        
        // Sync inputs max constraints
        document.getElementById("input-xmin").max = 280;
        document.getElementById("input-xmax").max = 280;
        document.getElementById("input-ymin").max = 60;
        document.getElementById("input-ymax").max = 60;
        document.getElementById("input-excl-min").max = 280;
        document.getElementById("input-excl-max").max = 280;
    } else {
        state.bounds.xMin = 0.0;
        state.bounds.xMax = 105.0;
        state.bounds.yMin = 0.0;
        state.bounds.yMax = 32.0;
        
        // Specimen dimensions 105 x 32
        document.getElementById("slider-xmin").max = 120;
        document.getElementById("slider-xmax").max = 120;
        document.getElementById("slider-ymin").max = 50;
        document.getElementById("slider-ymax").max = 50;
        
        document.getElementById("slider-excl-min").max = 120;
        document.getElementById("slider-excl-max").max = 120;
        
        // Sync inputs max constraints
        document.getElementById("input-xmin").max = 120;
        document.getElementById("input-xmax").max = 120;
        document.getElementById("input-ymin").max = 50;
        document.getElementById("input-ymax").max = 50;
        document.getElementById("input-excl-min").max = 120;
        document.getElementById("input-excl-max").max = 120;
    }
    
    document.getElementById("slider-xmin").value = state.bounds.xMin;
    document.getElementById("slider-xmax").value = state.bounds.xMax;
    document.getElementById("slider-ymin").value = state.bounds.yMin;
    document.getElementById("slider-ymax").value = state.bounds.yMax;
    document.getElementById("slider-excl-min").value = -1;
    document.getElementById("slider-excl-max").value = -1;
    
    state.bounds.exclMin = -1;
    state.bounds.exclMax = -1;
    
    updateSlidersLabels();
}

async function triggerLoadDemo() {
    showStepLoading(true, "A gerar dados...", "A sintetizar as nuvens de pontos Side A e Side B com ruído scanner...");
    
    const setType = document.getElementById("demo-dataset").value;
    const numPoints = setType === 'standard' ? 1800 : 1200;
    
    const csvA = demoDataGenerator.generateSideA(numPoints);
    const csvB = demoDataGenerator.generateSideB(numPoints);
    
    state.fileTexts.a = csvA;
    state.fileTexts.b = csvB;
    
    // Process Wasm Parsing
    const resA = await pythonEngine.parsePointCloudFile(csvA, 'a');
    const resB = await pythonEngine.parsePointCloudFile(csvB, 'b');
    
    showStepLoading(false);
    
    if (resA.success && resB.success) {
        state.parsedData.a = resA;
        state.parsedData.b = resB;
        
        // Update HUD display
        document.getElementById("hud-points-a").innerText = `${resA.count} pts`;
        document.getElementById("hud-points-b").innerText = `${resB.count} pts`;
        
        // Auto navigate to Step 2
        navigateToStep(2);
    } else {
        alert("Erro na simulação do parsing: " + (resA.error || resB.error));
    }
}

// File Upload Event handler
async function handleFileUpload(side) {
    const fileInput = document.getElementById(`file-${side}`);
    const statusEl = document.getElementById(`status-${side}`);
    const file = fileInput.files[0];
    
    if (!file) return;
    
    state.files[side] = file;
    statusEl.innerText = file.name;
    statusEl.classList.remove("unselected");
    statusEl.classList.add("selected");
    
    showStepLoading(true, "A ler o ficheiro...", "A carregar dados para a memória local...");
    
    const reader = new FileReader();
    reader.onload = async (e) => {
        const text = e.target.result;
        state.fileTexts[side] = text;
        
        const parseRes = await pythonEngine.parsePointCloudFile(text, side);
        showStepLoading(false);
        
        if (parseRes.success) {
            state.parsedData[side] = parseRes;
            document.getElementById(`hud-points-${side}`).innerText = `${parseRes.count} pts`;
            
            // If both loaded, auto go to step 2
            if (state.parsedData.a && state.parsedData.b) {
                // Auto range boundaries dynamically from scanned clouds
                const maxX = Math.max(state.parsedData.a.bounds.x[1], state.parsedData.b.bounds.x[1]);
                const maxY = Math.max(state.parsedData.a.bounds.y[1], state.parsedData.b.bounds.y[1]);
                
                state.bounds.xMax = parseFloat(maxX.toFixed(1));
                state.bounds.yMax = parseFloat(maxY.toFixed(1));
                
                document.getElementById("slider-xmax").max = Math.ceil(maxX + 10);
                document.getElementById("slider-xmax").value = state.bounds.xMax;
                document.getElementById("slider-ymax").max = Math.ceil(maxY + 10);
                document.getElementById("slider-ymax").value = state.bounds.yMax;
                
                // Sync inputs max constraints
                const inputXmax = document.getElementById("input-xmax");
                const inputYmax = document.getElementById("input-ymax");
                if (inputXmax) inputXmax.max = Math.ceil(maxX + 10);
                if (inputYmax) inputYmax.max = Math.ceil(maxY + 10);
                
                updateSlidersLabels();
                navigateToStep(2);
            }
        } else {
            alert(`Erro ao ler Lado ${side.toUpperCase()}: ${parseRes.error}`);
            statusEl.innerText = state.lang === 'pt' ? "Erro" : "Error";
            statusEl.classList.remove("selected");
            statusEl.classList.add("unselected");
        }
    };
    reader.readAsText(file);
}

// FEM Upload Handler
async function handleFemUpload(type) {
    const input = document.getElementById(`file-fem-${type}`);
    const status = document.getElementById(`status-fem-${type}`);
    const file = input.files[0];
    
    if (!file) return;
    
    state.files[`fem${type.charAt(0).toUpperCase() + type.slice(1)}`] = file;
    status.innerText = file.name;
    status.classList.remove("unselected");
    status.classList.add("selected");
    
    const reader = new FileReader();
    reader.onload = async (e) => {
        state.fileTexts[`fem${type.charAt(0).toUpperCase() + type.slice(1)}`] = e.target.result;
        
        // If nodes loaded, we try to run mapping
        if (type === 'nodes') {
            await runFemNodesMapping();
        }
    };
    reader.readAsText(file);
}

async function runFemNodesMapping() {
    const nodesText = state.fileTexts.femNodes;
    const setSelection = state.fileTexts.femSurface || null;
    
    if (!nodesText) return;
    
    showStepLoading(true, "Mapeamento FEM", "A filtrar nós do Abaqus pertencentes à face de corte...");
    const res = await pythonEngine.mapFemNodes(nodesText, setSelection, false);
    showStepLoading(false);
    
    if (res.success) {
        state.femData = res;
        document.getElementById("hud-fem-count").innerText = `${res.count} nos`;
        plotFemMapping();
    } else {
        alert("Erro no mapeamento Abaqus: " + res.error);
    }
}

// Generate Synthetic FEM Mesh
async function generateSyntheticFemNodes() {
    const density = parseInt(document.getElementById("synth-nodes-count").value);
    
    showStepLoading(true, "Malha Sintética", "A instanciar coordenadas estruturadas para o cálculo...");
    const res = await pythonEngine.mapFemNodes("", null, true, density);
    showStepLoading(false);
    
    if (res.success) {
        state.femData = res;
        document.getElementById("hud-fem-count").innerText = `${res.count} nos`;
        
        if (state.currentStep === 4) {
            plotFemMapping();
        }
    }
}

// Step Transition Calculations Manager
async function executeStepTransitionOperations() {
    showPlotLoader(true);
    
    // Manage split layout class on visualizer body
    const visBody = document.querySelector(".visualizer-body");
    const indivContainer = document.getElementById("plotly-individual-container");
    
    if (state.currentStep === 1 || state.currentStep === 2) {
        if (visBody) visBody.classList.add("split-mode");
        if (indivContainer) indivContainer.classList.remove("hidden");
    } else {
        if (visBody) visBody.classList.remove("split-mode");
        if (indivContainer) indivContainer.classList.add("hidden");
    }
    
    setTimeout(async () => {
        try {
            switch(state.currentStep) {
                case 1:
                    renderStep1Plot();
                    break;
                case 2:
                    renderStep2CropPlot();
                    break;
                case 3:
                    await calculateAndPlotSvdAlignment();
                    break;
                case 4:
                    await calculateAndPlotAveragedGrid();
                    break;
                case 5:
                    await calculateAndPlotSplineSmoothing();
                    break;
                case 6:
                    await runStep6ExportsPreparation();
                    break;
            }
            // Force Plotly resize to fit layout updates perfectly
            Plotly.Plots.resize('plotly-container');
            if (state.currentStep === 1 || state.currentStep === 2) {
                Plotly.Plots.resize('plotly-sub-a');
                Plotly.Plots.resize('plotly-sub-b');
            }
        } catch (e) {
            console.error("Erro na transição do passo:", e);
        } finally {
            showPlotLoader(false);
        }
    }, 50);
}

// ==========================================================================
// STEP 1 PLOTS (RAW INPUT DATA PREVIEW)
// ==========================================================================
function renderStep1Plot() {
    if (!state.parsedData.a) return;
    
    const traceA = {
        x: state.parsedData.a.x,
        y: state.parsedData.a.y,
        z: state.parsedData.a.z,
        mode: 'markers',
        marker: { size: 1.5, color: '#00d2ff', opacity: 0.7 },
        type: 'scatter3d',
        name: 'Lado A (Scanned)'
    };
    
    const traceB = {
        x: state.parsedData.b.x,
        y: state.parsedData.b.y,
        z: state.parsedData.b.z,
        mode: 'markers',
        marker: { size: 1.5, color: '#f43f5e', opacity: 0.7 },
        type: 'scatter3d',
        name: 'Lado B (Scanned)'
    };
    
    const layout = getCommon3DLayout(
        state.lang === 'pt' ? 'Nuvens de Pontos Originais' : 'Original Scanned Clouds',
        { x: state.bounds.xMax, y: state.bounds.yMax }
    );
    
    Plotly.newPlot('plotly-container', [traceA, traceB], layout, { responsive: true });
    
    // Subplot A (Top Right)
    const layoutSubA = getCommon3DLayout(
        translations[state.lang]['subplot-a-title'],
        { x: state.bounds.xMax, y: state.bounds.yMax },
        true
    );
    Plotly.newPlot('plotly-sub-a', [traceA], layoutSubA, { responsive: true });
    
    // Subplot B (Bottom Right)
    const layoutSubB = getCommon3DLayout(
        translations[state.lang]['subplot-b-title'],
        { x: state.bounds.xMax, y: state.bounds.yMax },
        true
    );
    Plotly.newPlot('plotly-sub-b', [traceB], layoutSubB, { responsive: true });
}

// ==========================================================================
// STEP 2 PLOTS (INTERACTIVE CROPPING)
// ==========================================================================
function renderStep2CropPlot() {
    const traceA = {
        x: state.parsedData.a.x,
        y: state.parsedData.a.y,
        z: state.parsedData.a.z,
        mode: 'markers',
        marker: { size: 1.5, color: '#00d2ff', opacity: 0.4 },
        type: 'scatter3d',
        name: 'Lado A'
    };
    
    const traceB = {
        x: state.parsedData.b.x,
        y: state.parsedData.b.y,
        z: state.parsedData.b.z,
        mode: 'markers',
        marker: { size: 1.5, color: '#f43f5e', opacity: 0.4 },
        type: 'scatter3d',
        name: 'Lado B'
    };
    
    const cropBox = getCropBoundaryBoxMesh();
    
    const layout = getCommon3DLayout(
        state.lang === 'pt' ? 'Área de Recorte e Exclusões' : 'Interactive Specimen Crop',
        { x: state.bounds.xMax, y: state.bounds.yMax }
    );
    
    Plotly.newPlot('plotly-container', [traceA, traceB, cropBox], layout, { responsive: true });
    
    // Subplot A (Top Right)
    const layoutSubA = getCommon3DLayout(
        translations[state.lang]['subplot-a-title'],
        { x: state.bounds.xMax, y: state.bounds.yMax },
        true
    );
    Plotly.newPlot('plotly-sub-a', [traceA], layoutSubA, { responsive: true });
    
    // Subplot B (Bottom Right)
    const layoutSubB = getCommon3DLayout(
        translations[state.lang]['subplot-b-title'],
        { x: state.bounds.xMax, y: state.bounds.yMax },
        true
    );
    Plotly.newPlot('plotly-sub-b', [traceB], layoutSubB, { responsive: true });
}

function drawCropLimitsOnPlot() {
    const cropBox = getCropBoundaryBoxMesh();
    Plotly.react('plotly-container', [
        {
            x: state.parsedData.a.x,
            y: state.parsedData.a.y,
            z: state.parsedData.a.z,
            mode: 'markers',
            marker: { size: 1.5, color: '#00d2ff', opacity: 0.4 },
            type: 'scatter3d',
            name: 'Lado A'
        },
        {
            x: state.parsedData.b.x,
            y: state.parsedData.b.y,
            z: state.parsedData.b.z,
            mode: 'markers',
            marker: { size: 1.5, color: '#f43f5e', opacity: 0.4 },
            type: 'scatter3d',
            name: 'Lado B'
        },
        cropBox
    ], getCommon3DLayout(
        state.lang === 'pt' ? 'Área de Recorte e Exclusões' : 'Interactive Specimen Crop',
        { x: state.bounds.xMax, y: state.bounds.yMax }
    ));
}

function getCropBoundaryBoxMesh() {
    const x0 = state.bounds.xMin;
    const x1 = state.bounds.xMax;
    const y0 = state.bounds.yMin;
    const y1 = state.bounds.yMax;
    
    // Bounds of scanner Z values
    const minZ = Math.min(state.parsedData.a.bounds.z[0], state.parsedData.b.bounds.z[0]) - 0.5;
    const maxZ = Math.max(state.parsedData.a.bounds.z[1], state.parsedData.b.bounds.z[1]) + 0.5;
    
    // 3D wireframe box
    return {
        x: [x0, x1, x1, x0, x0, x0, x1, x1, x0, x0, x0, x0, x1, x1, x1, x1],
        y: [y0, y0, y1, y1, y0, y0, y0, y1, y1, y0, y1, y1, y1, y1, y0, y0],
        z: [minZ, minZ, minZ, minZ, minZ, maxZ, maxZ, maxZ, maxZ, maxZ, maxZ, minZ, minZ, maxZ, maxZ, minZ],
        mode: 'lines',
        line: { color: '#10b981', width: 3.5 },
        type: 'scatter3d',
        name: 'Limites de Modelação'
    };
}

// ==========================================================================
// STEP 3 PLOTS (SVD LEVELED PLANES)
// ==========================================================================
async function calculateAndPlotSvdAlignment() {
    showPlotLoader(true);
    
    // Compute SVD in Pyodide
    const resA = await pythonEngine.alignFace(
        'a', 
        state.bounds.xMin, state.bounds.xMax, 
        state.bounds.yMin, state.bounds.yMax,
        state.bounds.exclMin, state.bounds.exclMax,
        true // Face A is mirrored
    );
    
    const resB = await pythonEngine.alignFace(
        'b', 
        state.bounds.xMin, state.bounds.xMax, 
        state.bounds.yMin, state.bounds.yMax,
        state.bounds.exclMin, state.bounds.exclMax,
        false // Face B is not mirrored
    );
    
    showPlotLoader(false);
    
    if (resA.success && resB.success) {
        state.alignedData.a = resA;
        state.alignedData.b = resB;
        
        // Update Stats HUD in control panel
        document.getElementById("svd-centroid").innerText = `[${resA.centroid[0].toFixed(1)}, ${resA.centroid[1].toFixed(1)}, ${resA.centroid[2].toFixed(2)}]`;
        document.getElementById("svd-plane-eq").innerText = resA.equation;
        document.getElementById("svd-normal").innerText = `[${resA.normal[0].toFixed(2)}, ${resA.normal[1].toFixed(2)}, ${resA.normal[2].toFixed(2)}]`;
        
        // Render 3D side-by-side leveled points
        renderStep3Plots(resA, resB);
    } else {
        alert("Falha no alinhamento: " + (resA.error || resB.error));
    }
}

function renderStep3Plots(resA, resB) {
    const traceA = {
        x: resA.x,
        y: resA.y,
        z: resA.zLeveled,
        mode: 'markers',
        marker: { 
            size: 2, 
            color: resA.zLeveled, 
            colorscale: 'Jet', 
            opacity: 0.8,
            showscale: false
        },
        type: 'scatter3d',
        name: 'Lado A (Leveled)'
    };
    
    const traceB = {
        x: resB.x,
        y: resB.y,
        z: resB.zLeveled,
        mode: 'markers',
        marker: { 
            size: 2, 
            color: resB.zLeveled, 
            colorscale: 'Jet', 
            opacity: 0.8,
            showscale: true,
            colorbar: {
                title: 'Relaxamento [mm]',
                x: 1.05,
                thickness: 15,
                tickfont: { color: 'white' },
                titlefont: { color: 'white' }
            }
        },
        type: 'scatter3d',
        name: 'Lado B (Leveled)'
    };
    
    // Draw perfect horizontal reference plane Z=0
    const xRange = np_linspace(state.bounds.xMin, state.bounds.xMax, 10);
    const yRange = np_linspace(state.bounds.yMin, state.bounds.yMax, 10);
    const zZeros = Array(10).fill().map(() => Array(10).fill(0));
    
    const refPlane = {
        x: xRange,
        y: yRange,
        z: zZeros,
        type: 'surface',
        opacity: 0.35,
        colorscale: [[0, '#ffffff'], [1, '#ffffff']],
        showscale: false,
        name: 'Plano Z=0'
    };

    const layout = getCommon3DLayout(
        state.lang === 'pt' ? 'Dados Nivelados (SVD Plano de Referência)' : 'Leveled Specimen Clouds (Z=0 Reference)',
        { x: state.bounds.xMax, y: state.bounds.yMax }
    );
    
    Plotly.newPlot('plotly-container', [traceA, traceB, refPlane], layout, { responsive: true });
}

// Helper to simulate linspace in JS
function np_linspace(start, end, num) {
    const arr = [];
    const step = (end - start) / (num - 1);
    for (let i = 0; i < num; i++) {
        arr.push(start + (step * i));
    }
    return arr;
}

// ==========================================================================
// STEP 4 PLOTS (AVERAGED INTERPOLATION MESH)
// ==========================================================================
async function calculateAndPlotAveragedGrid() {
    showPlotLoader(true);
    
    // Calls grid interpolation in Wasm scipy
    const res = await pythonEngine.interpolateAverages(
        state.bounds.xMin, state.bounds.xMax,
        state.bounds.yMin, state.bounds.yMax
    );
    
    showPlotLoader(false);
    
    if (res.success) {
        state.gridData = res;
        
        // Map FE nodes if synth active
        if (state.femMode === 'synthetic') {
            await generateSyntheticFemNodes();
        } else {
            plotAveragedGrid();
        }
    } else {
        alert("Erro na malha de interpolação: " + res.error);
    }
}

function plotAveragedGrid() {
    const res = state.gridData;
    
    // Render 3D Surface of averaged data
    const surfaceTrace = {
        x: res.xGrid,
        y: res.yGrid,
        z: res.zFilled,
        type: 'surface',
        colorscale: 'Jet',
        showscale: true,
        colorbar: {
            title: 'Média [mm]',
            x: 1.05,
            thickness: 15,
            tickfont: { color: 'white' }
        }
    };
    
    const layout = getCommon3DLayout(
        state.lang === 'pt' ? 'Superfície Média da Face Cortada' : 'Averaged Contour Surface',
        { x: state.bounds.xMax, y: state.bounds.yMax }
    );
    
    Plotly.newPlot('plotly-container', [surfaceTrace], layout, { responsive: true });
}

function plotFemMapping() {
    const gridRes = state.gridData;
    const femRes = state.femData;
    
    const surfaceTrace = {
        x: gridRes.xGrid,
        y: gridRes.yGrid,
        z: gridRes.zFilled,
        type: 'surface',
        opacity: 0.5,
        colorscale: 'Jet',
        showscale: false
    };
    
    const nodesTrace = {
        x: femRes.x,
        y: femRes.z, // Z maps to Y
        z: Array(femRes.x.length).fill(0), // Set at Z=0 for reference
        mode: 'markers',
        marker: { size: 2.5, color: '#10b981', opacity: 0.9 },
        type: 'scatter3d',
        name: 'Abaqus Nodes Set'
    };
    
    const layout = getCommon3DLayout(
        state.lang === 'pt' ? 'Mapeamento de Nós Abaqus' : 'Abaqus Surface Nodes Alignment',
        { x: state.bounds.xMax, y: state.bounds.yMax }
    );
    
    Plotly.newPlot('plotly-container', [surfaceTrace, nodesTrace], layout, { responsive: true });
}

// ==========================================================================
// STEP 5 PLOTS (REAL-TIME B-SPLINE SMOOTHING)
// ==========================================================================
function updateSplineParameters() {
    state.splineParams.s = parseFloat(document.getElementById("slider-spline-s").value);
    state.splineParams.k = parseInt(document.getElementById("slider-spline-k").value);
    
    updateSlidersLabels();
    
    // Trigger recalculation in background
    calculateAndPlotSplineSmoothing();
}

async function calculateAndPlotSplineSmoothing() {
    // We don't block the UI with full-screen loader to keep sliders responsive!
    // Simply show the local spinner in the plot container
    showPlotLocalSpinner(true);
    
    const res = await pythonEngine.calculateSpline(
        state.splineParams.s,
        state.splineParams.k
    );
    
    showPlotLocalSpinner(false);
    
    if (res.success) {
        state.splineData = res;
        
        // Update circular GOF Gauge
        updateGofGauge(res.gof);
        
        // Render 3D Surface
        plotSplineSmoothedSurface(res);
    } else {
        console.error("Erro na interpolação B-Spline (SciPy):", res.error);
        alert(state.lang === 'pt' ? 
            "Erro de Suavização B-Spline: " + res.error + "\n\nSugestão: Aumente o Fator de Suavização (s) ou reduza o Grau (k) para ajudar a convergência do algoritmo dfitpack." : 
            "B-Spline Smoothing Error: " + res.error + "\n\nSuggestion: Increase the Smoothing Factor (s) or reduce the Degree (k) to help the dfitpack algorithm converge.");
    }
}

function updateGofGauge(gof) {
    const gofPercent = Math.max(0.0, Math.min(100.0, gof * 100.0));
    
    const ring = document.getElementById("gof-value-ring");
    const text = document.getElementById("gof-value-text");
    
    if (ring && text) {
        // SVG circumference is 100 (dasharray)
        ring.setAttribute("stroke-dasharray", `${gofPercent.toFixed(1)}, 100`);
        text.innerText = `${gofPercent.toFixed(1)}%`;
        
        // Adaptive coloring
        if (gofPercent > 99.8 || gofPercent < 95.0) {
            ring.style.stroke = "var(--color-orange)";
        } else {
            ring.style.stroke = "var(--color-cyan)";
        }
    }
}

function plotSplineSmoothedSurface(res) {
    const gridRes = state.gridData;
    
    // Trace 1: Colorful B-Spline Smoothed Mesh Surface
    const smoothedTrace = {
        x: gridRes.xGrid,
        y: gridRes.yGrid,
        z: res.zSmooth,
        type: 'surface',
        colorscale: 'Jet',
        showscale: true,
        colorbar: {
            title: 'Spline [mm]',
            x: 1.05,
            thickness: 15,
            tickfont: { color: 'white' },
            titlefont: { color: 'white' }
        },
        name: state.lang === 'pt' ? 'Superfície Suavizada' : 'Smoothed Spline'
    };
    
    // Trace 2: Downsampled Raw Averaged Measured Points (Unsmoothed Scatter Overlay)
    const scatterX = [];
    const scatterY = [];
    const scatterZ = [];
    
    const xGrid = gridRes.xGrid;
    const yGrid = gridRes.yGrid;
    const zAvg = gridRes.zAverage; // The original averaged grid containing nan noise
    
    // Downsample step (stepX=3, stepY=2) yields ~1,500 points (buttery-smooth WebGL rotation)
    const stepX = 3;
    const stepY = 2;
    
    for (let r = 0; r < yGrid.length; r += stepY) {
        for (let c = 0; c < xGrid.length; c += stepX) {
            const val = zAvg[r][c];
            if (val !== null && !isNaN(val)) {
                scatterX.push(xGrid[c]);
                scatterY.push(yGrid[r]);
                scatterZ.push(val);
            }
        }
    }
    
    const rawScatterTrace = {
        x: scatterX,
        y: scatterY,
        z: scatterZ,
        mode: 'markers',
        marker: { 
            size: 2, 
            color: '#cbd5e1', // Light slate gray/white
            opacity: 0.65
        },
        type: 'scatter3d',
        name: state.lang === 'pt' ? 'Média Medida (Dados Brutos)' : 'Measured Average (Raw Data)'
    };
    
    const layout = getCommon3DLayout(
        state.lang === 'pt' ? 'Modelo de Superfície Suavizada (B-Spline)' : 'Cubic B-Spline Smoothed Surface',
        { x: state.bounds.xMax, y: state.bounds.yMax }
    );
    
    Plotly.newPlot('plotly-container', [smoothedTrace, rawScatterTrace], layout, { responsive: true });
    
    // Also update secondary residuals chart in Tab 2
    renderStep5Residuals(gridRes, res);
}

function renderStep5Residuals(gridRes, res) {
    // Calculates visual deviation surface: average - smooth
    const Z_avg = gridRes.zFilled;
    const Z_smooth = res.zSmooth;
    
    const Z_residuals = [];
    for (let r = 0; r < Z_avg.length; r++) {
        const row = [];
        for (let c = 0; c < Z_avg[0].length; c++) {
            row.push(Z_avg[r][c] - Z_smooth[r][c]);
        }
        Z_residuals.push(row);
    }
    
    const residualsTrace = {
        x: gridRes.xGrid,
        y: gridRes.yGrid,
        z: Z_residuals,
        type: 'surface',
        colorscale: 'RdBu', // Red-white-blue to easily visualize positive/negative deviations
        showscale: true,
        colorbar: {
            title: 'Erros [mm]',
            x: 1.05,
            thickness: 15,
            tickfont: { color: 'white' }
        }
    };
    
    const layout = getCommon3DLayout(
        state.lang === 'pt' ? 'Resíduos de Suavização (Dados Médios - Spline)' : 'Fit Residuals (Mean Surface - Spline)',
        { x: state.bounds.xMax, y: state.bounds.yMax }
    );
    
    Plotly.newPlot('plotly-container-sec', [residualsTrace], layout, { responsive: true });
}

// Chart Tab Switcher (Interactive 3D Model vs Fit Deviations)
function setActiveChartTab(tab) {
    const mainTab = document.getElementById("tab-chart-main");
    const secTab = document.getElementById("tab-chart-secondary");
    const mainCont = document.getElementById("plotly-container");
    const secCont = document.getElementById("plotly-container-sec");
    
    if (tab === 'main') {
        mainTab.classList.add("active");
        secTab.classList.remove("active");
        mainCont.classList.remove("hidden");
        secCont.classList.add("hidden");
    } else {
        mainTab.classList.remove("active");
        secTab.classList.add("active");
        mainCont.classList.add("hidden");
        secCont.classList.remove("hidden");
        Plotly.Plots.resize('plotly-container-sec');
    }
}

// ==========================================================================
// STEP 6: RESULTS & EXPORTS GENERATOR
// ==========================================================================
async function runStep6ExportsPreparation() {
    showPlotLoader(true);
    
    // Evaluate displacements on FEM nodes
    const res = await pythonEngine.generateAbaqusInp();
    showPlotLoader(false);
    
    if (res.success) {
        state.displacementData = res;
        
        // Render nodes set colored by final displacement
        plotFinalAbaqusDisplacements(res);
    } else {
        alert("Erro no mapeamento final dos nós: " + res.error);
    }
}

function plotFinalAbaqusDisplacements(res) {
    const femRes = state.femData;
    
    // Extracted displacement array
    const dispList = [];
    const lines = res.fileContent.split('\n');
    for (let i = 1; i < lines.length; i++) {
        const ln = lines[i].trim();
        if (!ln) continue;
        const pts = ln.split(',');
        if (pts.length >= 4) {
            dispList.push(parseFloat(pts[3]));
        }
    }
    
    const nodesTrace = {
        x: femRes.x,
        y: femRes.z, // Z -> Y
        z: dispList,
        mode: 'markers',
        marker: { 
            size: 3, 
            color: dispList, 
            colorscale: 'Jet', 
            opacity: 0.95,
            showscale: true,
            colorbar: {
                title: 'Desloc. [mm]',
                x: 1.05,
                thickness: 15,
                tickfont: { color: 'white' }
            }
        },
        type: 'scatter3d',
        name: 'Prescribed Node BCs'
    };
    
    const layout = getCommon3DLayout(
        state.lang === 'pt' ? 'Condições de Fronteira no Abaqus (u2)' : 'Prescribed Displacements on Abaqus Mesh (u2)',
        { x: state.bounds.xMax, y: state.bounds.yMax }
    );
    
    Plotly.newPlot('plotly-container', [nodesTrace], layout, { responsive: true });
}

// File Downloader helpers
function downloadAbaqusBoundaryFile() {
    if (!state.displacementData) return;
    
    const content = state.displacementData.fileContent;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "displacement.inp";
    link.click();
}

function downloadProcessReport() {
    if (!state.displacementData) return;
    
    const timeNow = new Date().toLocaleString();
    const isPT = state.lang === 'pt';
    
    const centroid = state.alignedData.a.centroid;
    const normal = state.alignedData.a.normal;
    
    let report = [];
    if (isPT) {
        report = [
            "=========================================================",
            "        RELATÓRIO DE PRÉ-PROCESSAMENTO (CONTOUR METHOD)  ",
            "=========================================================",
            ` Data de processamento : ${timeNow}`,
            ` Plataforma            : ContourStress Web (Pyodide Wasm)`,
            "=========================================================\n",
            "1. PARÂMETROS DE AJUSTE E SUAVIZAÇÃO",
            "---------------------------------------------------------",
            ` - Fator de Suavização (s)  : ${state.splineParams.s.toFixed(4)}`,
            ` - Grau do Polinómio (k)    : ${state.splineParams.k}`,
            ` - Qualidade do Ajuste (GOF): ${(state.splineData.gof * 100.0).toFixed(3)}%\n`,
            "2. METADADOS DAS NUVENS DE PONTOS",
            "---------------------------------------------------------",
            ` - Lado A original: ${state.parsedData.a.count} pontos`,
            ` - Lado B original: ${state.parsedData.b.count} pontos`,
            ` - Total nós FEM  : ${state.displacementData.count} nós mapped`,
            ` - Centróide (A)  : [${centroid[0].toFixed(2)}, ${centroid[1].toFixed(2)}, ${centroid[2].toFixed(2)}] mm`,
            ` - Vetor Normal   : [${normal[0].toFixed(3)}, ${normal[1].toFixed(3)}, ${normal[2].toFixed(3)}]\n`,
            "3. LIMITES DE MODELAÇÃO APLICADOS (CORTE)",
            "---------------------------------------------------------",
            ` - Limites de Largura X    : [${state.bounds.xMin.toFixed(1)}, ${state.bounds.xMax.toFixed(1)}] mm`,
            ` - Limites de Espessura Y  : [${state.bounds.yMin.toFixed(1)}, ${state.bounds.yMax.toFixed(1)}] mm`,
            ` - Zonas de Exclusão (X)   : ${state.bounds.exclMin === -1 ? 'Nenhuma' : `[${state.bounds.exclMin.toFixed(1)}, ${state.bounds.exclMax.toFixed(1)}] mm`}\n`,
            "4. RESULTADOS DE DESLOCAMENTO APLICADOS NO ABAQUS",
            "---------------------------------------------------------",
            ` - Deslocamento u2 Mínimo  : ${state.displacementData.dispMin.toFixed(6)} mm`,
            ` - Deslocamento u2 Máximo  : ${state.displacementData.dispMax.toFixed(6)} mm`,
            "========================================================="
        ];
    } else {
        report = [
            "=========================================================",
            "        CONTOUR METHOD PREPROCESSING REPORT (SUMMARY)    ",
            "=========================================================",
            ` Processing Date       : ${timeNow}`,
            ` Platform              : ContourStress Web (Pyodide Wasm)`,
            "=========================================================\n",
            "1. FIT & SMOOTHING PARAMETERS",
            "---------------------------------------------------------",
            ` - Smoothing Factor (s)    : ${state.splineParams.s.toFixed(4)}`,
            ` - Polynomial Degree (k)   : ${state.splineParams.k}`,
            ` - Goodness-of-Fit (GOF)   : ${(state.splineData.gof * 100.0).toFixed(3)}%\n`,
            "2. POINT CLOUDS METADATA",
            "---------------------------------------------------------",
            ` - Raw Points Side A       : ${state.parsedData.a.count} pts`,
            ` - Raw Points Side B       : ${state.parsedData.b.count} pts`,
            ` - Mapped FE Surface Nodes : ${state.displacementData.count} nodes`,
            ` - Centroid Side A         : [${centroid[0].toFixed(2)}, ${centroid[1].toFixed(2)}, ${centroid[2].toFixed(2)}] mm`,
            ` - Plane Normal Vector     : [${normal[0].toFixed(3)}, ${normal[1].toFixed(3)}, ${normal[2].toFixed(3)}]\n`,
            "3. SPATIAL GEOMETRICAL CROP LIMITS",
            "---------------------------------------------------------",
            ` - Width Crop Range X      : [${state.bounds.xMin.toFixed(1)}, ${state.bounds.xMax.toFixed(1)}] mm`,
            ` - Thickness Crop Range Y  : [${state.bounds.yMin.toFixed(1)}, ${state.bounds.yMax.toFixed(1)}] mm`,
            ` - Excluded Bounds (X)     : ${state.bounds.exclMin === -1 ? 'None' : `[${state.bounds.exclMin.toFixed(1)}, ${state.bounds.exclMax.toFixed(1)}] mm`}\n`,
            "4. PRESCRIBED FINITE ELEMENT BOUNDARY DISPLACEMENTS",
            "---------------------------------------------------------",
            ` - Minimum Displacement u2 : ${state.displacementData.dispMin.toFixed(6)} mm`,
            ` - Maximum Displacement u2 : ${state.displacementData.dispMax.toFixed(6)} mm`,
            "========================================================="
        ];
    }
    
    const content = report.join("\n");
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "process_summary.txt";
    link.click();
}

function exportPlotsImages() {
    // Directly calls Plotly's static PNG export stream
    Plotly.downloadImage('plotly-container', {
        format: 'png',
        width: 1200,
        height: 800,
        filename: `contour_surface_plot`
    });
}

// ==========================================================================
// COMMON RENDER / HUD HELPERS
// ==========================================================================
function getCommon3DLayout(title, limits, isSub = false) {
    return {
        title: {
            text: title,
            font: { family: 'Outfit', size: isSub ? 12 : 16, color: '#f1f5f9' },
            x: 0.05
        },
        paper_bgcolor: 'transparent',
        plot_bgcolor: 'transparent',
        margin: isSub ? { l: 0, r: 0, b: 0, t: 25 } : { l: 0, r: 0, b: 0, t: 40 },
        scene: {
            xaxis: {
                title: 'X [mm]',
                gridcolor: '#1f293d',
                zerolinecolor: '#334155',
                backgroundcolor: '#03060c',
                showbackground: true,
                tickfont: { color: '#94a3b8', size: isSub ? 8 : 10 },
                titlefont: { color: '#f1f5f9', size: isSub ? 10 : 12 }
            },
            yaxis: {
                title: 'Y [mm]',
                gridcolor: '#1f293d',
                zerolinecolor: '#334155',
                backgroundcolor: '#03060c',
                showbackground: true,
                tickfont: { color: '#94a3b8', size: isSub ? 8 : 10 },
                titlefont: { color: '#f1f5f9', size: isSub ? 10 : 12 }
            },
            zaxis: {
                title: 'Z [mm]',
                gridcolor: '#1f293d',
                zerolinecolor: '#334155',
                backgroundcolor: '#03060c',
                showbackground: true,
                tickfont: { color: '#94a3b8', size: isSub ? 8 : 10 },
                titlefont: { color: '#f1f5f9', size: isSub ? 10 : 12 }
            },
            camera: {
                eye: { x: 1.25, y: 1.25, z: 1.25 }
            },
            aspectratio: { x: 1.5, y: 0.6, z: 0.4 } // Aspect ratio matches narrow specimen
        },
        showlegend: false
    };
}

function reset3DCamera() {
    const mainCont = document.getElementById("plotly-container");
    const secCont = document.getElementById("plotly-container-sec");
    
    const update = {
        'scene.camera.eye': { x: 1.25, y: 1.25, z: 1.25 }
    };
    
    if (!mainCont.classList.contains("hidden")) {
        Plotly.relayout('plotly-container', update);
        if (state.currentStep === 1 || state.currentStep === 2) {
            Plotly.relayout('plotly-sub-a', update);
            Plotly.relayout('plotly-sub-b', update);
        }
    } else {
        Plotly.relayout('plotly-container-sec', update);
    }
}

// UI State / Loading Banners
function showStepLoading(show, title = "", status = "") {
    const el = document.getElementById("loading-overlay");
    if (show) {
        document.getElementById("loading-title").innerText = title;
        document.getElementById("loading-status").innerText = status;
        el.classList.remove("hidden");
    } else {
        el.classList.add("hidden");
    }
}

function showPlotLoader(show) {
    const loader = document.getElementById("plot-loader");
    if (show) {
        loader.classList.remove("hidden");
    } else {
        loader.classList.add("hidden");
    }
}

function showPlotLocalSpinner(show) {
    // Shows lightweight spinner in HUD corner or visual overlay
    const loader = document.getElementById("plot-loader");
    const statusText = document.getElementById("processing-math");
    if (show) {
        if (statusText) statusText.innerText = state.lang === 'pt' ? "A suavizar spline..." : "Smoothing spline...";
        if (loader) {
            loader.classList.remove("hidden");
            loader.style.background = "rgba(3, 6, 12, 0.2)"; // Semi-transparent
        }
    } else {
        if (loader) {
            loader.classList.add("hidden");
            loader.style.background = "rgba(3, 6, 12, 0.7)";
        }
        if (statusText) statusText.innerText = state.lang === 'pt' ? "A processar geometria..." : "Processing geometry...";
    }
}

function updateActiveStepDisplays() {
    // Handlers to re-trigger current step configurations (e.g. stats table labels)
    if (state.currentStep === 1 && state.parsedData.a) {
        renderStep1Plot();
    } else if (state.currentStep === 2 && state.parsedData.a) {
        renderStep2CropPlot();
    } else if (state.currentStep === 3 && state.alignedData.a) {
        document.getElementById("svd-plane-eq").innerText = state.alignedData.a.equation;
    }
}
