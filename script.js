/* ─────────────────────────────────────────
   SCIENTIFIC CALCULATOR — Pasang Tamang
   script.js
───────────────────────────────────────── */

// ── State ──
let current     = '0';
let expression  = '';
let prevNum     = null;
let operator    = null;
let freshResult = false;
let mode        = 'deg';
let calcHistory = [];

// ── DOM refs ──
const displayEl  = document.getElementById('display');
const exprEl     = document.getElementById('expr');
const historyEl  = document.getElementById('history');

// ── Helpers ──
function toRad(x) {
  return mode === 'deg' ? (x * Math.PI) / 180 : x;
}

function round(n) {
  return Math.round(n * 1e10) / 1e10;
}

function updateDisplay(val) {
  current = String(val);
  let shown = current;

  // Shorten very long numbers
  if (shown !== 'Error' && shown.length > 14) {
    const n = parseFloat(shown);
    shown = isNaN(n) ? shown : n.toPrecision(10).replace(/\.?0+$/, '');
  }

  displayEl.textContent = shown;
  displayEl.className = 'display-main';
  if (shown === 'Error') {
    displayEl.classList.add('error');
  } else if (shown.length > 14) {
    displayEl.classList.add('xsmall');
  } else if (shown.length > 10) {
    displayEl.classList.add('small');
  }
}

// ── Input number ──
function inputNum(n) {
  if (freshResult) {
    current = '0';
    freshResult = false;
    expression = '';
    exprEl.textContent = '';
  }
  if (current === '0' || current === 'Error') current = '';
  if (current.length >= 15) return; // limit input length
  current += n;
  updateDisplay(current);
}

// ── Input dot ──
function inputDot() {
  if (freshResult) { current = '0'; freshResult = false; }
  if (current.includes('.')) return;
  if (current === '' || current === 'Error') current = '0';
  current += '.';
  updateDisplay(current);
}

// ── Input operator ──
function inputOp(op) {
  if (current === 'Error') return;
  if (operator && !freshResult) {
    calculate(true); // chain calculation
  }
  prevNum   = parseFloat(current);
  operator  = op;
  expression = current + ' ' + op;
  exprEl.textContent = expression;
  freshResult = true;
}

// ── Calculate ──
function calculate(chain = false) {
  if (operator === null || prevNum === null) return;

  const cur = parseFloat(current);
  let result;

  switch (operator) {
    case '+': result = prevNum + cur; break;
    case '−': result = prevNum - cur; break;
    case '×': result = prevNum * cur; break;
    case '÷': result = cur === 0 ? 'Error' : prevNum / cur; break;
    case '%': result = prevNum % cur; break;
    default: result = cur;
  }

  const fullExpr = `${prevNum} ${operator} ${cur}`;

  if (!chain) {
    const finalResult = result === 'Error' ? 'Error' : round(result);
    addHistory(fullExpr + ' =', finalResult);
    exprEl.textContent = fullExpr + ' =';
    operator = null;
    prevNum  = null;
    updateDisplay(finalResult);
  } else {
    updateDisplay(result === 'Error' ? 'Error' : round(result));
  }

  freshResult = true;
}

// ── Scientific functions ──
function calcSci(fn) {
  const x = parseFloat(current);
  let result;
  let label;

  switch (fn) {
    case 'sin':  label = `sin(${x}°)`;  result = round(Math.sin(toRad(x))); break;
    case 'cos':  label = `cos(${x}°)`;  result = round(Math.cos(toRad(x))); break;
    case 'tan':  label = `tan(${x}°)`;  result = round(Math.tan(toRad(x))); break;
    case 'log':  label = `log(${x})`;   result = x <= 0 ? 'Error' : round(Math.log10(x)); break;
    case 'ln':   label = `ln(${x})`;    result = x <= 0 ? 'Error' : round(Math.log(x)); break;
    case 'sqrt': label = `√(${x})`;     result = x < 0  ? 'Error' : round(Math.sqrt(x)); break;
    case 'sq':   label = `${x}²`;       result = round(x * x); break;
    case 'cube': label = `${x}³`;       result = round(x * x * x); break;
    case 'inv':  label = `1/${x}`;      result = x === 0 ? 'Error' : round(1 / x); break;
    case 'abs':  label = `|${x}|`;      result = round(Math.abs(x)); break;
    case 'exp':  label = `e^(${x})`;    result = round(Math.exp(x)); break;
    case 'pi':   label = 'π';           result = Math.PI; break;
    case 'e':    label = 'e';           result = Math.E; break;
    default: return;
  }

  addHistory(label + ' =', result === 'Error' ? 'Error' : result);
  exprEl.textContent = label;
  updateDisplay(result);
  freshResult = true;
}

// ── Clear all ──
function clearAll() {
  current = '0';
  expression = '';
  prevNum = null;
  operator = null;
  freshResult = false;
  updateDisplay('0');
  exprEl.textContent = '';
}

// ── Clear entry ──
function clearEntry() {
  current = '0';
  updateDisplay('0');
}

// ── Backspace ──
function backspace() {
  if (current === 'Error' || freshResult) {
    current = '0';
  } else if (current.length <= 1) {
    current = '0';
  } else {
    current = current.slice(0, -1);
  }
  updateDisplay(current);
}

// ── Toggle sign ──
function toggleSign() {
  const n = parseFloat(current);
  if (!isNaN(n) && n !== 0) updateDisplay(round(n * -1));
}

// ── History ──
function addHistory(expr, result) {
  calcHistory.unshift({ expr, result });
  if (calcHistory.length > 15) calcHistory.pop();
  renderHistory();
}

function renderHistory() {
  if (!calcHistory.length) {
    historyEl.innerHTML = '<div class="history-empty">Calculation history appears here</div>';
    return;
  }
  historyEl.innerHTML = calcHistory.map((h, i) => `
    <div class="history-item" onclick="recallHistory(${i})">
      ${h.expr} <strong>${h.result}</strong>
    </div>
  `).join('');
}

function recallHistory(i) {
  const item = calcHistory[i];
  if (item && item.result !== 'Error') {
    current = String(item.result);
    updateDisplay(current);
    freshResult = false;
  }
}

function clearHistory() {
  calcHistory = [];
  renderHistory();
}

// ── Mode toggle ──
document.querySelectorAll('.mode-btn[data-mode]').forEach(btn => {
  btn.addEventListener('click', () => {
    mode = btn.dataset.mode;
    document.querySelectorAll('.mode-btn[data-mode]').forEach(b => {
      b.classList.toggle('active', b.dataset.mode === mode);
    });
  });
});

// ── Button event listeners ──

// Numbers
document.querySelectorAll('[data-num]').forEach(btn => {
  btn.addEventListener('click', () => inputNum(btn.dataset.num));
});

// Operators
document.querySelectorAll('[data-op]').forEach(btn => {
  btn.addEventListener('click', () => inputOp(btn.dataset.op));
});

// Scientific
document.querySelectorAll('[data-sci]').forEach(btn => {
  btn.addEventListener('click', () => calcSci(btn.dataset.sci));
});

// Special buttons
document.getElementById('acBtn').addEventListener('click', clearAll);
document.getElementById('ceBtn').addEventListener('click', clearEntry);
document.getElementById('backBtn').addEventListener('click', backspace);
document.getElementById('signBtn').addEventListener('click', toggleSign);
document.getElementById('dotBtn').addEventListener('click', inputDot);
document.getElementById('eqBtn').addEventListener('click', () => calculate());
document.getElementById('clearHistBtn').addEventListener('click', clearHistory);

// ── Keyboard support ──
document.addEventListener('keydown', e => {
  if (e.key >= '0' && e.key <= '9') inputNum(e.key);
  else if (e.key === '.')           inputDot();
  else if (e.key === '+')           inputOp('+');
  else if (e.key === '-')           inputOp('−');
  else if (e.key === '*')           inputOp('×');
  else if (e.key === '/')           { e.preventDefault(); inputOp('÷'); }
  else if (e.key === '%')           inputOp('%');
  else if (e.key === 'Enter' || e.key === '=') calculate();
  else if (e.key === 'Backspace')   backspace();
  else if (e.key === 'Escape')      clearAll();
  else if (e.key === 'Delete')      clearEntry();
});
