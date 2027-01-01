// js/himalayan-geology-data.js
// Fixed scientific data for the Himalayan Geology Field Tools.
// Sources: Gansser (1964), Valdiya (1998), Dhital (2015), Upreti (1999),
//          Pandey et al. (2017), Defense Mapping Agency (1987), Barry et al. (2002).

// ========================================
// THRUST PRESETS
// ========================================
export const THRUST_PRESETS = {
    MFT: {
        name: 'Main Frontal Thrust',
        dipDir: 10,
        dip: 8,
        hanging: 'Siwalik Group (Churia)',
        footwall: 'Gangetic alluvium / Terai',
        note: 'Active fault. Very shallow north-dipping. Surface expression in Sub-Himalaya. Dip varies 5–15° along the front.'
    },
    MBT: {
        name: 'Main Boundary Thrust',
        dipDir: 15,
        dip: 45,
        hanging: 'Siwalik Group',
        footwall: 'Lesser Himalayan Sequence',
        note: 'Major thrust. Separates Siwaliks from Lesser Himalaya. Moderate dip.'
    },
    MCT: {
        name: 'Main Central Thrust',
        dipDir: 20,
        dip: 30,
        hanging: 'Greater Himalayan Sequence (GHS)',
        footwall: 'Lesser Himalayan Sequence',
        note: 'Major metamorphic boundary. Top-to-south shearing. High-grade rocks above low-grade.'
    },
    STDS: {
        name: 'South Tibetan Detachment System',
        dipDir: 0,
        dip: 20,
        hanging: 'Tethyan Sedimentary Sequence',
        footwall: 'Greater Himalayan Sequence',
        note: 'North-dipping extensional detachment; top-to-north shear sense.'
    }
};

// ========================================
// SIWALIK CLASSIFICATION RULES
// Each rule gives weighted points for Lower / Middle / Upper Siwalik.
// ========================================
export const SIWALIK_RULES = {
    grain: {
        clay:    { Lower: 3, Middle: 1, Upper: 0 },
        fine:    { Lower: 3, Middle: 1, Upper: 0 },
        medium:  { Lower: 0, Middle: 3, Upper: 1 },
        pebble:  { Lower: 0, Middle: 1, Upper: 3 },
        cobble:  { Lower: 0, Middle: 0, Upper: 4 }
    },
    color: {
        gray:    { Lower: 1, Middle: 3, Upper: 1 },
        brown:   { Lower: 2, Middle: 2, Upper: 2 },
        red:     { Lower: 3, Middle: 1, Upper: 2 },
        purple:  { Lower: 3, Middle: 0, Upper: 1 },
        mixed:   { Lower: 1, Middle: 1, Upper: 2 }
    },
    sorting: {
        well:     { Lower: 2, Middle: 2, Upper: 0 },
        moderate: { Lower: 1, Middle: 2, Upper: 2 },
        poor:     { Lower: 0, Middle: 1, Upper: 3 }
    },
    round: {
        angular:    { Lower: 0, Middle: 1, Upper: 3 },
        subangular: { Lower: 0, Middle: 2, Upper: 2 },
        subrounded: { Lower: 1, Middle: 2, Upper: 1 },
        rounded:    { Lower: 2, Middle: 2, Upper: 0 }
    },
    fabric: {
        mud:   { Lower: 2, Middle: 1, Upper: 0 },
        clast: { Lower: 0, Middle: 1, Upper: 3 }
    }
};

export const SIWALIK_CHECKS = {
    salt_pepper:  { Lower: 0, Middle: 3, Upper: 0 },
    calcareous:   { Lower: 2, Middle: 2, Upper: 0 },
    paleosol:     { Lower: 3, Middle: 0, Upper: 0 },
    crossbed:     { Lower: 0, Middle: 3, Upper: 1 },
    ripple:       { Lower: 3, Middle: 1, Upper: 0 },
    imbrication:  { Lower: 0, Middle: 1, Upper: 3 },
    bioturbation: { Lower: 3, Middle: 1, Upper: 0 },
    channel:      { Lower: 0, Middle: 2, Upper: 2 }
};

// Fossil → subgroup weighting (evidence for the classifier)
export const FOSSIL_RULES = {
    hexaprotodon:       { Lower: 0, Middle: 3, Upper: 1 },
    stegodon:           { Lower: 0, Middle: 3, Upper: 2 },
    elephas:            { Lower: 0, Middle: 0, Upper: 3 },
    equus:              { Lower: 0, Middle: 1, Upper: 3 },
    sivapithecus:       { Lower: 0, Middle: 3, Upper: 0 },
    hipparion:          { Lower: 0, Middle: 2, Upper: 2 },
    freshwater_mollusks:{ Lower: 2, Middle: 2, Upper: 0 },
    crocodile:          { Lower: 2, Middle: 2, Upper: 0 },
    tortoise:           { Lower: 2, Middle: 1, Upper: 1 }
};

// ========================================
// SIWALIK SUBGROUP INFO
// ========================================
export const SIWALIK_INFO = {
    Lower: {
        age: '~16 to 10 Ma (approximate; Miocene)',
        env: 'Floodplain / overbank deposits of a meandering river system.',
        fossils: 'Freshwater mollusks, vertebrate fragments, plant leaf impressions.',
        refs: 'Classic sections: Surai Khola, Tinau Khola, Hetauda–Amlekhganj.',
        hazard: 'Moderate landslide risk. Fine-grained units are weak and prone to slope failure during monsoon.',
        color: '#8B4513'
    },
    Middle: {
        age: '~10 to 5 Ma (approximate; Miocene)',
        env: 'Braided river channel deposits. Coarser sandstones with occasional mudstone interbeds.',
        fossils: 'Fish remains, freshwater bivalves, mammal teeth (Hexaprotodon, Stegodon).',
        refs: 'Well-exposed along Surai Khola, Rapti River, and many east-west flowing rivers.',
        hazard: 'Lower landslide risk than Lower Siwalik. However, differential weathering creates steep cliffs prone to rockfall.',
        color: '#A0522D'
    },
    Upper: {
        age: '~5 to ~0.8 Ma (approximate; Pliocene to Early Pleistocene)',
        env: 'Alluvial fan / braided river deposits. Massive, poorly sorted conglomerates with boulder beds.',
        fossils: 'Rare. Occasional large mammal bones (Elephas, Equus), but mostly barren.',
        refs: 'Exposed in northernmost Siwalik belt, e.g., Dang Deukhuri valley margins.',
        hazard: 'HIGH landslide and boulder-fall risk. Very permeable, prone to piping erosion.',
        color: '#D2691E'
    }
};

// ========================================
// SIWALIK PRESETS
// ========================================
export const SIWALIK_PRESETS = {
    lower: {
        grain: 'fine', color: 'gray', sorting: 'well', round: 'rounded', fabric: '',
        checks: ['salt_pepper', 'calcareous']
    },
    middle: {
        grain: 'medium', color: 'gray', sorting: 'moderate', round: 'subrounded', fabric: '',
        checks: ['salt_pepper', 'crossbed']
    },
    upper: {
        grain: 'cobble', color: 'brown', sorting: 'poor', round: 'subangular', fabric: 'clast',
        checks: ['imbrication']
    },
    mixed: {
        grain: 'medium', color: 'mixed', sorting: 'moderate', round: 'subrounded', fabric: '',
        checks: ['channel']
    }
};

// ========================================
// DATUM TRANSFORMATION PARAMETERS
// Everest 1830 → WGS84
// ========================================
export const DATUM_PARAMS = {
    WGS84: {
        a: 6378137.0,
        f: 1 / 298.257223563
    },
    Everest1830: {
        a: 6377276.345,
        f: 1 / 300.8017
    },
    // Transformation: Everest 1830 → WGS84 (Nepal)
    // Source: Defense Mapping Agency (1987), simplified for Nepal
    toWGS84: {
        dx: -295.0,
        dy: -736.0,
        dz: -257.0,
        rx: 0,
        ry: 0,
        rz: 0,
        ds: 0
    }
};

// ========================================
// GLOSSARY
// ========================================
export const GLOSSARY = [
    { term: 'Siwalik Group', def: 'The youngest major stratigraphic unit of the Nepal Himalaya, comprising the Churia Group. Divided into Lower, Middle, and Upper Siwalik subgroups.' },
    { term: 'MFT (Main Frontal Thrust)', def: 'The southernmost active thrust fault in the Himalaya, separating the Siwalik Group from the Gangetic alluvium.' },
    { term: 'MBT (Main Boundary Thrust)', def: 'A major thrust fault separating the Siwalik Group from the older Lesser Himalayan Sequence.' },
    { term: 'MCT (Main Central Thrust)', def: 'A major metamorphic thrust separating the Greater Himalayan Sequence from the Lesser Himalayan Sequence.' },
    { term: 'STDS (South Tibetan Detachment System)', def: 'A north-dipping extensional fault system separating the Tethyan Sedimentary Sequence from the Greater Himalayan Sequence.' },
    { term: 'Datum', def: 'A reference system for coordinates. WGS84 is used by GPS; Everest 1830 is used by Nepal topographic maps.' },
    { term: 'Apparent dip', def: 'The dip of a plane as seen in a cross-section that is not parallel to the dip direction. Always less than or equal to the true dip.' },
    { term: 'True dip', def: 'The maximum dip of a plane, measured perpendicular to strike.' },
    { term: 'Strike', def: 'The compass direction of a horizontal line on a tilted plane.' },
    { term: 'Dip direction', def: 'The compass direction in which a plane slopes downward. Perpendicular to strike.' },
    { term: 'Outcrop', def: 'The exposed part of a rock formation at the Earth\'s surface.' },
    { term: 'Stratigraphic thickness', def: 'The true thickness of a rock unit, measured perpendicular to bedding.' },
    { term: 'Paleosol', def: 'An ancient soil horizon preserved in the rock record, useful for identifying subaerial exposure.' },
    { term: 'Salt-and-pepper texture', def: 'A mottled appearance caused by mixed light and dark grains, typical of Middle Siwalik sandstones.' },
    { term: 'Imbrication', def: 'A fabric in which clasts are tilted in the direction of transport, indicating flow direction.' },
    { term: 'Fossil', def: 'The remains or trace of a plant or animal preserved in rock.' },
    { term: 'Hexaprotodon', def: 'An extinct genus of hippopotamus found in Middle Siwalik deposits of Nepal and India.' },
    { term: 'Stegodon', def: 'An extinct genus of elephant found in Middle to Upper Siwalik deposits.' },
    { term: 'Sivapithecus', def: 'An extinct genus of ape found in Middle Siwalik deposits, related to modern orangutans.' }
];

// ========================================
// CROSS-TOOL LINKS
// ========================================
export const CROSS_LINKS = [
    { name: 'Structural Geology Calculator', url: 'structural-geology-calculator.html', icon: '🧭' },
    { name: 'Geological Time Explorer', url: 'geological-time-explorer.html', icon: '🌍' },
    { name: 'Mineral Identifier', url: 'mineral-identifier.html', icon: '🔬' },
    { name: 'Strike & Dip Converter', url: 'strike-dip-converter.html', icon: '📐' }
];
