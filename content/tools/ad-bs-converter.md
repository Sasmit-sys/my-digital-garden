---
title: "AD to BS Date Converter"
icon: "📅"
description: "Convert dates between AD (English) and BS (Nepali) calendars with accurate data."
js_content: |
  // BS Calendar Data (2000-2090 BS)
  const BS_DATA = {
      2000:[30,32,31,32,31,30,30,30,29,30,29,31],2001:[31,31,32,31,31,31,30,29,30,29,30,30],
      2002:[31,31,32,32,31,30,30,29,30,29,30,30],2003:[31,32,31,32,31,30,30,30,29,29,30,31],
      2004:[30,32,31,32,31,30,30,30,29,30,29,31],2005:[31,31,32,31,31,31,30,29,30,29,30,30],
      2006:[31,31,32,32,31,30,30,29,30,29,30,30],2007:[31,32,31,32,31,30,30,30,29,29,30,31],
      2008:[31,31,31,32,31,31,29,30,30,29,29,31],2009:[31,31,32,31,31,31,30,29,30,29,30,30],
      2010:[31,31,32,32,31,30,30,29,30,29,30,30],2011:[31,32,31,32,31,30,30,30,29,29,30,31],
      2012:[31,31,31,32,31,31,29,30,30,29,30,30],2013:[31,31,32,31,31,31,30,29,30,29,30,30],
      2014:[31,31,32,32,31,30,30,29,30,29,30,30],2015:[31,32,31,32,31,30,30,30,29,29,30,31],
      2016:[31,31,31,32,31,31,29,30,30,29,30,30],2017:[31,31,32,31,31,31,30,29,30,29,30,30],
      2018:[31,32,31,32,31,30,30,29,30,29,30,30],2019:[31,32,31,32,31,30,30,30,29,30,29,31],
      2020:[31,31,31,32,31,31,30,29,30,29,30,30],2021:[31,31,32,31,31,31,30,29,30,29,30,30],
      2022:[31,32,31,32,31,30,30,30,29,29,30,30],2023:[31,32,31,32,31,30,30,30,29,30,29,31],
      2024:[31,31,31,32,31,31,30,29,30,29,30,30],2025:[31,31,32,31,31,31,30,29,30,29,30,30],
      2026:[31,32,31,32,31,30,30,30,29,29,30,31],2027:[30,32,31,32,31,30,30,30,29,30,29,31],
      2028:[31,31,32,31,31,31,30,29,30,29,30,30],2029:[31,31,32,31,32,30,30,29,30,29,30,30],
      2030:[31,32,31,32,31,30,30,30,29,29,30,31],2031:[30,32,31,32,31,30,30,30,29,30,29,31],
      2032:[31,31,32,31,31,31,30,29,30,29,30,30],2033:[31,31,32,32,31,30,30,29,30,29,30,30],
      2034:[31,32,31,32,31,30,30,30,29,29,30,31],2035:[30,32,31,32,31,31,29,30,30,29,29,31],
      2036:[31,31,32,31,31,31,30,29,30,29,30,30],2037:[31,31,32,32,31,30,30,29,30,29,30,30],
      2038:[31,32,31,32,31,30,30,30,29,29,30,31],2039:[31,31,31,32,31,31,29,30,30,29,30,30],
      2040:[31,31,32,31,31,31,30,29,30,29,30,30],2041:[31,31,32,32,31,30,30,29,30,29,30,30],
      2042:[31,32,31,32,31,30,30,30,29,29,30,31],2043:[31,31,31,32,31,31,29,30,30,29,30,30],
      2044:[31,31,32,31,31,31,30,29,30,29,30,30],2045:[31,32,31,32,31,30,30,29,30,29,30,30],
      2046:[31,32,31,32,31,30,30,30,29,29,30,31],2047:[31,31,31,32,31,31,30,29,30,29,30,30],
      2048:[31,31,32,31,31,31,30,29,30,29,30,30],2049:[31,32,31,32,31,30,30,30,29,29,30,30],
      2050:[31,32,31,32,31,30,30,30,29,30,29,31],2051:[31,31,31,32,31,31,30,29,30,29,30,30],
      2052:[31,31,32,31,31,31,30,29,30,29,30,30],2053:[31,32,31,32,31,30,30,30,29,29,30,30],
      2054:[31,32,31,32,31,30,30,30,29,30,29,31],2055:[31,31,32,31,31,31,30,29,30,29,30,30],
      2056:[31,31,32,31,32,30,30,29,30,29,30,30],2057:[31,32,31,32,31,30,30,30,29,29,30,31],
      2058:[30,32,31,32,31,30,30,30,29,30,29,31],2059:[31,31,32,31,31,31,30,29,30,29,30,30],
      2060:[31,31,32,32,31,30,30,29,30,29,30,30],2061:[31,32,31,32,31,30,30,30,29,29,30,31],
      2062:[30,32,31,32,31,31,29,30,29,30,29,31],2063:[31,31,32,31,31,31,30,29,30,29,30,30],
      2064:[31,31,32,32,31,30,30,29,30,29,30,30],2065:[31,32,31,32,31,30,30,30,29,29,30,31],
      2066:[31,31,31,32,31,31,29,30,30,29,29,31],2067:[31,31,32,31,31,31,30,29,30,29,30,30],
      2068:[31,31,32,32,31,30,30,29,30,29,30,30],2069:[31,32,31,32,31,30,30,30,29,29,30,31],
      2070:[31,31,31,32,31,31,29,30,30,29,30,30],2071:[31,31,32,31,31,31,30,29,30,29,30,30],
      2072:[31,32,31,32,31,30,30,29,30,29,30,30],2073:[31,32,31,32,31,30,30,30,29,29,30,31],
      2074:[31,31,31,32,31,31,30,29,30,29,30,30],2075:[31,31,32,31,31,31,30,29,30,29,30,30],
      2076:[31,32,31,32,31,30,30,30,29,29,30,30],2077:[31,32,31,32,31,30,30,30,29,30,29,31],
      2078:[31,31,31,32,31,31,30,29,30,29,30,30],2079:[31,31,32,31,31,31,30,29,30,29,30,30],
      2080:[31,32,31,32,31,30,30,30,29,29,30,30],2081:[31,31,32,32,31,30,30,30,29,30,30,30],
      2082:[30,32,31,32,31,30,30,30,29,30,30,30],2083:[31,31,32,31,31,30,30,30,29,30,30,30],
      2084:[31,31,32,31,31,30,30,30,29,30,30,30],2085:[31,32,31,32,30,31,30,30,29,30,30,30],
      2086:[30,32,31,32,31,30,30,30,29,30,30,30],2087:[31,31,32,31,31,31,30,30,29,30,30,30],
      2088:[30,31,32,32,30,31,30,30,29,30,30,30],2089:[30,32,31,32,31,30,30,30,29,30,30,30],
      2090:[30,32,31,32,31,30,30,30,29,30,30,30]
  };
  
  const MONTHS_NP = ['बैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कार्तिक', 'मंसिर', 'पुष', 'माघ', 'फागुन', 'चैत'];
  const MONTHS_EN = ['Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];
  const DAYS_NP = ['आइतबार', 'सोमबार', 'मंगलबार', 'बुधबार', 'बिहिबार', 'शुक्रबार', 'शनिबार'];
  const DAYS_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  function init() {
      const today = new Date();
      
      // Set today's date in AD inputs
      document.getElementById('adDay').value = today.getDate();
      document.getElementById('adMonth').value = today.getMonth() + 1;
      document.getElementById('adYear').value = today.getFullYear();
      
      // Display today
      document.getElementById('todayDisplay').textContent = formatDateDisplay(today.getDate(), today.getMonth() + 1, today.getFullYear());
      
      // Event listeners
      document.getElementById('convertAdBtn').addEventListener('click', convertAdToBs);
      document.getElementById('convertBsBtn').addEventListener('click', convertBsToAd);
      document.getElementById('setTodayBtn').addEventListener('click', () => {
          const now = new Date();
          document.getElementById('adDay').value = now.getDate();
          document.getElementById('adMonth').value = now.getMonth() + 1;
          document.getElementById('adYear').value = now.getFullYear();
          convertAdToBs();
      });
      
      // Auto-convert today
      convertAdToBs();
  }
  
  function convertAdToBs() {
      const day = parseInt(document.getElementById('adDay').value);
      const month = parseInt(document.getElementById('adMonth').value);
      const year = parseInt(document.getElementById('adYear').value);
      const resultBox = document.getElementById('bsResult');
      
      if (!day || !month || !year) {
          resultBox.innerHTML = '<p style="color:#ef4444;text-align:center;">Please enter complete AD date</p>';
          return;
      }
      
      const bsDate = adToBs(day, month, year);
      
      if (!bsDate) {
          resultBox.innerHTML = '<p style="color:#ef4444;text-align:center;">Date out of range (1944-2033 AD)</p>';
          return;
      }
      
      const adDate = new Date(year, month - 1, day);
      const dayNp = DAYS_NP[adDate.getDay()];
      const dayEn = DAYS_EN[adDate.getDay()];
      
      resultBox.innerHTML = `
          <div class="result-main">
              <div class="result-nepali">${formatDateDisplay(bsDate.day, bsDate.month, bsDate.year)}</div>
              <div class="result-english">${dayNp} / ${dayEn}</div>
          </div>
          <div class="result-details">
              <div class="detail-item"><span class="detail-label">Year</span><span class="detail-value">${bsDate.year}</span></div>
              <div class="detail-item"><span class="detail-label">Month</span><span class="detail-value">${MONTHS_NP[bsDate.month-1]}</span></div>
              <div class="detail-item"><span class="detail-label">Day</span><span class="detail-value">${bsDate.day}</span></div>
              <div class="detail-item"><span class="detail-label">Day of Week</span><span class="detail-value">${dayNp}</span></div>
          </div>
          <button class="copy-result-btn" onclick="copyText('${formatDateDisplay(bsDate.day, bsDate.month, bsDate.year)}')">📋 Copy Result</button>
      `;
      
      // Update BS fields
      document.getElementById('bsDay').value = bsDate.day;
      document.getElementById('bsMonth').value = bsDate.month;
      document.getElementById('bsYear').value = bsDate.year;
  }
  
  function convertBsToAd() {
      const day = parseInt(document.getElementById('bsDay').value);
      const month = parseInt(document.getElementById('bsMonth').value);
      const year = parseInt(document.getElementById('bsYear').value);
      const resultBox = document.getElementById('adResult');
      
      if (!day || !month || !year) {
          resultBox.innerHTML = '<p style="color:#ef4444;text-align:center;">Please enter complete BS date</p>';
          return;
      }
      
      const adDate = bsToAd(day, month, year);
      
      if (!adDate) {
          resultBox.innerHTML = '<p style="color:#ef4444;text-align:center;">Invalid BS date</p>';
          return;
      }
      
      const dateObj = new Date(adDate.year, adDate.month - 1, adDate.day);
      const dayEn = DAYS_EN[dateObj.getDay()];
      const dayNp = DAYS_NP[dateObj.getDay()];
      
      resultBox.innerHTML = `
          <div class="result-main">
              <div class="result-nepali">${formatDateDisplay(adDate.day, adDate.month, adDate.year)}</div>
              <div class="result-english">${dayEn} / ${dayNp}</div>
          </div>
          <div class="result-details">
              <div class="detail-item"><span class="detail-label">Year</span><span class="detail-value">${adDate.year}</span></div>
              <div class="detail-item"><span class="detail-label">Month</span><span class="detail-value">${adDate.month}</span></div>
              <div class="detail-item"><span class="detail-label">Day</span><span class="detail-value">${adDate.day}</span></div>
              <div class="detail-item"><span class="detail-label">Day of Week</span><span class="detail-value">${dayEn}</span></div>
          </div>
          <button class="copy-result-btn" onclick="copyText('${formatDateDisplay(adDate.day, adDate.month, adDate.year)}')">📋 Copy Result</button>
      `;
      
      // Update AD fields
      document.getElementById('adDay').value = adDate.day;
      document.getElementById('adMonth').value = adDate.month;
      document.getElementById('adYear').value = adDate.year;
  }
  
  // FIXED: Corrected AD to BS conversion algorithm
  function adToBs(adDay, adMonth, adYear) {
      // Reference: 2000/1/1 BS = 1943/4/14 AD
      const refDate = new Date(1943, 3, 14); // Month is 0-indexed, so 3 = April
      const targetDate = new Date(adYear, adMonth - 1, adDay);
      
      if (targetDate < refDate) return null;
      
      // Calculate total days from reference
      const totalDays = Math.round((targetDate - refDate) / (1000 * 60 * 60 * 24));
      
      let bsYear = 2000;
      let bsMonth = 1;
      let bsDay = 1;
      let remainingDays = totalDays;
      
      // Iterate through BS calendar
      while (remainingDays > 0) {
          if (bsYear > 2090 || !BS_DATA[bsYear]) return null;
          
          const daysInCurrentMonth = BS_DATA[bsYear][bsMonth - 1];
          
          if (remainingDays >= daysInCurrentMonth) {
              // Move to next month
              remainingDays -= daysInCurrentMonth;
              bsMonth++;
              if (bsMonth > 12) {
                  bsMonth = 1;
                  bsYear++;
              }
              bsDay = 1; // Reset to day 1 of new month
          } else {
              // We're in the correct month
              bsDay = remainingDays + 1; // +1 because we start counting from day 1
              remainingDays = 0;
          }
      }
      
      return { year: bsYear, month: bsMonth, day: bsDay };
  }
  
  function bsToAd(bsDay, bsMonth, bsYear) {
      if (bsYear < 2000 || bsYear > 2090) return null;
      if (bsMonth < 1 || bsMonth > 12) return null;
      if (!BS_DATA[bsYear]) return null;
      if (bsDay < 1 || bsDay > BS_DATA[bsYear][bsMonth - 1]) return null;
      
      let totalDays = 0;
      
      // Add days for complete years
      for (let y = 2000; y < bsYear; y++) {
          for (let m = 0; m < 12; m++) {
              totalDays += BS_DATA[y][m];
          }
      }
      
      // Add days for complete months in target year
      for (let m = 0; m < bsMonth - 1; m++) {
          totalDays += BS_DATA[bsYear][m];
      }
      
      // Add remaining days (subtract 1 because day 1 is the starting point)
      totalDays += bsDay - 1;
      
      // Calculate AD date from reference
      const refDate = new Date(1943, 3, 14);
      const adDate = new Date(refDate);
      adDate.setDate(adDate.getDate() + totalDays);
      
      return {
          year: adDate.getFullYear(),
          month: adDate.getMonth() + 1,
          day: adDate.getDate()
      };
  }
  
  function formatDateDisplay(day, month, year) {
      return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
  }
  
  function copyText(text) {
      navigator.clipboard.writeText(text).then(() => {
          const toast = document.createElement('div');
          toast.className = 'toast';
          toast.textContent = '✓ Copied!';
          document.body.appendChild(toast);
          setTimeout(() => toast.remove(), 2000);
      });
  }
  
  // Initialize
  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
  } else {
      init();
  }
css_content: |
  .date-converter-wrapper {
      max-width: 900px;
      margin: 0 auto;
  }
  
  .today-info {
      background: var(--bg-primary);
      padding: 1.5rem;
      border-radius: 12px;
      text-align: center;
      border: 2px dashed rgba(245, 158, 11, 0.3);
      margin-bottom: 2rem;
  }
  
  .today-info .label {
      color: var(--text-secondary);
      font-size: 0.9rem;
      margin-bottom: 0.5rem;
  }
  
  .today-info .date {
      font-size: 1.4rem;
      color: var(--accent);
      font-weight: 700;
  }
  
  .converter-card {
      background: var(--bg-primary);
      padding: 2rem;
      border-radius: 16px;
      border: 2px solid rgba(245, 158, 11, 0.15);
      margin-bottom: 2rem;
  }
  
  .card-title {
      font-size: 1.4rem;
      color: var(--accent);
      margin: 0 0 1.5rem 0;
      padding-bottom: 1rem;
      border-bottom: 2px solid rgba(245, 158, 11, 0.1);
      font-weight: 700;
  }
  
  .date-inputs {
      display: grid;
      grid-template-columns: 1fr 1.5fr 1.5fr;
      gap: 1rem;
      margin-bottom: 1.5rem;
  }
  
  .input-group {
      margin-bottom: 0;
  }
  
  .input-group label {
      display: block;
      color: var(--text-primary);
      font-size: 1rem;
      margin-bottom: 0.5rem;
      font-weight: 600;
  }
  
  .input-group input,
  .input-group select {
      width: 100%;
      padding: 0.9rem 1rem;
      background: var(--bg-secondary);
      border: 2px solid rgba(245, 158, 11, 0.3);
      border-radius: 10px;
      color: var(--text-primary);
      font-size: 1rem;
      transition: all 0.3s;
  }
  
  .input-group input:focus,
  .input-group select:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
  }
  
  .action-buttons {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      margin-top: 1rem;
  }
  
  .btn {
      padding: 0.9rem 2rem;
      border-radius: 10px;
      cursor: pointer;
      font-weight: 700;
      transition: all 0.3s;
      border: none;
      font-size: 1rem;
  }
  
  .btn-primary {
      background: var(--accent);
      color: var(--bg-primary);
  }
  
  .btn-primary:hover {
      box-shadow: 0 0 25px var(--accent-glow);
      transform: translateY(-2px);
  }
  
  .btn-secondary {
      background: transparent;
      border: 2px solid rgba(245, 158, 11, 0.3);
      color: var(--text-primary);
  }
  
  .btn-secondary:hover {
      background: var(--bg-secondary);
      border-color: var(--accent);
  }
  
  .result-box {
      margin-top: 2rem;
      padding: 1.5rem;
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(245, 158, 11, 0.02));
      border-radius: 12px;
      border: 2px solid rgba(245, 158, 11, 0.2);
      min-height: 100px;
  }
  
  .result-main {
      text-align: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 2px solid rgba(245, 158, 11, 0.15);
  }
  
  .result-nepali {
      font-size: 2rem;
      font-weight: 700;
      color: var(--accent);
      margin-bottom: 0.5rem;
      line-height: 1.3;
  }
  
  .result-english {
      font-size: 1.1rem;
      color: var(--text-secondary);
  }
  
  .result-details {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
  }
  
  .detail-item {
      background: var(--bg-secondary);
      padding: 1.2rem;
      border-radius: 10px;
      text-align: center;
      border-left: 4px solid var(--accent);
  }
  
  .detail-label {
      display: block;
      font-size: 0.8rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 0.4rem;
      font-weight: 600;
  }
  
  .detail-value {
      display: block;
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--text-primary);
  }
  
  .copy-result-btn {
      width: 100%;
      padding: 0.9rem;
      background: transparent;
      border: 2px solid var(--accent);
      color: var(--accent);
      border-radius: 10px;
      cursor: pointer;
      font-weight: 700;
      transition: all 0.3s;
      font-size: 1rem;
  }
  
  .copy-result-btn:hover {
      background: var(--accent);
      color: var(--bg-primary);
  }
  
  .toast {
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      background: var(--accent);
      color: var(--bg-primary);
      padding: 1rem 2rem;
      border-radius: 50px;
      font-weight: 700;
      z-index: 10000;
      box-shadow: 0 10px 30px rgba(245, 158, 11, 0.4);
  }
  
  @media (max-width: 600px) {
      .date-inputs {
          grid-template-columns: 1fr;
      }
      .result-nepali {
          font-size: 1.5rem;
      }
      .converter-card {
          padding: 1.5rem;
      }
  }
---
<div class="date-converter-wrapper">

  <div class="today-info">
    <div class="label">📅 Today's Date</div>
    <div class="date" id="todayDisplay">Loading...</div>
  </div>

  <div class="converter-card">
    <h3 class="card-title">🔄 AD (English) → BS (Nepali)</h3>
    <div class="date-inputs">
      <div class="input-group">
        <label for="adDay">Day</label>
        <input type="number" id="adDay" placeholder="DD" min="1" max="31">
      </div>
      <div class="input-group">
        <label for="adMonth">Month</label>
        <select id="adMonth">
          <option value="1">01 - January</option>
          <option value="2">02 - February</option>
          <option value="3">03 - March</option>
          <option value="4">04 - April</option>
          <option value="5">05 - May</option>
          <option value="6">06 - June</option>
          <option value="7">07 - July</option>
          <option value="8">08 - August</option>
          <option value="9">09 - September</option>
          <option value="10">10 - October</option>
          <option value="11">11 - November</option>
          <option value="12">12 - December</option>
        </select>
      </div>
      <div class="input-group">
        <label for="adYear">Year</label>
        <input type="number" id="adYear" placeholder="YYYY" min="1944" max="2033">
      </div>
    </div>
    <div class="action-buttons">
      <button id="convertAdBtn" class="btn btn-primary">Convert to BS</button>
      <button id="setTodayBtn" class="btn btn-secondary">Use Today</button>
    </div>
    <div id="bsResult" class="result-box"></div>
  </div>

  <div class="converter-card">
    <h3 class="card-title">🔄 BS (Nepali) → AD (English)</h3>
    <div class="date-inputs">
      <div class="input-group">
        <label for="bsDay">Day</label>
        <input type="number" id="bsDay" placeholder="DD" min="1" max="32">
      </div>
      <div class="input-group">
        <label for="bsMonth">Month</label>
        <select id="bsMonth">
          <option value="1">01 - बैशाख</option>
          <option value="2">02 - जेठ</option>
          <option value="3">03 - असार</option>
          <option value="4">04 - साउन</option>
          <option value="5">05 - भदौ</option>
          <option value="6">06 - असोज</option>
          <option value="7">07 - कार्तिक</option>
          <option value="8">08 - मंसिर</option>
          <option value="9">09 - पुष</option>
          <option value="10">10 - माघ</option>
          <option value="11">11 - फागुन</option>
          <option value="12">12 - चैत</option>
        </select>
      </div>
      <div class="input-group">
        <label for="bsYear">Year</label>
        <input type="number" id="bsYear" placeholder="YYYY" min="2000" max="2090">
      </div>
    </div>
    <div class="action-buttons">
      <button id="convertBsBtn" class="btn btn-primary">Convert to AD</button>
    </div>
    <div id="adResult" class="result-box"></div>
  </div>

</div>
