// js/dehydration-engine-math.js
// Pure physics and math module for the Dehydration Science Engine

export const CONSTANTS = Object.freeze({
    R_UNIVERSAL: 8.314462618,
    R_VAPOR: 461.522,
    P0_STD_KPA: 101.325,
    T0_STD_K: 288.15,
    LAPSE_RATE_K_M: 0.0065,
    GRAVITY: 9.80665,
    M_DRY_AIR: 0.0289644,
    M_WATER: 0.01801528,
    BAROMETRIC_EXPONENT: (9.80665 * 0.0289644) / (8.314462618 * 0.0065),
    HUMIDITY_RATIO_FACTOR: 0.01801528 / 0.0289644,
    CP_DRY_AIR: 1.006,
    CP_WATER_VAPOR: 1.86,
    H_FG0: 2501.0,
    DEFAULT_REF_TEMP_C: 50,
    DEFAULT_REF_THICKNESS_MM: 5,
    DEFAULT_EA_KJ_MOL: 30.0
});

export const Physics = {
    wbToDb: (wb) => {
        if (!Number.isFinite(wb) || wb < 0 || wb >= 100) {
            throw new RangeError('Wet-basis moisture content must be in [0, 100).');
        }
        return wb / (100 - wb);
    },

    dbToWb: (db) => {
        if (!Number.isFinite(db) || db < 0) {
            throw new RangeError('Dry-basis moisture ratio must be >= 0.');
        }
        return (100 * db) / (1 + db);
    },

    getThicknessFactor: (mm, refMm = CONSTANTS.DEFAULT_REF_THICKNESS_MM) => {
        if (!Number.isFinite(mm) || mm <= 0) {
            throw new RangeError('Slice thickness must be > 0 mm.');
        }
        if (!Number.isFinite(refMm) || refMm <= 0) {
            throw new RangeError('Reference thickness must be > 0 mm.');
        }
        return Math.pow(mm / refMm, 2);
    },

    getTempFactor: (
        tempC,
        refTempC = CONSTANTS.DEFAULT_REF_TEMP_C,
        eaKjMol = CONSTANTS.DEFAULT_EA_KJ_MOL
    ) => {
        const tK = tempC + 273.15;
        const tRefK = refTempC + 273.15;
        if (!Number.isFinite(tK) || tK <= 0 || !Number.isFinite(tRefK) || tRefK <= 0) {
            throw new RangeError('Temperatures must be above absolute zero.');
        }
        if (!Number.isFinite(eaKjMol) || eaKjMol < 0) {
            throw new RangeError('Activation energy must be >= 0 kJ/mol.');
        }
        const eaJ = eaKjMol * 1000;
        return Math.exp((-eaJ / CONSTANTS.R_UNIVERSAL) * ((1 / tK) - (1 / tRefK)));
    },

    effectiveRateConstant: (
        kRef,
        thicknessMm,
        tempC,
        eaKjMol = CONSTANTS.DEFAULT_EA_KJ_MOL,
        refTempC = CONSTANTS.DEFAULT_REF_TEMP_C,
        refMm = CONSTANTS.DEFAULT_REF_THICKNESS_MM
    ) => {
        if (!Number.isFinite(kRef) || kRef <= 0) {
            throw new RangeError('Reference drying constant k must be > 0 h⁻¹.');
        }
        const thicknessFactor = Physics.getThicknessFactor(thicknessMm, refMm);
        const tempFactor = Physics.getTempFactor(tempC, refTempC, eaKjMol);
        return (kRef * tempFactor) / thicknessFactor;
    },

    calculateTime: (mc0_wb, mc_final_wb, k, thicknessFactor, tempFactor, me_wb = 0) => {
        if (!Number.isFinite(k) || k <= 0) {
            throw new RangeError('Drying rate constant k must be > 0.');
        }
        if (!Number.isFinite(thicknessFactor) || thicknessFactor <= 0) {
            throw new RangeError('Thickness factor must be > 0.');
        }
        if (!Number.isFinite(tempFactor) || tempFactor <= 0) {
            throw new RangeError('Temperature factor must be > 0.');
        }
        if (mc_final_wb >= mc0_wb) {
            return 0;
        }
        if (mc_final_wb <= me_wb) {
            throw new RangeError(
                `Target moisture (${mc_final_wb}%) must exceed equilibrium moisture (${me_wb}%).`
            );
        }

        const m0_db = Physics.wbToDb(mc0_wb);
        const mf_db = Physics.wbToDb(mc_final_wb);
        const me_db = Physics.wbToDb(me_wb);

        const mrTarget = (mf_db - me_db) / (m0_db - me_db);
        const baseTime = -Math.log(mrTarget) / k;
        return (baseTime * thicknessFactor) / tempFactor;
    },

    calculateMultiPhaseSchedule: ({
        mc0_wb,
        me_wb = 0,
        kRef,
        thicknessMm,
        eaKjMol = CONSTANTS.DEFAULT_EA_KJ_MOL,
        refTempC = CONSTANTS.DEFAULT_REF_TEMP_C,
        refMm = CONSTANTS.DEFAULT_REF_THICKNESS_MM,
        phases
    }) => {
        if (!Array.isArray(phases) || phases.length === 0) {
            throw new RangeError('At least one drying phase is required.');
        }

        let currentDb = Physics.wbToDb(mc0_wb);
        const me_db = Physics.wbToDb(me_wb);
        let totalTime = 0;

        const schedule = phases.map((p, index) => {
            if (!Number.isFinite(p.durationHours) || p.durationHours <= 0) {
                throw new RangeError(`Phase ${index + 1} duration must be > 0 hours.`);
            }

            const kPhase = Physics.effectiveRateConstant(
                kRef,
                thicknessMm,
                p.tempC,
                eaKjMol,
                refTempC,
                refMm
            );

            const startMcWb = Physics.dbToWb(currentDb);
            currentDb = me_db + (currentDb - me_db) * Math.exp(-kPhase * p.durationHours);
            const endMcWb = Physics.dbToWb(currentDb);
            totalTime += p.durationHours;

            return {
                tempC: p.tempC,
                damper: p.damper,
                durationHours: p.durationHours,
                timeHours: p.durationHours,
                kPhase: kPhase,
                startMcWb: startMcWb,
                endMcWb: endMcWb
            };
        });

        const finalMcWb = Physics.dbToWb(currentDb);

        return {
            totalTime: totalTime,
            finalMcWb: finalMcWb,
            schedule: schedule
        };
    },

    calculateYield: (initialWeight, mc0_wb, mc_final_wb) => {
        if (!Number.isFinite(initialWeight) || initialWeight <= 0) {
            throw new RangeError('Initial weight must be > 0 kg.');
        }
        if (!Number.isFinite(mc0_wb) || mc0_wb < 0 || mc0_wb >= 100) {
            throw new RangeError('Initial moisture must be in [0, 100).');
        }
        if (!Number.isFinite(mc_final_wb) || mc_final_wb < 0 || mc_final_wb >= 100) {
            throw new RangeError('Target final moisture must be in [0, 100).');
        }
        if (mc_final_wb > mc0_wb) {
            throw new RangeError('Target final moisture cannot exceed initial moisture.');
        }

        const solidsKg = initialWeight * (1 - mc0_wb / 100);
        const finalWeight = solidsKg / (1 - mc_final_wb / 100);
        const yieldPct = (finalWeight / initialWeight) * 100;
        return {
            solidsKg,
            finalWeight,
            yieldPct,
            waterRemoved: initialWeight - finalWeight
        };
    },

    latentHeatVaporization: (tempC) => 2501.0 - 2.381 * tempC,

    theoreticalMinEnergyKwh: (waterRemovedKg, avgTempC = 50) => {
        if (!Number.isFinite(waterRemovedKg) || waterRemovedKg < 0) {
            throw new RangeError('Water removed must be >= 0 kg.');
        }
        return (waterRemovedKg * Physics.latentHeatVaporization(avgTempC)) / 3600;
    },

    calculatePressure: (altitudeM) => {
        if (!Number.isFinite(altitudeM) || altitudeM < -500 || altitudeM > 11000) {
            throw new RangeError('Altitude must be within [-500, 11000] m (troposphere).');
        }
        const ratio = (CONSTANTS.T0_STD_K - CONSTANTS.LAPSE_RATE_K_M * altitudeM) / CONSTANTS.T0_STD_K;
        return CONSTANTS.P0_STD_KPA * Math.pow(ratio, CONSTANTS.BAROMETRIC_EXPONENT);
    },

    satVaporPressure: (tempC) => {
        if (!Number.isFinite(tempC) || tempC < -80 || tempC > 120) {
            throw new RangeError('Temperature must be within [-80, 120]°C.');
        }
        if (tempC >= 0) {
            return 0.61121 * Math.exp((18.678 - tempC / 234.5) * (tempC / (257.14 + tempC)));
        }
        return 0.61115 * Math.exp((23.036 - tempC / 333.7) * (tempC / (279.82 + tempC)));
    },

    invertSatVaporPressure: (eaKpa) => {
        if (!Number.isFinite(eaKpa) || eaKpa <= 0) {
            throw new RangeError('Vapor pressure must be > 0 kPa.');
        }
        let low = -80;
        let high = 120;
        const pLow = Physics.satVaporPressure(low);
        const pHigh = Physics.satVaporPressure(high);
        if (eaKpa < pLow || eaKpa > pHigh) {
            throw new RangeError('Vapor pressure outside supported range [-80, 120]°C.');
        }
        for (let i = 0; i < 64; i++) {
            const mid = (low + high) / 2;
            const pMid = Physics.satVaporPressure(mid);
            if (Math.abs(pMid - eaKpa) < 1e-10) {
                return mid;
            }
            if (pMid < eaKpa) {
                low = mid;
            } else {
                high = mid;
            }
        }
        return (low + high) / 2;
    },

    calculateDewPoint: (tempC, rh) => {
        if (!Number.isFinite(rh) || rh < 0 || rh > 100) {
            throw new RangeError('Relative humidity must be within [0, 100]%.');
        }
        if (rh === 0) {
            return null;
        }
        const ea = Physics.satVaporPressure(tempC) * (rh / 100);
        return Physics.invertSatVaporPressure(ea);
    },

    temperatureForTargetRH: (eaKpa, targetRhPct) => {
        if (eaKpa <= 0 || targetRhPct <= 0 || targetRhPct > 100) {
            return null;
        }
        const esNeeded = eaKpa / (targetRhPct / 100);
        try {
            return Physics.invertSatVaporPressure(esNeeded);
        } catch {
            return null;
        }
    },

    calculateVPD: (tempC, rh) => {
        if (!Number.isFinite(rh) || rh < 0 || rh > 100) {
            throw new RangeError('Relative humidity must be within [0, 100]%.');
        }
        const es = Physics.satVaporPressure(tempC);
        return es * (1 - rh / 100);
    },

    calculateHumidityRatio: (tempC, rh, pressureKpa) => {
        if (!Number.isFinite(rh) || rh < 0 || rh > 100) {
            throw new RangeError('Relative humidity must be within [0, 100]%.');
        }
        const ea = Physics.satVaporPressure(tempC) * (rh / 100);
        if (!Number.isFinite(pressureKpa) || pressureKpa <= ea) {
            throw new RangeError('Barometric pressure must exceed water vapor pressure.');
        }
        return (CONSTANTS.HUMIDITY_RATIO_FACTOR * ea) / (pressureKpa - ea) * 1000;
    },

    calculateAbsoluteHumidity: (tempC, rh) => {
        if (!Number.isFinite(rh) || rh < 0 || rh > 100) {
            throw new RangeError('Relative humidity must be within [0, 100]%.');
        }
        const eaPa = Physics.satVaporPressure(tempC) * (rh / 100) * 1000;
        const tK = tempC + 273.15;
        return (eaPa / (CONSTANTS.R_VAPOR * tK)) * 1000;
    },

    calculateEnthalpy: (tempC, humidityRatioGkg) => {
        const w = humidityRatioGkg / 1000;
        return CONSTANTS.CP_DRY_AIR * tempC + w * (CONSTANTS.H_FG0 + CONSTANTS.CP_WATER_VAPOR * tempC);
    },

    calculateHeatedAirState: (altitudeM, ambientTempC, ambientRhPct, targetTempC, targetRhPct = 40) => {
        const pressureKpa = Physics.calculatePressure(altitudeM);
        const esAmbient = Physics.satVaporPressure(ambientTempC);
        const eaKpa = esAmbient * (ambientRhPct / 100);
        const dewPointC = Physics.calculateDewPoint(ambientTempC, ambientRhPct);
        const ambientVpdKpa = esAmbient - eaKpa;
        const humidityRatioGkg = Physics.calculateHumidityRatio(ambientTempC, ambientRhPct, pressureKpa);
        const absHumidityGm3 = Physics.calculateAbsoluteHumidity(ambientTempC, ambientRhPct);

        const esTarget = Physics.satVaporPressure(targetTempC);
        const heatedRhPct = Math.min(100, (eaKpa / esTarget) * 100);
        const heatedVpdKpa = Math.max(0, esTarget - eaKpa);
        const targetHumidityRatioGkg = Physics.calculateHumidityRatio(targetTempC, targetRhPct, pressureKpa);
        const dehumidifyGkg = Math.max(0, humidityRatioGkg - targetHumidityRatioGkg);
        const tempForTargetRhC = Physics.temperatureForTargetRH(eaKpa, targetRhPct);

        const enthalpyAmbientKjKg = Physics.calculateEnthalpy(ambientTempC, humidityRatioGkg);
        const enthalpyHeatedKjKg = Physics.calculateEnthalpy(targetTempC, humidityRatioGkg);

        return {
            pressureKpa,
            eaKpa,
            dewPointC,
            ambientVpdKpa,
            humidityRatioGkg,
            absHumidityGm3,
            heatedRhPct,
            heatedVpdKpa,
            targetRhPct,
            targetHumidityRatioGkg,
            dehumidifyGkg,
            tempForTargetRhC,
            enthalpyAmbientKjKg,
            enthalpyHeatedKjKg
        };
    }
};
