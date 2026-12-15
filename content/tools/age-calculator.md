---
title: "Advanced Age Calculator"
icon: "🎂"
description: "Calculate exact age with live seconds, birthday countdown, zodiac sign, and life statistics."
js_content: |
  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initAgeCalculator);
  } else {
      initAgeCalculator();
  }
  
  let liveTimer = null;
  
  function initAgeCalculator() {
      const birthdateInput = document.getElementById('birthdate');
      const calculateBtn = document.getElementById('calculateAge');
      const todayBtn = document.getElementById('setToday');
      
      // Set default to 25 years ago
      const defaultDate = new Date();
      defaultDate.setFullYear(defaultDate.getFullYear() - 25);
      birthdateInput.value = defaultDate.toISOString().split('T')[0];
      
      calculateBtn.addEventListener('click', calculate);
      todayBtn.addEventListener('click', () => {
          birthdateInput.value = new Date().toISOString().split('T')[0];
          calculate();
      });
      
      birthdateInput.addEventListener('change', calculate);
      
      // Auto-calculate on load
      calculate();
  }
  
  function calculate() {
      const birthdateInput = document.getElementById('birthdate');
      if (!birthdateInput.value) {
          alert('Please enter your birthdate');
          return;
      }
      
      const birth = new Date(birthdateInput.value + 'T00:00:00');
      const now = new Date();
      
      if (birth > now) {
          document.getElementById('resultArea').innerHTML = '<p style="color: #ef4444; text-align: center;">Birthdate cannot be in the future!</p>';
          return;
      }
      
      // Calculate exact age
      let years = now.getFullYear() - birth.getFullYear();
      let months = now.getMonth() - birth.getMonth();
      let days = now.getDate() - birth.getDate();
      let hours = now.getHours() - birth.getHours();
      let minutes = now.getMinutes() - birth.getMinutes();
      let seconds = now.getSeconds() - birth.getSeconds();
      
      if (seconds < 0) { seconds += 60; minutes--; }
      if (minutes < 0) { minutes += 60; hours--; }
      if (hours < 0) { hours += 24; days--; }
      if (days < 0) {
          const lastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
          days += lastMonth.getDate();
          months--;
      }
      if (months < 0) { months += 12; years--; }
      
      // Total calculations
      const totalMs = now - birth;
      const totalDays = Math.floor(totalMs / (1000 * 60 * 60 * 24));
      const totalWeeks = Math.floor(totalDays / 7);
      const totalMonths = years * 12 + months;
      const totalHours = Math.floor(totalMs / (1000 * 60 * 60));
      const totalMinutes = Math.floor(totalMs / (1000 * 60));
      const totalSeconds = Math.floor(totalMs / 1000);
      
      // Next birthday
      let nextBirthday = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
      if (nextBirthday < now) {
          nextBirthday.setFullYear(nextBirthday.getFullYear() + 1);
      }
      const daysUntilBirthday = Math.ceil((nextBirthday - now) / (1000 * 60 * 60 * 24));
      
      // Day of week born
      const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const dayBorn = daysOfWeek[birth.getDay()];
      
      // Zodiac sign
      const zodiac = getZodiacSign(birth.getMonth() + 1, birth.getDate());
      
      // Life statistics (estimates)
      const heartbeats = Math.floor(totalMinutes * 72); // avg 72 bpm
      const breaths = Math.floor(totalMinutes * 16); // avg 16 per min
      const sleepHours = Math.floor(totalHours / 3); // 1/3 of life
      const mealsEaten = totalDays * 3;
      
      // Display results
      document.getElementById('resultArea').style.display = 'block';
      document.getElementById('mainAge').textContent = `${years} Years, ${months} Months, ${days} Days`;
      document.getElementById('liveTime').textContent = `${String(hours).padStart(2,'0')}:${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`;
      
      // Quick stats
      document.getElementById('totalYears').textContent = years;
      document.getElementById('totalMonths').textContent = totalMonths.toLocaleString();
      document.getElementById('totalWeeks').textContent = totalWeeks.toLocaleString();
      document.getElementById('totalDays').textContent = totalDays.toLocaleString();
      document.getElementById('totalHours').textContent = totalHours.toLocaleString();
      document.getElementById('totalMinutes').textContent = totalMinutes.toLocaleString();
      
      // Birthday info
      document.getElementById('dayBorn').textContent = dayBorn;
      document.getElementById('nextBirthday').textContent = daysUntilBirthday === 0 ? '🎉 Today!' : `${daysUntilBirthday} days`;
      document.getElementById('zodiacSign').innerHTML = `${zodiac.emoji} ${zodiac.name}`;
      
      // Life stats
      document.getElementById('heartbeats').textContent = formatBigNumber(heartbeats);
      document.getElementById('breaths').textContent = formatBigNumber(breaths);
      document.getElementById('sleepHours').textContent = formatBigNumber(sleepHours);
      document.getElementById('mealsEaten').textContent = mealsEaten.toLocaleString();
      
      // Start live timer
      if (liveTimer) clearInterval(liveTimer);
      let currentSeconds = totalSeconds;
      liveTimer = setInterval(() => {
          currentSeconds++;
          document.getElementById('totalSeconds').textContent = currentSeconds.toLocaleString();
      }, 1000);
      document.getElementById('totalSeconds').textContent = totalSeconds.toLocaleString();
  }
  
  function getZodiacSign(month, day) {
      const signs = [
          { name: 'Capricorn', emoji: '♑', start: [1, 1], end: [1, 19] },
          { name: 'Aquarius', emoji: '♒', start: [1, 20], end: [2, 18] },
          { name: 'Pisces', emoji: '♓', start: [2, 19], end: [3, 20] },
          { name: 'Aries', emoji: '♈', start: [3, 21], end: [4, 19] },
          { name: 'Taurus', emoji: '♉', start: [4, 20], end: [5, 20] },
          { name: 'Gemini', emoji: '♊', start: [5, 21], end: [6, 20] },
          { name: 'Cancer', emoji: '♋', start: [6, 21], end: [7, 22] },
          { name: 'Leo', emoji: '♌', start: [7, 23], end: [8, 22] },
          { name: 'Virgo', emoji: '♍', start: [8, 23], end: [9, 22] },
          { name: 'Libra', emoji: '♎', start: [9, 23], end: [10, 22] },
          { name: 'Scorpio', emoji: '♏', start: [10, 23], end: [11, 21] },
          { name: 'Sagittarius', emoji: '♐', start: [11, 22], end: [12, 21] },
          { name: 'Capricorn', emoji: '♑', start: [12, 22], end: [12, 31] }
      ];
      
      for (const sign of signs) {
          const afterStart = month > sign.start[0] || (month === sign.start[0] && day >= sign.start[1]);
          const beforeEnd = month < sign.end[0] || (month === sign.end[0] && day <= sign.end[1]);
          if (afterStart && beforeEnd) return sign;
      }
      return signs[0];
  }
  
  function formatBigNumber(num) {
      if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B';
      if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
      if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K';
      return num.toLocaleString();
  }
css_content: |
  .age-calculator {
      display: grid;
      gap: 2rem;
  }
  
  .age-input-section {
      background: var(--bg-primary);
      padding: 2rem;
      border-radius: 16px;
      border: 1px solid rgba(245, 158, 11, 0.15);
      text-align: center;
  }
  
  .age-input-row {
      display: flex;
      gap: 1rem;
      justify-content: center;
      align-items: center;
      flex-wrap: wrap;
      margin-top: 1rem;
  }
  
  .age-input-row input[type="date"] {
      padding: 0.8rem 1.2rem;
      background: var(--bg-secondary);
      border: 1px solid rgba(245, 158, 11, 0.3);
      border-radius: 10px;
      color: var(--text-primary);
      font-size: 1rem;
      min-width: 200px;
  }
  
  .age-main-display {
      background: linear-gradient(135deg, rgba(245, 158, 11, 0.1), rgba(245, 158, 11, 0.05));
      padding: 2.5rem;
      border-radius: 16px;
      text-align: center;
      border: 2px solid var(--accent);
      margin-bottom: 1rem;
  }
  
  .age-main-display .main-age {
      font-size: 2.2rem;
      font-weight: 700;
      color: var(--accent);
      margin-bottom: 0.5rem;
      line-height: 1.2;
  }
  
  .age-main-display .live-time {
      font-size: 1.8rem;
      font-family: monospace;
      color: var(--text-primary);
      letter-spacing: 2px;
      margin-top: 0.5rem;
  }
  
  .live-indicator {
      display: inline-block;
      width: 10px;
      height: 10px;
      background: #22c55e;
      border-radius: 50%;
      margin-right: 0.5rem;
      animation: pulse 1s infinite;
  }
  
  @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
  }
  
  .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 1rem;
  }
  
  .stat-card {
      background: var(--bg-primary);
      padding: 1.5rem 1rem;
      border-radius: 12px;
      text-align: center;
      border: 1px solid rgba(245, 158, 11, 0.15);
      transition: all 0.3s;
  }
  
  .stat-card:hover {
      transform: translateY(-4px);
      border-color: var(--accent);
      box-shadow: 0 10px 30px rgba(245, 158, 11, 0.1);
  }
  
  .stat-number {
      display: block;
      font-size: 1.8rem;
      font-weight: 700;
      color: var(--accent);
      margin-bottom: 0.3rem;
      font-family: monospace;
  }
  
  .stat-label {
      color: var(--text-secondary);
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 1px;
  }
  
  .info-section {
      background: var(--bg-primary);
      padding: 2rem;
      border-radius: 16px;
      border: 1px solid rgba(245, 158, 11, 0.15);
  }
  
  .section-title {
      font-size: 1.2rem;
      color: var(--accent);
      margin-bottom: 1.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
  }
  
  .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
  }
  
  .info-card {
      background: var(--bg-secondary);
      padding: 1.5rem;
      border-radius: 12px;
      text-align: center;
      border-left: 3px solid var(--accent);
  }
  
  .info-value {
      font-size: 1.3rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 0.3rem;
  }
  
  .info-label {
      font-size: 0.85rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
  }
  
  .life-stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 1rem;
  }
  
  .life-stat-card {
      background: linear-gradient(135deg, var(--bg-primary), var(--bg-secondary));
      padding: 1.5rem;
      border-radius: 12px;
      text-align: center;
      border: 1px solid rgba(245, 158, 11, 0.15);
      transition: all 0.3s;
  }
  
  .life-stat-card:hover {
      transform: scale(1.03);
      border-color: var(--accent);
  }
  
  .life-stat-icon {
      font-size: 2rem;
      margin-bottom: 0.5rem;
  }
  
  .life-stat-value {
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--accent);
      margin-bottom: 0.3rem;
  }
  
  .life-stat-label {
      font-size: 0.85rem;
      color: var(--text-secondary);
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
  
  @media (max-width: 600px) {
      .age-main-display .main-age {
          font-size: 1.5rem;
      }
      .age-main-display .live-time {
          font-size: 1.3rem;
      }
  }
---
<div class="age-calculator">

  <!-- Input Section -->
  <div class="age-input-section">
    <h3 class="section-title" style="justify-content: center;">🎂 Enter Your Birthdate</h3>
    <div class="age-input-row">
      <input type="date" id="birthdate">
      <button id="calculateAge" class="btn btn-primary">Calculate</button>
      <button id="setToday" class="btn btn-secondary">Use Today</button>
    </div>
  </div>

  <!-- Results -->
  <div id="resultArea" style="display: none;">
    
    <!-- Main Age Display -->
    <div class="age-main-display">
      <div class="main-age" id="mainAge">0 Years, 0 Months, 0 Days</div>
      <div class="live-time">
        <span class="live-indicator"></span>
        <span id="liveTime">00:00:00</span>
      </div>
      <div style="color: var(--text-secondary); font-size: 0.9rem; margin-top: 0.5rem;">Live since birth (HH:MM:SS)</div>
    </div>

    <!-- Time Breakdown -->
    <div class="info-section">
      <h3 class="section-title">📊 Time Breakdown</h3>
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-number" id="totalYears">0</span>
          <span class="stat-label">Years</span>
        </div>
        <div class="stat-card">
          <span class="stat-number" id="totalMonths">0</span>
          <span class="stat-label">Months</span>
        </div>
        <div class="stat-card">
          <span class="stat-number" id="totalWeeks">0</span>
          <span class="stat-label">Weeks</span>
        </div>
        <div class="stat-card">
          <span class="stat-number" id="totalDays">0</span>
          <span class="stat-label">Days</span>
        </div>
        <div class="stat-card">
          <span class="stat-number" id="totalHours">0</span>
          <span class="stat-label">Hours</span>
        </div>
        <div class="stat-card">
          <span class="stat-number" id="totalMinutes">0</span>
          <span class="stat-label">Minutes</span>
        </div>
        <div class="stat-card">
          <span class="stat-number" id="totalSeconds">0</span>
          <span class="stat-label">Seconds</span>
        </div>
      </div>
    </div>

    <!-- Special Info -->
    <div class="info-section">
      <h3 class="section-title">✨ Special Info</h3>
      <div class="info-grid">
        <div class="info-card">
          <div class="info-value" id="dayBorn">-</div>
          <div class="info-label">Born on</div>
        </div>
        <div class="info-card">
          <div class="info-value" id="nextBirthday">-</div>
          <div class="info-label">Next Birthday</div>
        </div>
        <div class="info-card">
          <div class="info-value" id="zodiacSign">-</div>
          <div class="info-label">Zodiac Sign</div>
        </div>
      </div>
    </div>

    <!-- Life Statistics -->
    <div class="info-section">
      <h3 class="section-title">💫 Life Statistics</h3>
      <div class="life-stats-grid">
        <div class="life-stat-card">
          <div class="life-stat-icon">❤️</div>
          <div class="life-stat-value" id="heartbeats">0</div>
          <div class="life-stat-label">Heartbeats</div>
        </div>
        <div class="life-stat-card">
          <div class="life-stat-icon">🌬️</div>
          <div class="life-stat-value" id="breaths">0</div>
          <div class="life-stat-label">Breaths Taken</div>
        </div>
        <div class="life-stat-card">
          <div class="life-stat-icon">😴</div>
          <div class="life-stat-value" id="sleepHours">0</div>
          <div class="life-stat-label">Hours Slept</div>
        </div>
        <div class="life-stat-card">
          <div class="life-stat-icon">🍽️</div>
          <div class="life-stat-value" id="mealsEaten">0</div>
          <div class="life-stat-label">Meals Eaten</div>
        </div>
      </div>
    </div>

  </div>
</div>
