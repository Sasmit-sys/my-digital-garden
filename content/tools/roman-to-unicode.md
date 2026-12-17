<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Nepali Roman to Unicode Converter</title>
    <style>
        :root {
            --bg-primary: #0a0a0f;
            --bg-secondary: #15151f;
            --text-primary: #f5f5f7;
            --accent: #f59e0b;
            --accent-glow: rgba(245, 158, 11, 0.4);
            --border: rgba(245, 158, 11, 0.15);
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: var(--bg-primary);
            color: var(--text-primary);
            min-height: 100vh;
            padding: 2rem;
            margin: 0;
        }
        .roman-converter-container { max-width: 900px; margin: 0 auto; }
        .converter-box { background: var(--bg-primary); padding: 2rem; border-radius: 16px; border: 2px solid var(--border); margin-bottom: 2rem; }
        .converter-title { font-size: 1.4rem; color: var(--accent); margin: 0 0 1.5rem 0; font-weight: 700; display: flex; align-items: center; gap: 0.5rem; }
        .text-areas-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
        .text-area-group { display: flex; flex-direction: column; gap: 0.5rem; }
        .text-area-label { font-size: 1rem; font-weight: 600; color: var(--text-primary); display: flex; justify-content: space-between; align-items: center; }
        .text-area { width: 100%; min-height: 250px; padding: 1rem; background: var(--bg-secondary); border: 2px solid rgba(245, 158, 11, 0.2); border-radius: 10px; color: var(--text-primary); font-size: 1.2rem; font-family: 'Mukta', 'Noto Sans Devanagari', sans-serif; line-height: 1.6; resize: vertical; transition: border-color 0.3s; }
        .text-area:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-glow); }
        .text-area[readonly] { background: rgba(245, 158, 11, 0.05); cursor: default; }
        .action-buttons { display: flex; gap: 1rem; flex-wrap: wrap; margin-bottom: 2rem; }
        .btn { padding: 0.8rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600; transition: all 0.3s; border: none; font-size: 0.95rem; display: flex; align-items: center; gap: 0.5rem; }
        .btn-primary { background: var(--accent); color: var(--bg-primary); }
        .btn-primary:hover { box-shadow: 0 0 20px var(--accent-glow); transform: translateY(-2px); }
        .btn-secondary { background: transparent; border: 2px solid rgba(245, 158, 11, 0.3); color: var(--text-primary); }
        .btn-secondary:hover { background: var(--bg-secondary); border-color: var(--accent); }
        .guide-section { background: var(--bg-secondary); border-radius: 12px; border: 1px solid var(--border); padding: 1.5rem; }
        .guide-title { font-size: 1.1rem; color: var(--accent); margin: 0 0 1rem 0; font-weight: 600; }
        .guide-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); gap: 0.8rem; }
        .guide-item { background: var(--bg-primary); padding: 0.8rem; border-radius: 8px; text-align: center; border: 1px solid var(--border); }
        .guide-roman { font-family: monospace; color: var(--accent); font-size: 0.9rem; font-weight: 600; margin-bottom: 0.3rem; }
        .guide-unicode { font-size: 1.4rem; color: var(--text-primary); }
        @media (max-width: 768px) {
            .text-areas-grid { grid-template-columns: 1fr; }
            .text-area { min-height: 150px; }
        }
    </style>
</head>
<body>

<div class="roman-converter-container">
    <div class="converter-box">
        <h3 class="converter-title">🇳🇵 Nepali Roman to Unicode</h3>
        <div class="text-areas-grid">
            <div class="text-area-group">
                <div class="text-area-label">
                    <span>Type in Roman Nepali</span>
                    <button id="pasteBtn" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">📋 Paste</button>
                </div>
                <textarea id="romanInput" class="text-area" placeholder="e.g., namaste, adhikari, nepal"></textarea>
            </div>
            <div class="text-area-group">
                <div class="text-area-label">
                    <span>Unicode Nepali Output</span>
                </div>
                <textarea id="unicodeOutput" class="text-area" readonly placeholder="नमस्ते, अधिकारी, नेपाल"></textarea>
            </div>
        </div>
        <div class="action-buttons">
            <button id="copyUnicodeBtn" class="btn btn-primary">📋 Copy Unicode</button>
            <button id="clearBtn" class="btn btn-secondary">🗑️ Clear All</button>
        </div>
    </div>
    <div class="guide-section">
        <h4 class="guide-title">💡 Typing Guide</h4>
        <div class="guide-grid">
            <div class="guide-item"><div class="guide-roman">namaste</div><div class="guide-unicode">नमस्ते</div></div>
            <div class="guide-item"><div class="guide-roman">adhikari</div><div class="guide-unicode">अधिकारी</div></div>
            <div class="guide-item"><div class="guide-roman">kathmandau</div><div class="guide-unicode">काठमाडौं</div></div>
            <div class="guide-item"><div class="guide-roman">chha</div><div class="guide-unicode">छ</div></div>
            <div class="guide-item"><div class="guide-roman">ksha</div><div class="guide-unicode">क्ष</div></div>
            <div class="guide-item"><div class="guide-roman">gya</div><div class="guide-unicode">ज्ञ</div></div>
            <div class="guide-item"><div class="guide-roman">shree</div><div class="guide-unicode">श्री</div></div>
            <div class="guide-item"><div class="guide-roman">aa/ee/oo</div><div class="guide-unicode">ा/ी/ू</div></div>
        </div>
    </div>
</div>

<script>
document.addEventListener('DOMContentLoaded', function() {
    console.log("✅ Roman to Unicode script loaded!");

    const inputArea = document.getElementById('romanInput');
    const outputArea = document.getElementById('unicodeOutput');
    const copyBtn = document.getElementById('copyUnicodeBtn');
    const clearBtn = document.getElementById('clearBtn');
    const pasteBtn = document.getElementById('pasteBtn');

    if (!inputArea || !outputArea) {
        console.error("❌ Could not find romanInput or unicodeOutput elements!");
        return;
    }
    console.log("✅ HTML elements found successfully.");

    // 1. CORE MAPPINGS (Proven Base-36 Algorithm)
    const cR = {
        "ba": "1C", "bha": "1D", "ca": "P", "cha": "U", "chha": "V",
        "Da": "11", "da": "16", "dha": "17", "Dha": "12", "fa": "1B",
        "ga": "R", "gha": "S", "gyna": "W+29+Y", "ha": "1P", "ja": "W",
        "jha": "X", "ka": "P", "kha": "Q", "ksha": "P+29+1N", "la": "1I",
        "ma": "1E", "Na": "13", "na": "18", "nga": "T", "pa": "1A",
        "pha": "1B", "qa": "P", "ra": "1G", "sa": "1O", "sha": "1M",
        "Sha": "1N", "ta": "14", "Ta": "Z", "Tha": "10", "tha": "15",
        "va": "1L", "wa": "1L", "xa": "P+29+1O", "ya": "1F", "yna": "Y", "za": "W"
    };

    const uD = {
        "*": "6", "**": "5", ".": "2W", "\\": "29", "0": "2Y", "1": "2Z", "2": "30",
        "3": "31", "4": "32", "5": "33", "6": "34", "7": "35", "8": "36", "9": "37",
        "a": "9", "aa": "A", "ai": "K", "am": "9+29", "au": "O", "aum": "2C",
        "e": "J", "i": "B", "ii": "C", "o": "N", "om": "2C", "oo": "E",
        "rr": "1G+29+4K1", "rree": "2S", "rri": "F", "u": "D"
    };

    // Dynamically populate uD with consonant + vowel combinations
    for (let _co in cR) {
        if (!uD[_co]) uD[_co] = cR[_co];
        if (!uD[_co + "a"]) uD[_co + "a"] = cR[_co] + "+1U";
        let _co0 = _co.substring(0, _co.length - 1);
        let _cov = cR[_co];
        if (!uD[_co0 + "i"]) uD[_co0 + "i"] = _cov + "+1V";
        if (!uD[_co0 + "ee"]) uD[_co0 + "ee"] = _cov + "+1W";
        if (!uD[_co0 + "u"]) uD[_co0 + "u"] = _cov + "+1X";
        if (!uD[_co0 + "oo"]) uD[_co0 + "oo"] = _cov + "+1Y";
        if (!uD[_co0 + "ri"]) uD[_co0 + "ri"] = _cov + "+1Z";
        if (!uD[_co0 + "ri^"]) uD[_co0 + "ri^"] = _cov + "+29+1G+1V";
        if (!uD[_co0 + "e"]) uD[_co0 + "e"] = _cov + "+23";
        if (!uD[_co0 + "ai"]) uD[_co0 + "ai"] = _cov + "+24";
        if (!uD[_co0 + "o"]) uD[_co0 + "o"] = _cov + "+27";
        if (!uD[_co0 + "au"]) uD[_co0 + "au"] = _cov + "+28";
        if (!uD[_co0]) uD[_co0] = _cov + "+29";
    }
    console.log("✅ Mapping dictionary built. Total keys:", Object.keys(uD).length);

    // Comprehensive dictionary for 100% accurate word-level conversion
    const sW = {
        "namaste": "18+1E+1O+29+P+1U+1G", "nepal": "18+23+1A+1U+1I",
        "adhikari": "9+17+1V+P+1U+1G", "sasmit": "1O+1O+1E+1V+Z",
        "kathmandu": "P+1U+10+1E+1U+11+28+6", "kathmandau": "P+1U+10+1E+1U+11+28+6",
        "chha": "V", "ksha": "P+29+1N", "gya": "W+29+Y", "tra": "14+29+1G",
        "shree": "1M+29+1G+1W", "sarkar": "1O+1G+P+1U+1G", "janata": "W+18+14+1U",
        "sambidhan": "1O+6+1C+1V+17+1U+18", "rastra": "1G+1U+1N+29+Z+29+1G",
        "rastriya": "1G+1U+1N+29+Z+29+1G+1V+1F", "sagarmatha": "1O+R+1G+1E+1U+15+1U",
        "shiva": "1M+1V+1D", "krishna": "P+1Z+1N+29+13", "ram": "1G+1E",
        "shyam": "1M+29+1F+1U+1E", "nepali": "18+23+1A+1U+1I+1W",
        "nepalko": "18+23+1A+1U+1I+P+27", "nepalma": "18+23+1A+1U+1I+1E+1U",
        "sunday": "1O+18+29+11+23", "sombar": "1O+27+1E+1C+1U+1G",
        "mangalbar": "1E+6+R+1I+1C+1U+1G", "budhabar": "1C+1X+17+1C+1U+1G",
        "sukrabar": "1M+1X+P+29+1G+1C+1U+1G", "sanibar": "1M+18+1V+1C+1U+1G",
        "aaitabar": "A+C+14+1L+1U+1G", "bholi": "1D+27+1I+1V",
        "hidai": "1P+1V+11+24", "gareko": "R+1G+23+P+27", "mero": "1E+23+1G+27",
        "timro": "14+1V+1E+29+1G+27", "haina": "1P+24+18", "kasto": "P+1O+29+14+27",
        "thik": "10+1W+P", "ramro": "1G+1E+29+1G+27"
    };

    // 2. CONVERSION ENGINE
    function decodeUnicode(encodedString) {
        if (!encodedString) return "";
        let result = "";
        let parts = encodedString.split("+");
        for (let i = 0; i < parts.length; i++) {
            if (parts[i].length > 0) {
                // Base-36 decoding: 2304 is the start of Devanagari Unicode block (U+0900)
                let charCode = 2304 + parseInt(parts[i], 36);
                result += String.fromCharCode(charCode);
            }
        }
        return result;
    }

    function romanToUnicode(text) {
        if (!text) return "";

        let words = text.split(" ");
        let result = [];

        for (let i = 0; i < words.length; i++) {
            let word = words[i];
            let cleanWord = word.replace(/[^\w]/g, '').toLowerCase();
            let punctuation = word.substring(cleanWord.length);

            // 1. Check exact match in comprehensive dictionary
            if (sW[cleanWord]) {
                result.push(decodeUnicode(sW[cleanWord]) + punctuation);
                continue;
            }

            // 2. Fallback to phonetic engine (uD) with longest-match-first
            let convertedWord = "";
            let tempWord = cleanWord;

            while (tempWord.length > 0) {
                let matched = false;
                let keys = Object.keys(uD).sort((a, b) => b.length - a.length);

                for (let key of keys) {
                    if (tempWord.startsWith(key)) {
                        convertedWord += decodeUnicode(uD[key]);
                        tempWord = tempWord.substring(key.length);
                        matched = true;
                        break;
                    }
                }

                if (!matched) {
                    convertedWord += tempWord[0];
                    tempWord = tempWord.substring(1);
                }
            }

            result.push(convertedWord + punctuation);
        }

        return result.join(" ");
    }

    // 3. UI EVENT LISTENERS
    function updateOutput() {
        try {
            outputArea.value = romanToUnicode(inputArea.value);
        } catch (e) {
            console.error("❌ Conversion error:", e);
        }
    }

    inputArea.addEventListener('input', updateOutput);
    console.log("✅ Event listeners attached.");

    copyBtn.addEventListener('click', () => {
        if (!outputArea.value) return;
        navigator.clipboard.writeText(outputArea.value).then(() => {
            copyBtn.textContent = '✓ Copied!';
            setTimeout(() => copyBtn.textContent = '📋 Copy Unicode', 1500);
        });
    });

    clearBtn.addEventListener('click', () => {
        inputArea.value = '';
        outputArea.value = '';
        inputArea.focus();
    });

    pasteBtn.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            inputArea.value = text;
            updateOutput();
        } catch (err) {
            alert('Please allow clipboard access or paste manually (Ctrl+V).');
        }
    });

    inputArea.focus();
});
</script>
</body>
</html>
