// js/himalayan-geology-ui.js
// UI wiring for the Himalayan Geology Field Tools.
// v2.1 — adds CSV import + interactive cross-section drag.

import {
    THRUST_PRESETS,
    SIWALIK_PRESETS,
    SIWALIK_INFO,
    GLOSSARY,
    CROSS_LINKS
} from './himalayan-geology-data.js';
import {
    CONSTANTS,
    Angles,
    ApparentDip,
    ApparentDipReverse,
    Thickness,
    Datum,
    Siwalik,
    Csv,
    CrossSectionDrag
} from './himalayan-geology-math.js';

const STORAGE_KEY = 'himalayan_field_stations';
const DRAFT_KEY = 'himalayan_field_draft';

const State = {
    lastSiwalikResult: null,
    lastForwardResult: null,
    lastReverseResult: null,
    lastThicknessResult: null,
    editingStationId: null,
    filter: { search: '', type: 'all', sort: 'newest' },
    xsDrag: {
        active: false,
        mode: null,
        origin: { x: 150, y: 60 },
        lastDip: null
    }
};

// ========================================
// UTILITIES
// ========================================
let toastTimer = null;
function showToast(msg, type = 'info') {
    if (toastTimer) clearTimeout(toastTimer);
    const existing = document.querySelector('.toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'toast' + (type === 'error' ? ' error' : type === 'success' ? ' success' : '');
    toast.textContent = msg;
    document.body.appendChild(toast);
    toastTimer = setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function escapeHtml(t) {
    if (typeof t !== 'string') return '';
    return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
}

async function copyToClipboard(text, label = 'Text') {
    try {
        await navigator.clipboard.writeText(text);
        showToast(`✓ ${label} copied`, 'success');
    } catch (e) {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(ta);
        showToast(`✓ ${label} copied`, 'success');
    }
}

function getStations() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch (e) { return []; }
}
function saveStations(stations) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stations)); }
    catch (e) { showToast('Could not save: storage full', 'error'); }
}

// ========================================
// INIT
// ========================================
export function initHimalayanGeologyTools() {
    if (!document.getElementById('panel-siwalik')) {
        console.error('Himalayan Geology Tools: root panels not found.');
        return;
    }

    bindTabs();
    bindSiwalik();
    bindThrustCalculator();
    bindCrossSectionDrag();
    bindFieldLog();
    bindGlossary();
    bindKeyboardShortcuts();
    loadDraft();
    renderStations();
    restoreFromHash();
}

// ========================================
// TABS
// ========================================
function bindTabs() {
    document.querySelectorAll('.tool-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.tool-tab').forEach(t => {
                t.classList.remove('active');
                t.setAttribute('aria-selected', 'false');
            });
            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
            tab.classList.add('active');
            tab.setAttribute('aria-selected', 'true');
            const panelId = tab.getAttribute('aria-controls');
            if (panelId) document.getElementById(panelId)?.classList.add('active');
        });
    });

    if (location.hash.startsWith('#tab=')) {
        const tabName = location.hash.slice(5).split('&')[0];
        const tab = document.querySelector(`.tool-tab[data-tab="${tabName}"]`);
        if (tab) tab.click();
    }
}

function restoreFromHash() {
    if (location.hash.includes('mode=')) {
        const mode = location.hash.split('mode=')[1].split('&')[0];
        const modeTab = document.querySelector(`.calc-mode-tab[data-calc="${mode}"]`);
        if (modeTab) modeTab.click();
    }
}

// ========================================
// SIWALIK CLASSIFIER
// ========================================
function bindSiwalik() {
    document.querySelectorAll('#siw_checks input').forEach(cb => {
        cb.addEventListener('change', () => {
            cb.parentElement.classList.toggle('checked', cb.checked);
        });
    });

    document.querySelectorAll('#siw_presets .preset-btn').forEach(btn => {
        btn.addEventListener('click', () => loadSiwalikPreset(btn.dataset.preset, btn));
    });

    document.getElementById('btn-classify')?.addEventListener('click', classifySiwalik);
    document.getElementById('btn-reset-siw')?.addEventListener('click', resetSiwalik);
    document.getElementById('btn-save-siw')?.addEventListener('click', saveSiwalikToLog);
    document.getElementById('btn-copy-siw')?.addEventListener('click', () => {
        if (!State.lastSiwalikResult) return;
        copyToClipboard(formatSiwalikText(State.lastSiwalikResult), 'Classification');
    });
    document.getElementById('btn-print-siw')?.addEventListener('click', () => {
        window.print();
    });
}

function loadSiwalikPreset(key, btn) {
    const preset = SIWALIK_PRESETS[key];
    if (!preset) return;

    document.querySelectorAll('#siw_presets .preset-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    document.getElementById('siw_grain').value = preset.grain || '';
    document.getElementById('siw_color').value = preset.color || '';
    document.getElementById('siw_sorting').value = preset.sorting || '';
    document.getElementById('siw_round').value = preset.round || '';
    document.getElementById('siw_fabric').value = preset.fabric || '';

    document.querySelectorAll('#siw_checks input').forEach(cb => {
        cb.checked = preset.checks.includes(cb.value);
        cb.parentElement.classList.toggle('checked', cb.checked);
    });

    showToast(`Loaded preset: ${key}`, 'success');
}

function classifySiwalik() {
    const resultBanner = document.getElementById('siw_result');
    resultBanner.classList.add('hidden');

    const inputs = {
        grain: document.getElementById('siw_grain').value,
        color: document.getElementById('siw_color').value,
        sorting: document.getElementById('siw_sorting').value,
        round: document.getElementById('siw_round').value,
        fabric: document.getElementById('siw_fabric').value,
        fossils: document.getElementById('siw_fossils').value,
        checks: [...document.querySelectorAll('#siw_checks input:checked')].map(cb => cb.value)
    };

    let result;
    try {
        result = Siwalik.classify(inputs);
    } catch (e) {
        showToast(e.message, 'error');
        return;
    }

    if (!result.ok) {
        showToast(result.error, 'error');
        return;
    }

    State.lastSiwalikResult = { ...result, inputs };
    renderSiwalikResult(result);
}

function renderSiwalikResult(result) {
    const info = SIWALIK_INFO[result.winner];

    document.getElementById('siw_unit').textContent = `Candidate: ${result.winner} Siwalik Subgroup`;
    document.getElementById('siw_confidence').textContent = `Confidence: ${result.confidence} · ${result.observationCount} observations · margin +${result.margin} over ${result.runnerUp}`;
    document.getElementById('siw_age').textContent = info.age;
    document.getElementById('siw_env').textContent = info.env;
    document.getElementById('siw_fossils_display').textContent = info.fossils;
    document.getElementById('siw_refs').textContent = info.refs;
    document.getElementById('siw_hazard').textContent = info.hazard;

    const barsEl = document.getElementById('siw_score_bars');
    const maxPossible = Math.max(result.possible.Lower, result.possible.Middle, result.possible.Upper) || 1;
    barsEl.innerHTML = ['Lower', 'Middle', 'Upper'].map(key => {
        const pct = (result.scores[key] / maxPossible) * 100;
        const color = SIWALIK_INFO[key].color;
        const isWinner = key === result.winner;
        return `
            <div class="score-row${isWinner ? ' winner' : ''}">
                <span class="score-label">${key}</span>
                <div class="score-bar-wrap">
                    <div class="score-bar" style="width:${pct}%;background:${color};"></div>
                </div>
                <span class="score-value">${result.scores[key]} / ${maxPossible}</span>
            </div>
        `;
    }).join('');

    document.getElementById('siw_result').classList.remove('hidden');
}

function resetSiwalik() {
    document.getElementById('siw_grain').value = '';
    document.getElementById('siw_color').value = '';
    document.getElementById('siw_sorting').value = '';
    document.getElementById('siw_round').value = '';
    document.getElementById('siw_fabric').value = '';
    document.getElementById('siw_fossils').value = '';
    document.querySelectorAll('#siw_checks input').forEach(cb => {
        cb.checked = false;
        cb.parentElement.classList.remove('checked');
    });
    document.getElementById('siw_result').classList.add('hidden');
    document.querySelectorAll('#siw_presets .preset-btn').forEach(b => b.classList.remove('active'));
    State.lastSiwalikResult = null;
}

function saveSiwalikToLog() {
    if (!State.lastSiwalikResult) {
        showToast('Classify a rock first.', 'error');
        return;
    }
    const result = State.lastSiwalikResult;
    const summary = `Candidate: ${result.winner} Siwalik (${result.confidence} confidence, ${result.observationCount} obs, margin +${result.margin}). ${SIWALIK_INFO[result.winner].age}.`;

    document.getElementById('log_type').value = 'siwalik';
    const resultField = document.getElementById('log_result');
    if (!resultField.value.trim()) {
        resultField.value = summary;
    } else {
        if (!confirm('Overwrite existing Result Summary field?')) return;
        resultField.value = summary;
    }
    document.querySelector('[data-tab="fieldlog"]').click();
    showToast('Result loaded into Field Log. Fill in station details and save.', 'success');
}

function formatSiwalikText(result) {
    const info = SIWALIK_INFO[result.winner];
    return [
        `Siwalik Classification Result`,
        `==============================`,
        ``,
        `Candidate: ${result.winner} Siwalik Subgroup`,
        `Confidence: ${result.confidence}`,
        `Observations: ${result.observationCount}`,
        `Margin over runner-up: +${result.margin} (${result.runnerUp})`,
        ``,
        `Scores:`,
        `  Lower:  ${result.scores.Lower}`,
        `  Middle: ${result.scores.Middle}`,
        `  Upper:  ${result.scores.Upper}`,
        ``,
        `Age: ${info.age}`,
        `Environment: ${info.env}`,
        `Fossils: ${info.fossils}`,
        `References: ${info.refs}`,
        `Hazard: ${info.hazard}`,
        ``,
        `This is an educational scoring heuristic — verify with established stratigraphy.`
    ].join('\n');
}

// ========================================
// THRUST DIP CALCULATOR
// ========================================
function bindThrustCalculator() {
    document.querySelectorAll('.calc-mode-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.calc-mode-tab').forEach(t => t.classList.remove('active'));
            document.querySelectorAll('.calc-panel').forEach(p => p.style.display = 'none');
            tab.classList.add('active');
            document.getElementById('calc-' + tab.dataset.calc).style.display = 'block';
            State.xsDrag.mode = tab.dataset.calc;
            updateXsModeBadge();
        });
    });

    document.querySelectorAll('#thrust_presets .preset-btn').forEach(btn => {
        btn.addEventListener('click', () => loadThrustPreset(btn.dataset.preset, btn));
    });

    document.getElementById('btn-calc-forward')?.addEventListener('click', calcForward);
    document.getElementById('btn-calc-reverse')?.addEventListener('click', calcReverse);
    document.getElementById('btn-calc-thickness')?.addEventListener('click', calcThickness);

    document.getElementById('btn-copy-f')?.addEventListener('click', () => {
        if (State.lastForwardResult) copyToClipboard(State.lastForwardResult.explanation, 'Calculation');
    });
    document.getElementById('btn-copy-r')?.addEventListener('click', () => {
        if (State.lastReverseResult) copyToClipboard(State.lastReverseResult.explanation, 'Calculation');
    });
    document.getElementById('btn-copy-t')?.addEventListener('click', () => {
        if (State.lastThicknessResult) copyToClipboard(State.lastThicknessResult.explanation, 'Calculation');
    });

    document.getElementById('btn-save-f')?.addEventListener('click', () => saveCalcToLog('forward'));
    document.getElementById('btn-save-r')?.addEventListener('click', () => saveCalcToLog('reverse'));
    document.getElementById('btn-save-t')?.addEventListener('click', () => saveCalcToLog('thickness'));
}

function loadThrustPreset(key, btn) {
    const p = THRUST_PRESETS[key];
    if (!p) return;

    document.querySelectorAll('#thrust_presets .preset-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');

    document.getElementById('f_dipDir').value = p.dipDir;
    document.getElementById('f_dipAngle').value = p.dip;

    document.getElementById('tectonic_note').innerHTML = `
        <div class="info-card" style="border-left-color: var(--accent);">
            <div class="label">🏔️ ${escapeHtml(p.name)}</div>
            <div class="value" style="margin-bottom: 8px;">${escapeHtml(p.note)}</div>
            <div style="font-size: 0.85rem; color: var(--text-muted); margin-top: 8px;">
                <strong>Hanging Wall:</strong> ${escapeHtml(p.hanging)}<br>
                <strong>Footwall:</strong> ${escapeHtml(p.footwall)}
            </div>
        </div>
    `;
}

function calcForward() {
    const dipDir = parseFloat(document.getElementById('f_dipDir').value);
    const dipAngle = parseFloat(document.getElementById('f_dipAngle').value);
    const trend = parseFloat(document.getElementById('f_trend').value);

    let res;
    try {
        res = ApparentDip.forward(dipDir, dipAngle, trend);
    } catch (e) {
        showToast(e.message, 'error');
        return;
    }

    State.lastForwardResult = res;
    State.xsDrag.mode = 'forward';
    State.xsDrag.lastDip = dipAngle;

    const sign = res.apparentDip >= 0 ? '+' : '';
    document.getElementById('f_appDip').textContent = `Apparent Dip: ${sign}${res.apparentDip.toFixed(1)}°`;
    document.getElementById('f_explain').textContent = res.explanation;

    const banner = document.getElementById('f_result');
    banner.classList.remove('hidden');
    banner.classList.remove('error');

    drawCrossSection(dipAngle, res.apparentDip, trend, dipDir);
    drawCompass(dipDir, trend);
    document.getElementById('thrust_viz').style.display = 'grid';
    updateXsModeBadge();
}

function calcReverse() {
    const t1 = parseFloat(document.getElementById('r_t1').value);
    const a1 = parseFloat(document.getElementById('r_a1').value);
    const t2 = parseFloat(document.getElementById('r_t2').value);
    const a2 = parseFloat(document.getElementById('r_a2').value);

    let res;
    try {
        res = ApparentDipReverse.solve(t1, a1, t2, a2);
    } catch (e) {
        showToast(e.message, 'error');
        document.getElementById('r_result').classList.add('hidden');
        document.getElementById('thrust_viz').style.display = 'none';
        return;
    }

    State.lastReverseResult = res;
    State.xsDrag.mode = 'reverse';

    const rBanner = document.getElementById('r_result');
    if (res.horizontal) {
        document.getElementById('r_true').textContent = 'True Dip: 0° (horizontal)';
        document.getElementById('r_explain').textContent = res.explanation;
        rBanner.classList.remove('hidden');
        rBanner.classList.remove('error');
        document.getElementById('thrust_viz').style.display = 'none';
        return;
    }

    State.xsDrag.lastDip = res.trueDip;

    document.getElementById('r_true').textContent = `True Dip: ${res.trueDip.toFixed(1)}° toward ${res.trueDipDir.toFixed(0)}°`;
    document.getElementById('r_explain').textContent = res.explanation;
    rBanner.classList.remove('hidden');
    rBanner.classList.remove('error');

    drawCrossSection(res.trueDip, a2, t2, res.trueDipDir);
    drawCompass(res.trueDipDir, t2);
    document.getElementById('thrust_viz').style.display = 'grid';
    updateXsModeBadge();
}

function calcThickness() {
    const dip = parseFloat(document.getElementById('t_dip').value);
    const width = parseFloat(document.getElementById('t_width').value);
    const slope = parseFloat(document.getElementById('t_slope').value);

    let res;
    try {
        res = Thickness.calculate(dip, width, slope);
    } catch (e) {
        showToast(e.message, 'error');
        return;
    }

    State.lastThicknessResult = res;
    State.xsDrag.mode = 'thickness';

    document.getElementById('t_thick').textContent = `True Thickness: ${res.thickness.toFixed(2)} m`;
    let explain = res.explanation;
    if (res.warning) explain += ' ⚠️ ' + res.warning;
    document.getElementById('t_explain').textContent = explain;

    const tBanner = document.getElementById('t_result');
    tBanner.classList.remove('hidden');
    tBanner.classList.remove('error');
    if (res.dipSlopeWarning) {
        showToast('⚠️ Dip slope warning: thickness formula may be invalid', 'error');
    }
}

function saveCalcToLog(mode) {
    const summaries = {
        forward: State.lastForwardResult?.explanation,
        reverse: State.lastReverseResult?.explanation,
        thickness: State.lastThicknessResult?.explanation
    };
    const summary = summaries[mode];
    if (!summary) { showToast('Run a calculation first.', 'error'); return; }

    document.getElementById('log_type').value = 'dip';
    const resultField = document.getElementById('log_result');
    if (!resultField.value.trim()) {
        resultField.value = summary;
    } else {
        if (!confirm('Overwrite existing Result Summary field?')) return;
        resultField.value = summary;
    }
    document.querySelector('[data-tab="fieldlog"]').click();
    showToast('Calculation loaded into Field Log. Fill in station details and save.', 'success');
}

// ========================================
// VISUALIZATIONS
// ========================================
function updateXsModeBadge() {
    const el = document.getElementById('xs_mode_badge');
    if (!el) return;
    const mode = State.xsDrag.mode;
    if (mode === 'forward') el.textContent = '(drag to change true dip)';
    else if (mode === 'reverse') el.textContent = '(drag to change visual)';
    else if (mode === 'thickness') el.textContent = '(drag to change dip → recomputes thickness)';
    else el.textContent = '';
}

function drawCrossSection(trueDip, appDip, cutTrend, dipDir) {
    const svg = document.getElementById('crossSectionSvg');
    if (!svg) return;
    const W = 300, H = 200;
    const groundY = 60;
    const originX = W / 2;
    const originY = groundY;
    const beta = Angles.absDiff(dipDir, cutTrend);

    State.xsDrag.origin = { x: originX, y: originY };

    let html = '';
    html += `<line x1="0" y1="${groundY}" x2="${W}" y2="${groundY}" stroke="var(--text-muted)" stroke-width="2"/>`;
    html += `<text x="10" y="${groundY - 8}" fill="var(--text-muted)" font-size="10">Ground Surface</text>`;

    const trueRad = trueDip * CONSTANTS.DEG;
    const trueLen = 110;
    const tEndX = originX + trueLen * Math.cos(trueRad);
    const tEndY = originY + trueLen * Math.sin(trueRad);
    html += `<line x1="${originX}" y1="${originY}" x2="${tEndX}" y2="${tEndY}" stroke="var(--accent)" stroke-width="3" stroke-dasharray="5,3"/>`;
    html += `<text x="${tEndX - 40}" y="${Math.min(tEndY + 16, H - 10)}" fill="var(--accent)" font-size="11" font-weight="700">True ${trueDip.toFixed(0)}°</text>`;

    const appRad = appDip * CONSTANTS.DEG;
    const appLen = 110;
    const aEndX = originX - appLen * Math.cos(appRad);
    const aEndY = originY + appLen * Math.sin(appRad);
    html += `<line x1="${originX}" y1="${originY}" x2="${aEndX}" y2="${aEndY}" stroke="#3b82f6" stroke-width="3"/>`;
    html += `<text x="${aEndX - 10}" y="${Math.min(aEndY + 16, H - 10)}" fill="#3b82f6" font-size="11" font-weight="700">App ${Math.abs(appDip).toFixed(0)}°</text>`;

    html += `<circle cx="${originX}" cy="${originY}" r="4" fill="var(--text-primary)"/>`;

    if (State.xsDrag.mode) {
        html += `<circle class="xs-drag-handle" cx="${tEndX}" cy="${tEndY}" r="10" fill="var(--accent)" fill-opacity="0.25" stroke="var(--accent)" stroke-width="2"/>`;
        html += `<circle class="xs-drag-handle" cx="${tEndX}" cy="${tEndY}" r="5" fill="var(--accent)"/>`;
    }

    html += `<text x="${originX - 30}" y="${H - 10}" fill="var(--text-muted)" font-size="10">β = ${beta.toFixed(0)}°</text>`;
    svg.innerHTML = html;
}

function bindCrossSectionDrag() {
    const svg = document.getElementById('crossSectionSvg');
    if (!svg) return;

    const onPointerMove = (e) => {
        if (!State.xsDrag.active) return;
        const { x, y } = CrossSectionDrag.pointerToViewBox(svg, e.clientX, e.clientY);
        const { dip } = CrossSectionDrag.computeDip(x, y, State.xsDrag.origin.x, State.xsDrag.origin.y, 0, 90);
        if (dip == null) return;

        const rounded = Math.round(dip * 10) / 10;
        if (rounded === State.xsDrag.lastDip) return;
        State.xsDrag.lastDip = rounded;

        if (State.xsDrag.mode === 'forward') {
            document.getElementById('f_dipAngle').value = rounded;
            calcForward();
        } else if (State.xsDrag.mode === 'thickness') {
            document.getElementById('t_dip').value = rounded;
            calcThickness();
            drawCrossSection(rounded, 0, 0, 90);
        } else if (State.xsDrag.mode === 'reverse') {
            const res = State.lastReverseResult;
            if (res && !res.horizontal) {
                drawCrossSection(rounded, res.trueDip, 0, res.trueDipDir);
            }
        }
    };

    const onPointerUp = () => {
        if (!State.xsDrag.active) return;
        State.xsDrag.active = false;
        svg.style.cursor = 'grab';
        document.body.classList.remove('xs-dragging');
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerup', onPointerUp);
    };

    svg.addEventListener('pointerdown', (e) => {
        if (!State.xsDrag.mode) return;
        State.xsDrag.active = true;
        svg.style.cursor = 'grabbing';
        document.body.classList.add('xs-dragging');
        svg.setPointerCapture?.(e.pointerId);
        document.addEventListener('pointermove', onPointerMove);
        document.addEventListener('pointerup', onPointerUp);
        e.preventDefault();
    });

    svg.addEventListener('keydown', (e) => {
        if (!State.xsDrag.mode) return;
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const delta = e.key === 'ArrowUp' ? 1 : -1;
            const current = State.xsDrag.lastDip || 45;
            const next = Math.max(0, Math.min(90, current + delta));
            State.xsDrag.lastDip = next;
            if (State.xsDrag.mode === 'forward') {
                document.getElementById('f_dipAngle').value = next;
                calcForward();
            } else if (State.xsDrag.mode === 'thickness') {
                document.getElementById('t_dip').value = next;
                calcThickness();
            }
        }
    });
}

function drawCompass(dipDir, cutTrend) {
    const svg = document.getElementById('compassSvg');
    if (!svg) return;
    const cx = 100, cy = 100, r = 75;
    const dipRad = (dipDir - 90) * CONSTANTS.DEG;
    const cutRad = (cutTrend - 90) * CONSTANTS.DEG;
    const overlap = Angles.absDiff(dipDir, cutTrend) < 10;
    const offsetR = overlap ? 0.55 : 0.7;

    const dipX = cx + r * 0.85 * Math.cos(dipRad);
    const dipY = cy + r * 0.85 * Math.sin(dipRad);
    const cutX = cx + r * offsetR * Math.cos(cutRad);
    const cutY = cy + r * offsetR * Math.sin(cutRad);

    let html = '';
    html += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="var(--border-subtle)" stroke-width="2"/>`;
    html += `<circle cx="${cx}" cy="${cy}" r="${r - 8}" fill="none" stroke="var(--border-subtle)" stroke-width="1" stroke-dasharray="2,3"/>`;
    [0, 45, 90, 135, 180, 225, 270, 315].forEach(deg => {
        const rad = (deg - 90) * CONSTANTS.DEG;
        const x1 = cx + (r - 5) * Math.cos(rad);
        const y1 = cy + (r - 5) * Math.sin(rad);
        const x2 = cx + r * Math.cos(rad);
        const y2 = cy + r * Math.sin(rad);
        html += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--border-subtle)" stroke-width="1"/>`;
    });
    html += `<text x="${cx}" y="${cy - r - 6}" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="800">N</text>`;
    html += `<text x="${cx + r + 8}" y="${cy + 4}" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">E</text>`;
    html += `<text x="${cx}" y="${cy + r + 12}" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">S</text>`;
    html += `<text x="${cx - r - 8}" y="${cy + 4}" text-anchor="middle" fill="var(--text-muted)" font-size="11" font-weight="600">W</text>`;
    html += `<line x1="${cx}" y1="${cy}" x2="${dipX}" y2="${dipY}" stroke="var(--accent)" stroke-width="3" stroke-linecap="round"/>`;
    html += `<circle cx="${dipX}" cy="${dipY}" r="4" fill="var(--accent)"/>`;
    html += `<text x="${dipX + 8}" y="${dipY - 5}" fill="var(--accent)" font-size="10" font-weight="700">Dip ${dipDir.toFixed(0)}°</text>`;
    html += `<line x1="${cx}" y1="${cy}" x2="${cutX}" y2="${cutY}" stroke="#3b82f6" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="4,2"/>`;
    html += `<circle cx="${cutX}" cy="${cutY}" r="3" fill="#3b82f6"/>`;
    html += `<text x="${cutX + 5}" y="${cutY + 12}" fill="#3b82f6" font-size="10" font-weight="600">Cut ${cutTrend.toFixed(0)}°</text>`;
    html += `<circle cx="${cx}" cy="${cy}" r="3" fill="var(--text-primary)"/>`;
    svg.innerHTML = html;
}

// ========================================
// FIELD LOG
// ========================================
function bindFieldLog() {
    document.getElementById('btn-save-station')?.addEventListener('click', saveStation);
    document.getElementById('btn-export-csv')?.addEventListener('click', exportCSV);
    document.getElementById('btn-export-json')?.addEventListener('click', exportJSON);
    document.getElementById('btn-import-json')?.addEventListener('click', () => {
        document.getElementById('import_json_input').click();
    });
    document.getElementById('btn-import-csv')?.addEventListener('click', () => {
        document.getElementById('import_csv_input').click();
    });
    document.getElementById('import_json_input')?.addEventListener('change', importJSON);
    document.getElementById('import_csv_input')?.addEventListener('change', importCSV);
    document.getElementById('btn-clear-form')?.addEventListener('click', clearFieldForm);
    document.getElementById('btn-clear-stations')?.addEventListener('click', clearAllStations);
    document.getElementById('btn-get-gps')?.addEventListener('click', getGPS);
    document.getElementById('btn-convert-datum')?.addEventListener('click', convertDatum);

    document.getElementById('station_search')?.addEventListener('input', (e) => {
        State.filter.search = e.target.value.toLowerCase();
        renderStations();
    });
    document.getElementById('station_type_filter')?.addEventListener('change', (e) => {
        State.filter.type = e.target.value;
        renderStations();
    });
    document.getElementById('station_sort')?.addEventListener('change', (e) => {
        State.filter.sort = e.target.value;
        renderStations();
    });

    const draftFields = ['log_id', 'log_observer', 'log_location', 'log_type', 'log_datum',
        'log_accuracy', 'log_elevation', 'log_strike', 'log_dip', 'log_plane_type',
        'log_gps', 'log_notes', 'log_result'];
    draftFields.forEach(id => {
        document.getElementById(id)?.addEventListener('input', saveDraft);
    });
    document.getElementById('log_uncertainty')?.addEventListener('change', saveDraft);
}

function saveDraft() {
    const draft = {};
    const fields = ['log_id', 'log_observer', 'log_location', 'log_type', 'log_datum',
        'log_accuracy', 'log_elevation', 'log_strike', 'log_dip', 'log_plane_type',
        'log_gps', 'log_notes', 'log_result'];
    fields.forEach(id => {
        const el = document.getElementById(id);
        if (el) draft[id] = el.value;
    });
    draft.log_uncertainty = document.getElementById('log_uncertainty')?.checked || false;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch (e) {}
}

function loadDraft() {
    try {
        const draft = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
        if (!draft) return;
        Object.entries(draft).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (!el) return;
            if (el.type === 'checkbox') el.checked = val;
            else el.value = val;
        });
    } catch (e) {}
}

function saveStation() {
    const id = document.getElementById('log_id').value.trim();
    if (!id) { showToast('Please enter a Station ID.', 'error'); return; }

    const numFields = [
        ['log_accuracy', 'GPS accuracy'],
        ['log_elevation', 'Elevation'],
        ['log_strike', 'Strike'],
        ['log_dip', 'Dip']
    ];
    for (const [fid, label] of numFields) {
        const raw = document.getElementById(fid).value.trim();
        if (raw === '') continue;
        const n = parseFloat(raw);
        if (!Number.isFinite(n)) {
            showToast(`${label} must be a number.`, 'error');
            return;
        }
        if (fid === 'log_strike' && (n < 0 || n > 360)) { showToast('Strike must be 0-360°.', 'error'); return; }
        if (fid === 'log_dip' && (n < 0 || n > 90)) { showToast('Dip must be 0-90°.', 'error'); return; }
        if (fid === 'log_accuracy' && n < 0) { showToast('Accuracy must be non-negative.', 'error'); return; }
    }

    const strikeRaw = document.getElementById('log_strike').value.trim();
    const dipRaw = document.getElementById('log_dip').value.trim();
    if ((strikeRaw && !dipRaw) || (!strikeRaw && dipRaw)) {
        showToast('Please fill both strike and dip, or leave both empty.', 'error');
        return;
    }

    const accuracyRaw = document.getElementById('log_accuracy').value.trim();
    if (accuracyRaw && parseFloat(accuracyRaw) > CONSTANTS.GPS_ACCURACY_WARNING) {
        if (!confirm('GPS accuracy is low (>20m). Save anyway?')) return;
    }

    const stations = getStations();
    const isEdit = !!State.editingStationId;

    if (!isEdit) {
        if (stations.some(s => s.id.toLowerCase() === id.toLowerCase())) {
            showToast('⚠️ Station ID already exists. Use a unique ID or edit the existing one.', 'error');
            return;
        }
    }

    const raw = {
        id: id,
        observer: document.getElementById('log_observer').value.trim(),
        location: document.getElementById('log_location').value.trim(),
        type: document.getElementById('log_type').value,
        datum: document.getElementById('log_datum').value,
        accuracy: accuracyRaw,
        elevation: document.getElementById('log_elevation').value.trim(),
        strike: strikeRaw,
        dip: dipRaw,
        planeType: document.getElementById('log_plane_type').value,
        uncertainty: document.getElementById('log_uncertainty').checked,
        gps: document.getElementById('log_gps').value.trim(),
        notes: document.getElementById('log_notes').value.trim(),
        result: document.getElementById('log_result').value.trim(),
        timestamp: new Date().toISOString()
    };

    if (isEdit) {
        const idx = stations.findIndex(s => s.id === State.editingStationId);
        if (idx >= 0) {
            raw.timestamp = stations[idx].timestamp;
            stations[idx] = raw;
        }
        State.editingStationId = null;
        showToast('✓ Station updated', 'success');
    } else {
        stations.unshift(raw);
        showToast('✓ Station saved locally', 'success');
    }

    saveStations(stations);
    renderStations();
    clearFieldForm();
}

function clearFieldForm() {
    ['log_id', 'log_observer', 'log_location', 'log_gps', 'log_notes', 'log_result',
     'log_accuracy', 'log_elevation', 'log_strike', 'log_dip'].forEach(fid => {
        const el = document.getElementById(fid);
        if (el) el.value = '';
    });
    document.getElementById('log_uncertainty').checked = false;
    document.getElementById('log_plane_type').value = '';
    document.getElementById('log_type').value = 'siwalik';
    document.getElementById('log_datum').value = 'WGS84';
    document.getElementById('gps_accuracy_warning').style.display = 'none';
    State.editingStationId = null;
    try { localStorage.removeItem(DRAFT_KEY); } catch (e) {}
}

function renderStations() {
    const stations = getStations();
    document.getElementById('stationCount').textContent = stations.length;

    let filtered = stations.filter(s => {
        if (State.filter.type !== 'all' && s.type !== State.filter.type) return false;
        if (State.filter.search) {
            const hay = `${s.id} ${s.location} ${s.observer} ${s.notes} ${s.result}`.toLowerCase();
            if (!hay.includes(State.filter.search)) return false;
        }
        return true;
    });

    filtered.sort((a, b) => {
        if (State.filter.sort === 'oldest') return new Date(a.timestamp) - new Date(b.timestamp);
        if (State.filter.sort === 'id') return a.id.localeCompare(b.id);
        if (State.filter.sort === 'elevation') {
            const ea = parseFloat(a.elevation) || 0;
            const eb = parseFloat(b.elevation) || 0;
            return eb - ea;
        }
        return new Date(b.timestamp) - new Date(a.timestamp);
    });

    const list = document.getElementById('stationList');
    if (filtered.length === 0) {
        list.innerHTML = '<div class="empty-state">' + (stations.length === 0 ? 'No stations saved yet. Use the form above or save directly from the classifier/calculator.' : 'No stations match the current filter.') + '</div>';
        return;
    }

    list.innerHTML = filtered.map(s => {
        const notes = s.notes ? escapeHtml(s.notes).substring(0, 80) + (s.notes.length > 80 ? '...' : '') : '';
        const gps = s.gps ? ` · 📍 ${escapeHtml(s.gps)}` : '';
        const unc = s.uncertainty ? ' · ⚠️ Uncertain' : '';
        const result = s.result ? `<br><small style="color:var(--accent);">${escapeHtml(s.result)}</small>` : '';
        const ts = new Date(s.timestamp).toLocaleString();
        return `
            <div class="station-card">
                <div class="station-id">${escapeHtml(s.id)}</div>
                <div class="station-info">
                    <strong>${escapeHtml(s.location || '(no location)')}</strong> · ${escapeHtml(s.type)}${result}
                    ${notes ? `<div class="meta">${notes}</div>` : ''}
                    <div class="meta">${escapeHtml(ts)}${gps}${unc}</div>
                </div>
                <div class="station-actions">
                    <button class="icon-btn" data-action="edit" data-id="${escapeHtml(s.id)}" title="Edit">✏️</button>
                    <button class="icon-btn danger" data-action="delete" data-id="${escapeHtml(s.id)}" title="Delete">🗑️</button>
                </div>
            </div>
        `;
    }).join('');

    list.querySelectorAll('[data-action="edit"]').forEach(btn => {
        btn.addEventListener('click', () => editStation(btn.dataset.id));
    });
    list.querySelectorAll('[data-action="delete"]').forEach(btn => {
        btn.addEventListener('click', () => deleteStation(btn.dataset.id));
    });
}

function editStation(id) {
    const stations = getStations();
    const s = stations.find(x => x.id === id);
    if (!s) return;

    State.editingStationId = id;
    document.getElementById('log_id').value = s.id;
    document.getElementById('log_observer').value = s.observer || '';
    document.getElementById('log_location').value = s.location || '';
    document.getElementById('log_type').value = s.type || 'siwalik';
    document.getElementById('log_datum').value = s.datum || 'WGS84';
    document.getElementById('log_accuracy').value = s.accuracy || '';
    document.getElementById('log_elevation').value = s.elevation || '';
    document.getElementById('log_strike').value = s.strike || '';
    document.getElementById('log_dip').value = s.dip || '';
    document.getElementById('log_plane_type').value = s.planeType || '';
    document.getElementById('log_uncertainty').checked = !!s.uncertainty;
    document.getElementById('log_gps').value = s.gps || '';
    document.getElementById('log_notes').value = s.notes || '';
    document.getElementById('log_result').value = s.result || '';

    document.querySelector('[data-tab="fieldlog"]').click();
    document.getElementById('log_id').scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('log_id').focus();
    showToast('Editing station — change fields and click Save Station', 'success');
}

function deleteStation(id) {
    if (!confirm(`Delete station "${id}"?`)) return;
    const stations = getStations().filter(s => s.id !== id);
    saveStations(stations);
    renderStations();
    showToast('Station deleted', 'success');
}

function clearAllStations() {
    const stations = getStations();
    if (stations.length === 0) { showToast('No stations to clear.', 'error'); return; }
    if (!confirm(`Delete ALL ${stations.length} saved stations? This cannot be undone.`)) return;
    saveStations([]);
    renderStations();
    showToast('All stations cleared', 'success');
}

function exportCSV() {
    const stations = getStations();
    if (stations.length === 0) { showToast('No stations to export.', 'error'); return; }

    const headers = ['Station ID', 'Observer', 'Location', 'Type', 'Datum', 'Accuracy(m)', 'Elevation(m)', 'Strike', 'Dip', 'Plane Type', 'Uncertain', 'GPS', 'Notes', 'Result', 'Timestamp'];
    const escapeCsv = (v) => {
        const s = String(v ?? '');
        if (s.includes(',') || s.includes('"') || s.includes('\n')) {
            return '"' + s.replace(/"/g, '""') + '"';
        }
        return s;
    };
    const rows = stations.map(s => [
        escapeCsv(s.id), escapeCsv(s.observer), escapeCsv(s.location), escapeCsv(s.type),
        escapeCsv(s.datum), escapeCsv(s.accuracy), escapeCsv(s.elevation),
        escapeCsv(s.strike), escapeCsv(s.dip), escapeCsv(s.planeType),
        s.uncertainty ? 'Yes' : 'No', escapeCsv(s.gps), escapeCsv(s.notes),
        escapeCsv(s.result), escapeCsv(s.timestamp)
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `field_stations_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('✓ CSV exported', 'success');
}

function exportJSON() {
    const stations = getStations();
    if (stations.length === 0) { showToast('No stations to export.', 'error'); return; }
    const backup = {
        version: '2.0',
        exported: new Date().toISOString(),
        total_stations: stations.length,
        data: stations
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `field_stations_backup_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('✓ JSON backup exported', 'success');
}

function importJSON(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        try {
            const data = JSON.parse(ev.target.result);
            const imported = Array.isArray(data.data) ? data.data : Array.isArray(data) ? data : null;
            if (!imported) { showToast('Invalid JSON format.', 'error'); return; }

            const existing = getStations();
            const existingIds = new Set(existing.map(s => s.id.toLowerCase()));
            let added = 0, skipped = 0;

            imported.forEach(s => {
                if (!s.id) { skipped++; return; }
                if (existingIds.has(s.id.toLowerCase())) { skipped++; return; }
                existing.unshift(s);
                existingIds.add(s.id.toLowerCase());
                added++;
            });

            saveStations(existing);
            renderStations();
            showToast(`✓ Imported ${added} stations${skipped ? ` (${skipped} duplicates skipped)` : ''}`, 'success');
        } catch (err) {
            showToast('Could not parse JSON file.', 'error');
        }
        e.target.value = '';
    };
    reader.readAsText(file);
}

function importCSV(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
        try {
            const text = ev.target.result;
            const { records } = Csv.parse(text);
            if (records.length === 0) {
                showToast('CSV has no data rows.', 'error');
                e.target.value = '';
                return;
            }

            const mapped = records.map(rec => Csv.toStation(rec)).filter(s => s && s.id);
            if (mapped.length === 0) {
                showToast('No valid stations found. Make sure there is a "Station ID" (or "id") column.', 'error');
                e.target.value = '';
                return;
            }

            const existing = getStations();
            const existingIds = new Set(existing.map(s => s.id.toLowerCase()));
            let added = 0, skipped = 0;
            const invalid = records.length - mapped.length;

            mapped.forEach(s => {
                if (existingIds.has(s.id.toLowerCase())) { skipped++; return; }
                if (!s.timestamp || isNaN(new Date(s.timestamp).getTime())) {
                    s.timestamp = new Date().toISOString();
                }
                existing.unshift(s);
                existingIds.add(s.id.toLowerCase());
                added++;
            });

            saveStations(existing);
            renderStations();

            let msg = `✓ Imported ${added} stations`;
            const extras = [];
            if (skipped) extras.push(`${skipped} duplicates skipped`);
            if (invalid) extras.push(`${invalid} rows without ID`);
            if (extras.length) msg += ` (${extras.join(', ')})`;
            showToast(msg, 'success');
        } catch (err) {
            console.error('CSV import error:', err);
            showToast('Could not parse CSV file: ' + err.message, 'error');
        }
        e.target.value = '';
    };
    reader.readAsText(file);
}

function getGPS() {
    if (!navigator.geolocation) { showToast('Geolocation not supported.', 'error'); return; }
    showToast('📍 Getting GPS location…');
    navigator.geolocation.getCurrentPosition(
        (pos) => {
            const { latitude, longitude, accuracy, altitude } = pos.coords;
            const accStr = accuracy ? ` (±${Math.round(accuracy)}m)` : '';
            document.getElementById('log_gps').value = `${latitude.toFixed(6)}, ${longitude.toFixed(6)}${accStr}`;

            const accInput = document.getElementById('log_accuracy');
            if (accInput && !accInput.value) accInput.value = Math.round(accuracy || 0);

            const elevInput = document.getElementById('log_elevation');
            if (elevInput && !elevInput.value && altitude !== null && altitude !== undefined) {
                elevInput.value = Math.round(altitude);
            }

            const warn = document.getElementById('gps_accuracy_warning');
            if (accuracy && accuracy > CONSTANTS.GPS_ACCURACY_WARNING) {
                warn.style.display = 'block';
                showToast('✓ GPS captured (low accuracy)', 'error');
            } else {
                warn.style.display = 'none';
                showToast('✓ GPS captured', 'success');
            }
            saveDraft();
        },
        (err) => { showToast('GPS error: ' + err.message, 'error'); },
        { enableHighAccuracy: true, timeout: 10000 }
    );
}

function convertDatum() {
    const gpsRaw = document.getElementById('log_gps').value.trim();
    if (!gpsRaw) { showToast('Enter GPS coordinates first.', 'error'); return; }

    const m = gpsRaw.match(/(-?\d+(?:\.\d+)?)\s*[°,]?\s*[,\s]\s*(-?\d+(?:\.\d+)?)/);
    if (!m) { showToast('Could not parse coordinates. Use "lat, lon" format.', 'error'); return; }

    const lat = parseFloat(m[1]);
    const lon = parseFloat(m[2]);
    const elevRaw = document.getElementById('log_elevation').value.trim();
    const elev = elevRaw ? parseFloat(elevRaw) : 0;

    const currentDatum = document.getElementById('log_datum').value;
    let result;
    try {
        if (currentDatum === 'WGS84') {
            result = Datum.wgs84ToEverest(lat, lon, elev);
            document.getElementById('log_datum').value = 'Everest1830';
            showToast(`🔄 Converted WGS84 → Everest 1830 (Δlat ${result.latDelta.toFixed(4)}°, Δlon ${result.lonDelta.toFixed(4)}°, Δelev ${result.elevDelta.toFixed(1)}m)`, 'success');
        } else {
            result = Datum.everestToWgs84(lat, lon, elev);
            document.getElementById('log_datum').value = 'WGS84';
            showToast(`🔄 Converted Everest 1830 → WGS84 (Δlat ${result.latDelta.toFixed(4)}°, Δlon ${result.lonDelta.toFixed(4)}°, Δelev ${result.elevDelta.toFixed(1)}m)`, 'success');
        }
    } catch (e) {
        showToast(e.message, 'error');
        return;
    }

    document.getElementById('log_gps').value = `${result.lat.toFixed(6)}, ${result.lon.toFixed(6)}`;
    document.getElementById('log_elevation').value = result.elev.toFixed(1);
    saveDraft();
}

// ========================================
// GLOSSARY
// ========================================
function bindGlossary() {
    const list = document.getElementById('glossary_list');
    if (!list) return;
    list.innerHTML = GLOSSARY.map(g => `
        <div class="glossary-item">
            <div class="glossary-term">${escapeHtml(g.term)}</div>
            <div class="glossary-def">${escapeHtml(g.def)}</div>
        </div>
    `).join('');
}

// ========================================
// KEYBOARD SHORTCUTS
// ========================================
function bindKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const tabs = ['siwalik', 'thrust', 'fieldlog', 'about'];
        const n = parseInt(e.key);
        if (n >= 1 && n <= tabs.length) {
            e.preventDefault();
            document.querySelector(`.tool-tab[data-tab="${tabs[n - 1]}"]`)?.click();
        }
    });
}

// ========================================
// BOOTSTRAP
// ========================================
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHimalayanGeologyTools);
} else {
    initHimalayanGeologyTools();
}
