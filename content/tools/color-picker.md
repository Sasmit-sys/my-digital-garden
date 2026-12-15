---
title: "Color Picker"
icon: "🎨"
description: "Pick any color and get its HEX and RGB codes. Perfect for designers."
js_content: |
  const colorInput = document.getElementById('colorInput');
  const colorPreview = document.getElementById('colorPreview');
  const hexCode = document.getElementById('hexCode');
  const rgbCode = document.getElementById('rgbCode');
  
  function hexToRgb(hex) {
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      return `rgb(${r}, ${g}, ${b})`;
  }
  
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
css_content: |
  .color-picker-wrapper {
      display: flex;
      gap: 1rem;
      align-items: center;
      margin-bottom: 1.5rem;
  }
  .color-input {
      width: 80px;
      height: 80px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
  }
  .color-preview {
      width: 80px;
      height: 80px;
      border-radius: 8px;
      border: 2px solid rgba(245, 158, 11, 0.3);
  }
  .color-codes {
      display: flex;
      flex-direction: column;
      gap: 0.8rem;
  }
  .code-box {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 0.8rem;
      background: var(--bg-primary);
      border-radius: 8px;
  }
  .code-label {
      color: var(--accent);
      font-weight: 600;
      min-width: 50px;
  }
  .copy-btn {
      margin-left: auto;
      background: transparent;
      border: 1px solid var(--accent);
      color: var(--accent);
      padding: 0.3rem 1rem;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.3s;
  }
  .copy-btn:hover {
      background: var(--accent);
      color: var(--bg-primary);
  }
---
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
