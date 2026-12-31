// ========================================
// DEHYDRATION ENGINE UI (v2.0)
// ========================================
// Handles all UI interactions, event binding, and DOM manipulation
// for the Universal Dehydration Science Engine.

import { CONSTANTS, Physics } from './dehydration-engine-math.js';
import { 
    MATRIX_CLASSES, AW_ESTIMATION_TABLES, RR_BENCHMARKS, 
    DEFECT_DIAGNOSIS, MOUTHFEEL_DIAGNOSIS, MICROBIAL_THRESHOLDS, 
    HAZARD_MAP, CCP_VALIDATORS, HYGIENE_SOPS 
} from './dehydration-engine-data.js';

const root = document.getElementById('dehydration-engine');

// ========================================
// 1. STATE MANAGEMENT (Auto-Save / Load)
// ========================================

function savePlannerState() {
    const state = {
        matrixClass: root.querySelector('#matrixClass')?.value,
        customCropName: root.querySelector('#customCropName')?.value,
        initialWeight: root.querySelector('#initialWeight')?.value,
        mcInit: root.querySelector('#mcInit')?.value,
        mcFinal: root.querySelector('#mcFinal')?.value,
        mcEq: root.querySelector('#mcEq')?.value,
        sliceThickness: root.querySelector('#sliceThickness')?.value,
        enzymeGate: root.querySelector('#enzymeGate')?.value,
        hasExhaustControl: root.querySelector('#hasExhaustControl')?.checked,
        numPhases: root.querySelector('#numPhases')?.value
    };
    localStorage.setItem('dehydration_planner_state', JSON.stringify(state));
}

function loadPlannerState() {
    const saved = localStorage.getItem('dehydration_planner_state');
    if (!saved) return;
    
    try {
        const state = JSON.parse(saved);
        if (state.matrixClass) root.querySelector('#matrixClass').value = state.matrixClass;
        if (state.customCropName) root.querySelector('#customCropName').value = state.customCropName;
        if (state.initialWeight) root.querySelector('#initialWeight').value = state.initialWeight;
        if (state.mcInit) root.querySelector('#mcInit').value = state.mcInit;
        if (state.mcFinal) root.querySelector('#mcFinal').value = state.mcFinal;
        if (state.mcEq) root.querySelector('#mcEq').value = state.mcEq;
        if (state.sliceThickness) root.querySelector('#sliceThickness').value = state.sliceThickness;
        if (state.enzymeGate) root.querySelector('#enzymeGate').value = state.enzymeGate;
        if (state.hasExhaustControl !== undefined) root.querySelector('#hasExhaustControl').checked = state.hasExhaustControl;
        if (state.numPhases) root.querySelector('#numPhases').value = state.numPhases;
        
        // Trigger change events to update UI
        root.querySelector('#matrixClass').dispatchEvent(new Event('change'));
        root.querySelector('#numPhases').dispatchEvent(new Event('change'));
        root.querySelector('#hasExhaustControl').dispatchEvent(new Event('change'));
    } catch (e) {
        console.error("Failed to load planner state", e);
    }
}

function loadExampleData() {
    root.querySelector('#matrixClass').value = "1";
    root.querySelector('#customCropName').value = "Alphonso Mango";
    root.querySelector('#initialWeight').value = "10";
    root.querySelector('#mcInit').value = "85";
    root.querySelector('#mcFinal').value = "15";
    root.querySelector('#mcEq').value = "3.5";
    root.querySelector('#sliceThickness').value = "5";
    root.querySelector('#enzymeGate').value = "yes";
    root.querySelector('#hasExhaustControl').checked = true;
    root.querySelector('#numPhases').value = "2";

    root.querySelector('#matrixClass').dispatchEvent(new Event('change'));
    root.querySelector('#numPhases').dispatchEvent(new Event('change'));
    root.querySelector('#hasExhaustControl').dispatchEvent(new Event('change'));
    
    showToast("💡 Example data loaded! Click 'Simulate & Validate' to see the results.");
    savePlannerState();
}

// ========================================
// 2. INITIALIZATION & UI BINDING
// ========================================

export function initDehydrationEngine() {
    if (!root) {
        console.error('Dehydration Engine: #dehydration-engine container not found.');
        return;
    }
    
    populateMatrixDropdown();
    loadPlannerState();
    bindTabSwitching();
    bindExhaustToggle();
    bindPhaseBuilder();
    bindCalculationButtons();
    renderPhaseInputs();
    renderBatchLogList();
}

function populateMatrixDropdown() {
    const select = root.querySelector('#matrixClass');
    if (!select) return;
    
    select.innerHTML = '';
    for (const [key, value] of Object.entries(MATRIX_CLASSES)) {
        const option = document.createElement('option');
        option.value = key;
        option.textContent = `Class ${key}: ${value.name} (${value.examples.substring(0, 80)}...)`;
        select.appendChild(option);
    }
    
    select.addEventListener('change', () => {
        const matrix = MATRIX_CLASSES[select.value];
        if (!matrix) return;
        
        const mcInit = root.querySelector('#mcInit');
        const mcInitVal = root.querySelector('#mcInitVal');
        const mcFinal = root.querySelector('#mcFinal');
        const mcFinalVal = root.querySelector('#mcFinalVal');
        const mcEq = root.querySelector('#mcEq');
        const mcFinalHint = root.querySelector('#mcFinalHint');
        
        if (mcInit) mcInit.value = matrix.defaultMC;
        if (mcInitVal) mcInitVal.textContent = matrix.defaultMC + '%';
        if (mcFinal) mcFinal.value = matrix.smc_max - 2;
        if (mcFinalVal) mcFinalVal.textContent = (matrix.smc_max - 2) + '%';
        if (mcEq) mcEq.value = matrix.eq_mc_wb;
        if (mcFinalHint) mcFinalHint.textContent = `Safe storage for this category requires ≤ ${matrix.smc_max}% WB.`;
    });
}

function bindTabSwitching() {
    root.querySelectorAll('.tool-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            root.querySelectorAll('.tool-tab').forEach(t => t.classList.remove('active'));
            root.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            const targetId = tab.getAttribute('data-tab');
            const panel = root.querySelector(`#panel-${targetId}`);
            if (panel) panel.classList.add('active');
        });
    });
}

function bindExhaustToggle() {
    const exhaustControl = root.querySelector('#hasExhaustControl');
    const phaseBuilder = root.querySelector('#phaseBuilder');
    if (exhaustControl && phaseBuilder) {
        exhaustControl.addEventListener('change', (e) => {
            phaseBuilder.style.display = e.target.checked ? 'block' : 'none';
        });
    }
}

function bindPhaseBuilder() {
    const numPhasesSelect = root.querySelector('#numPhases');
    if (numPhasesSelect) {
        numPhasesSelect.addEventListener('change', renderPhaseInputs);
    }
}

function bindCalculationButtons() {
    // Tab 1: Process Planner
    const calcBtn = root.querySelector('#calcKineticsBtn');
    if (calcBtn) calcBtn.addEventListener('click', runCalculation);

    // Tab 2: Environment
    const envBtn = root.querySelector('#calcEnvBtn');
    if (envBtn) envBtn.addEventListener('click', runEnvironmentCalculation);

    // Tab 3: Quality & Sensory
    const defectBtn = root.querySelector('#calcDefectBtn');
    if (defectBtn) defectBtn.addEventListener('click', runDefectDiagnosis);

    const awMethodSelect = root.querySelector('#awMethod');
    if (awMethodSelect) {
        awMethodSelect.addEventListener('change', () => {
            const method = awMethodSelect.value;
            const analyzerInput = root.querySelector('#awAnalyzerInput');
            const directInput = root.querySelector('#awDirectInput');
            if (analyzerInput) analyzerInput.style.display = method === 'analyzer' ? 'block' : 'none';
            if (directInput) directInput.style.display = method === 'direct' ? 'block' : 'none';
            const awResult = root.querySelector('#awResult');
            if (awResult) awResult.style.display = 'none';
        });
    }

    const awBtn = root.querySelector('#calcAwBtn');
    if (awBtn) awBtn.addEventListener('click', runAwEstimation);
    
    const rrBtn = root.querySelector('#calcRRBtn');
    if (rrBtn) rrBtn.addEventListener('click', runRehydrationCalc);
    
    const mouthfeelBtn = root.querySelector('#calcMouthfeelBtn');
    if (mouthfeelBtn) mouthfeelBtn.addEventListener('click', runMouthfeelDiagnosis);

    // Tab 4: Facility & Hygiene
    const hazardBtn = root.querySelector('#generateHazardBtn');
    if (hazardBtn) hazardBtn.addEventListener('click', generateHazardMap);
    
    const ccpBtn = root.querySelector('#validateCCPBtn');
    if (ccpBtn) ccpBtn.addEventListener('click', validateCCPs);
    
    const sopBtn = root.querySelector('#generateSOPBtn');
    if (sopBtn) sopBtn.addEventListener('click', generateHygieneSOPs);

    // Tab 5: Batch Log
    const saveBatchBtn = root.querySelector('#saveBatchBtn');
    if (saveBatchBtn) saveBatchBtn.addEventListener('click', saveBatchLog);
    
    const exportCsvBtn = root.querySelector('#exportBatchLog');
    if (exportCsvBtn) exportCsvBtn.addEventListener('click', () => exportBatches('csv'));
    
    const exportJsonBtn = root.querySelector('#exportBatchJSON');
    if (exportJsonBtn) exportJsonBtn.addEventListener('click', () => exportBatches('json'));
    
    const clearBatchBtn = root.querySelector('#clearBatchLog');
    if (clearBatchBtn) clearBatchBtn.addEventListener('click', clearBatchLog);

    // UX Features: Load Example & Auto-Save
    const loadExampleBtn = root.querySelector('#loadExampleBtn');
    if (loadExampleBtn) loadExampleBtn.addEventListener('click', loadExampleData);

    let saveTimeout;
    const inputsToWatch = [
        '#matrixClass', '#customCropName', '#initialWeight', '#mcInit', 
        '#mcFinal', '#mcEq', '#sliceThickness', '#enzymeGate', 
        '#hasExhaustControl', '#numPhases'
    ];
    
    inputsToWatch.forEach(selector => {
        const el = root.querySelector(selector);
        if (el) {
            el.addEventListener('change', () => {
                clearTimeout(saveTimeout);
                saveTimeout = setTimeout(savePlannerState, 500);
            });
            el.addEventListener('input', () => {
                clearTimeout(saveTimeout);
                saveTimeout = setTimeout(savePlannerState, 500);
            });
        }
    });
}

// ========================================
// 3. TAB 1: PROCESS PLANNER LOGIC
// ========================================

function getDamperDescription(value) {
    if (value == 100) return "Fully Open — 100% fresh air in, 100% moist air out";
    if (value == 0) return "Fully Closed — 0% fresh air, 100% internal recirculation";
    if (value >= 75) return `Mostly Open — ${value}% fresh air in, ${value}% moist air out`;
    if (value >= 50) return `Balanced — ${value}% fresh air in, ${value}% moist air out`;
    if (value >= 25) return `Mostly Closed — ${value}% fresh air in, ${100-value}% recirculation`;
    return `Nearly Closed — ${value}% fresh air in, ${100-value}% recirculation`;
}

function renderPhaseInputs() {
    const numPhasesSelect = root.querySelector('#numPhases');
    if (!numPhasesSelect) return;
    
    const num = parseInt(numPhasesSelect.value);
    const container = root.querySelector('#phaseInputsContainer');
    if (!container) return;
    
    let html = '';
    for (let i = 1; i <= num; i++) {
        let defaultTemp = 55;
        let defaultDamper = 50;
        let defaultDuration = 4;
        
        const enzymeGate = root.querySelector('#enzymeGate');
        const enzymeGateValue = enzymeGate ? enzymeGate.value : 'yes';
        
        if (i === 1 && enzymeGateValue === 'no') {
            defaultTemp = 65;
            defaultDamper = 25;
            defaultDuration = 2;
        } else if (i === num) {
            defaultTemp = 45;
            defaultDamper = 75;
            defaultDuration = 3;
        }
        
        html += `
            <div class="phase-input-card">
                <h5>Phase ${i}</h5>
                <div class="phase-grid">
                    <div class="form-group" style="margin:0;">
                        <label>Temp (°C)</label>
                        <input type="number" class="phase-temp" value="${defaultTemp}" min="30" max="90" step="1">
                    </div>
                    <div class="form-group" style="margin:0;">
                        <label>Duration (hours)</label>
                        <input type="number" class="phase-duration" value="${defaultDuration}" min="0.5" max="24" step="0.5">
                    </div>
                    <div class="form-group" style="margin:0;">
                        <label>Airflow / Exhaust: <span class="exhaust-value" style="color: var(--accent); font-weight: 700;">${defaultDamper}%</span></label>
                        <input type="range" class="phase-damper" min="0" max="100" value="${defaultDamper}" step="5" style="width: 100%; accent-color: var(--accent); cursor: pointer; direction: rtl;">
                        <div style="display: flex; justify-content: space-between; font-size: 0.7rem; color: var(--text-secondary); margin-top: 0.25rem; font-weight: 600;">
                            <span>🌬️ Open (100% fresh air in, 100% exhaust out)</span>
                            <span>🔄 Closed (0% fresh air, 100% recirculation)</span>
                        </div>
                        <div class="exhaust-description" style="font-size: 0.75rem; color: var(--info); margin-top: 0.35rem; font-style: italic;">${getDamperDescription(defaultDamper)}</div>
                    </div>
                </div>
            </div>
        `;
    }
    container.innerHTML = html;
    
    container.querySelectorAll('.phase-damper').forEach(slider => {
        slider.addEventListener('input', (e) => {
            const formGroup = e.target.closest('.form-group');
            const valueSpan = formGroup.querySelector('.exhaust-value');
            const descDiv = formGroup.querySelector('.exhaust-description');
            const currentValue = parseInt(e.target.value);
            
            if (valueSpan) valueSpan.textContent = currentValue + '%';
            if (descDiv) descDiv.textContent = getDamperDescription(currentValue);
        });
    });
}

function runCalculation() {
    try {
        const classId = root.querySelector('#matrixClass').value;
        const matrix = MATRIX_CLASSES[classId];
        if (!matrix) { alert('Please select a matrix class'); return; }
        
        const cropName = root.querySelector('#customCropName').value.trim() || matrix.name;
        const enzymeGate = root.querySelector('#enzymeGate').value;
        const initWeight = parseFloat(root.querySelector('#initialWeight').value);
        const initMC = parseFloat(root.querySelector('#mcInit').value);
        const finalMC = parseFloat(root.querySelector('#mcFinal').value);
        const mcEq = parseFloat(root.querySelector('#mcEq').value);
        const thickness = parseFloat(root.querySelector('#sliceThickness').value);
        const hasExhaust = root.querySelector('#hasExhaustControl').checked;

        if (finalMC <= mcEq) {
            alert(`⚠️ Warning: Your Target Final Moisture (${finalMC}%) is lower than the Equilibrium Moisture (${mcEq}%).`);
            return;
        }
        
        const yieldData = Physics.calculateYield(initWeight, initMC, finalMC);
        let totalTime = 0;
        let scheduleHtml = '';
        let actualFinalMC = initMC;
        let phases = [];

        if (!hasExhaust) {
            const kEff = Physics.effectiveRateConstant(matrix.k_base, thickness, 55, matrix.ea_kj_mol);
            totalTime = Physics.calculateTime(initMC, finalMC, kEff, 1, 1, mcEq);
            actualFinalMC = finalMC;
            scheduleHtml = `<div class="recommendation-box" style="border-color: var(--warning); background: rgba(245, 158, 11, 0.05);">
                <h4 style="color: var(--warning);">⚠️ Fixed Exhaust Limitation</h4>
                <p>Estimated drying time: <strong>${totalTime.toFixed(1)} hours</strong> at 55°C. Use chemical pre-treatment to prevent browning.</p>
            </div>`;
        } else {
            const phaseElements = root.querySelectorAll('.phase-input-card');
            phaseElements.forEach(el => {
                phases.push({
                    tempC: parseFloat(el.querySelector('.phase-temp').value),
                    durationHours: parseFloat(el.querySelector('.phase-duration').value),
                    damper: el.querySelector('.phase-damper').value
                });
            });
            
            const scheduleData = Physics.calculateMultiPhaseSchedule({
                mc0_wb: initMC, me_wb: mcEq, kRef: matrix.k_base,
                thicknessMm: thickness, eaKjMol: matrix.ea_kj_mol, phases: phases
            });
            
            totalTime = scheduleData.totalTime;
            actualFinalMC = scheduleData.finalMcWb;
            
            scheduleHtml = `<h4 style="color: var(--accent); margin-bottom: 0.75rem;">📋 Multi-Phase Drying Schedule</h4>`;
            scheduleData.schedule.forEach((p, i) => {
                scheduleHtml += `<div class="phase-card"><h5>Phase ${i + 1}</h5><div class="phase-grid">
                    <div><strong>Temp:</strong> ${p.tempC}°C</div>
                    <div><strong>Duration:</strong> ${p.durationHours} hrs</div>
                    <div><strong>Exhaust:</strong> ${p.damper}% Open</div>
                    <div><strong>Moisture:</strong> ${p.startMcWb.toFixed(1)}% → ${p.endMcWb.toFixed(1)}%</div>
                </div></div>`;
            });
            
            if (Math.abs(actualFinalMC - finalMC) > 0.5) {
                scheduleHtml += `<div class="recommendation-box" style="border-color: var(--warning); background: rgba(245, 158, 11, 0.05); margin-top: 1rem;">
                    <h4 style="color: var(--warning);">⚠️ Target Moisture Not Achieved</h4>
                    <p>Your phase schedule will result in <strong>${actualFinalMC.toFixed(1)}%</strong> moisture, but your target is <strong>${finalMC}%</strong>.</p>
                </div>`;
            }
        }

        // Calculate weighted average temperature for accurate energy estimation
        let weightedTemp = 55;
        if (hasExhaust && phases.length > 0 && totalTime > 0) {
            weightedTemp = phases.reduce((sum, p) => sum + (p.tempC * p.durationHours), 0) / totalTime;
        }
        const minEnergy = Physics.theoreticalMinEnergyKwh(yieldData.waterRemoved, weightedTemp);

        root.querySelector('#resFinalWeight').textContent = yieldData.finalWeight.toFixed(2);
        root.querySelector('#resWaterRemoved').textContent = yieldData.waterRemoved.toFixed(2);
        root.querySelector('#resYield').textContent = yieldData.yieldPct.toFixed(1);
        root.querySelector('#resTime').textContent = totalTime.toFixed(1);
        root.querySelector('#resMinEnergy').textContent = minEnergy.toFixed(1);
        root.querySelector('#phaseSchedule').innerHTML = scheduleHtml;

        const alertsDiv = root.querySelector('#kineticsRecommendations');
        let recs = [];

        if (hasExhaust) {
            const phaseElements = root.querySelectorAll('.phase-input-card');
            let hasRiskyRecirculation = false;
            phaseElements.forEach(el => {
                const damper = parseInt(el.querySelector('.phase-damper').value);
                const duration = parseFloat(el.querySelector('.phase-duration').value);
                if (damper < 25 && duration > 2) hasRiskyRecirculation = true;
            });
            if (hasRiskyRecirculation) {
                recs.push(`⚠️ <strong>Physics Warning (Closed Loop):</strong> You have scheduled >2 hours with <25% exhaust (high recirculation). In a standard dehydrator, this will cause chamber humidity to rapidly approach 100%, dropping VPD to zero and halting drying. This is only safe for short (1-2 hr) enzyme-inactivation phases, or if your equipment has an active condensing dehumidifier (heat pump).`);
            }
        }

        if (finalMC > matrix.smc_max) {
            recs.push(`🚨 <strong>Safety Warning:</strong> Target moisture (${finalMC}%) exceeds the Safe Moisture Content limit (${matrix.smc_max}%). High risk of microbial spoilage.`);
        }
        if (enzymeGate === 'no' && (matrix.name.includes('High Soluble Solids') || matrix.name.includes('Very High Moisture, Low Soluble Solids, Low Acids'))) {
            recs.push(`⚠️ <strong>Pretreatment Not Verified:</strong> For this crop category, skipping pretreatment carries a high risk of browning. <strong>Recommendation:</strong> At the start, dry with high temperature with exhaust closed or 20-25% open for 1-2 hours to allow the product core to reach >60°C.`);
        }
        if (matrix.name.includes('Starch-Dominant') && thickness > 6) {
            recs.push(`🥔 <strong>Starch Gelatinization Risk:</strong> Slices thicker than 6mm may trap water if overheated. Keep uniform thin slicing (3-5mm) and do not exceed 65°C.`);
        }
        if (recs.length === 0) {
            recs.push(`✅ <strong>Optimal Parameters:</strong> Your settings align with scientific protocols for ${cropName}.`);
        }
        alertsDiv.querySelector('#recList').innerHTML = recs.map(r => `<li>${r}</li>`).join('');
    } catch (error) {
        console.error("Calculation Error:", error);
        alert("Calculation error: " + error.message);
    }
}

// ========================================
// 4. TAB 2: ENVIRONMENT LOGIC
// ========================================

function runEnvironmentCalculation() {
    try {
        const altitude = parseFloat(root.querySelector('#altitude').value) || 0;
        const roomTemp = parseFloat(root.querySelector('#roomTemp').value) || 45;
        const roomRH = parseFloat(root.querySelector('#roomRH').value) || 40;
        
        const pressureKpa = Physics.calculatePressure(altitude);
        const dewPointC = Physics.calculateDewPoint(roomTemp, roomRH);
        const vpdKpa = Physics.calculateVPD(roomTemp, roomRH);
        const humidityRatioGkg = Physics.calculateHumidityRatio(roomTemp, roomRH, pressureKpa);
        const absHumidityGm3 = Physics.calculateAbsoluteHumidity(roomTemp, roomRH);
        const enthalpyKjKg = Physics.calculateEnthalpy(roomTemp, humidityRatioGkg);

        root.querySelector('#resPressure').textContent = pressureKpa.toFixed(1);
        root.querySelector('#resDewPoint').textContent = dewPointC !== null ? dewPointC.toFixed(1) : 'N/A';
        root.querySelector('#resVPD').textContent = vpdKpa.toFixed(3);
        root.querySelector('#resAbsHumidity').textContent = humidityRatioGkg.toFixed(1);
        root.querySelector('#resVolHumidity').textContent = absHumidityGm3.toFixed(1);
        root.querySelector('#resEnthalpy').textContent = enthalpyKjKg.toFixed(1);

        const recsDiv = root.querySelector('#roomList');
        let recs = [];
        
        if (roomTemp <= dewPointC) {
            recs.push(`🚨 <strong>CRITICAL: Condensation is happening!</strong> Room temp (${roomTemp}°C) is at or below dew point (${dewPointC.toFixed(1)}°C).`);
            recs.push(`<strong>Immediate Action:</strong><ul><li><strong>🔥 Use a Heater:</strong> Raise room temperature to at least <strong>${Math.ceil(dewPointC + 5)}°C</strong>.</li><li><strong>💨 Increase Ventilation:</strong> Open exhaust vents wider.</li></ul>`);
        }
        if (vpdKpa < 0.5) {
            recs.push(`🚨 <strong>Very Low Air Thirst:</strong> VPD is only ${vpdKpa.toFixed(3)} kPa.`);
            recs.push(`<strong>Pick ONE solution:</strong><ul><li><strong>🔥 Heater:</strong> Raise room temp to <strong>${Math.ceil(roomTemp + 15)}°C</strong>.</li><li><strong>💧 Dehumidifier:</strong> Reduce RH to <strong>${Math.max(20, Math.round(roomRH - 30))}%</strong>.</li><li><strong>❄️ AC (Dry Mode):</strong> Reduce RH then reheat.</li></ul>`);
        } else if (vpdKpa < 1.0) {
            recs.push(`🟡 <strong>Moderate Air Thirst:</strong> VPD is ${vpdKpa.toFixed(3)} kPa.`);
            recs.push(`<strong>Pick ONE solution:</strong><ul><li><strong>🔥 Heater:</strong> Raise temp by 5-10°C.</li><li><strong>💧 Dehumidifier:</strong> Reduce RH by 10-15%.</li><li><strong>💨 Improve Airflow:</strong> Add fans.</li></ul>`);
        } else if (vpdKpa < 2.0) {
            recs.push(`🟢 <strong>Good Air Thirst:</strong> VPD is ${vpdKpa.toFixed(3)} kPa. Suitable for efficient drying.`);
        } else if (vpdKpa < 3.5) {
            recs.push(`🟢 <strong>Excellent Air Thirst:</strong> VPD is ${vpdKpa.toFixed(3)} kPa. Monitor product to avoid over-drying.`);
        } else {
            recs.push(`⚠️ <strong>Very High Air Thirst:</strong> VPD is ${vpdKpa.toFixed(3)} kPa. May cause case hardening. Reduce temperature by 5-10°C.`);
        }
        
        if (roomRH > 70) recs.push(`<strong>💡 Note:</strong> Room humidity is very high (${roomRH}%). A <strong>dehumidifier</strong> will be most effective.`);
        else if (roomRH < 25 && roomTemp < 40) recs.push(`<strong>💡 Note:</strong> Room humidity is low (${roomRH}%) but temperature is cool. A <strong>heater</strong> will be most effective.`);
        
        recsDiv.innerHTML = recs.map(r => `<li>${r}</li>`).join('');
    } catch (error) {
        console.error("Environment Error:", error);
        root.querySelector('#roomList').innerHTML = `<li style="color: var(--danger);">Error: ${error.message}</li>`;
    }
}

// ========================================
// 5. TAB 3: QUALITY & SENSORY LOGIC
// ========================================

function runDefectDiagnosis() {
    const visual = root.querySelector('#defectVisual').value;
    const tactile = root.querySelector('#defectTactile').value;
    const aroma = root.querySelector('#defectAroma').value;
    const jar = root.querySelector('#defectJar').value;
    
    const issues = [];
    const hasCritical = [];
    
    const observations = [
        { type: 'Visual', value: visual, data: DEFECT_DIAGNOSIS.visual[visual] },
        { type: 'Tactile', value: tactile, data: DEFECT_DIAGNOSIS.tactile[tactile] },
        { type: 'Aroma', value: aroma, data: DEFECT_DIAGNOSIS.aroma[aroma] },
        { type: 'Jar Test', value: jar, data: DEFECT_DIAGNOSIS.jar[jar] }
    ];
    
    observations.forEach(obs => {
        if (obs.data && obs.data.cause) {
            const isCritical = obs.value === 'mold' || obs.value === 'sour' || obs.value === 'rancid' || obs.value === 'chemical' || obs.value === 'foggy';
            const issue = { type: obs.type, observation: obs.value.replace(/_/g, ' '), cause: obs.data.cause, fix: obs.data.fix, critical: isCritical };
            issues.push(issue);
            if (isCritical) hasCritical.push(issue);
        }
    });
    
    const resultDiv = root.querySelector('#defectResult');
    const contentDiv = root.querySelector('#defectResultContent');
    resultDiv.style.display = 'block';
    
    if (issues.length === 0) {
        contentDiv.innerHTML = `<p style="color: var(--success); font-weight: 700;">✅ <strong>Excellent Quality!</strong></p><p>No defects detected. Maintain current parameters.</p>`;
        resultDiv.style.borderColor = 'var(--success)';
        resultDiv.style.background = 'rgba(16, 185, 129, 0.05)';
        return;
    }
    
    let html = '';
    if (hasCritical.length > 0) {
        html += `<div style="background: rgba(239, 68, 68, 0.1); border-left: 4px solid var(--danger); padding: 1rem; border-radius: 6px; margin-bottom: 1rem;">
            <p style="color: var(--danger); font-weight: 700; margin: 0 0 0.5rem 0;">🚨 CRITICAL ISSUES DETECTED</p>
            <p style="margin: 0; color: var(--text-primary);">The following issues make this batch <strong>unsafe or unsellable</strong>.</p>
        </div>`;
    }
    
    issues.forEach((issue, idx) => {
        const borderColor = issue.critical ? 'var(--danger)' : 'var(--warning)';
        const bgColor = issue.critical ? 'rgba(239, 68, 68, 0.05)' : 'rgba(245, 158, 11, 0.05)';
        html += `<div style="background: ${bgColor}; border-left: 4px solid ${borderColor}; padding: 1rem; border-radius: 6px; margin-bottom: 0.75rem;">
            <p style="font-weight: 700; color: ${borderColor}; margin: 0 0 0.5rem 0;">${issue.critical ? '🚨' : '⚠️'} Issue #${idx + 1}: ${issue.type} — ${issue.observation}</p>
            <p style="margin: 0 0 0.5rem 0;"><strong>🔬 Root Cause:</strong> ${issue.cause}</p>
            <p style="margin: 0;"><strong>🔧 Fix for Next Batch:</strong> ${issue.fix}</p>
        </div>`;
    });
    
    contentDiv.innerHTML = html;
    resultDiv.style.borderColor = hasCritical.length > 0 ? 'var(--danger)' : 'var(--warning)';
    resultDiv.style.background = 'transparent';
}

function interpolateAw(table, mc) {
    const keys = Object.keys(table).map(Number).sort((a, b) => a - b);
    if (mc <= keys[0]) return table[keys[0]];
    if (mc >= keys[keys.length - 1]) return table[keys[keys.length - 1]];
    for (let i = 0; i < keys.length - 1; i++) {
        if (mc >= keys[i] && mc <= keys[i + 1]) {
            const ratio = (mc - keys[i]) / (keys[i + 1] - keys[i]);
            return table[keys[i]] + ratio * (table[keys[i + 1]] - table[keys[i]]);
        }
    }
    return table[keys[0]];
}

function runAwEstimation() {
    const method = root.querySelector('#awMethod').value;
    const classId = root.querySelector('#matrixClass').value;
    const matrix = MATRIX_CLASSES[classId];
    if (!matrix) { alert('Please select a matrix class in Tab 1.'); return; }
    
    let estimatedAw, methodLabel, methodNote, mcUsed = null;
    
    if (method === 'estimate') {
        const finalMC = parseFloat(root.querySelector('#mcFinal').value);
        if (isNaN(finalMC)) { alert('Please enter a final moisture content in Tab 1.'); return; }
        estimatedAw = interpolateAw(AW_ESTIMATION_TABLES[classId], finalMC);
        methodLabel = '📊 Quick Estimate (Planner Data)';
        methodNote = `Based on ${matrix.name} at ${finalMC}% MC (from Tab 1). This is an estimate using typical sorption isotherms.`;
        mcUsed = finalMC;
    } else if (method === 'analyzer') {
        const measuredMC = parseFloat(root.querySelector('#awMeasuredMC').value);
        if (isNaN(measuredMC) || measuredMC <= 0 || measuredMC >= 100) { alert('Please enter a valid measured moisture content.'); return; }
        estimatedAw = interpolateAw(AW_ESTIMATION_TABLES[classId], measuredMC);
        methodLabel = '⚖️ Moisture Analyzer Method';
        methodNote = `Based on ${matrix.name} at ${measuredMC}% MC (your measured value).`;
        mcUsed = measuredMC;
    } else if (method === 'direct') {
        const directAw = parseFloat(root.querySelector('#awDirectValue').value);
        if (isNaN(directAw) || directAw < 0 || directAw > 1) { alert('Please enter a valid water activity value between 0.00 and 1.00.'); return; }
        estimatedAw = directAw;
        methodLabel = '🧪 Direct Measurement';
        methodNote = `Using your direct a_w reading. Most accurate method.`;
        mcUsed = null;
    }
    
    let riskLevel, riskColor, riskIcon;
    if (estimatedAw <= MICROBIAL_THRESHOLDS.safe.max) { riskLevel = MICROBIAL_THRESHOLDS.safe; riskColor = 'var(--success)'; riskIcon = '🟢'; }
    else if (estimatedAw <= MICROBIAL_THRESHOLDS.caution.max) { riskLevel = MICROBIAL_THRESHOLDS.caution; riskColor = 'var(--warning)'; riskIcon = '🟡'; }
    else if (estimatedAw <= MICROBIAL_THRESHOLDS.risk.max) { riskLevel = MICROBIAL_THRESHOLDS.risk; riskColor = 'var(--warning)'; riskIcon = '🟠'; }
    else { riskLevel = MICROBIAL_THRESHOLDS.danger; riskColor = 'var(--danger)'; riskIcon = '🔴'; }
    
    let shelfLife;
    if (estimatedAw <= 0.40) shelfLife = '12-24 months';
    else if (estimatedAw <= 0.55) shelfLife = '6-12 months';
    else if (estimatedAw <= 0.60) shelfLife = '3-6 months';
    else if (estimatedAw <= 0.65) shelfLife = '1-3 months (with oxygen absorber)';
    else shelfLife = '< 1 month (high risk — do not store sealed)';
    
    const resultDiv = root.querySelector('#awResult');
    const contentDiv = root.querySelector('#awResultContent');
    resultDiv.style.display = 'block';
    
    let mcDisplay = '';
    if (mcUsed !== null) {
        mcDisplay = `<div style="background: var(--bg-secondary); padding: 0.75rem; border-radius: 6px; margin-bottom: 0.75rem;">
            <div style="font-size: 0.7rem; color: var(--text-secondary); text-transform: uppercase; font-weight: 700;">Moisture Content Used</div>
            <div style="font-size: 1.1rem; font-weight: 700; color: var(--accent);">${mcUsed.toFixed(1)}% WB</div>
        </div>`;
    }
    
    contentDiv.innerHTML = `
        <div style="background: var(--bg-secondary); padding: 0.75rem; border-radius: 6px; margin-bottom: 0.75rem; border-left: 3px solid var(--info);">
            <div style="font-size: 0.75rem; color: var(--text-secondary); font-weight: 600;">Method Used</div>
            <div style="font-size: 0.95rem; color: var(--text-primary); font-weight: 700;">${methodLabel}</div>
            <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.25rem; font-style: italic;">${methodNote}</div>
        </div>
        <div style="text-align: center; padding: 1rem; background: ${riskColor}15; border-radius: 8px; margin-bottom: 1rem;">
            <div style="font-size: 0.85rem; color: var(--text-secondary); text-transform: uppercase; font-weight: 700;">Water Activity (a<sub>w</sub>)</div>
            <div style="font-size: 2.5rem; font-weight: 800; color: ${riskColor}; font-family: var(--font-mono); margin: 0.25rem 0;">${estimatedAw.toFixed(3)}</div>
        </div>
        <div style="background: ${riskColor}15; border-left: 4px solid ${riskColor}; padding: 1rem; border-radius: 6px; margin-bottom: 1rem;">
            <p style="font-weight: 700; color: ${riskColor}; margin: 0 0 0.5rem 0;">${riskIcon} Microbial Risk: ${riskLevel.label}</p>
            <p style="margin: 0; color: var(--text-primary);">${riskLevel.description}</p>
        </div>
        ${mcDisplay}
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-bottom: 1rem;">
            <div style="background: var(--bg-secondary); padding: 0.75rem; border-radius: 6px;">
                <div style="font-size: 0.7rem; color: var(--text-secondary); text-transform: uppercase; font-weight: 700;">Est. Shelf Life</div>
                <div style="font-size: 1.1rem; font-weight: 700; color: var(--accent);">${shelfLife}</div>
            </div>
            <div style="background: var(--bg-secondary); padding: 0.75rem; border-radius: 6px;">
                <div style="font-size: 0.7rem; color: var(--text-secondary); text-transform: uppercase; font-weight: 700;">Safe Moisture Limit</div>
                <div style="font-size: 1.1rem; font-weight: 700; color: var(--accent);">≤ ${matrix.smc_max}% WB</div>
            </div>
        </div>
        <div style="background: rgba(59, 130, 246, 0.05); border-left: 3px solid var(--info); padding: 0.75rem; border-radius: 0 6px 6px 0; font-size: 0.8rem; color: var(--text-secondary);">
            <strong>📊 Water Activity Reference Scale:</strong><br>
            <span style="color: var(--success);">●</span> <strong>0.00 - 0.60:</strong> Safe · 
            <span style="color: var(--warning);">●</span> <strong>0.61 - 0.65:</strong> Caution · 
            <span style="color: var(--danger);">●</span> <strong>0.66 - 0.70:</strong> High Risk · 
            <span style="color: var(--danger);">●</span> <strong>0.70+:</strong> DANGER (toxin risk)
        </div>
    `;
}

function runRehydrationCalc() {
    const dryWeight = parseFloat(root.querySelector('#rrDryWeight').value);
    const wetWeight = parseFloat(root.querySelector('#rrWetWeight').value);
    
    if (isNaN(dryWeight) || isNaN(wetWeight) || dryWeight <= 0 || wetWeight <= 0) { alert('Please enter valid weights.'); return; }
    if (wetWeight < dryWeight) { alert('Rehydrated weight cannot be less than dried weight.'); return; }
    
    const rr = wetWeight / dryWeight;
    
    // Sanity check for unblotted surface water
    if (rr > 10) {
        alert('⚠️ Warning: Rehydration Ratio is unusually high (>10). This usually means surface water was not blotted dry before weighing. Please ensure the sample is surface-dry for an accurate reading.');
        return;
    }
    
    const classId = root.querySelector('#matrixClass').value;
    const matrix = MATRIX_CLASSES[classId];
    const benchmark = RR_BENCHMARKS[classId];
    
    let grade, gradeColor, gradeIcon, message;
    if (rr >= benchmark.excellent) { grade = 'Excellent'; gradeColor = 'var(--success)'; gradeIcon = '🟢'; message = "Outstanding rehydration!"; }
    else if (rr >= benchmark.good) { grade = 'Good'; gradeColor = 'var(--success)'; gradeIcon = '🟢'; message = "Good rehydration quality."; }
    else if (rr >= benchmark.acceptable) { grade = 'Acceptable'; gradeColor = 'var(--warning)'; gradeIcon = '🟡'; message = "Acceptable but below optimal."; }
    else { grade = 'Poor'; gradeColor = 'var(--danger)'; gradeIcon = '🔴'; message = "Poor rehydration — indicates case hardening or over-drying."; }
    
    const resultDiv = root.querySelector('#rrResult');
    const contentDiv = root.querySelector('#rrResultContent');
    resultDiv.style.display = 'block';
    
    contentDiv.innerHTML = `
        <div style="text-align: center; padding: 1rem; background: ${gradeColor}15; border-radius: 8px; margin-bottom: 1rem;">
            <div style="font-size: 0.85rem; color: var(--text-secondary); text-transform: uppercase; font-weight: 700;">Rehydration Ratio (RR)</div>
            <div style="font-size: 2.5rem; font-weight: 800; color: ${gradeColor}; font-family: var(--font-mono); margin: 0.25rem 0;">${rr.toFixed(2)}</div>
            <div style="font-size: 0.9rem; font-weight: 700; color: ${gradeColor};">${gradeIcon} Grade: ${grade}</div>
        </div>
        <div style="background: ${gradeColor}15; border-left: 4px solid ${gradeColor}; padding: 1rem; border-radius: 6px; margin-bottom: 1rem;">
            <p style="margin: 0; color: var(--text-primary);">${message}</p>
        </div>
        <div style="background: var(--bg-secondary); padding: 1rem; border-radius: 6px;">
            <p style="font-weight: 700; margin: 0 0 0.5rem 0;">📊 Benchmarks for ${matrix.name}:</p>
            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem; font-size: 0.85rem;">
                <div style="text-align: center; padding: 0.5rem; background: rgba(16, 185, 129, 0.1); border-radius: 4px;"><div style="font-weight: 700; color: var(--success);">Excellent</div><div style="font-family: var(--font-mono);">≥ ${benchmark.excellent}</div></div>
                <div style="text-align: center; padding: 0.5rem; background: rgba(16, 185, 129, 0.05); border-radius: 4px;"><div style="font-weight: 700; color: var(--success);">Good</div><div style="font-family: var(--font-mono);">≥ ${benchmark.good}</div></div>
                <div style="text-align: center; padding: 0.5rem; background: rgba(245, 158, 11, 0.1); border-radius: 4px;"><div style="font-weight: 700; color: var(--warning);">Acceptable</div><div style="font-family: var(--font-mono);">≥ ${benchmark.acceptable}</div></div>
            </div>
            <p style="font-size: 0.8rem; color: var(--text-secondary); margin: 0.75rem 0 0 0; font-style: italic;">${benchmark.note}</p>
        </div>
    `;
}

function runMouthfeelDiagnosis() {
    const texture = root.querySelector('#mouthfeelTexture').value;
    const data = MOUTHFEEL_DIAGNOSIS[texture];
    if (!data) { alert('Please select a mouthfeel texture.'); return; }
    
    const resultDiv = root.querySelector('#mouthfeelResult');
    const contentDiv = root.querySelector('#mouthfeelResultContent');
    resultDiv.style.display = 'block';
    
    const isDefect = texture === 'sticky' || texture === 'tough' || texture === 'gritty';
    const borderColor = isDefect ? 'var(--warning)' : 'var(--success)';
    const bgColor = isDefect ? 'rgba(245, 158, 11, 0.05)' : 'rgba(16, 185, 129, 0.05)';
    
    contentDiv.innerHTML = `
        <div style="background: ${bgColor}; border-left: 4px solid ${borderColor}; padding: 1rem; border-radius: 6px; margin-bottom: 1rem;">
            <p style="font-weight: 700; color: ${borderColor}; margin: 0 0 0.5rem 0; font-size: 1.1rem;">${isDefect ? '⚠️' : '✅'} ${data.label}</p>
            <p style="margin: 0 0 0.5rem 0; font-size: 0.9rem; color: var(--text-secondary); font-style: italic;">Scientific State: <strong style="color: var(--text-primary);">${data.science}</strong></p>
        </div>
        <div style="background: var(--bg-secondary); padding: 1rem; border-radius: 6px; margin-bottom: 0.75rem;">
            <p style="font-weight: 700; margin: 0 0 0.5rem 0; color: var(--info);">🔬 What's Happening:</p>
            <p style="margin: 0; color: var(--text-primary); line-height: 1.6;">${data.explanation}</p>
        </div>
        <div style="background: var(--bg-secondary); padding: 1rem; border-radius: 6px; margin-bottom: 0.75rem;">
            <p style="font-weight: 700; margin: 0 0 0.5rem 0; color: var(--accent);">🔧 Process Adjustment:</p>
            <p style="margin: 0; color: var(--text-primary); line-height: 1.6;">${data.fix}</p>
        </div>
        <div style="background: var(--bg-secondary); padding: 1rem; border-radius: 6px;">
            <p style="font-weight: 700; margin: 0 0 0.5rem 0; color: var(--text-primary);">📦 Expected Shelf Life:</p>
            <p style="margin: 0; color: var(--accent); font-weight: 700; font-size: 1.1rem;">${data.shelfLife}</p>
        </div>
    `;
}

// ========================================
// 6. TAB 4: FACILITY & HYGIENE LOGIC
// ========================================

function generateHazardMap() {
    const classId = root.querySelector('#matrixClass').value;
    const matrix = MATRIX_CLASSES[classId];
    const hazards = HAZARD_MAP[classId];
    if (!matrix || !hazards) { alert('Please select a matrix class in Tab 1.'); return; }
    
    const resultDiv = root.querySelector('#hazardMapResult');
    resultDiv.style.display = 'block';
    
    const renderHazardCategory = (title, icon, color, items) => {
        return `<div style="background: ${color}10; border-left: 4px solid ${color}; padding: 1rem; border-radius: 6px; margin-bottom: 1rem;">
            <h4 style="color: ${color}; margin: 0 0 0.75rem 0;">${icon} ${title} Hazards (${items.length})</h4>
            <div style="display: grid; gap: 0.75rem;">
                ${items.map(h => `<div style="background: var(--bg-primary); padding: 0.75rem; border-radius: 4px;">
                    <div style="font-weight: 700; color: var(--text-primary); margin-bottom: 0.25rem;">${h.hazard}</div>
                    <div style="font-size: 0.85rem; color: var(--text-secondary); margin-bottom: 0.25rem;"><strong>Source:</strong> ${h.source}</div>
                    <div style="font-size: 0.75rem; color: var(--info); font-style: italic;">Codex CAC/RCP 5-1971, Section ${h.codex}</div>
                </div>`).join('')}
            </div>
        </div>`;
    };
    
    resultDiv.innerHTML = `
        <div style="background: var(--bg-secondary); padding: 1rem; border-radius: 6px; margin-bottom: 1rem; border-left: 4px solid var(--accent);">
            <div style="font-size: 0.85rem; color: var(--text-secondary);">Hazard Map for:</div>
            <div style="font-size: 1.1rem; font-weight: 700; color: var(--accent);">Class ${classId}: ${matrix.name}</div>
            <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.25rem;">Based on Codex CAC/RCP 5-1971</div>
        </div>
        ${renderHazardCategory('Biological', '🦠', 'var(--danger)', hazards.biological)}
        ${renderHazardCategory('Chemical', '⚗️', 'var(--warning)', hazards.chemical)}
        ${renderHazardCategory('Physical', '🔩', 'var(--info)', hazards.physical)}
    `;
}

function validateCCPs() {
    const classId = root.querySelector('#matrixClass').value;
    const matrix = MATRIX_CLASSES[classId];
    if (!matrix) { alert('Please select a matrix class in Tab 1.'); return; }
    
    const ccp1Temp = parseFloat(root.querySelector('#ccp1Temp').value);
    const ccp1Time = parseFloat(root.querySelector('#ccp1Time').value);
    const ccp2RH = parseFloat(root.querySelector('#ccp2RH').value);
    const ccp2Temp = parseFloat(root.querySelector('#ccp2Temp').value);
    const ccp2Time = parseFloat(root.querySelector('#ccp2Time').value);
    const ccp3ProductTemp = parseFloat(root.querySelector('#ccp3ProductTemp').value);
    const ccp3Packaging = root.querySelector('#ccp3Packaging').value;
    
    if (isNaN(ccp1Temp) || isNaN(ccp1Time) || isNaN(ccp2RH) || isNaN(ccp2Temp) || isNaN(ccp2Time) || isNaN(ccp3ProductTemp)) {
        alert('Please fill in all CCP input fields.'); return;
    }
    
    let awValue;
    try {
        const finalMC = parseFloat(root.querySelector('#mcFinal').value);
        awValue = interpolateAw(AW_ESTIMATION_TABLES[classId], finalMC);
    } catch (e) { awValue = 0.60; }
    
    const ccp1Result = CCP_VALIDATORS.ccp1_preTreatment.validation(ccp1Temp, ccp1Time);
    const ccp2Result = CCP_VALIDATORS.ccp2_cooling.validation(ccp2RH, ccp2Temp, ccp2Time);
    const ccp3Result = CCP_VALIDATORS.ccp3_packaging.validation(awValue, ccp3Packaging, ccp3ProductTemp);
    
    const resultDiv = root.querySelector('#ccpResult');
    resultDiv.style.display = 'block';
    
    const renderCCP = (name, codex, result, details) => {
        const passes = result.passes;
        const color = passes ? 'var(--success)' : 'var(--danger)';
        const icon = passes ? '✅' : '🚨';
        const status = passes ? 'PASSES' : 'FAILS';
        return `<div style="background: ${color}10; border-left: 4px solid ${color}; padding: 1rem; border-radius: 6px; margin-bottom: 1rem;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                <h4 style="color: ${color}; margin: 0;">${icon} ${name}</h4>
                <span style="background: ${color}; color: white; padding: 0.25rem 0.75rem; border-radius: 12px; font-weight: 700; font-size: 0.8rem;">${status}</span>
            </div>
            <div style="font-size: 0.75rem; color: var(--text-secondary); font-style: italic; margin-bottom: 0.75rem;">${codex}</div>
            <ul style="margin: 0; padding-left: 1.2rem; color: var(--text-primary);">
                ${details.map(d => `<li style="margin-bottom: 0.25rem;">${d}</li>`).join('')}
            </ul>
        </div>`;
    };
    
    const ccp3Details = [...ccp3Result.passes_items, ...ccp3Result.fails_items];
    const allPass = ccp1Result.passes && ccp2Result.passes && ccp3Result.passes;
    
    resultDiv.innerHTML = `
        <div style="background: ${allPass ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)'}; padding: 1rem; border-radius: 6px; margin-bottom: 1rem; text-align: center;">
            <div style="font-size: 2rem; margin-bottom: 0.5rem;">${allPass ? '✅' : '🚨'}</div>
            <div style="font-size: 1.2rem; font-weight: 700; color: ${allPass ? 'var(--success)' : 'var(--danger)'};">
                ${allPass ? 'ALL CCPs PASS Critical Limits' : 'CRITICAL LIMITS EXCEEDED — Corrective Action Required'}
            </div>
            <div style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.25rem;">Matrix: Class ${classId} — ${matrix.name}</div>
        </div>
        ${renderCCP(CCP_VALIDATORS.ccp1_preTreatment.name, CCP_VALIDATORS.ccp1_preTreatment.codex, ccp1Result, ccp1Result.details)}
        ${renderCCP(CCP_VALIDATORS.ccp2_cooling.name, CCP_VALIDATORS.ccp2_cooling.codex, ccp2Result, ccp2Result.details)}
        ${renderCCP(CCP_VALIDATORS.ccp3_packaging.name, CCP_VALIDATORS.ccp3_packaging.codex, ccp3Result, ccp3Details)}
        ${!allPass ? `<div style="background: rgba(239, 68, 68, 0.05); border-left: 4px solid var(--danger); padding: 1rem; border-radius: 6px;">
            <p style="font-weight: 700; color: var(--danger); margin: 0 0 0.5rem 0;">⚠️ CORRECTIVE ACTION REQUIRED</p>
            <p style="margin: 0; color: var(--text-primary);">Per Codex CAC/RCP 5-1971 Section 7.5: When a CCP fails its critical limit, the affected product must be HELD and evaluated.</p>
        </div>` : `<div style="background: rgba(16, 185, 129, 0.05); border-left: 4px solid var(--success); padding: 1rem; border-radius: 6px;">
            <p style="font-weight: 700; color: var(--success); margin: 0 0 0.5rem 0;">✅ COMPLIANT</p>
            <p style="margin: 0; color: var(--text-primary);">All CCPs meet Codex critical limits. Continue monitoring.</p>
        </div>`}
    `;
}

function generateHygieneSOPs() {
    const classId = root.querySelector('#matrixClass').value;
    const matrix = MATRIX_CLASSES[classId];
    if (!matrix) { alert('Please select a matrix class in Tab 1.'); return; }
    
    const generalSOPs = HYGIENE_SOPS.general;
    const matrixSOPs = HYGIENE_SOPS.matrixSpecific[classId] || [];
    const resultDiv = root.querySelector('#sopResult');
    resultDiv.style.display = 'block';
    
    const renderSOP = (sop, idx, isMatrixSpecific = false) => {
        const color = isMatrixSpecific ? 'var(--accent)' : 'var(--info)';
        return `<div style="background: var(--bg-secondary); padding: 1rem; border-radius: 6px; margin-bottom: 0.75rem; border-left: 4px solid ${color};">
            <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
                <h4 style="color: ${color}; margin: 0; font-size: 1rem;">SOP ${idx}: ${sop.title}</h4>
                <span style="font-size: 0.7rem; color: var(--text-secondary); font-style: italic; white-space: nowrap; margin-left: 0.5rem;">Codex ${sop.codex}</span>
            </div>
            <p style="margin: 0 0 0.5rem 0; color: var(--text-primary); line-height: 1.6; font-size: 0.9rem;">${sop.sop}</p>
            ${sop.verification ? `<div style="font-size: 0.8rem; color: var(--text-secondary); padding-top: 0.5rem; border-top: 1px solid var(--border-color);"><strong>Verification:</strong> ${sop.verification}</div>` : ''}
        </div>`;
    };
    
    let html = `
        <div style="background: var(--bg-secondary); padding: 1rem; border-radius: 6px; margin-bottom: 1rem; border-left: 4px solid var(--accent);">
            <div style="font-size: 0.85rem; color: var(--text-secondary);">Hygiene SOPs for:</div>
            <div style="font-size: 1.1rem; font-weight: 700; color: var(--accent);">Class ${classId}: ${matrix.name}</div>
            <div style="font-size: 0.8rem; color: var(--text-secondary); margin-top: 0.25rem;">Based on Codex CAC/RCP 5-1971</div>
        </div>
        <h4 style="color: var(--info); margin: 1rem 0 0.75rem 0;">📋 Universal Facility SOPs (All Matrix Classes)</h4>
    `;
    generalSOPs.forEach((sop, idx) => { html += renderSOP(sop, idx + 1); });
    
    if (matrixSOPs.length > 0) {
        html += `<h4 style="color: var(--accent); margin: 1.5rem 0 0.75rem 0;">🎯 Matrix-Specific SOPs (Class ${classId}: ${matrix.name})</h4>`;
        matrixSOPs.forEach((sop, idx) => { html += renderSOP(sop, generalSOPs.length + idx + 1, true); });
    }
    resultDiv.innerHTML = html;
}

// ========================================
// 7. TAB 5: BATCH LOG LOGIC
// ========================================

function saveBatchLog() {
    const cropName = root.querySelector('#logCropName').value.trim();
    const initW = parseFloat(root.querySelector('#logInitialWeight').value);
    const finalW = parseFloat(root.querySelector('#logFinalWeight').value);
    const actualTime = parseFloat(root.querySelector('#logActualTime').value);
    const temp = parseFloat(root.querySelector('#logTemp').value);
    const thickness = parseFloat(root.querySelector('#logThickness').value);
    const energy = parseFloat(root.querySelector('#logEnergy').value);
    const roomRh = parseFloat(root.querySelector('#logRoomRH').value);
    const preTreatment = root.querySelector('#logPreTreatment').value;
    const texture = root.querySelector('#logFinalTexture').value;
    const grade = root.querySelector('#logQualityGrade').value;
    const notes = root.querySelector('#logNotes').value.trim();
    
    if (!cropName || isNaN(initW) || isNaN(finalW) || isNaN(actualTime)) { 
        showToast('Please fill in crop name, initial weight, final weight, and actual time.', 'error'); 
        return; 
    }
    
    const actualYield = (finalW / initW) * 100;
    const predictedTime = parseFloat(root.querySelector('#resTime').textContent) || actualTime;
    const predictedYield = parseFloat(root.querySelector('#resYield').textContent) || actualYield;
    
    let diagnosis = '✅ <strong>Successful Batch:</strong> Results align with scientific predictions.';
    const timeRatio = actualTime / predictedTime;
    const yieldRatio = actualYield / predictedYield;
    
    if (texture === 'sticky') diagnosis = '⚠️ <strong>Sticky/Soggy:</strong> Final temperature was likely too high. <strong>Fix:</strong> Drop temp to 45-48°C in final 20% of drying.';
    else if (texture === 'brittle') diagnosis = '⚠️ <strong>Too Brittle:</strong> Temperature was too high or time too long. <strong>Fix:</strong> Reduce temp by 5-10°C.';
    else if (texture === 'casehardened') diagnosis = '🛡️ <strong>Case Hardening:</strong> Outer layer dried too fast. <strong>Fix:</strong> Start at lower temp (45-50°C) with high airflow.';
    else if (texture === 'moldy') diagnosis = '🦠 <strong>Mold/Spoilage:</strong> Target moisture was too high. <strong>Fix:</strong> Ensure a_w < 0.60.';
    else if (timeRatio > 1.3) diagnosis = `⏳ <strong>Slow Drying:</strong> Took ${timeRatio.toFixed(1)}x longer than predicted.`;
    else if (yieldRatio > 1.2) diagnosis = `📊 <strong>Higher Yield:</strong> Actual yield ${actualYield.toFixed(1)}% vs predicted ${predictedYield.toFixed(1)}%.`;
    
    const troubleshootDiv = root.querySelector('#troubleshootResult');
    troubleshootDiv.style.display = 'block';
    troubleshootDiv.querySelector('#troubleshootText').innerHTML = diagnosis;
    troubleshootDiv.className = 'recommendation-box ' + (texture === 'moldy' || texture === 'casehardened' ? 'danger' : texture === 'perfect' ? 'success' : '');
    
    const batch = {
        id: Date.now(), date: new Date().toLocaleString(), crop: cropName, initialWeight: initW, finalWeight: finalW,
        actualYield: actualYield.toFixed(1), predictedYield: predictedYield.toFixed(1), actualTime: actualTime,
        predictedTime: predictedTime.toFixed(1), temp: temp, thickness: thickness, energy: energy,
        roomRh: roomRh, preTreatment: preTreatment, texture: texture, grade: grade, notes: notes
    };
    
    const batches = JSON.parse(localStorage.getItem('dehydration_batches') || '[]');
    batches.unshift(batch);
    if (batches.length > 100) batches.pop();
    localStorage.setItem('dehydration_batches', JSON.stringify(batches));
    
    renderBatchLogList();
    showToast('✓ Batch saved & analyzed');
}

function renderBatchLogList() {
    const batches = JSON.parse(localStorage.getItem('dehydration_batches') || '[]');
    const container = root.querySelector('#batchLogList');
    if (!container) return;
    
    if (batches.length === 0) {
        container.innerHTML = '<div style="text-align:center; color:var(--text-secondary); padding:2rem;">No batches saved yet.</div>';
        return;
    }
    
    container.innerHTML = batches.map(b => `
        <div class="batch-item">
            <div class="batch-header">
                <span class="batch-title">${b.crop} ${b.grade ? '(Grade ' + b.grade + ')' : ''}</span>
                <span class="batch-date">${b.date}</span>
            </div>
            <div class="batch-details">
                <div class="batch-detail-item"><div class="label">Initial Weight</div><div class="value">${b.initialWeight} kg</div></div>
                <div class="batch-detail-item"><div class="label">Final Weight</div><div class="value">${b.finalWeight} kg</div></div>
                <div class="batch-detail-item"><div class="label">Actual Yield</div><div class="value">${b.actualYield}%</div></div>
                <div class="batch-detail-item"><div class="label">Actual Time</div><div class="value">${b.actualTime}h</div></div>
                <div class="batch-detail-item"><div class="label">Temp</div><div class="value">${b.temp || '—'}°C</div></div>
                <div class="batch-detail-item"><div class="label">Texture</div><div class="value">${b.texture}</div></div>
            </div>
            ${b.notes ? `<div style="font-size: 0.85rem; color: var(--text-primary); margin-bottom: 0.5rem; padding: 0.5rem; background: var(--bg-primary); border-radius: 6px;"><strong>Notes:</strong> ${b.notes}</div>` : ''}
        </div>
    `).join('');
}

function exportBatches(format) {
    const batches = JSON.parse(localStorage.getItem('dehydration_batches') || '[]');
    if (batches.length === 0) { showToast('No batches to export', 'error'); return; }
    
    if (format === 'csv') {
        const headers = ['Date', 'Crop', 'Grade', 'Initial Weight (kg)', 'Final Weight (kg)', 'Actual Yield (%)', 'Actual Time (h)', 'Temp (°C)', 'Texture', 'Notes'];
        const rows = batches.map(b => [b.date, b.crop, b.grade || '', b.initialWeight, b.finalWeight, b.actualYield, b.actualTime, b.temp || '', b.texture, `"${(b.notes || '').replace(/"/g, '""')}"`]);
        const csv = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
        downloadFile(csv, `dehydration_batch_log_${Date.now()}.csv`, 'text/csv;charset=utf-8;');
    } else {
        downloadFile(JSON.stringify(batches, null, 2), `dehydration_batch_log_${Date.now()}.json`, 'application/json');
    }
    showToast(`✓ Batch log exported as ${format.toUpperCase()}`);
}

function clearBatchLog() {
    if (!confirm('Delete all batch logs? This cannot be undone.')) return;
    localStorage.removeItem('dehydration_batches');
    renderBatchLogList();
    const troubleshootDiv = root.querySelector('#troubleshootResult');
    if (troubleshootDiv) troubleshootDiv.style.display = 'none';
    showToast('✓ Batch log cleared');
}

// ========================================
// 8. UTILITIES
// ========================================

function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function showToast(msg, type = 'info') {
    let toast = root.querySelector('#toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast';
        toast.className = 'toast';
        root.appendChild(toast);
    }
    toast.textContent = msg;
    toast.className = 'toast show ' + (type === 'error' ? 'error' : '');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

// ========================================
// 9. BOOTSTRAP
// ========================================
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDehydrationEngine);
} else {
    initDehydrationEngine();
}
