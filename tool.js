const urlParams = new URLSearchParams(window.location.search);
const toolType = urlParams.get('type');

document.addEventListener('DOMContentLoaded', () => {
    if (!toolType) {
        document.getElementById('toolTitle').textContent = 'Tool not found';
        return;
    }
    
    switch(toolType) {
        case 'color-picker':
            loadColorPicker();
            break;
        case 'age-calculator':
            loadAgeCalculator();
            break;
        case 'ad-bs-converter':
            loadAdBsConverter();
            break;
        case 'color-blender':
            loadColorBlender();
            break;
        default:
            document.getElementById('toolTitle').textContent = 'Tool not available';
            document.getElementById('toolContainer').innerHTML = '<p>This tool is not yet available.</p>';
    }
});

// ========================================
// 1. COLOR PICKER
// ========================================
function loadColorPicker() {
    document.getElementById('toolTitle').textContent = '🎨 Color Picker';
    document.getElementById('toolContainer').innerHTML = `
        <div class="tool-card-internal">
            <p class="tool-description">Pick any color and copy its HEX or RGB code.</p>
            <div class="color-picker-wrapper">
                <input type="color" id="colorInput" value="#f59e0b" class="color-input">
                <div class="color-preview" id="colorPreview" style="background: #f59e0b;"></div>
            </div>
            <div class="color-codes">
                <div class="code-box">
                    <span class="code-label">HEX:</span>
                    <span id="hexCode">#f59e0b</span>
                    <button class="copy-btn" data-copy="hexCode">Copy</button>
                </div>
                <div class="code-box">
                    <span class="code-label">RGB:</span>
                    <span id="rgbCode">rgb(245, 158, 11)</span>
                    <button class="copy-btn" data-copy="rgbCode">Copy</button>
                </div>
            </div>
        </div>
    `;
    
    const colorInput = document.getElementById('colorInput');
    const colorPreview = document.getElementById('colorPreview');
    const hexCode = document.getElementById('hexCode');
    const rgbCode = document.getElementById('rgbCode');
    
    colorInput.addEventListener('input', (e) => {
        const hex = e.target.value;
        colorPreview.style.background = hex;
        hexCode.textContent = hex;
        rgbCode.textContent = hexToRgb(hex);
    });
    
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const text = document.getElementById(btn.dataset.copy).textContent;
            navigator.clipboard.writeText(text).then(() => {
                btn.textContent = 'Copied!';
                setTimeout(() => btn.textContent = 'Copy', 1500);
            });
        });
    });
}

function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgb(${r}, ${g}, ${b})`;
}

// ========================================
// 2. AGE CALCULATOR
// ========================================
function loadAgeCalculator() {
    document.getElementById('toolTitle').textContent = '🎂 Age Calculator';
    document.getElementById('toolContainer').innerHTML = `
        <div class="tool-card-internal">
            <p class="tool-description">Enter your birthdate to calculate your exact age.</p>
            <div class="form-group">
                <label for="birthdate">Birthdate:</label>
                <input type="date" id="birthdate" class="tool-input">
            </div>
            <button id="calculateAge" class="tool-button">Calculate Age</button>
            <div id="ageResult" class="result-box" style="display:none;"></div>
        </div>
    `;
    
    document.getElementById('calculateAge').addEventListener('click', () => {
        const birthdate = document.getElementById('birthdate').value;
        if (!birthdate) {
            alert('Please enter your birthdate');
            return;
        }
        
        const birth = new Date(birthdate);
        const today = new Date();
        
        let years = today.getFullYear() - birth.getFullYear();
        let months = today.getMonth() - birth.getMonth();
        let days = today.getDate() - birth.getDate();
        
        if (days < 0) {
            months--;
            const lastMonth = new Date(today.getFullYear(), today.getMonth(), 0);
            days += lastMonth.getDate();
        }
        if (months < 0) {
            years--;
            months += 12;
        }
        
        const totalDays = Math.floor((today - birth) / (1000 * 60 * 60 * 24));
        const totalWeeks = Math.floor(totalDays / 7);
        const totalMonths = years * 12 + months;
        
        const resultBox = document.getElementById('ageResult');
        resultBox.style.display = 'block';
        resultBox.innerHTML = `
            <div class="age-main">${years} years, ${months} months, ${days} days</div>
            <div class="age-details">
                <div class="age-stat"><strong>${totalMonths}</strong> months</div>
                <div class="age-stat"><strong>${totalWeeks}</strong> weeks</div>
                <div class="age-stat"><strong>${totalDays}</strong> days</div>
            </div>
        `;
    });
}

// ========================================
// 3. AD TO BS DATE CONVERTER (ACCURATE VERSION)
// ========================================
function loadAdBsConverter() {
    document.getElementById('toolTitle').textContent = '📅 AD to BS Date Converter';
    document.getElementById('toolContainer').innerHTML = `
        <div class="tool-card-internal">
            <p class="tool-description">Convert dates between AD (Gregorian) and BS (Nepali) calendars with accurate data.</p>
            
            <div class="converter-section">
                <h3 class="converter-title">AD to BS</h3>
                <div class="form-group">
                    <label for="adDate">Enter AD Date:</label>
                    <input type="date" id="adDate" class="tool-input" value="2024-01-01">
                </div>
                <button id="convertAdToBs" class="tool-button">Convert to BS</button>
                <div id="bsResult" class="result-box" style="display:none;"></div>
            </div>
            
            <div class="converter-section">
                <h3 class="converter-title">BS to AD</h3>
                <div class="form-row">
                    <div class="form-group">
                        <label for="bsYear">BS Year:</label>
                        <input type="number" id="bsYear" class="tool-input" placeholder="2080" min="2000" max="2090">
                    </div>
                    <div class="form-group">
                        <label for="bsMonth">Month:</label>
                        <input type="number" id="bsMonth" class="tool-input" placeholder="1" min="1" max="12">
                    </div>
                    <div class="form-group">
                        <label for="bsDay">Day:</label>
                        <input type="number" id="bsDay" class="tool-input" placeholder="1" min="1" max="32">
                    </div>
                </div>
                <button id="convertBsToAd" class="tool-button">Convert to AD</button>
                <div id="adResult" class="result-box" style="display:none;"></div>
            </div>
        </div>
    `;
    
    document.getElementById('convertAdToBs').addEventListener('click', () => {
        const adDate = document.getElementById('adDate').value;
        if (!adDate) {
            alert('Please enter an AD date');
            return;
        }
        
        const date = new Date(adDate);
        const bsDate = adToBs(date);
        
        if (!bsDate) {
            alert('Date out of range. Please enter a date between 1944-2033 AD (2000-2090 BS)');
            return;
        }
        
        const bsMonths = ['बैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कार्तिक', 'मंसिर', 'पुष', 'माघ', 'फागुन', 'चैत'];
        
        const resultBox = document.getElementById('bsResult');
        resultBox.style.display = 'block';
        resultBox.innerHTML = `
            <div class="age-main">${bsDate.year} ${bsMonths[bsDate.month - 1]} ${bsDate.day}</div>
            <div class="age-details">
                <div class="age-stat"><strong>${bsDate.year}</strong> वर्ष</div>
                <div class="age-stat"><strong>${bsDate.month}</strong> महिना</div>
                <div class="age-stat"><strong>${bsDate.day}</strong> गते</div>
            </div>
        `;
    });
    
    document.getElementById('convertBsToAd').addEventListener('click', () => {
        const year = parseInt(document.getElementById('bsYear').value);
        const month = parseInt(document.getElementById('bsMonth').value);
        const day = parseInt(document.getElementById('bsDay').value);
        
        if (!year || !month || !day) {
            alert('Please enter complete BS date');
            return;
        }
        
        const adDate = bsToAd(year, month, day);
        
        if (!adDate) {
            alert('Invalid BS date');
            return;
        }
        
        const resultBox = document.getElementById('adResult');
        resultBox.style.display = 'block';
        resultBox.innerHTML = `
            <div class="age-main">${adDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
            <div class="age-details">
                <div class="age-stat"><strong>${adDate.getFullYear()}</strong> Year</div>
                <div class="age-stat"><strong>${adDate.getMonth() + 1}</strong> Month</div>
                <div class="age-stat"><strong>${adDate.getDate()}</strong> Day</div>
            </div>
        `;
    });
}

// Accurate BS calendar data (2000-2090 BS)
const bsCalendarData = {
    2000: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
    2001: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2002: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2003: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2004: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
    2005: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2006: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2007: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2008: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
    2009: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2010: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2011: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2012: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
    2013: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2014: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2015: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2016: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
    2017: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2018: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2019: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
    2020: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
    2021: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2022: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
    2023: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
    2024: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
    2025: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2026: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2027: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
    2028: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2029: [31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30],
    2030: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2031: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
    2032: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2033: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2034: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2035: [30, 32, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
    2036: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2037: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2038: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2039: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
    2040: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2041: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2042: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2043: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
    2044: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2045: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2046: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2047: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
    2048: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2049: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
    2050: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
    2051: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
    2052: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2053: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
    2054: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
    2055: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2056: [31, 31, 32, 31, 32, 30, 30, 29, 30, 29, 30, 30],
    2057: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2058: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
    2059: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2060: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2061: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2062: [30, 32, 31, 32, 31, 31, 29, 30, 29, 30, 29, 31],
    2063: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2064: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2065: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2066: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 29, 31],
    2067: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2068: [31, 31, 32, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2069: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2070: [31, 31, 31, 32, 31, 31, 29, 30, 30, 29, 30, 30],
    2071: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2072: [31, 32, 31, 32, 31, 30, 30, 29, 30, 29, 30, 30],
    2073: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 31],
    2074: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
    2075: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2076: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
    2077: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31],
    2078: [31, 31, 31, 32, 31, 31, 30, 29, 30, 29, 30, 30],
    2079: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
    2080: [31, 32, 31, 32, 31, 30, 30, 30, 29, 29, 30, 30],
    2081: [31, 31, 32, 32, 31, 30, 30, 30, 29, 30, 30, 30],
    2082: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
    2083: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
    2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
    2085: [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30],
    2086: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
    2087: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30],
    2088: [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30],
    2089: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
    2090: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30]
};

// Reference date: 2000/1/1 BS = 1943/4/14 AD
const bsReferenceDate = new Date(1943, 3, 14); // April 14, 1943

function adToBs(adDate) {
    const referenceDate = new Date(1943, 3, 14); // 2000/1/1 BS
    
    if (adDate < referenceDate) {
        return null; // Before reference date
    }
    
    let totalDays = Math.floor((adDate - referenceDate) / (1000 * 60 * 60 * 24));
    
    let bsYear = 2000;
    let bsMonth = 1;
    let bsDay = 1;
    
    while (totalDays > 0) {
        if (bsYear > 2090) {
            return null; // Beyond our data
        }
        
        const daysInMonth = bsCalendarData[bsYear][bsMonth - 1];
        
        if (totalDays >= daysInMonth) {
            totalDays -= daysInMonth;
            bsMonth++;
            
            if (bsMonth > 12) {
                bsMonth = 1;
                bsYear++;
            }
        } else {
            bsDay += totalDays;
            totalDays = 0;
        }
    }
    
    return { year: bsYear, month: bsMonth, day: bsDay };
}

function bsToAd(bsYear, bsMonth, bsDay) {
    if (bsYear < 2000 || bsYear > 2090) {
        return null;
    }
    
    if (bsMonth < 1 || bsMonth > 12) {
        return null;
    }
    
    const daysInMonth = bsCalendarData[bsYear][bsMonth - 1];
    if (bsDay < 1 || bsDay > daysInMonth) {
        return null;
    }
    
    let totalDays = 0;
    
    // Add days for complete years
    for (let y = 2000; y < bsYear; y++) {
        for (let m = 0; m < 12; m++) {
            totalDays += bsCalendarData[y][m];
        }
    }
    
    // Add days for complete months in the target year
    for (let m = 0; m < bsMonth - 1; m++) {
        totalDays += bsCalendarData[bsYear][m];
    }
    
    // Add remaining days
    totalDays += bsDay - 1;
    
    const adDate = new Date(1943, 3, 14); // April 14, 1943
    adDate.setDate(adDate.getDate() + totalDays);
    
    return adDate;
}

// ========================================
// 4. COLOR BLENDER
// ========================================
function loadColorBlender() {
    document.getElementById('toolTitle').textContent = '🎨 Color Blender';
    document.getElementById('toolContainer').innerHTML = `
        <div class="tool-card-internal">
            <p class="tool-description">Blend two colors together to create beautiful gradients and mixed colors.</p>
            
            <div class="blender-colors">
                <div class="blender-color-box">
                    <label>Color 1:</label>
                    <input type="color" id="color1" value="#f59e0b" class="color-input">
                    <span id="color1Hex" class="hex-display">#f59e0b</span>
                </div>
                
                <div class="blender-color-box">
                    <label>Color 2:</label>
                    <input type="color" id="color2" value="#3b82f6" class="color-input">
                    <span id="color2Hex" class="hex-display">#3b82f6</span>
                </div>
            </div>
            
            <div class="form-group">
                <label for="blendRatio">Blend Ratio:</label>
                <input type="range" id="blendRatio" min="0" max="100" value="50" class="tool-range">
                <span id="blendRatioDisplay" class="range-value">50% / 50%</span>
            </div>
            
            <div class="blend-result">
                <div class="blend-preview" id="blendPreview"></div>
                <div class="blend-codes">
                    <div class="code-box">
                        <span class="code-label">HEX:</span>
                        <span id="blendHex">#9569b0</span>
                        <button class="copy-btn" data-copy="blendHex">Copy</button>
                    </div>
                    <div class="code-box">
                        <span class="code-label">RGB:</span>
                        <span id="blendRgb">rgb(149, 105, 176)</span>
                        <button class="copy-btn" data-copy="blendRgb">Copy</button>
                    </div>
                </div>
            </div>
            
            <div class="blend-steps">
                <h3 class="blend-title">Blend Steps:</h3>
                <div id="blendStepsContainer" class="blend-steps-grid"></div>
            </div>
        </div>
    `;
    
    const color1Input = document.getElementById('color1');
    const color2Input = document.getElementById('color2');
    const blendRatio = document.getElementById('blendRatio');
    const blendPreview = document.getElementById('blendPreview');
    const blendHex = document.getElementById('blendHex');
    const blendRgb = document.getElementById('blendRgb');
    const blendRatioDisplay = document.getElementById('blendRatioDisplay');
    
    function blendColors() {
        const color1 = color1Input.value;
        const color2 = color2Input.value;
        const ratio = blendRatio.value / 100;
        
        const rgb1 = hexToRgbArray(color1);
        const rgb2 = hexToRgbArray(color2);
        
        const blended = [
            Math.round(rgb1[0] * (1 - ratio) + rgb2[0] * ratio),
            Math.round(rgb1[1] * (1 - ratio) + rgb2[1] * ratio),
            Math.round(rgb1[2] * (1 - ratio) + rgb2[2] * ratio)
        ];
        
        const blendedHex = rgbArrayToHex(blended);
        const blendedRgb = `rgb(${blended[0]}, ${blended[1]}, ${blended[2]})`;
        
        blendPreview.style.background = blendedHex;
        blendHex.textContent = blendedHex;
        blendRgb.textContent = blendedRgb;
        
        document.getElementById('color1Hex').textContent = color1;
        document.getElementById('color2Hex').textContent = color2;
        blendRatioDisplay.textContent = `${100 - blendRatio.value}% / ${blendRatio.value}%`;
        
        generateBlendSteps(color1, color2);
    }
    
    function generateBlendSteps(color1, color2) {
        const container = document.getElementById('blendStepsContainer');
        container.innerHTML = '';
        
        const rgb1 = hexToRgbArray(color1);
        const rgb2 = hexToRgbArray(color2);
        
        for (let i = 0; i <= 10; i++) {
            const ratio = i / 10;
            const blended = [
                Math.round(rgb1[0] * (1 - ratio) + rgb2[0] * ratio),
                Math.round(rgb1[1] * (1 - ratio) + rgb2[1] * ratio),
                Math.round(rgb1[2] * (1 - ratio) + rgb2[2] * ratio)
            ];
            
            const hex = rgbArrayToHex(blended);
            const step = document.createElement('div');
            step.className = 'blend-step';
            step.style.background = hex;
            step.title = hex;
            step.addEventListener('click', () => {
                navigator.clipboard.writeText(hex).then(() => {
                    step.textContent = '✓';
                    setTimeout(() => step.textContent = '', 1000);
                });
            });
            container.appendChild(step);
        }
    }
    
    color1Input.addEventListener('input', blendColors);
    color2Input.addEventListener('input', blendColors);
    blendRatio.addEventListener('input', blendColors);
    
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const text = document.getElementById(btn.dataset.copy).textContent;
            navigator.clipboard.writeText(text).then(() => {
                btn.textContent = 'Copied!';
                setTimeout(() => btn.textContent = 'Copy', 1500);
            });
        });
    });
    
    blendColors();
}

function hexToRgbArray(hex) {
    return [
        parseInt(hex.slice(1, 3), 16),
        parseInt(hex.slice(3, 5), 16),
        parseInt(hex.slice(5, 7), 16)
    ];
}

function rgbArrayToHex(rgb) {
    return '#' + rgb.map(x => x.toString(16).padStart(2, '0')).join('');
}
