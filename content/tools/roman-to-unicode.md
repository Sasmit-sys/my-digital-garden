---
title: "Nepali Roman to Unicode Converter"
icon: "🇳🇵"
description: "Instantly convert Romanized Nepali text to Unicode Nepali. Free, fast, and private."
tool_type: "roman-to-unicode"
js_content: |
  if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initRomanConverter);
  } else {
      initRomanConverter();
  }
  
  function initRomanConverter() {
      const inputArea = document.getElementById('romanInput');
      const outputArea = document.getElementById('unicodeOutput');
      const copyBtn = document.getElementById('copyUnicodeBtn');
      const clearBtn = document.getElementById('clearBtn');
      const pasteBtn = document.getElementById('pasteBtn');
      const guideToggle = document.getElementById('guideToggle');
      const guideContent = document.getElementById('guideContent');
      
      // Smart Roman to Unicode Mapping (Longest match first)
      const map = [
          { r: 'chha', u: 'छ' }, { r: 'ksh', u: 'क्ष' }, { r: 'gya', u: 'ज्ञ' }, { r: 'tra', u: 'त्र' }, { r: 'shree', u: 'श्री' },
          { r: 'aa', u: 'ा' }, { r: 'ee', u: 'ी' }, { r: 'oo', u: 'ू' }, { r: 'ai', u: 'ै' }, { r: 'au', u: 'ौ' },
          { r: 'kh', u: 'ख' }, { r: 'gh', u: 'घ' }, { r: 'ch', u: 'च' }, { r: 'jh', u: 'झ' }, { r: 'ny', u: 'ञ' },
          { r: 'Th', u: 'ठ' }, { r: 'Dh', u: 'ढ' }, { r: 'ph', u: 'फ' }, { r: 'bh', u: 'भ' }, { r: 'sh', u: 'श' }, { r: 'Sh', u: 'ष' },
          { r: 'a', u: 'अ' }, { r: 'i', u: 'इ' }, { r: 'u', u: 'उ' }, { r: 'e', u: 'ए' }, { r: 'o', u: 'ओ' },
          { r: 'k', u: 'क' }, { r: 'g', u: 'ग' }, { r: 'ng', u: 'ङ' }, { r: 'j', u: 'ज' },
          { r: 'T', u: 'ट' }, { r: 'D', u: 'ड' }, { r: 'N', u: 'ण' }, { r: 't', u: 'त' }, { r: 'd', u: 'द' }, { r: 'n', u: 'न' },
          { r: 'p', u: 'प' }, { r: 'f', u: 'फ' }, { r: 'b', u: 'ब' }, { r: 'm', u: 'म' },
          { r: 'y', u: 'य' }, { r: 'r', u: 'र' }, { r: 'l', u: 'ल' }, { r: 'w', u: 'व' }, { r: 's', u: 'स' }, { r: 'h', u: 'ह' },
          { r: 'am', u: 'ं' }, { r: 'ah', u: 'ः' }, { r: 'rri', u: 'ृ' }
      ];
      
      function convert(text) {
          let result = '';
          let i = 0;
          while (i < text.length) {
              let matched = false;
              for (let item of map) {
                  if (text.substr(i, item.r.length) === item.r) {
                      result += item.u;
                      i += item.r.length;
                      matched = true;
                      break;
                  }
              }
              if (!matched) {
                  result += text[i];
                  i++;
              }
          }
          return result;
      }
      
      function updateOutput() {
          const romanText = inputArea.value;
          outputArea.value = convert(romanText);
      }
      
      // Real-time conversion
      inputArea.addEventListener('input', updateOutput);
      
      // Copy button
      copyBtn.addEventListener('click', () => {
          if (!outputArea.value) return;
          navigator.clipboard.writeText(outputArea.value).then(() => {
              copyBtn.textContent = '✓ Copied!';
              setTimeout(() => copyBtn.textContent = '📋 Copy Unicode', 1500);
          });
      });
      
      // Clear button
      clearBtn.addEventListener('click', () => {
          inputArea.value = '';
          outputArea.value = '';
          inputArea.focus();
      });
      
      // Paste button
      pasteBtn.addEventListener('click', async () => {
          try {
              const text = await navigator.clipboard.readText();
              inputArea.value = text;
              updateOutput();
          } catch (err) {
              alert('Please allow clipboard access or paste manually (Ctrl+V).');
          }
      });
      
      // Guide toggle
      guideToggle.addEventListener('click', () => {
          guideContent.style.display = guideContent.style.display === 'none' ? 'block' : 'none';
          guideToggle.textContent = guideContent.style.display === 'none' ? '▼ Show Typing Guide' : '▲ Hide Typing Guide';
      });
      
      // Initial focus
      inputArea.focus();
  }
css_content: |
  .roman-converter-container {
      max-width: 900px;
      margin: 0 auto;
  }
  
  .converter-box {
      background: var(--bg-primary);
      padding: 2rem;
      border-radius: 16px;
      border: 2px solid rgba(245, 158, 11, 0.15);
      margin-bottom: 2rem;
  }
  
  .converter-title {
      font-size: 1.4rem;
      color: var(--accent);
      margin: 0 0 1.5rem 0;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 0.5rem;
  }
  
  .text-areas-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
  }
  
  .text-area-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
  }
  
  .text-area-label {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
      display: flex;
      justify-content: space-between;
      align-items: center;
  }
  
  .text-area {
      width: 100%;
      min-height: 250px;
      padding: 1rem;
      background: var(--bg-secondary);
      border: 2px solid rgba(245, 158, 11, 0.2);
      border-radius: 10px;
      color: var(--text-primary);
      font-size: 1.1rem;
      font-family: 'Mukta', 'Noto Sans Devanagari', sans-serif;
      line-height: 1.6;
      resize: vertical;
      transition: border-color 0.3s;
  }
  
  .text-area:focus {
      outline: none;
      border-color: var(--accent);
      box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1);
  }
  
  .text-area[readonly] {
      background: rgba(245, 158, 11, 0.05);
      cursor: default;
  }
  
  .action-buttons {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      margin-bottom: 2rem;
  }
  
  .btn {
      padding: 0.8rem 1.5rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
      transition: all 0.3s;
      border: none;
      font-size: 0.95rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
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
      border: 2px solid rgba(245, 158, 11, 0.3);
      color: var(--text-primary);
  }
  
  .btn-secondary:hover {
      background: var(--bg-secondary);
      border-color: var(--accent);
  }
  
  .guide-section {
      background: var(--bg-secondary);
      border-radius: 12px;
      border: 1px solid var(--border);
      overflow: hidden;
  }
  
  .guide-toggle {
      width: 100%;
      padding: 1rem 1.5rem;
      background: transparent;
      border: none;
      color: var(--accent);
      font-size: 1.1rem;
      font-weight: 600;
      cursor: pointer;
      text-align: left;
      display: flex;
      justify-content: space-between;
      align-items: center;
      transition: background 0.3s;
  }
  
  .guide-toggle:hover {
      background: rgba(245, 158, 11, 0.05);
  }
  
  .guide-content {
      display: none;
      padding: 1.5rem;
      border-top: 1px solid var(--border);
  }
  
  .guide-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
      gap: 0.8rem;
  }
  
  .guide-item {
      background: var(--bg-primary);
      padding: 0.8rem;
      border-radius: 8px;
      text-align: center;
      border: 1px solid rgba(245, 158, 11, 0.1);
  }
  
  .guide-roman {
      font-family: monospace;
      color: var(--accent);
      font-size: 1rem;
      font-weight: 600;
      margin-bottom: 0.3rem;
  }
  
  .guide-unicode {
      font-size: 1.3rem;
      color: var(--text-primary);
  }
  
  @media (max-width: 768px) {
      .text-areas-grid {
          grid-template-columns: 1fr;
      }
      .text-area {
          min-height: 150px;
      }
  }
---
<div class="roman-converter-container">

  <div class="converter-box">
    <h3 class="converter-title">🇳🇵 Roman to Unicode Converter</h3>
    
    <div class="text-areas-grid">
      <div class="text-area-group">
        <div class="text-area-label">
          <span>Type in Roman Nepali</span>
          <button id="pasteBtn" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">📋 Paste</button>
        </div>
        <textarea id="romanInput" class="text-area" placeholder="e.g., namaste, kasto chha, nepal"></textarea>
      </div>
      
      <div class="text-area-group">
        <div class="text-area-label">
          <span>Unicode Nepali Output</span>
        </div>
        <textarea id="unicodeOutput" class="text-area" readonly placeholder="नमस्ते, कस्तो छ, नेपाल"></textarea>
      </div>
    </div>
    
    <div class="action-buttons">
      <button id="copyUnicodeBtn" class="btn btn-primary">📋 Copy Unicode</button>
      <button id="clearBtn" class="btn btn-secondary">🗑️ Clear All</button>
    </div>
  </div>

  <div class="guide-section">
    <button id="guideToggle" class="guide-toggle">
      <span>▼ Show Typing Guide</span>
    </button>
    <div id="guideContent" class="guide-content">
      <p style="color: var(--text-secondary); margin-bottom: 1rem; text-align: center;">Type these Roman combinations to get the correct Nepali characters:</p>
      <div class="guide-grid">
        <div class="guide-item"><div class="guide-roman">chha</div><div class="guide-unicode">छ</div></div>
        <div class="guide-item"><div class="guide-roman">ksh</div><div class="guide-unicode">क्ष</div></div>
        <div class="guide-item"><div class="guide-roman">gya</div><div class="guide-unicode">ज्ञ</div></div>
        <div class="guide-item"><div class="guide-roman">tra</div><div class="guide-unicode">त्र</div></div>
        <div class="guide-item"><div class="guide-roman">shree</div><div class="guide-unicode">श्री</div></div>
        <div class="guide-item"><div class="guide-roman">aa</div><div class="guide-unicode">ा</div></div>
        <div class="guide-item"><div class="guide-roman">ee</div><div class="guide-unicode">ी</div></div>
        <div class="guide-item"><div class="guide-roman">oo</div><div class="guide-unicode">ू</div></div>
        <div class="guide-item"><div class="guide-roman">ai</div><div class="guide-unicode">ै</div></div>
        <div class="guide-item"><div class="guide-roman">au</div><div class="guide-unicode">ौ</div></div>
        <div class="guide-item"><div class="guide-roman">kh</div><div class="guide-unicode">ख</div></div>
        <div class="guide-item"><div class="guide-roman">gh</div><div class="guide-unicode">घ</div></div>
        <div class="guide-item"><div class="guide-roman">ch</div><div class="guide-unicode">च</div></div>
        <div class="guide-item"><div class="guide-roman">jh</div><div class="guide-unicode">झ</div></div>
        <div class="guide-item"><div class="guide-roman">ny</div><div class="guide-unicode">ञ</div></div>
        <div class="guide-item"><div class="guide-roman">Th</div><div class="guide-unicode">ठ</div></div>
        <div class="guide-item"><div class="guide-roman">Dh</div><div class="guide-unicode">ढ</div></div>
        <div class="guide-item"><div class="guide-roman">ph</div><div class="guide-unicode">फ</div></div>
        <div class="guide-item"><div class="guide-roman">bh</div><div class="guide-unicode">भ</div></div>
        <div class="guide-item"><div class="guide-roman">sh</div><div class="guide-unicode">श</div></div>
        <div class="guide-item"><div class="guide-roman">am</div><div class="guide-unicode">ं</div></div>
        <div class="guide-item"><div class="guide-roman">ah</div><div class="guide-unicode">ः</div></div>
      </div>
    </div>
  </div>

</div>
