let miGrafica;
let anyActual = 2026;

// Dades base per al càlcul
const DADES = { elec: 8542.1, aigua: 134, paper: 25, neteja: 35 };
const COEF_MENSUALS = [1.4, 1.3, 1.1, 0.9, 0.8, 0.7, 0.4, 0.4, 1.0, 1.1, 1.2, 1.5];

function canviarAny(any) {
    anyActual = any;
    document.querySelectorAll('.year-nav button').forEach(b => b.classList.remove('active'));
    document.getElementById('btn' + any).classList.add('active');
    actualitzarTot();
}

function actualitzarTot() {
    // Reducció per evolució temporal (RA6)
    let factorAny = anyActual === 2026 ? 1 : (anyActual === 2027 ? 0.88 : 0.75);
    
    // Factors del simulador (Basats en image_7c05cf.png)
    let fE = (document.getElementById('solar').checked ? 0.85 : 1) * (document.getElementById('led').checked ? 0.90 : 1) *
             (document.getElementById('virtual').checked ? 0.78 : 1) *
             (document.getElementById('clima').checked ? 0.88 : 1);
             
    let fA = (document.getElementById('iot').checked ? 0.90 : 1) * (document.getElementById('aeradors').checked ? 0.85 : 1);
             
    let fM = (document.getElementById('paper').checked ? 0.70 : 1) * (document.getElementById('refurbished').checked ? 0.90 : 1);

    // Càlcul dels 8 indicadors (Anual vs Curs Set-Jun)
    const res = {
        eA: DADES.elec * 12 * factorAny * fE, eC: DADES.elec * 10 * factorAny * fE,
        aA: DADES.aigua * 12 * factorAny * fA, aC: DADES.aigua * 10 * factorAny * fA,
        pA: DADES.paper * 12 * factorAny * fM, pC: DADES.paper * 10 * factorAny * fM,
        nA: DADES.neteja * 12 * factorAny * fM, nC: DADES.neteja * 10 * factorAny * fM
    };

    // Actualitzar Grid de Càlculs
    document.getElementById('gridCalculs').innerHTML = `
        <div class="stat-card"><span>Elec Anual</span><strong>${res.eA.toFixed(0)} kWh</strong></div>
        <div class="stat-card highlight"><span>Elec Curs</span><strong>${res.eC.toFixed(0)} kWh</strong></div>
        <div class="stat-card"><span>Aigua Anual</span><strong>${res.aA.toFixed(1)} m³</strong></div>
        <div class="stat-card highlight"><span>Aigua Curs</span><strong>${res.aC.toFixed(1)} m³</strong></div>
        <div class="stat-card"><span>Paper Anual</span><strong>${res.pA.toFixed(0)} u.</strong></div>
        <div class="stat-card highlight"><span>Paper Curs</span><strong>${res.pC.toFixed(0)} u.</strong></div>
        <div class="stat-card"><span>Neteja Anual</span><strong>${res.nA.toFixed(0)} L</strong></div>
        <div class="stat-card highlight"><span>Neteja Curs</span><strong>${res.nC.toFixed(0)} L</strong></div>
    `;

    // Càlcul d'estalvi global i ROI (Innovació)
    let estalviGlobal = Math.round((1 - (factorAny * fE * fA * fM)) * 100);
    document.getElementById('valPct').innerText = estalviGlobal + "%";
    
    const kwhEstalviats = (DADES.elec * 12) * (estalviGlobal / 100);
    document.getElementById('roiEuro').innerText = (kwhEstalviats * 0.22).toFixed(2) + " €";
    document.getElementById('co2Saved').innerText = (kwhEstalviats * 0.33).toFixed(1) + " kg";
    document.getElementById('treesPlanted').innerText = Math.floor(kwhEstalviats / 15);

    updateChart(fE * factorAny);
}

function updateChart(f) {
    const ctx = document.getElementById('graficaMensual').getContext('2d');
    if (miGrafica) miGrafica.destroy();
    miGrafica = new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Gen','Feb','Mar','Abr','Mai','Jun','Jul','Ago','Set','Oct','Nov','Des'],
            datasets: [{
                label: 'Previsió Consum Energètic (kWh)',
                data: COEF_MENSUALS.map(c => c * DADES.elec * f),
                borderColor: '#2563eb', backgroundColor: 'rgba(37, 99, 235, 0.1)',
                fill: true, tension: 0.4, borderWidth: 3
            }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}
window.onload = actualitzarTot;