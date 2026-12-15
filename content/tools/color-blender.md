---
title: "Advanced Color Blender"
icon: "🌈"
description: "Blend multiple colors with mathematically accurate RGB, HSL, and LAB color space blending."
js_content: |
  console.log('Color blender script running...');
  
  var blenderColors = ['#f59e0b', '#3b82f6'];
  var blendMode = 'rgb';
  var blendSteps = 10;
  
  setTimeout(function() {
      console.log('Initializing blender...');
      initBlender();
  }, 50);
  
  function initBlender() {
      var container = document.getElementById('colorInputsContainer');
      if (!container) {
          console.error('Container not found!');
          return;
      }
      
      console.log('Container found, setting up...');
      
      var addBtn = document.getElementById('addColorBtn');
      if (addBtn) {
          addBtn.addEventListener('click', function() {
              console.log('Add color clicked');
              if (blenderColors.length < 8) {
                  var randomColor = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
                  blenderColors.push(randomColor);
                  renderColorInputs();
                  updateBlend();
              }
          });
      }
      
      var modeSelect = document.getElementById('blendMode');
      if (modeSelect) {
          modeSelect.addEventListener('change', function(e) {
              blendMode = e.target.value;
              console.log('Blend mode changed to:', blendMode);
              updateBlend();
          });
      }
      
      var stepsSlider = document.getElementById('stepsSlider');
      if (stepsSlider) {
          stepsSlider.addEventListener('input', function(e) {
              blendSteps = parseInt(e.target.value);
              document.getElementById('stepsValue').textContent = blendSteps;
              updateBlend();
          });
      }
      
      var copyPaletteBtn = document.getElementById('copyPaletteBtn');
      if (copyPaletteBtn) {
          copyPaletteBtn.addEventListener('click', function() {
              var text = blenderColors.map(function(c) { return c.toUpperCase(); }).join(', ');
              navigator.clipboard.writeText(text);
              alert('Colors copied: ' + text);
          });
      }
      
      var copyCSSBtn = document.getElementById('copyCSSBtn');
      if (copyCSSBtn) {
          copyCSSBtn.addEventListener('click', function() {
              var css = document.getElementById('cssCode').textContent;
              navigator.clipboard.writeText(css);
              alert('CSS copied!');
          });
      }
      
      renderColorInputs();
      updateBlend();
      
      console.log('Blender initialized!');
  }
  
  function renderColorInputs() {
      var container = document.getElementById('colorInputsContainer');
      if (!container) return;
      
      container.innerHTML = '';
      
      for (var i = 0; i < blenderColors.length; i++) {
          (function(index) {
              var color = blenderColors[index];
              
              var box = document.createElement('div');
              box.className = 'color-input-box';
              
              var colorInput = document.createElement('input');
              colorInput.type = 'color';
              colorInput.value = color;
              colorInput.className = 'color-picker-input';
              colorInput.addEventListener('input', function(e) {
                  blenderColors[index] = e.target.value;
                  var hexInput = box.querySelector('.hex-text-input');
                  if (hexInput) hexInput.value = e.target.value.toUpperCase();
                  updateBlend();
              });
              
              var hexInput = document.createElement('input');
              hexInput.type = 'text';
              hexInput.value = color.toUpperCase();
              hexInput.className = 'hex-text-input';
              hexInput.maxLength = 7;
              hexInput.addEventListener('input', function(e) {
                  var hex = e.target.value;
                  if (/^#[0-9A-F]{6}$/i.test(hex)) {
                      blenderColors[index] = hex;
                      colorInput.value = hex;
                      updateBlend();
                  }
              });
              
              box.appendChild(colorInput);
              box.appendChild(hexInput);
              
              if (blenderColors.length > 2) {
                  var removeBtn = document.createElement('button');
                  removeBtn.className = 'remove-color';
                  removeBtn.textContent = '×';
                  removeBtn.addEventListener('click', function() {
                      blenderColors.splice(index, 1);
                      renderColorInputs();
                      updateBlend();
                  });
                  box.appendChild(removeBtn);
              }
              
              container.appendChild(box);
          })(i);
      }
  }
  
  function updateBlend() {
      var blended = generateBlend(blenderColors, blendSteps, blendMode);
      renderPalette(blended);
      renderGradient(blended);
  }
  
  function generateBlend(colors, steps, mode) {
      var result = [];
      var segments = colors.length - 1;
      var stepsPerSegment = Math.max(1, Math.floor(steps / segments));
      
      for (var i = 0; i < segments; i++) {
          var isLast = i === segments - 1;
          var segmentSteps = isLast ? stepsPerSegment + 1 : stepsPerSegment;
          
          for (var j = 0; j < segmentSteps; j++) {
              var t = j / (segmentSteps - 1 || 1);
              var blended;
              
              if (mode === 'rgb') {
                  var c1 = hexToRgb(colors[i]);
                  var c2 = hexToRgb(colors[i + 1]);
                  blended = blendRgb(c1, c2, t);
              } else if (mode === 'hsl') {
                  blended = blendHsl(colors[i], colors[i + 1], t);
              } else if (mode === 'lab') {
                  var rgb1 = hexToRgb(colors[i]);
                  var rgb2 = hexToRgb(colors[i + 1]);
                  blended = blendLab(rgb1, rgb2, t);
              }
              
              result.push(rgbToHex(blended));
          }
      }
      
      return result;
  }
  
  // ACCURATE RGB BLENDING
  function blendRgb(c1, c2, t) {
      return {
          r: Math.round(c1.r + (c2.r - c1.r) * t),
          g: Math.round(c1.g + (c2.g - c1.g) * t),
          b: Math.round(c1.b + (c2.b - c1.b) * t)
      };
  }
  
  // ACCURATE HSL BLENDING with proper hue wrapping
  function blendHsl(hex1, hex2, t) {
      var hsl1 = hexToHsl(hex1);
      var hsl2 = hexToHsl(hex2);
      
      // Handle hue wrapping (shortest path around the color wheel)
      var h1 = hsl1.h, h2 = hsl2.h;
      var diff = h2 - h1;
      
      if (Math.abs(diff) > 180) {
          if (h1 < h2) {
              h1 += 360;
          } else {
              h2 += 360;
          }
      }
      
      var h = ((h1 + (h2 - h1) * t) % 360 + 360) % 360;
      var s = hsl1.s + (hsl2.s - hsl1.s) * t;
      var l = hsl1.l + (hsl2.l - hsl1.l) * t;
      
      return hslToRgb(h, s, l);
  }
  
  // ACCURATE LAB BLENDING (Perceptual color space)
  function blendLab(rgb1, rgb2, t) {
      // Convert RGB to LAB
      var lab1 = rgbToLab(rgb1);
      var lab2 = rgbToLab(rgb2);
      
      // Blend in LAB space
      var blended = {
          L: lab1.L + (lab2.L - lab1.L) * t,
          a: lab1.a + (lab2.a - lab1.a) * t,
          b: lab1.b + (lab2.b - lab1.b) * t
      };
      
      // Convert back to RGB
      return labToRgb(blended);
  }
  
  function renderPalette(blended) {
      var container = document.getElementById('paletteResult');
      if (!container) return;
      
      container.innerHTML = '';
      
      for (var i = 0; i < blended.length; i++) {
          var hex = blended[i];
          var swatch = document.createElement('div');
          swatch.className = 'palette-swatch-item';
          swatch.style.background = hex;
          swatch.title = hex.toUpperCase() + ' (click to copy)';
          swatch.textContent = hex.toUpperCase().substring(1);
          swatch.addEventListener('click', function() {
              var hexValue = this.style.background;
              navigator.clipboard.writeText(hex.toUpperCase());
              this.textContent = '✓';
              var self = this;
              setTimeout(function() {
                  self.textContent = hex.toUpperCase().substring(1);
              }, 1000);
          });
          container.appendChild(swatch);
      }
  }
  
  function renderGradient(blended) {
      var gradient = 'linear-gradient(90deg, ' + blended.join(', ') + ')';
      var preview = document.getElementById('gradientResult');
      var output = document.getElementById('cssCode');
      
      if (preview) preview.style.background = gradient;
      if (output) output.textContent = 'background: ' + gradient + ';';
  }
  
  // ========================================
  // COLOR CONVERSION FUNCTIONS (MATHEMATICALLY ACCURATE)
  // ========================================
  
  function hexToRgb(hex) {
      return {
          r: parseInt(hex.slice(1, 3), 16),
          g: parseInt(hex.slice(3, 5), 16),
          b: parseInt(hex.slice(5, 7), 16)
      };
  }
  
  function rgbToHex(rgb) {
      return '#' + [rgb.r, rgb.g, rgb.b].map(function(x) {
          var hex = Math.max(0, Math.min(255, Math.round(x))).toString(16);
          return hex.length === 1 ? '0' + hex : hex;
      }).join('');
  }
  
  function hexToHsl(hex) {
      var rgb = hexToRgb(hex);
      var r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
      var max = Math.max(r, g, b), min = Math.min(r, g, b);
      var h, s, l = (max + min) / 2;
      
      if (max === min) {
          h = s = 0;
      } else {
          var d = max - min;
          s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
          switch (max) {
              case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
              case g: h = ((b - r) / d + 2) / 6; break;
              case b: h = ((r - g) / d + 4) / 6; break;
          }
      }
      return { h: h * 360, s: s * 100, l: l * 100 };
  }
  
  function hslToRgb(h, s, l) {
      h /= 360; s /= 100; l /= 100;
      var r, g, b;
      
      if (s === 0) {
          r = g = b = l;
      } else {
          var hue2rgb = function(p, q, t) {
              if (t < 0) t += 1;
              if (t > 1) t -= 1;
              if (t < 1/6) return p + (q - p) * 6 * t;
              if (t < 1/2) return q;
              if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
              return p;
          };
          
          var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
          var p = 2 * l - q;
          r = hue2rgb(p, q, h + 1/3);
          g = hue2rgb(p, q, h);
          b = hue2rgb(p, q, h - 1/3);
      }
      
      return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
  }
  
  // RGB to CIELAB (Perceptual color space)
  function rgbToLab(rgb) {
      var r = rgb.r / 255, g = rgb.g / 255, b = rgb.b / 255;
      
      // Convert to linear RGB
      r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
      g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
      b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;
      
      // Convert to XYZ (D65 illuminant)
      var x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
      var y = (r * 0.2126729 + g * 0.7151522 + b * 0.0721750) / 1.00000;
      var z = (r * 0.0193339 + g * 0.1191920 + b * 0.9503041) / 1.08883;
      
      // Convert to LAB
      x = x > 0.008856 ? Math.pow(x, 1/3) : (7.787 * x) + 16/116;
      y = y > 0.008856 ? Math.pow(y, 1/3) : (7.787 * y) + 16/116;
      z = z > 0.008856 ? Math.pow(z, 1/3) : (7.787 * z) + 16/116;
      
      return {
          L: (116 * y) - 16,
          a: 500 * (x - y),
          b: 200 * (y - z)
      };
  }
  
  // CIELAB to RGB
  function labToRgb(lab) {
      var y = (lab.L + 16) / 116;
      var x = lab.a / 500 + y;
      var z = y - lab.b / 200;
      
      var x3 = Math.pow(x, 3);
      var y3 = Math.pow(y, 3);
      var z3 = Math.pow(z, 3);
      
      x = x3 > 0.008856 ? x3 : (x - 16/116) / 7.787;
      y = y3 > 0.008856 ? y3 : (y - 16/116) / 7.787;
      z = z3 > 0.008856 ? z3 : (z - 16/116) / 7.787;
      
      x *= 0.95047;
      y *= 1.00000;
      z *= 1.08883;
      
      // Convert to linear RGB
      var r = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
      var g = x * -0.9692660 + y * 1.8760108 + z * 0.0415560;
      var b = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;
      
      // Convert to sRGB
      r = r > 0.0031308 ? 1.055 * Math.pow(r, 1/2.4) - 0.055 : 12.92 * r;
      g = g > 0.0031308 ? 1.055 * Math.pow(g, 1/2.4) - 0.055 : 12.92 * g;
      b = b > 0.0031308 ? 1.055 * Math.pow(b, 1/2.4) - 0.055 : 12.92 * b;
      
      return {
          r: Math.max(0, Math.min(255, Math.round(r * 255))),
          g: Math.max(0, Math.min(255, Math.round(g * 255))),
          b: Math.max(0, Math.min(255, Math.round(b * 255)))
      };
  }
css_content: |
  .color-blender-container {
      max-width: 1000px;
      margin: 0 auto;
  }
  
  .blender-section {
      background: var(--bg-primary);
      padding: 2rem;
      border-radius: 16px;
      border: 2px solid rgba(245, 158, 11, 0.15);
      margin-bottom: 2rem;
  }
  
  .section-heading {
      font-size: 1.4rem;
      color: var(--accent);
      margin: 0 0 1.5rem 0;
      padding-bottom: 1rem;
      border-bottom: 2px solid rgba(245, 158, 11, 0.1);
      font-weight: 700;
  }
  
  .color-inputs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
  }
  
  .color-input-box {
      position: relative;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      background: var(--bg-secondary);
      padding: 1rem;
      border-radius: 12px;
      border: 2px solid rgba(245, 158, 11, 0.1);
      transition: all 0.3s;
  }
  
  .color-input-box:hover {
      border-color: var(--accent);
      transform: translateY(-2px);
  }
  
  .color-picker-input {
      width: 100%;
      height: 80px;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      background: none;
  }
  
  .hex-text-input {
      width: 100%;
      padding: 0.5rem;
      background: var(--bg-primary);
      border: 2px solid rgba(245, 158, 11, 0.2);
      border-radius: 6px;
      color: var(--text-primary);
      font-family: monospace;
      text-align: center;
      font-size: 0.9rem;
      font-weight: 600;
  }
  
  .remove-color {
      position: absolute;
      top: 0.5rem;
      right: 0.5rem;
      background: rgba(239, 68, 68, 0.9);
      color: white;
      border: none;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 1.2rem;
      line-height: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
      font-weight: bold;
  }
  
  .remove-color:hover {
      background: #ef4444;
      transform: scale(1.15);
  }
  
  .controls-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-bottom: 1.5rem;
  }
  
  .control-box {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
  }
  
  .control-box label {
      color: var(--text-primary);
      font-size: 1rem;
      font-weight: 600;
  }
  
  .control-box select,
  .control-box input[type="range"] {
      padding: 0.7rem;
      background: var(--bg-secondary);
      border: 2px solid rgba(245, 158, 11, 0.3);
      border-radius: 8px;
      color: var(--text-primary);
      font-size: 1rem;
  }
  
  .control-box input[type="range"] {
      padding: 0;
      accent-color: var(--accent);
  }
  
  .steps-value {
      color: var(--accent);
      font-weight: 700;
      font-size: 1.2rem;
  }
  
  .button-row {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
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
  
  .palette-result {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
      gap: 0.5rem;
      margin-bottom: 1.5rem;
  }
  
  .palette-swatch-item {
      aspect-ratio: 1;
      border-radius: 10px;
      cursor: pointer;
      transition: all 0.2s;
      border: 2px solid transparent;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 700;
      font-size: 0.7rem;
      font-family: monospace;
      text-shadow: 1px 1px 2px rgba(0,0,0,0.5);
  }
  
  .palette-swatch-item:hover {
      transform: scale(1.15);
      border-color: var(--accent);
      z-index: 10;
  }
  
  .gradient-result {
      height: 150px;
      border-radius: 12px;
      margin-bottom: 1rem;
      border: 2px solid rgba(245, 158, 11, 0.3);
      transition: background 0.3s;
  }
  
  .css-code {
      background: var(--bg-secondary);
      padding: 1rem;
      border-radius: 8px;
      font-family: monospace;
      font-size: 0.9rem;
      color: var(--accent);
      word-break: break-all;
      margin-bottom: 1rem;
      border-left: 4px solid var(--accent);
  }
  
  @media (max-width: 600px) {
      .controls-grid {
          grid-template-columns: 1fr;
      }
      .color-inputs-grid {
          grid-template-columns: repeat(2, 1fr);
      }
      .palette-result {
          grid-template-columns: repeat(auto-fill, minmax(50px, 1fr));
      }
  }
---
<div class="color-blender-container">

  <div class="blender-section">
    <h3 class="section-heading">🎨 Choose Your Colors (2-8 colors)</h3>
    <div id="colorInputsContainer" class="color-inputs-grid"></div>
    <div class="button-row">
      <button id="addColorBtn" class="btn btn-primary">+ Add Color</button>
      <span style="color: var(--text-secondary); font-size: 0.9rem; align-self: center;">Click any color box to change it</span>
    </div>
  </div>

  <div class="blender-section">
    <h3 class="section-heading">⚙️ Blend Settings</h3>
    <div class="controls-grid">
      <div class="control-box">
        <label for="blendMode">Blend Mode</label>
        <select id="blendMode">
          <option value="rgb">RGB (Standard Linear)</option>
          <option value="hsl">HSL (Hue-based)</option>
          <option value="lab">LAB (Perceptual - Most Accurate)</option>
        </select>
      </div>
      <div class="control-box">
        <label for="stepsSlider">Number of Steps: <span id="stepsValue" class="steps-value">10</span></label>
        <input type="range" id="stepsSlider" min="5" max="30" value="10">
      </div>
    </div>
  </div>

  <div class="blender-section">
    <h3 class="section-heading">✨ Blended Palette</h3>
    <div id="paletteResult" class="palette-result"></div>
    <div class="button-row">
      <button id="copyPaletteBtn" class="btn btn-secondary">📋 Copy Colors</button>
      <button id="copyCSSBtn" class="btn btn-secondary">🎨 Copy CSS</button>
    </div>
  </div>

  <div class="blender-section">
    <h3 class="section-heading">🌈 Gradient Preview</h3>
    <div id="gradientResult" class="gradient-result"></div>
    <div id="cssCode" class="css-code">background: linear-gradient(...);</div>
  </div>

</div>
