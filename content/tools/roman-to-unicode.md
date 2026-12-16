---
title: "Nepali Roman to Unicode Converter"
icon: "🇳🇵"
description: "Accurately convert Romanized Nepali text to Unicode. Preserves English capitals and handles short/long vowels correctly."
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
      
      function romanToUnicode(text) {
          if (!text) return '';
          
          // Consonant mappings (lowercase only - capitals will be preserved)
          const consonants = {
              'ksh': 'क्ष', 'gya': 'ज्ञ',
              'chh': 'छ', 'kh': 'ख', 'gh': 'घ', 'ng': 'ङ',
              'ch': 'च', 'jh': 'झ', 'ny': 'ञ',
              'th': 'थ', 'dh': 'ध', 'ph': 'फ', 'bh': 'भ',
              'sh': 'श', 'Sh': 'ष',
              'k': 'क', 'g': 'ग', 'j': 'ज',
              'T': 'ट', 'D': 'ड', 'N': 'ण',
              't': 'त', 'd': 'द', 'n': 'न',
              'p': 'प', 'f': 'फ', 'b': 'ब', 'm': 'म',
              'y': 'य', 'r': 'र', 'l': 'ल', 'w': 'व',
              's': 'स', 'h': 'ह'
          };
          
          // Vowel mappings with short (rashwa) and long (dirgha) distinction
          const vowels = {
              'aa': { indep: 'आ', matra: 'ा' },  // Long A
              'ee': { indep: 'ई', matra: 'ी' },  // Long I
              'oo': { indep: 'ऊ', matra: 'ू' },  // Long U
              'ai': { indep: 'ऐ', matra: 'ै' },  // Diphthong
              'au': { indep: 'औ', matra: 'ौ' },  // Diphthong
              'a': { indep: 'अ', matra: '' },     // Short A (implicit)
              'i': { indep: 'इ', matra: 'ि' },   // Short I (rashwa)
              'u': { indep: 'उ', matra: 'ु' },   // Short U (rashwa)
              'e': { indep: 'ए', matra: 'े' },   // E
              'o': { indep: 'ओ', matra: 'ो' }    // O
          };
          
          // Special markers
          const special = {
              'M': 'ं',
              'am': 'ं',
              'ah': 'ः',
              'H': 'ः'
          };
          
          // Sort keys by length (longest first) for greedy matching
          const consKeys = Object.keys(consonants).sort((a, b) => b.length - a.length);
          const vowKeys = Object.keys(vowels).sort((a, b) => b.length - a.length);
          const specKeys = Object.keys(special).sort((a, b) => b.length - a.length);
          
          let result = '';
          let lastWasConsonant = false;
          let i = 0;
          
          while (i < text.length) {
              let char = text[i];
              
              // PRESERVE CAPITAL ENGLISH LETTERS (A-Z except special cases)
              if (char >= 'A' && char <= 'Z' && char !== 'T' && char !== 'D' && char !== 'N' && char !== 'M' && char !== 'H' && char !== 'S') {
                  result += char;
                  i++;
                  lastWasConsonant = false;
                  continue;
              }
              
              let matched = false;
              
              // Try special markers first
              for (let key of specKeys) {
                  if (text.substr(i, key.length) === key) {
                      result += special[key];
                      i += key.length;
                      lastWasConsonant = false;
                      matched = true;
                      break;
                  }
              }
              
              if (matched) continue;
              
              // Try consonants (only lowercase)
              for (let key of consKeys) {
                  if (text.substr(i, key.length) === key) {
                      if (lastWasConsonant) {
                          result += '्'; // Add halant between consonants
                      }
                      result += consonants[key];
                      i += key.length;
                      lastWasConsonant = true;
                      matched = true;
                      break;
                  }
              }
              
              if (matched) continue;
              
              // Try vowels (short and long)
              for (let key of vowKeys) {
                  if (text.substr(i, key.length) === key) {
                      if (lastWasConsonant) {
                          result += vowels[key].matra; // Use matra form after consonant
                      } else {
                          result += vowels[key].indep; // Use independent form at start
                      }
                      i += key.length;
                      lastWasConsonant = false;
                      matched = true;
                      break;
                  }
              }
              
              if (matched) continue;
              
              // No match - keep character as-is (spaces, punctuation, numbers, capitals)
              result += char;
              i++;
              lastWasConsonant = false;
          }
          
          return result;
      }
      
      function updateOutput() {
          outputArea.value = romanToUnicode(inputArea.value);
      }
      
      inputArea.addEventListener('input', updateOutput);
      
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
  }
css_content: |
  .roman-converter-container { max-width: 900px; margin: 0 auto; }
  .converter-box { background: var(--bg-primary); padding: 2rem; border-radius: 16px; border: 2px solid rgba(245, 158, 11, 0.15); margin-bottom: 2rem; }
  .converter-title { font-size: 1.4rem; color: var(--accent); margin: 0 0 1.5rem 0; font-weight: 700; display: flex; align-items: center; gap: 0.5rem; }
  .text-areas-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
  .text-area-group { display: flex; flex-direction: column; gap: 0.5rem; }
  .text-area-label { font-size: 1rem; font-weight: 600; color: var(--text-primary); display: flex; justify-content: space-between; align-items: center; }
  .text-area { width: 100%; min-height: 250px; padding: 1rem; background: var(--bg-secondary); border: 2px solid rgba(245, 158, 11, 0.2); border-radius: 10px; color: var(--text-primary); font-size: 1.2rem; font-family: 'Mukta', 'Noto Sans Devanagari', sans-serif; line-height: 1.6; resize: vertical; transition: border-color 0.3s; }
  .text-area:focus { outline: none; border-color: var(--accent); box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.1); }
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
  .guide-item { background: var(--bg-primary); padding: 0.8rem; border-radius: 8px; text-align: center; border: 1px solid rgba(245, 158, 11, 0.1); }
  .guide-roman { font-family: monospace; color: var(--accent); font-size: 0.9rem; font-weight: 600; margin-bottom: 0.3rem; }
  .guide-unicode { font-size: 1.4rem; color: var(--text-primary); }
  @media (max-width: 768px) {
      .text-areas-grid { grid-template-columns: 1fr; }
      .text-area { min-height: 150px; }
  }
---
<div class="roman-converter-container">

  <div class="converter-box">
    <h3 class="converter-title">🇳🇵 Nepali Roman to Unicode</h3>
    
    <div class="text-areas-grid">
      <div class="text-area-group">
        <div class="text-area-label">
          <span>Type in Roman Nepali</span>
          <button id="pasteBtn" class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">📋 Paste</button>
        </div>
        <textarea id="romanInput" class="text-area" placeholder="e.g., sasmit adhikari, namaste"></textarea>
      </div>
      
      <div class="text-area-group">
        <div class="text-area-label">
          <span>Unicode Nepali Output</span>
        </div>
        <textarea id="unicodeOutput" class="text-area" readonly placeholder="सस्मित अधिकारी, नमस्ते"></textarea>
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
      <div class="guide-item"><div class="guide-roman">sasmit</div><div class="guide-unicode">सस्मित</div></div>
      <div class="guide-item"><div class="guide-roman">adhikari</div><div class="guide-unicode">अधिकारी</div></div>
      <div class="guide-item"><div class="guide-roman">namaste</div><div class="guide-unicode">नमस्ते</div></div>
      <div class="guide-item"><div class="guide-roman">i (short)</div><div class="guide-unicode">इ / ि</div></div>
      <div class="guide-item"><div class="guide-roman">ee (long)</div><div class="guide-unicode">ई / ी</div></div>
      <div class="guide-item"><div class="guide-roman">u (short)</div><div class="guide-unicode">उ / ु</div></div>
      <div class="guide-item"><div class="guide-roman">oo (long)</div><div class="guide-unicode">ऊ / ू</div></div>
      <div class="guide-item"><div class="guide-roman">Capital letters</div><div class="guide-unicode">Preserved</div></div>
    </div>
  </div>

</div>
