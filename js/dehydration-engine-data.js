// js/dehydration-engine-data.js
// Safety-corrected scientific data for the Dehydration Science Engine
// Fixes applied: conservative aw tables, corrected Tg advice, 7-10 day jar test,
// cleaned food lists, cassava detox warning, removed dangerous items

export const MATRIX_CLASSES = {
    "1": {
        name: "High Moisture, High Soluble Solids, High Organic Acids",
        examples: "Mango, Apple, Citrus, Pineapple, Papaya, Lychee, Grapes, Pear, Plum, Apricot, Kiwi, Peach, Pomegranate, Guava, Passion Fruit, Berries",
        defaultMC: 85, smc_max: 18, eq_mc_wb: 3.5, k_base: 0.338, ea_kj_mol: 30.0,
        sugar: "high", fiber: "medium", acid: "high", fat: "low",
        protocol: "Two-stage: 50-55°C initial, drop to 40-45°C final to prevent Maillard browning."
    },
    "2": {
        name: "High Moisture, High Soluble Solids, Low-Moderate Acids",
        examples: "Banana, Persimmon, Ripe Jackfruit, Sweet Cherry, Fig, Melon, Sapodilla, Custard Apple, Dates",
        defaultMC: 80, smc_max: 15, eq_mc_wb: 3.5, k_base: 0.318, ea_kj_mol: 32.0,
        sugar: "high", fiber: "medium", acid: "medium", fat: "low",
        protocol: "Mandatory pretreatment (citric acid/blanching). Strict final MC ≤12-15%."
    },
    "3": {
        name: "Very High Moisture, Low Soluble Solids, High Organic Acids",
        examples: "Tomato, Strawberry, Hog Plum, Lemon, Lime, Cranberry, Rhubarb, Tamarind, Sour Cherry, Green Mango",
        defaultMC: 92, smc_max: 15, eq_mc_wb: 3.0, k_base: 0.287, ea_kj_mol: 28.0,
        sugar: "low", fiber: "medium", acid: "high", fat: "low",
        protocol: "Steady airflow 50-60°C. Prone to cell collapse if dried too fast."
    },
    "4": {
        name: "Very High Moisture, Low Soluble Solids, Low Acids",
        examples: "Cucumber, Spinach, Cabbage, Lettuce, Celery, Cauliflower, Broccoli, Green Beans, Okra, Eggplant, Radish, Zucchini, Bell Pepper",
        defaultMC: 94, smc_max: 10, eq_mc_wb: 2.5, k_base: 0.4, ea_kj_mol: 26.0,
        sugar: "low", fiber: "high", acid: "low", fat: "low",
        protocol: "Strict blanching required. Must reach crisp/brittle state (≤8-10% MC) for a_w ≤ 0.60."
    },
    "5": {
        name: "Moderate Moisture, Starch-Dominant Structure",
        examples: "Potato, Sweet Potato, Taro, Yam, Pumpkin, Beetroot, Carrot, Turnip, Parsnip, Corn, Peas, Lentils",
        defaultMC: 75, smc_max: 10, eq_mc_wb: 3.0, k_base: 0.45, ea_kj_mol: 30.0,
        sugar: "low", fiber: "high", acid: "low", fat: "low",
        protocol: "Thin slicing (3-5mm). 55-60°C after blanching. Do not exceed 65°C. WARNING: Cassava requires detoxification (peeling, soaking, fermenting) BEFORE drying to remove cyanogenic glycosides. This tool does not cover detox protocols."
    },
    "6": {
        name: "Low Moisture, High Volatile Oils/Aromatic Compounds (Dried)",
        examples: "Dried Ginger, Dried Turmeric, Cardamom, Chili, Black Pepper, Mint, Oregano, Coriander, Rose Petals, Basil, Thyme, Rosemary, Cinnamon, Clove",
        defaultMC: 70, smc_max: 10, eq_mc_wb: 2.5, k_base: 0.61, ea_kj_mol: 34.0,
        sugar: "low", fiber: "high", acid: "low", fat: "low",
        protocol: "Split approach: Thick rhizomes 55-60°C, delicate leaves/petals 35-42°C. Final MC ≤8-10%."
    },
    "7": {
        name: "Non-Plant Cellular Structure (Fungi/Chitin-Based)",
        examples: "Shiitake, Oyster Mushroom, Button Mushroom, Portobello, Maitake, Lion's Mane, Morel, Truffle, Porcini",
        defaultMC: 90, smc_max: 10, eq_mc_wb: 2.5, k_base: 0.45, ea_kj_mol: 29.0,
        sugar: "low", fiber: "high", acid: "low", fat: "low",
        protocol: "High initial airflow 45-55°C. Do not wash heavily; brush clean to avoid saturating porous tissue."
    },
    "8": {
        name: "High Protein, Pre-Fermented or Legume-Based",
        examples: "Soybeans (Tempeh, Natto, Miso), Chickpeas, Lentils, Mung Beans, Black Gram, Pigeon Pea, Fermented Black Beans",
        defaultMC: 60, smc_max: 12, eq_mc_wb: 4.0, k_base: 0.4, ea_kj_mol: 36.0,
        sugar: "low", fiber: "high", acid: "low", fat: "low",
        protocol: "Gentle steady heat 45-50°C with controlled humidity/recirculation to prevent severe case hardening."
    }
};

// CORRECTED: Conservative, safety-first water activity estimates
export const AW_ESTIMATION_TABLES = {
    "1": { 10: 0.45, 12: 0.50, 15: 0.58, 18: 0.65, 20: 0.72, 25: 0.80 },
    "2": { 8: 0.42, 10: 0.48, 12: 0.55, 15: 0.62, 18: 0.70, 22: 0.78 },
    "3": { 10: 0.40, 12: 0.47, 15: 0.55, 18: 0.62, 20: 0.68 },
    "4": { 6: 0.25, 8: 0.32, 10: 0.38, 12: 0.45, 15: 0.55 },
    "5": { 6: 0.28, 8: 0.35, 10: 0.42, 12: 0.50, 15: 0.58 },
    "6": { 6: 0.25, 8: 0.33, 10: 0.40, 12: 0.48, 15: 0.56 },
    "7": { 6: 0.28, 8: 0.36, 10: 0.44, 12: 0.52, 15: 0.60 },
    "8": { 8: 0.38, 10: 0.45, 12: 0.55, 15: 0.65, 18: 0.72 }
};

export const RR_BENCHMARKS = {
    "1": { excellent: 3.0, good: 2.2, acceptable: 1.7, note: "Fruits are rarely rehydrated; low RR is acceptable" },
    "2": { excellent: 3.0, good: 2.2, acceptable: 1.7, note: "Fruits are rarely rehydrated; low RR is acceptable" },
    "3": { excellent: 4.0, good: 3.0, acceptable: 2.2, note: "Tomatoes/strawberries should rehydrate well for cooking" },
    "4": { excellent: 5.5, good: 4.0, acceptable: 3.0, note: "Vegetables must rehydrate fully for culinary use" },
    "5": { excellent: 3.5, good: 2.8, acceptable: 2.2, note: "Starchy roots should soften evenly when rehydrated" },
    "6": { excellent: 3.0, good: 2.3, acceptable: 1.8, note: "Rhizomes should release flavor when rehydrated" },
    "7": { excellent: 4.5, good: 3.5, acceptable: 2.5, note: "Mushrooms must rehydrate to near-fresh texture" },
    "8": { excellent: 2.8, good: 2.2, acceptable: 1.8, note: "Legumes should soften without disintegrating" }
};

// STRICTER MICROBIAL THRESHOLDS (Safety-corrected)
export const MICROBIAL_THRESHOLDS = {
    safe: { max: 0.60, label: "Safe", color: "success", description: "Mold growth inhibited. Shelf-stable for 6-12+ months in moisture-barrier packaging." },
    caution: { max: 0.65, label: "Caution", color: "warning", description: "Osmophilic yeast/mold risk. Requires moisture-barrier packaging + oxygen absorber. Shelf life 3-6 months." },
    risk: { max: 0.70, label: "High Risk", color: "danger", description: "Do NOT store sealed at room temperature. High mold risk. Consume immediately or return to dryer." },
    danger: { max: 1.0, label: "DANGER", color: "danger", description: "Toxin-producing mold (e.g., Aspergillus) risk. Product is UNSAFE for storage. Return to dryer immediately." }
};

// CORRECTED: Fixed Tg advice, 7-10 day jar test, removed dangerous food items
export const DEFECT_DIAGNOSIS = {
    visual: {
        "uniform": { cause: null, fix: null },
        "darkened": { cause: "Non-enzymatic browning (Maillard reaction) occurred during drying or storage.", fix: "Reduce final-phase temperature to 40-45°C. Ensure product is fully cooled before packaging." },
        "enzymatic_brown": { cause: "Enzymatic browning due to incomplete enzyme inactivation before drying.", fix: "Add a 1-2 hour pre-treatment phase at 65°C with exhaust closed (20-25% open) to raise product core above 60°C. Alternatively, use citric acid dip (1% solution for 10 min) before drying." },
        "glossy": { cause: "Sugar migration to surface (case hardening) or product was packaged while still warm, trapping moisture.", fix: "Cool product completely (to room temperature) before packaging. Reduce final-phase temperature. Check with 7-10 day jar test for residual moisture." },
        "mold": { cause: "Microbial growth due to insufficient drying (final MC too high) or packaging while warm.", fix: "DISCARD affected product. Ensure final MC is below the Safe Moisture Content (SMC) for this matrix class. Verify with 7-10 day jar test." },
        "spotted": { cause: "Uneven drying due to inconsistent slice thickness, overcrowded trays, or poor air circulation.", fix: "Slice uniformly to same thickness. Reduce tray load by 20%. Rotate trays mid-cycle." },
        "shriveled": { cause: "Excessive initial temperature caused rapid surface drying and cell collapse.", fix: "Start drying at lower temperature (45-50°C) with high airflow. Gradually increase temperature in later phases." }
    },
    tactile: {
        "perfect": { cause: null, fix: null },
        "sticky": { cause: "Final moisture too high for the sugar content, causing amorphous sugars to become rubbery and hygroscopic (above glass transition temperature, Tg).", fix: "Dry to a lower final MC (reduce by 2-3%). Do NOT add acid to fix this — acid lowers Tg and increases stickiness. Instead, use anti-caking agents, package with desiccants, or dry longer at 40°C with high exhaust." },
        "hard_outside": { cause: "Case hardening — surface sealed too quickly, trapping moisture inside.", fix: "Start at lower temperature (45-50°C) with 100% exhaust open for first 2 hours. Slice thinner (3-5mm)." },
        "brittle": { cause: "Over-drying or excessive temperature, causing cellular structure to become glassy and fragile.", fix: "Reduce total drying time by 10-15%. Lower final-phase temperature." },
        "tough": { cause: "Fiber over-drying or prolonged exposure to moderate heat, tightening the cellulose/chitin matrix.", fix: "Reduce total drying time. For high-fiber products, consider blanching before drying to soften cell walls." },
        "powdery": { cause: "Starch retrogradation (cooling recrystallization) or cellular collapse from rapid moisture loss.", fix: "Blanch starchy crops before drying to properly gelatinize starch. Dry at steady, moderate temperature (50-55°C)." }
    },
    aroma: {
        "pleasant": { cause: null, fix: null },
        "cooked": { cause: "Maillard reaction or caramelization from excessive temperature, especially in final phase.", fix: "Reduce final-phase temperature to 40-45°C." },
        "sour": { cause: "Fermentation began before or during drying due to slow initial drying or high ambient humidity.", fix: "Process within 4-6 hours of harvest. Start drying immediately at higher temperature (55-60°C) with 100% exhaust." },
        "rancid": { cause: "Lipid oxidation in high-fat products due to exposure to oxygen, light, or heat.", fix: "Dry at lower temperature (35-42°C). Use oxygen-barrier packaging (foil-lined). Add oxygen absorbers." },
        "none": { cause: "Volatile aroma compounds lost due to excessive temperature or over-drying.", fix: "Reduce drying temperature, especially for herbs/spices (35-42°C)." },
        "chemical": { cause: "Contamination from cleaning agents, fuel exhaust, or improper pre-treatment chemicals.", fix: "Ensure gas heater exhaust does not enter drying chamber. Rinse pre-treatment chemicals thoroughly. DISCARD affected batch." }
    },
    jar: {
        "clear": { cause: null, fix: null },
        "foggy": { cause: "Residual moisture is migrating from product core to surface and condensing in sealed jar. Product is NOT shelf-stable yet.", fix: "Return product to dryer for additional 1-2 hours at 45°C with high exhaust. Re-test with 7-10 day jar test after cooling." },
        "not_done": { cause: "Jar test not performed — shelf stability is unverified.", fix: "Place cooled product in a sealed glass jar for 7-10 days at room temperature to allow moisture to fully equilibrate. Check for condensation. If clear, product is shelf-stable." }
    }
};

export const MOUTHFEEL_DIAGNOSIS = {
    "crispy": {
        label: "Perfectly Crispy / Brittle", science: "Glassy State Achieved",
        explanation: "The product's moisture content is below its glass transition temperature (Tg). The amorphous sugars/starches are in a rigid, glassy state, producing a clean shatter when bitten.",
        fix: "PACKAGE IMMEDIATELY in moisture-barrier packaging (foil-lined bags with oxygen absorbers). If exposed to humid air, the product will absorb moisture, cross Tg, and become chewy/sticky within hours.",
        shelfLife: "6-12 months in moisture-barrier packaging"
    },
    "chewy": {
        label: "Perfectly Chewy / Leathery (Good)", science: "Rubbery State — Controlled",
        explanation: "The product is in the ideal rubbery state — moisture is high enough to keep sugars plasticized, but low enough to prevent stickiness.",
        fix: "Maintain current parameters. Store in moderate moisture-barrier packaging.",
        shelfLife: "4-8 months in sealed packaging"
    },
    "sticky": {
        label: "Sticky / Tacky (Defect)", science: "Sugar Glass Transition — Exceeded",
        explanation: "The product's moisture content has pushed it ABOVE its glass transition temperature. The amorphous sugars have become rubbery and hygroscopic. Note: Adding acid lowers Tg further, making this worse.",
        fix: "Dry to lower final MC (reduce by 2-3% WB). Add a final low-temperature phase (40°C) with 100% exhaust for 1-2 hours. Store with desiccant packets in moisture-barrier packaging.",
        shelfLife: "Reduced — 2-4 months, high risk of further degradation"
    },
    "tough": {
        label: "Tough / Leathery (Negative)", science: "Case Hardening or Fiber Over-Crosslinking",
        explanation: "The surface sealed too quickly during drying (case hardening), OR prolonged heat exposure has caused cellulose/chitin fibers to crosslink and toughen.",
        fix: "Start drying at lower temperature (45-50°C) with 100% exhaust open. Slice thinner (3-5mm).",
        shelfLife: "Stable but poor eating quality"
    },
    "gritty": {
        label: "Gritty / Mealy / Chalky", science: "Starch Retrogradation or Cellular Collapse",
        explanation: "Starches have recrystallized improperly during cooling (retrogradation), OR rapid moisture loss caused cell walls to collapse.",
        fix: "Blanch starchy crops before drying to properly gelatinize starch (90-100°C water, 3-5 min). Dry at steady, moderate temperature (50-55°C).",
        shelfLife: "Stable but poor eating quality"
    }
};

// HACCP & HYGIENE DATA (Codex CAC/RCP 5-1971 Aligned)
export const HAZARD_MAP = {
    "1": {
        biological: [
            { hazard: "Osmophilic yeasts (Zygosaccharomyces bailii)", source: "Survives in high-sugar, acidic environments; contaminates via equipment or air", codex: "7.2" },
            { hazard: "Molds (Aspergillus, Penicillium)", source: "Airborne spores; grows if aw > 0.70 or packaging compromised", codex: "7.2" },
            { hazard: "Salmonella spp.", source: "Contaminated irrigation water, animal feces, or worker hygiene", codex: "7.1" }
        ],
        chemical: [
            { hazard: "Patulin (mold mycotoxin)", source: "Produced by Penicillium expansum in bruised fruit before drying", codex: "7.3" },
            { hazard: "Pesticide residues", source: "Pre-harvest chemical application exceeding MRLs", codex: "7.3" },
            { hazard: "Sulfite residues", source: "Excessive pre-treatment with sodium metabisulfite (>2000 ppm)", codex: "7.3" }
        ],
        physical: [
            { hazard: "Fruit pits, seeds, stems", source: "Incomplete sorting/pitting before drying", codex: "7.4" },
            { hazard: "Insect fragments", source: "Field infestation or storage pest ingress", codex: "7.4" },
            { hazard: "Soil particles", source: "Inadequate washing of raw material", codex: "7.4" }
        ]
    },
    "2": {
        biological: [
            { hazard: "Bacillus cereus", source: "Soil-borne spores survive on fruit surface; germinates if cooling is slow", codex: "7.2" },
            { hazard: "Clostridium perfringens", source: "Environmental contamination; spores survive mild heat", codex: "7.2" },
            { hazard: "Aflatoxin-producing molds", source: "Pre-drying storage in warm, humid conditions", codex: "7.3" }
        ],
        chemical: [
            { hazard: "Pesticide residues", source: "Pre-harvest application; concentrates during drying", codex: "7.3" },
            { hazard: "Ethylene oxide residues", source: "Improper fumigation of raw material", codex: "7.3" }
        ],
        physical: [
            { hazard: "Seeds, stones, stems", source: "Inadequate pre-sorting", codex: "7.4" },
            { hazard: "Glass fragments", source: "Broken processing equipment", codex: "7.4" }
        ]
    },
    "3": {
        biological: [
            { hazard: "E. coli O157:H7", source: "Contaminated irrigation water or animal feces", codex: "7.1" },
            { hazard: "Salmonella spp.", source: "Contaminated water, birds, or worker hygiene", codex: "7.1" },
            { hazard: "Listeria monocytogenes", source: "Environmental harborage in wet processing areas", codex: "7.1" }
        ],
        chemical: [
            { hazard: "Pesticide residues", source: "Pre-harvest application", codex: "7.3" },
            { hazard: "Heavy metals (Cd, Pb)", source: "Contaminated soil or irrigation water", codex: "7.3" }
        ],
        physical: [
            { hazard: "Soil, stones, sand", source: "Inadequate washing", codex: "7.4" },
            { hazard: "Insect fragments", source: "Field or storage infestation", codex: "7.4" }
        ]
    },
    "4": {
        biological: [
            { hazard: "Listeria monocytogenes", source: "CRITICAL: Survives refrigeration; harbors in wet drains and equipment", codex: "7.1" },
            { hazard: "E. coli O157:H7", source: "CRITICAL: Low infectious dose; from contaminated irrigation water", codex: "7.1" },
            { hazard: "Clostridium botulinum spores", source: "CRITICAL for low-acid vegetables; survives blanching if inadequate", codex: "7.2" },
            { hazard: "Salmonella spp.", source: "Animal feces, irrigation water, worker hygiene", codex: "7.1" }
        ],
        chemical: [
            { hazard: "Pesticide residues", source: "Pre-harvest application; concentrates during drying", codex: "7.3" },
            { hazard: "Nitrate accumulation", source: "Excessive fertilizer use (especially leafy greens)", codex: "7.3" },
            { hazard: "Heavy metals", source: "Contaminated soil or water", codex: "7.3" }
        ],
        physical: [
            { hazard: "Soil, stones, gravel", source: "Inadequate washing and sorting", codex: "7.4" },
            { hazard: "Glass, metal fragments", source: "Processing equipment failure", codex: "7.4" },
            { hazard: "Insect fragments, rodent hair", source: "Pest ingress in facility", codex: "7.4" }
        ]
    },
    "5": {
        biological: [
            { hazard: "Bacillus cereus", source: "CRITICAL: Spores survive blanching; germinate if product held 5-60°C >4 hours", codex: "7.2" },
            { hazard: "Clostridium perfringens", source: "Soil-borne; spores survive cooking; multiplies during slow cooling", codex: "7.2" }
        ],
        chemical: [
            { hazard: "Acrylamide", source: "Formed when starch-rich products exceed 120°C (Maillard reaction)", codex: "7.3" },
            { hazard: "Glycoalkaloids (solanine)", source: "Natural toxin in green potatoes; concentrates if sprouts not removed", codex: "7.3" },
            { hazard: "Cyanogenic glycosides (cassava)", source: "CRITICAL: Raw cassava contains linamarin; requires detoxification (peeling, soaking, fermenting) BEFORE drying", codex: "7.3" }
        ],
        physical: [
            { hazard: "Stones, soil clods", source: "Inadequate washing of root vegetables", codex: "7.4" },
            { hazard: "Metal fragments", source: "Slicer blade wear or breakage", codex: "7.4" }
        ]
    },
    "6": {
        biological: [
            { hazard: "Salmonella spp.", source: "CRITICAL: Survives for months in low-moisture spices/herbs", codex: "7.1" },
            { hazard: "Bacillus cereus", source: "Soil-borne spores on rhizomes (ginger, turmeric)", codex: "7.1" },
            { hazard: "Aflatoxins", source: "Mold growth during improper storage of raw material", codex: "7.3" }
        ],
        chemical: [
            { hazard: "Essential oil degradation", source: "Excessive drying temperature (>60°C for delicate herbs)", codex: "7.3" },
            { hazard: "Pesticide residues", source: "Concentrates during drying", codex: "7.3" },
            { hazard: "Aflatoxins, ochratoxins", source: "Mold growth in improperly stored raw spices", codex: "7.3" }
        ],
        physical: [
            { hazard: "Stones, stems, foreign seeds", source: "Inadequate cleaning/sorting", codex: "7.4" },
            { hazard: "Insect fragments, webbing", source: "Storage pest infestation", codex: "7.4" },
            { hazard: "Dust, soil particles", source: "Inadequate washing of rhizomes", codex: "7.4" }
        ]
    },
    "7": {
        biological: [
            { hazard: "Wild mushroom toxins (amatoxins, gyromitrin)", source: "CRITICAL: Misidentification of wild species; lethal even in small amounts", codex: "7.3" },
            { hazard: "Listeria monocytogenes", source: "Post-drying contamination in wet processing areas", codex: "7.1" },
            { hazard: "Salmonella spp.", source: "Contaminated substrate or handling", codex: "7.1" }
        ],
        chemical: [
            { hazard: "Heavy metals (Cd, Pb, Hg)", source: "Mushrooms bioaccumulate metals from substrate/soil", codex: "7.3" },
            { hazard: "Pesticide residues", source: "Contaminated growing substrate", codex: "7.3" }
        ],
        physical: [
            { hazard: "Substrate particles (straw, wood chips)", source: "Incomplete separation after harvest", codex: "7.4" },
            { hazard: "Soil particles", source: "Inadequate brushing/cleaning (do NOT wash heavily)", codex: "7.4" },
            { hazard: "Insect fragments", source: "Growing environment contamination", codex: "7.4" }
        ]
    },
    "8": {
        biological: [
            { hazard: "Salmonella spp.", source: "CRITICAL: Survives in low-moisture legumes for months", codex: "7.1" },
            { hazard: "Bacillus cereus", source: "Spore-former; survives cooking; multiplies if cooling is slow", codex: "7.2" },
            { hazard: "Clostridium botulinum", source: "CRITICAL for fermented products; anaerobic pockets in dense masses", codex: "7.2" },
            { hazard: "Aflatoxins", source: "Pre-harvest or storage mold growth on legumes", codex: "7.3" }
        ],
        chemical: [
            { hazard: "Biogenic amines (histamine, tyramine)", source: "Formed during uncontrolled fermentation", codex: "7.3" },
            { hazard: "Mycotoxins (aflatoxin, ochratoxin)", source: "Mold growth on raw legumes before processing", codex: "7.3" },
            { hazard: "Lectins, trypsin inhibitors", source: "Natural toxins in raw legumes; inactivated only by proper cooking", codex: "7.3" }
        ],
        physical: [
            { hazard: "Stones, foreign seeds", source: "Inadequate cleaning of raw legumes", codex: "7.4" },
            { hazard: "Metal fragments", source: "Grinding/milling equipment wear", codex: "7.4" }
        ]
    }
};

export const CCP_VALIDATORS = {
    ccp1_preTreatment: {
        name: "CCP 1: Pre-Treatment (Blanching / Enzyme Inactivation)",
        codex: "Codex CAC/RCP 5-1971, Section 7.2 (Control of Operation)",
        validation: (tempC, timeMin) => {
            const passes = (tempC >= 85 && timeMin >= 2) || (tempC >= 90 && timeMin >= 1);
            const details = [];
            if (tempC < 85) details.push(`Temperature ${tempC}°C is BELOW critical limit of 85°C`);
            if (timeMin < 2 && tempC < 90) details.push(`Time ${timeMin} min is BELOW critical limit of 2 min`);
            if (tempC >= 85 && timeMin >= 2) details.push(`✓ Achieves 5-log pathogen reduction target`);
            if (tempC >= 85 && tempC < 90) details.push(`✓ Adequate for enzyme inactivation (PPO, POD)`);
            return { passes, details };
        }
    },
    ccp2_cooling: {
        name: "CCP 2: Cooling Environment",
        codex: "Codex CAC/RCP 5-1971, Section 7.2.1 (Temperature Control)",
        validation: (rhPct, tempC, timeHr) => {
            const passes = rhPct <= 40 && tempC <= 25 && timeHr <= 4;
            const details = [];
            if (rhPct > 40) details.push(`RH ${rhPct}% EXCEEDS critical limit of 40% — product will re-absorb moisture`);
            if (tempC > 25) details.push(`Temperature ${tempC}°C EXCEEDS critical limit of 25°C — condensation risk`);
            if (timeHr > 4) details.push(`Cooling time ${timeHr}h EXCEEDS 4-hour limit — bacterial growth risk`);
            if (passes) details.push(`✓ Cooling parameters meet all critical limits`);
            return { passes, details };
        }
    },
    ccp3_packaging: {
        name: "CCP 3: Packaging (matched to a_w)",
        codex: "Codex CAC/RCP 5-1971, Section 7.2.3 (Packaging)",
        validation: (awValue, packagingType, productTempC) => {
            const passes = [];
            const fails = [];
            if (productTempC > 30) {
                fails.push(`Product temperature ${productTempC}°C exceeds 30°C limit — condensation will occur inside sealed package`);
            } else {
                passes.push(`✓ Product cooled to ≤30°C before sealing`);
            }
            if (awValue > 0.70 && packagingType !== 'barrier_o2') {
                fails.push(`a_w ${awValue.toFixed(2)} > 0.70 requires moisture-barrier + oxygen absorber packaging. Current choice is insufficient.`);
            } else if (awValue > 0.60 && (packagingType === 'permeable' || packagingType === 'sealed_plastic')) {
                fails.push(`a_w ${awValue.toFixed(2)} > 0.60 requires at least sealed plastic with moisture barrier`);
            } else {
                passes.push(`✓ Packaging type is appropriate for a_w ${awValue.toFixed(2)}`);
            }
            if (awValue > 0.65 && packagingType !== 'barrier_o2') {
                fails.push(`For a_w > 0.65, oxygen absorbers are required to prevent mold growth`);
            }
            return { passes: fails.length === 0, passes_items: passes, fails_items: fails };
        }
    }
};

export const HYGIENE_SOPS = {
    general: [
        { codex: "Section 3.1 (Premises)", title: "Facility Design & Location", sop: "Drying facility must be located away from pollution sources (open drains, livestock, dust-generating industries). Floors must be impervious, non-slip, and sloped to drains. Walls must be light-colored, washable, and free of cracks. Ceilings must prevent dust accumulation and condensation drip.", verification: "Monthly visual inspection; annual structural audit" },
        { codex: "Section 4.1 (Equipment)", title: "Equipment Materials & Design", sop: "All food-contact surfaces (drying trays, slicers, sorting tables) must be food-grade 304 or 316 stainless steel, food-grade plastic, or glass. WOOD IS PROHIBITED for food-contact surfaces due to microbial harborage. Equipment must be designed for easy disassembly and cleaning.", verification: "Verify material certificates; quarterly equipment inspection" },
        { codex: "Section 5.1 (Water Supply)", title: "Water Quality", sop: "All water used for washing raw material, blanching, or ice-making must meet WHO drinking water standards. Water must be tested quarterly for E. coli, coliforms, and chemical contaminants. Records must be maintained for 2 years.", verification: "Quarterly water testing; maintain lab reports" },
        { codex: "Section 6.1 (Control of Operation)", title: "Temperature & Time Control", sop: "Critical time-temperature combinations must be monitored and recorded every 30 minutes during blanching and drying. Any deviation from critical limits must trigger immediate corrective action and product hold.", verification: "Continuous temperature logging; daily record review" },
        { codex: "Section 7.1 (Hygiene Personnel)", title: "Personnel Hygiene", sop: "All workers must wash hands with soap and potable water before starting work, after toilet use, after handling raw material, and after any contamination event. Workers with diarrhea, vomiting, jaundice, or infected wounds must be excluded from food handling. Clean outer garments, hairnets, and dedicated footwear are mandatory.", verification: "Daily pre-shift hygiene checks; annual medical screening" }
    ],
    matrixSpecific: {
        "1": [
            { codex: "7.2", title: "High-Sugar Matrix Cooling", sop: "Cooling must occur in a dedicated low-humidity (<40% RH) room. High-sugar products are hygroscopic and will re-absorb moisture rapidly if cooled in humid air, causing surface stickiness and mold risk." }
        ],
        "2": [
            { codex: "7.2", title: "Mandatory Pre-Treatment", sop: "Sub-acid fruits MUST receive validated pre-treatment (citric acid dip ≥1% for 10 min OR blanching ≥85°C for 2 min) before drying to prevent enzymatic browning and reduce pathogen load." }
        ],
        "3": [
            { codex: "7.4", title: "Raw Material Washing", sop: "High-moisture acidic products must be washed in potable water with agitation to remove soil and reduce microbial load. Wash water must be changed every 30 min or when visibly dirty." }
        ],
        "4": [
            { codex: "7.2", title: "Low-Acid Vegetable Safety", sop: "CRITICAL: Low-acid vegetables (pH >4.6) require validated blanching (≥85°C, ≥2 min) to achieve 5-log reduction of E. coli and inactivate C. botulinum spores. Final MC must be ≤10% to achieve a_w ≤0.60." },
            { codex: "7.2.1", title: "Post-Drying Cooling", sop: "Cool product to <25°C in <4 hours in a room with RH <40%. Any deviation risks Listeria growth and moisture re-absorption." }
        ],
        "5": [
            { codex: "7.2", title: "Starch Gelatinization Control", sop: "Starch-dominant products must be blanched to fully gelatinize starch (90-100°C water, 3-5 min) before drying. Drying temperature must NOT exceed 65°C to prevent case hardening and trapped moisture." },
            { codex: "7.3", title: "Cassava Detoxification Warning", sop: "CRITICAL: Cassava contains cyanogenic glycosides (linamarin). It MUST be peeled, soaked, and fermented BEFORE drying to remove toxins. This tool does not cover detox protocols — consult FAO/WHO cassava processing guidelines." },
            { codex: "7.3", title: "Acrylamide Prevention", sop: "Do not exceed 120°C at any point. Store raw potatoes above 8°C to prevent reducing sugar accumulation (which forms acrylamide when heated)." }
        ],
        "6": [
            { codex: "7.2", title: "Volatile Oil Preservation", sop: "Delicate herbs and petals must be dried at 35-42°C maximum. Thick rhizomes (dried ginger, dried turmeric) may be dried at 55-60°C. Verify final MC ≤10% to prevent mold." },
            { codex: "7.3", title: "Mycotoxin Control", sop: "Inspect raw spices for mold before drying. Reject any batch with visible mold or musty odor. Test high-risk spices (chili, black pepper) for aflatoxins annually." }
        ],
        "7": [
            { codex: "7.3", title: "Wild Mushroom Identification", sop: "CRITICAL: Only trained mycologists may approve wild mushroom species for processing. Amatoxin-containing species (Amanita phalloides and relatives) are LETHAL and cannot be destroyed by drying or cooking. Maintain photo reference guide and expert verification log." },
            { codex: "7.4", title: "Cleaning Method", sop: "Do NOT wash mushrooms heavily — brush clean to avoid saturating porous tissue. Washing increases drying time and microbial risk." }
        ],
        "8": [
            { codex: "7.2", title: "Fermentation Control", sop: "For pre-fermented products (natto, tempeh, miso): maintain fermentation at controlled temperature (37-42°C) with defined starter culture. Monitor pH drop to <5.0 within 24 hours to inhibit pathogens. Reject any batch with off-odors or pH >5.5 after 24h." },
            { codex: "7.3", title: "Biogenic Amine Prevention", sop: "Use only fresh, mold-free raw legumes. Control fermentation temperature strictly — uncontrolled fermentation produces histamine and tyramine (biogenic amines) which cause allergic reactions." }
        ]
    }
};
