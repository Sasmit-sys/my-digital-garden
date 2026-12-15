---
title: "AD to BS Date Converter"
icon: "📅"
description: "Convert dates between AD (English) and BS (Nepali) calendars with accurate data."
js_content: |
  // Wait for DOM
  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initConverter);
  } else {
      initConverter();
  }
  
  function initConverter() {
      console.log('Date converter initializing...');
      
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
      
      // Reference: 2000/1/1 BS = 1943/4/14 AD
      const REF_DATE = new Date(1943, 3, 14);
      
      // Set today's date
      const today = new Date();
      const todayStr = today.toISOString().split('T')[0];
      const adDateInput = document.getElementById('adDate');
      if (adDateInput) {
          adDateInput.value = todayStr;
      }
      
      // Display today
      const todayDisplay = document.getElementById('todayDisplay');
      if (todayDisplay) {
          const formatted = today.toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
          });
          todayDisplay.textContent = formatted;
      }
      
      // Event listeners
      const convertAdBtn = document.getElementById('convertAdBtn');
      const convertBsBtn = document.getElementById('convertBsBtn');
      const setTodayBtn = document.getElementById('setTodayBtn');
      
      if (convertAdBtn) convertAdBtn.addEventListener('click', convertAdToBs);
      if (convertBsBtn) convertBsBtn.addEventListener('click', convertBsToAd);
      if (setTodayBtn) setTodayBtn.addEventListener('click', () => {
          adDateInput.value = new Date().toISOString().split('T')[0];
          convertAdToBs();
      });
      
      if (adDateInput) {
          adDateInput.addEventListener('change', convertAdToBs);
      }
      
      // Auto-convert today
      convertAdToBs();
      
      console.log('Date converter initialized');
  }
  
  function convertAdToBs() {
      const adInput = document.getElementById('adDate');
      const resultBox = document.getElementById('bsResult');
      
      if (!adInput || !adInput.value) {
          if (resultBox) resultBox.innerHTML = '<p style="color: #ef4444;">Please select a date</p>';
          return;
      }
      
      const adDate = new Date(adInput.value + 'T00:00:00');
      const bsDate = adToBs(adDate);
      
      if (!bsDate) {
          if (resultBox) resultBox.innerHTML = '<p style="color: #ef4444;">Date out of range (1944-2033 AD)</p>';
          return;
      }
      
      const dayOfWeek = DAYS_NP[adDate.getDay()];
      const dayOfWeekEn = DAYS_EN[adDate.getDay()];
      
      if (resultBox) {
          resultBox.innerHTML = `
              <div class="result-main">
                  <div class="result-nepali">${bsDate.year} ${MONTHS_NP[bsDate.month - 1]} ${bsDate.day}, ${dayOfWeek}</div>
                  <div class="result-english">${bsDate.year} ${MONTHS_EN[bsDate.month - 1]} ${bsDate.day}, ${dayOfWeekEn}</div>
              </div>
              <div class="result-details">
                  <div class="detail-item"><span class="detail-label">Year</span><span class="detail-value">${bsDate.year}</span></div>
                  <div class="detail-item"><span class="detail-label">Month</span><span class="detail-value">${MONTHS_NP[bsDate.month - 1]} (${bsDate.month})</span></div>
                  <div class="detail-item"><span class="detail-label">Day</span><span class="detail-value">${bsDate.day}</span></div>
                  <div class="detail-item"><span class="detail-label">Day of Week</span><span class="detail-value">${dayOfWeek}</span></div>
              </div>
              <button class="copy-result-btn" onclick="copyText('${bsDate.year} ${MONTHS_NP[bsDate.month - 1]} ${bsDate.day}')">📋 Copy Result</button>
          `;
      }
      
      // Update BS inputs
      const bsYear = document.getElementById('bsYear');
      const bsMonth = document.getElementById('bsMonth');
      const bsDay = document.getElementById('bsDay');
      if (bsYear) bsYear.value = bsDate.year;
      if (bsMonth) bsMonth.value = bsDate.month;
      if (bsDay) bsDay.value = bsDate.day;
  }
  
  function convertBsToAd() {
      const year = parseInt(document.getElementById('bsYear').value);
      const month = parseInt(document.getElementById('bsMonth').value);
      const day = parseInt(document.getElementById('bsDay').value);
      const resultBox = document.getElementById('adResult');
      
      if (!year || !month || !day) {
          if (resultBox) resultBox.innerHTML = '<p style="color: #ef4444;">Please enter complete BS date</p>';
          return;
      }
      
      const adDate = bsToAd(year, month, day);
      
      if (!adDate) {
          if (resultBox) resultBox.innerHTML = '<p style="color: #ef4444;">Invalid BS date</p>';
          return;
      }
      
      const dayOfWeek = DAYS_EN[adDate.getDay()];
      const dayOfWeekNp = DAYS_NP[adDate.getDay()];
      const formatted = adDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      
      if (resultBox) {
          resultBox.innerHTML = `
              <div class="result-main">
                  <div class="result-nepali">${formatted}</div>
                  <div class="result-english">${dayOfWeek} / ${dayOfWeekNp}</div>
              </div>
              <div class="result-details">
                  <div class="detail-item"><span class="detail-label">Year</span><span class="detail-value">${adDate.getFullYear()}</span></div>
                  <div class="detail-item"><span class="detail-label">Month</span><span class="detail-value">${adDate.toLocaleString('en', {month: 'long'})}</span></div>
                  <div class="detail-item"><span class="detail-label">Day</span><span class="detail-value">${adDate.getDate()}</span></div>
                  <div class="detail-item"><span class="detail-label">Day of Week</span><span class="detail-value">${dayOfWeek}</span></div>
              </div>
              <button class="copy-result-btn" onclick="copyText('${formatted}')">📋 Copy Result</button>
          `;
      }
      
      // Update AD input
      const adDateInput = document.getElementById('adDate');
      if (adDateInput) {
          adDateInput.value = adDate.toISOString().split('T')[0];
      }
  }
  
  function adToBs(adDate) {
      if (adDate < REF_DATE) return null;
      
      let totalDays = Math.floor((adDate - REF_DATE) / (1000 * 60 * 60 * 24));
      let bsYear = 2000;
      let bsMonth = 1;
      let bsDay = 1;
      
      while (totalDays > 0) {
          if (bsYear > 2090 || !BS_DATA[bsYear]) return null;
          
          const daysInMonth = BS_DATA[bsYear][bsMonth - 1];
          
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
      if (bsYear < 2000 || bsYear > 2090) return null;
      if (bsMonth < 1 || bsMonth > 12) return null;
      if (!BS_DATA[bsYear]) return null;
      
      const daysInMonth = BS_DATA[bsYear][bsMonth - 1];
      if (bsDay < 1 || bsDay > daysInMonth) return null;
      
      let totalDays = 0;
      
      for (let y = 2000; y < bsYear; y++) {
          for (let m = 0; m < 12; m++) {
              totalDays += BS_DATA[y][m];
          }
      }
      
      for (let m = 0; m < bsMonth - 1; m++) {
          totalDays += BS_DATA[bsYear][m];
      }
      
      totalDays += bsDay - 1;
      
      const adDate = new Date(REF_DATE);
      adDate.setDate(adDate.getDate() + totalDays);
      
      return adDate;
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
css_content: |
  .date-converter {
      display: grid;
      gap: 2rem;
  }
  
  .converter-card {
      background: var(--bg-primary);
      padding: 2rem;
      border-radius: 16px;
      border: 1px solid rgba(245, 158, 11, 0.15);
  }
  
  .card-title {
      font-size: 1.3rem;
      color: var(--accent);
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
  }
  
  .input-row {
      display: flex;
      gap: 1rem;
      align-items: center;
      flex-wrap: wrap;
      margin-bottom: 1.5rem;
  }
  
  .input-group {
      flex: 1;
      min-width: 150px;
  }
  
  .input-group label {
      display: block;
      color: var(--text-secondary);
      font-size: 0.9rem;
      margin-bottom: 0.5rem;
  }
  
  .input-group input, .input-group select {
      width: 100%;
      padding: 0.7rem 1rem;
      background: var(--bg-secondary);
      border: 1px solid rgba(245, 158, 11, 0.3);
      border-radius: 8px;
      color: var(--text-primary);
      font-size: 1rem;
  }
  
  .bs-inputs {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 0.8rem;
  }
  
  .btn {
      padding: 0.7rem 1.5rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s;
      border: none;
      font-size: 0.95rem;
  }
  
  .btn-primary {
      background: var(--accent);
      color: var(--bg-primary);
  }
  
  .btn-primary:hover {
      box-shadow: 0 0 20px var(--accent-glow);
      transform: translateY(-2px);
  }
  
  .btn-secondary {
      background: transparent;
      border: 1px solid rgba(245, 158, 11, 0.3);
      color: var(--text-primary);
  }
  
  .btn-secondary:hover {
      background: var(--bg-secondary);
      border-color: var(--accent);
  }
  
  .action-buttons {
      display: flex;
      gap: 0.8rem;
      flex-wrap: wrap;
  }
  
  .result-box {
      margin-top: 1.5rem;
      padding: 1.5rem;
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.08), rgba(245, 158, 11, 0.02));
      border-radius: 12px;
      border: 1px solid rgba(245, 158, 11, 0.2);
  }
  
  .result-main {
      text-align: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1.5rem;
      border-bottom: 1px solid rgba(245, 158, 11, 0.15);
  }
  
  .result-nepali {
      font-size: 1.6rem;
      font-weight: 700;
      color: var(--accent);
      margin-bottom: 0.5rem;
      line-height: 1.3;
  }
  
  .result-english {
      font-size: 1rem;
      color: var(--text-secondary);
  }
  
  .result-details {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
      gap: 0.8rem;
  }
  
  .detail-item {
      background: var(--bg-secondary);
      padding: 1rem;
      border-radius: 8px;
      text-align: center;
  }
  
  .detail-label {
      display: block;
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 0.3rem;
  }
  
  .detail-value {
      display: block;
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--text-primary);
  }
  
  .copy-result-btn {
      margin-top: 1rem;
      width: 100%;
      padding: 0.7rem;
      background: transparent;
      border: 1px solid var(--accent);
      color: var(--accent);
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s;
  }
  
  .copy-result-btn:hover {
      background: var(--accent);
      color: var(--bg-primary);
  }
  
  .today-info {
      background: var(--bg-primary);
      padding: 1.5rem;
      border-radius: 12px;
      text-align: center;
      border: 1px dashed rgba(245, 158, 11, 0.3);
      margin-bottom: 1rem;
  }
  
  .today-info .label {
      color: var(--text-secondary);
      font-size: 0.9rem;
      margin-bottom: 0.5rem;
  }
  
  .today-info .date {
      font-size: 1.3rem;
      color: var(--accent);
      font-weight: 600;
  }
  
  .toast {
      position: fixed;
      bottom: 2rem;
      left: 50%;
      transform: translateX(-50%);
      background: var(--accent);
      color: var(--bg-primary);
      padding: 0.8rem 1.5rem;
      border-radius: 50px;
      font-weight: 600;
      z-index: 10000;
      box-shadow: 0 10px 30px rgba(245, 158, 11, 0.4);
  }
  
  @media (max-width: 600px) {
      .bs-inputs {
          grid-template-columns: 1fr;
      }
      .result-nepali {
          font-size: 1.2rem;
      }
  }
---
<div class="date-converter">

  <!-- Today's Date Info -->
  <div class="today-info">
    <div class="label">Today's Date</div>
    <div class="date" id="todayDisplay">Loading...</div>
  </div>

  <!-- AD to BS -->
  <div class="converter-card">
    <h3 class="card-title">📅 AD (English) to BS (Nepali)</h3>
    <div class="input-row">
      <div class="input-group" style="flex: 2;">
        <label>Enter AD Date</label>
        <input type="date" id="adDate">
      </div>
    </div>
    <div class="action-buttons">
      <button id="convertAdBtn" class="btn btn-primary">Convert to BS</button>
      <button id="setTodayBtn" class="btn btn-secondary">Use Today</button>
    </div>
    <div id="bsResult" class="result-box"></div>
  </div>

  <!-- BS to AD -->
  <div class="converter-card">
    <h3 class="card-title">📅 BS (Nepali) to AD (English)</h3>
    <div class="bs-inputs">
      <div class="input-group">
        <label>Year (BS)</label>
        <input type="number" id="bsYear" placeholder="2081" min="2000" max="2090">
      </div>
      <div class="input-group">
        <label>Month</label>
        <select id="bsMonth">
          <option value="1">1 - बैशाख</option>
          <option value="2">2 - जेठ</option>
          <option value="3">3 - असार</option>
          <option value="4">4 - साउन</option>
          <option value="5">5 - भदौ</option>
          <option value="6">6 - असोज</option>
          <option value="7">7 - कार्तिक</option>
          <option value="8">8 - मंसिर</option>
          <option value="9">9 - पुष</option>
          <option value="10">10 - माघ</option>
          <option value="11">11 - फागुन</option>
          <option value="12">12 - चैत</option>
        </select>
      </div>
      <div class="input-group">
        <label>Day</label>
        <input type="number" id="bsDay" placeholder="1" min="1" max="32">
      </div>
    </div>
    <div class="action-buttons" style="margin-top: 1rem;">
      <button id="convertBsBtn" class="btn btn-primary">Convert to AD</button>
    </div>
    <div id="adResult" class="result-box"></div>
  </div>

</div>
