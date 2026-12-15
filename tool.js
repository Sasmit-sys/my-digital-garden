// Get tool type from URL
const urlParams = new URLSearchParams(window.location.search);
const toolType = urlParams.get('type');

document.addEventListener('DOMContentLoaded', () => {
    if (!toolType) {
        document.getElementById('toolTitle').textContent = 'Tool not found';
        return;
    }
    
    // Load the appropriate tool
    switch(toolType) {
        case 'color-picker':
            loadColorPicker();
            break;
        case 'age-calculator':
            loadAgeCalculator();
            break;
        case 'word-counter':
            loadWordCounter();
            break;
        case 'tip-calculator':
            loadTipCalculator();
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
// 3. WORD COUNTER
// ========================================
function loadWordCounter() {
    document.getElementById('toolTitle').textContent = '📝 Word Counter';
    document.getElementById('toolContainer').innerHTML = `
        <div class="tool-card-internal">
            <p class="tool-description">Paste or type your text to analyze it.</p>
            <textarea id="wordText" class="tool-textarea" placeholder="Start typing or paste your text here..." rows="10"></textarea>
            <div class="word-stats">
                <div class="stat-box"><span class="stat-number" id="wordCount">0</span><span class="stat-label">Words</span></div>
                <div class="stat-box"><span class="stat-number" id="charCount">0</span><span class="stat-label">Characters</span></div>
                <div class="stat-box"><span class="stat-number" id="sentenceCount">0</span><span class="stat-label">Sentences</span></div>
                <div class="stat-box"><span class="stat-number" id="readTime">0</span><span class="stat-label">Min Read</span></div>
            </div>
        </div>
    `;
    
    const textarea = document.getElementById('wordText');
    textarea.addEventListener('input', () => {
        const text = textarea.value;
        
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        const chars = text.length;
        const sentences = text.trim() ? (text.match(/[.!?।]+/g) || []).length || (text.trim() ? 1 : 0) : 0;
        const readTime = Math.max(1, Math.ceil(words / 200));
        
        document.getElementById('wordCount').textContent = words;
        document.getElementById('charCount').textContent = chars;
        document.getElementById('sentenceCount').textContent = sentences;
        document.getElementById('readTime').textContent = words === 0 ? 0 : readTime;
    });
}

// ========================================
// 4. TIP CALCULATOR
// ========================================
function loadTipCalculator() {
    document.getElementById('toolTitle').textContent = '💰 Tip Calculator';
    document.getElementById('toolContainer').innerHTML = `
        <div class="tool-card-internal">
            <p class="tool-description">Calculate tip and split the bill easily.</p>
            <div class="form-group">
                <label for="billAmount">Bill Amount (Rs):</label>
                <input type="number" id="billAmount" class="tool-input" placeholder="0.00" step="0.01">
            </div>
            <div class="form-group">
                <label for="tipPercent">Tip Percentage:</label>
                <input type="range" id="tipPercent" min="0" max="30" value="10" class="tool-range">
                <span id="tipPercentDisplay" class="range-value">10%</span>
            </div>
            <div class="form-group">
                <label for="numPeople">Number of People:</label>
                <input type="number" id="numPeople" class="tool-input" value="1" min="1">
            </div>
            <div class="tip-results">
                <div class="tip-result-box">
                    <span class="tip-label">Tip Amount</span>
                    <span id="tipAmount" class="tip-value">Rs 0.00</span>
                </div>
                <div class="tip-result-box">
                    <span class="tip-label">Total Bill</span>
                    <span id="totalBill" class="tip-value">Rs 0.00</span>
                </div>
                <div class="tip-result-box highlight">
                    <span class="tip-label">Per Person</span>
                    <span id="perPerson" class="tip-value">Rs 0.00</span>
                </div>
            </div>
        </div>
    `;
    
    const billInput = document.getElementById('billAmount');
    const tipInput = document.getElementById('tipPercent');
    const peopleInput = document.getElementById('numPeople');
    const tipDisplay = document.getElementById('tipPercentDisplay');
    
    function calculate() {
        const bill = parseFloat(billInput.value) || 0;
        const tip = parseFloat(tipInput.value) || 0;
        const people = parseInt(peopleInput.value) || 1;
        
        const tipAmount = bill * (tip / 100);
        const total = bill + tipAmount;
        const perPerson = total / people;
        
        tipDisplay.textContent = tip + '%';
        document.getElementById('tipAmount').textContent = 'Rs ' + tipAmount.toFixed(2);
        document.getElementById('totalBill').textContent = 'Rs ' + total.toFixed(2);
        document.getElementById('perPerson').textContent = 'Rs ' + perPerson.toFixed(2);
    }
    
    billInput.addEventListener('input', calculate);
    tipInput.addEventListener('input', calculate);
    peopleInput.addEventListener('input', calculate);
}
