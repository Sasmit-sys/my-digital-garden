// js/himalayan-geology-math.js
// Pure math functions for the Himalayan Geology Field Tools.
// No DOM access. All functions throw RangeError on invalid input.

import { DATUM_PARAMS, SIWALIK_RULES, SIWALIK_CHECKS, FOSSIL_RULES } from './himalayan-geology-data.js';

// ========================================
// CONSTANTS
// ========================================
export const CONSTANTS = Object.freeze({
    DEG: Math.PI / 180,
    RAD: 180 / Math.PI,
    MIN_OBSERVATIONS: 3,
    DIP_SLOPE_WARNING_THRESHOLD: 2.0,
    GPS_ACCURACY_WARNING: 20.0
});

// ========================================
// ANGLE UTILITIES
// ========================================
export const Angles = {
    normalizeAz: (az) => ((az % 360) + 360) % 360,

    // Signed smallest angle from a to b, in [-180, 180]
    signedDiff: (b, a) => {
        let d = (b - a) % 360;
        if (d > 180) d -= 360;
        if (d < -180) d += 360;
        return d;
    },

    // Unsigned smallest angle, in [0, 180]
    absDiff: (a, b) => {
        const d = Angles.signedDiff(b, a);
        return Math.abs(d);
    }
};

// ========================================
// APPARENT DIP — FORWARD
// tan(app) = tan(dip) × cos(signed_angle)
// Positive = dips down in section direction; negative = rises in section direction
// ========================================
export const ApparentDip = {
    forward: (dipDir, dipAngle, sectionTrend) => {
        if (!Number.isFinite(dipDir) || !Number.isFinite(dipAngle) || !Number.isFinite(sectionTrend)) {
            throw new RangeError('All inputs must be finite numbers.');
        }
        if (dipDir < 0 || dipDir > 360) throw new RangeError('Dip direction must be 0–360°.');
        if (sectionTrend < 0 || sectionTrend > 360) throw new RangeError('Section trend must be 0–360°.');
        if (dipAngle < 0 || dipAngle > 90) throw new RangeError('True dip must be 0–90°.');

        const signedAngle = Angles.signedDiff(sectionTrend, dipDir);
        const tanApp = Math.tan(dipAngle * CONSTANTS.DEG) * Math.cos(signedAngle * CONSTANTS.DEG);
        const appDip = Math.atan(tanApp) * CONSTANTS.RAD;

        return {
            apparentDip: appDip,
            signedAngle,
            absAngle: Math.abs(signedAngle),
            explanation: buildForwardExplanation(dipAngle, sectionTrend, appDip, signedAngle)
        };
    }
};

function buildForwardExplanation(dipAngle, trend, appDip, signedAngle) {
    const sign = appDip >= 0 ? 'down' : 'up';
    const absApp = Math.abs(appDip).toFixed(1);
    return `True dip ${dipAngle}° seen in a ${trend}°-trending cut: plane appears to dip ${absApp}° ${sign} in the section direction (signed angle from dip direction: ${signedAngle.toFixed(0)}°).`;
}

// ========================================
// APPARENT DIP — REVERSE
// Two signed apparent dips on distinct trends → true (dip direction, dip angle)
// ========================================
export const ApparentDipReverse = {
    solve: (t1, a1, t2, a2) => {
        if (![t1, a1, t2, a2].every(Number.isFinite)) {
            throw new RangeError('All inputs must be finite numbers.');
        }
        if (t1 < 0 || t1 > 360 || t2 < 0 || t2 > 360) {
            throw new RangeError('Trends must be 0–360°.');
        }
        if (a1 <= -90 || a1 >= 90 || a2 <= -90 || a2 >= 90) {
            throw new RangeError('Signed apparent dips must be strictly between −90° and +90°.');
        }

        const a = Math.tan(a1 * CONSTANTS.DEG);
        const b = Math.tan(a2 * CONSTANTS.DEG);
        const beta = Angles.signedDiff(t2, t1) * CONSTANTS.DEG;
        const sinB = Math.sin(beta);
        const cosB = Math.cos(beta);

        if (Math.abs(sinB) < 1e-6) {
            throw new RangeError('The two section trends must be different (not parallel).');
        }

        const tanDeltaSq = (a * a * sinB * sinB + (b - a * cosB) * (b - a * cosB)) / (sinB * sinB);
        const tanDelta = Math.sqrt(tanDeltaSq);

        if (tanDelta < 1e-9) {
            return {
                trueDip: 0,
                trueDipDir: null,
                horizontal: true,
                explanation: 'Both apparent dips are ~0°, indicating a horizontal plane (dip = 0°). Dip direction is undefined.'
            };
        }

        const trueDip = Math.atan(tanDelta) * CONSTANTS.RAD;
        const cosTheta1 = a / tanDelta;
        const sinTheta1 = (b / tanDelta - cosTheta1 * cosB) / sinB;

        const norm = Math.hypot(cosTheta1, sinTheta1);
        if (norm < 1e-9) {
            throw new RangeError('Numerical failure: cannot determine dip direction. Check input values.');
        }

        const theta1 = Math.atan2(sinTheta1, cosTheta1) * CONSTANTS.RAD;
        const trueDipDir = Angles.normalizeAz(t1 + theta1);

        return {
            trueDip,
            trueDipDir,
            horizontal: false,
            explanation: `From signed apparent dips ${a1}°@${t1}° and ${a2}°@${t2}° → true orientation: ${trueDip.toFixed(1)}° dipping toward ${trueDipDir.toFixed(0)}°.`
        };
    }
};

// ========================================
// TRUE THICKNESS
// t = |w × sin(dip − slope)|
// ========================================
export const Thickness = {
    calculate: (dip, width, slope) => {
        if (![dip, width, slope].every(Number.isFinite)) {
            throw new RangeError('All inputs must be finite numbers.');
        }
        if (dip < 0 || dip > 90) throw new RangeError('Dip must be 0–90°.');
        if (width < 0) throw new RangeError('Width must be non-negative.');
        if (slope < -90 || slope > 90) throw new RangeError('Slope must be −90 to 90°.');

        const thickness = Math.abs(width * Math.sin((dip - slope) * CONSTANTS.DEG));
        const dipSlopeWarning = Math.abs(dip - slope) < CONSTANTS.DIP_SLOPE_WARNING_THRESHOLD;

        let warning = null;
        if (dipSlopeWarning) {
            warning = 'Ground slope is nearly equal to dip — the outcrop is on a dip slope. In this case the thickness formula is invalid (thickness appears zero but the outcrop is not zero-thick).';
        }

        return {
            thickness,
            dipSlopeWarning,
            warning,
            explanation: `Outcrop width ${width} m, dip ${dip}°, ground slope ${slope}° → true stratigraphic thickness ${thickness.toFixed(2)} m.`
        };
    }
};

// ========================================
// DATUM CONVERSION (WGS84 ↔ Everest 1830)
// Molodensky-Badekas 7-parameter transformation
// ========================================
export const Datum = {
    wgs84ToEverest: (lat, lon, elev = 0) => {
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
            throw new RangeError('Latitude and longitude must be finite numbers.');
        }
        if (lat < -90 || lat > 90) throw new RangeError('Latitude must be −90 to 90°.');
        if (lon < -180 || lon > 180) throw new RangeError('Longitude must be −180 to 180°.');
        if (!Number.isFinite(elev)) elev = 0;

        const p = DATUM_PARAMS.toWGS84;
        return Datum._transform(lat, lon, elev,
            -p.dx, -p.dy, -p.dz, -p.rx, -p.ry, -p.rz, -p.ds,
            DATUM_PARAMS.WGS84, DATUM_PARAMS.Everest1830);
    },

    everestToWgs84: (lat, lon, elev = 0) => {
        if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
            throw new RangeError('Latitude and longitude must be finite numbers.');
        }
        if (lat < -90 || lat > 90) throw new RangeError('Latitude must be −90 to 90°.');
        if (lon < -180 || lon > 180) throw new RangeError('Longitude must be −180 to 180°.');
        if (!Number.isFinite(elev)) elev = 0;

        const p = DATUM_PARAMS.toWGS84;
        return Datum._transform(lat, lon, elev,
            p.dx, p.dy, p.dz, p.rx, p.ry, p.rz, p.ds,
            DATUM_PARAMS.Everest1830, DATUM_PARAMS.WGS84);
    },

    _transform: (latDeg, lonDeg, elev, dx, dy, dz, rx, ry, rz, ds, src, tgt) => {
        const lat = latDeg * CONSTANTS.DEG;
        const lon = lonDeg * CONSTANTS.DEG;

        const a = src.a;
        const f = src.f;
        const e2 = 2 * f - f * f;

        const sinLat = Math.sin(lat);
        const cosLat = Math.cos(lat);
        const sinLon = Math.sin(lon);
        const cosLon = Math.cos(lon);
        const N = a / Math.sqrt(1 - e2 * sinLat * sinLat);

        const X = (N + elev) * cosLat * cosLon;
        const Y = (N + elev) * cosLat * sinLon;
        const Z = (N * (1 - e2) + elev) * sinLat;

        const rxRad = rx * CONSTANTS.DEG / 3600;
        const ryRad = ry * CONSTANTS.DEG / 3600;
        const rzRad = rz * CONSTANTS.DEG / 3600;
        const scale = 1 + ds * 1e-6;

        const X2 = dx + scale * (X - rzRad * Y + ryRad * Z);
        const Y2 = dy + scale * (rzRad * X + Y - rxRad * Z);
        const Z2 = dz + scale * (-ryRad * X + rxRad * Y + Z);

        const aT = tgt.a;
        const fT = tgt.f;
        const e2T = 2 * fT - fT * fT;

        const p = Math.sqrt(X2 * X2 + Y2 * Y2);
        let latT = Math.atan2(Z2, p * (1 - e2T));
        for (let i = 0; i < 5; i++) {
            const sinLatT = Math.sin(latT);
            const NT = aT / Math.sqrt(1 - e2T * sinLatT * sinLatT);
            latT = Math.atan2(Z2 + e2T * NT * sinLatT, p);
        }
        const lonT = Math.atan2(Y2, X2);
        const sinLatT = Math.sin(latT);
        const NT = aT / Math.sqrt(1 - e2T * sinLatT * sinLatT);
        const elevT = p / Math.cos(latT) - NT;

        return {
            lat: latT * CONSTANTS.RAD,
            lon: lonT * CONSTANTS.RAD,
            elev: elevT,
            latDelta: (latT - lat) * CONSTANTS.RAD,
            lonDelta: (lonT - lon) * CONSTANTS.RAD,
            elevDelta: elevT - elev
        };
    }
};

// ========================================
// SIWALIK CLASSIFIER
// ========================================
export const Siwalik = {
    classify: (inputs) => {
        const scores = { Lower: 0, Middle: 0, Upper: 0 };
        const possible = { Lower: 0, Middle: 0, Upper: 0 };
        const contributions = [];
        let observationCount = 0;

        const addRule = (ruleKey, rule, label) => {
            if (!rule) return;
            scores.Lower += rule.Lower;
            scores.Middle += rule.Middle;
            scores.Upper += rule.Upper;
            const max = Math.max(rule.Lower, rule.Middle, rule.Upper);
            possible.Lower += max;
            possible.Middle += max;
            possible.Upper += max;
            observationCount++;
            contributions.push({ label, rule });
        };

        if (inputs.grain && SIWALIK_RULES.grain[inputs.grain]) {
            addRule('grain', SIWALIK_RULES.grain[inputs.grain], `Grain: ${inputs.grain}`);
        }
        if (inputs.color && SIWALIK_RULES.color[inputs.color]) {
            addRule('color', SIWALIK_RULES.color[inputs.color], `Color: ${inputs.color}`);
        }
        if (inputs.sorting && SIWALIK_RULES.sorting[inputs.sorting]) {
            addRule('sorting', SIWALIK_RULES.sorting[inputs.sorting], `Sorting: ${inputs.sorting}`);
        }
        if (inputs.round && SIWALIK_RULES.round[inputs.round]) {
            addRule('round', SIWALIK_RULES.round[inputs.round], `Roundness: ${inputs.round}`);
        }
        if (inputs.fabric && SIWALIK_RULES.fabric[inputs.fabric] && ['pebble', 'cobble', ''].includes(inputs.grain)) {
            addRule('fabric', SIWALIK_RULES.fabric[inputs.fabric], `Fabric: ${inputs.fabric}`);
        }
        if (inputs.fossils && FOSSIL_RULES[inputs.fossils]) {
            addRule('fossils', FOSSIL_RULES[inputs.fossils], `Fossil: ${inputs.fossils}`);
        }
        if (Array.isArray(inputs.checks)) {
            inputs.checks.forEach(key => {
                if (SIWALIK_CHECKS[key]) {
                    addRule(key, SIWALIK_CHECKS[key], `Structure: ${key}`);
                }
            });
        }

        if (observationCount < CONSTANTS.MIN_OBSERVATIONS) {
            return {
                ok: false,
                error: `Need at least ${CONSTANTS.MIN_OBSERVATIONS} observations for a meaningful classification. You have ${observationCount}.`,
                observationCount,
                scores,
                possible
            };
        }

        const highest = Math.max(scores.Lower, scores.Middle, scores.Upper);
        const leaders = Object.keys(scores).filter(k => scores[k] === highest);
        if (leaders.length !== 1) {
            return {
                ok: false,
                error: `Evidence is tied between ${leaders.join(' and ')}. Add more observations.`,
                observationCount,
                scores,
                possible
            };
        }

        const winner = leaders[0];
        const runnerUp = Object.keys(scores).filter(k => k !== winner).sort((a, b) => scores[b] - scores[a])[0];
        const margin = scores[winner] - scores[runnerUp];

        let confidence;
        if (observationCount >= 5 && margin >= 5) confidence = 'Strong';
        else if (observationCount >= 4 && margin >= 3) confidence = 'Moderate';
        else confidence = 'Weak';

        return {
            ok: true,
            winner,
            scores,
            possible,
            observationCount,
            margin,
            confidence,
            runnerUp,
            contributions
        };
    }
};

// ========================================
// CSV PARSING (for import)
// ========================================
export const Csv = {
    parse: (text) => {
        if (typeof text !== 'string') throw new RangeError('CSV text must be a string.');
        text = text.replace(/^\uFEFF/, '');
        const rows = [];
        let row = [];
        let field = '';
        let inQuotes = false;
        let i = 0;
        while (i < text.length) {
            const c = text[i];
            if (inQuotes) {
                if (c === '"') {
                    if (text[i + 1] === '"') { field += '"'; i += 2; continue; }
                    inQuotes = false; i++; continue;
                }
                field += c; i++; continue;
            }
            if (c === '"') { inQuotes = true; i++; continue; }
            if (c === ',') { row.push(field); field = ''; i++; continue; }
            if (c === '\r') { i++; continue; }
            if (c === '\n') {
                row.push(field); field = '';
                if (row.some(f => f !== '')) rows.push(row);
                row = []; i++; continue;
            }
            field += c; i++;
        }
        if (field !== '' || row.length > 0) {
            row.push(field);
            if (row.some(f => f !== '')) rows.push(row);
        }
        if (rows.length < 1) return { headers: [], records: [] };

        const headers = rows[0].map(h =>
            String(h).toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')
        );
        const records = rows.slice(1).map(r => {
            const obj = {};
            headers.forEach((h, idx) => { obj[h] = (r[idx] ?? '').trim(); });
            return obj;
        });
        return { headers, records };
    },

    toStation: (rec) => {
        const pick = (...keys) => {
            for (const k of keys) {
                if (rec[k] !== undefined && rec[k] !== '') return rec[k];
            }
            return '';
        };
        const id = pick('station_id', 'stationid', 'id', 'site', 'site_id');
        if (!id) return null;
        return {
            id: id,
            observer: pick('observer', 'recorder', 'author'),
            location: pick('location', 'location_description', 'place', 'site_name'),
            type: pick('type', 'observation_type', 'obs_type') || 'general',
            datum: pick('datum', 'coordinate_datum') || 'WGS84',
            accuracy: pick('accuracy_m', 'accuracy', 'gps_accuracy', 'gps_accuracy_m'),
            elevation: pick('elevation_m', 'elevation', 'elev', 'altitude'),
            strike: pick('strike', 'strike_deg', 'strike_degrees'),
            dip: pick('dip', 'dip_deg', 'dip_degrees'),
            planeType: pick('plane_type', 'planet_type', 'planetype'),
            uncertainty: /^(yes|true|1|y)$/i.test(pick('uncertain', 'uncertainty', 'flag')),
            gps: pick('gps', 'gps_coordinates', 'coordinates', 'coords', 'latlon'),
            notes: pick('notes', 'field_notes', 'comment', 'comments'),
            result: pick('result', 'result_summary', 'summary'),
            timestamp: pick('timestamp', 'date', 'datetime') || new Date().toISOString()
        };
    }
};

// ========================================
// INTERACTIVE CROSS-SECTION MATH
// ========================================
export const CrossSectionDrag = {
    computeDip: (px, py, ox, oy, minDip = 0, maxDip = 90) => {
        const dx = px - ox;
        const dy = py - oy;
        if (dx <= 0) {
            return { dip: minDip, valid: false };
        }
        const dip = Math.atan2(dy, dx) * CONSTANTS.RAD;
        const clamped = Math.max(minDip, Math.min(maxDip, dip));
        return { dip: clamped, valid: true };
    },

    pointerToViewBox: (svg, clientX, clientY) => {
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const ctm = svg.getScreenCTM();
        if (!ctm) return { x: 0, y: 0 };
        const svgPt = pt.matrixTransform(ctm.inverse());
        return { x: svgPt.x, y: svgPt.y };
    }
};

// ========================================
// FORMAT HELPERS
// ========================================
export const Format = {
    fixed: (n, d = 1) => Number(n).toFixed(d),
    pct: (n) => `${Math.round(n)}%`,
    deg: (n) => `${Number(n).toFixed(1)}°`
};
