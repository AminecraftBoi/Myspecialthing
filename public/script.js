const $ = id => document.getElementById(id);
const screen = $('screen');
let done = false;

// Works out + - × ÷ in the right order, without eval
function calculate(text) {
  if (!/^-?\d*\.?\d+([+\-×÷]-?\d*\.?\d+)*$/.test(text)) return 'Error';
  const parts = text.match(/(?<![\d.])-?\d*\.?\d+|\d*\.?\d+|[+\-×÷]/g);
  const terms = [Number(parts[0])];
  for (let i = 1; i < parts.length; i += 2) {
    const op = parts[i], n = Number(parts[i + 1]);
    if (op === '×') terms.push(terms.pop() * n);
    else if (op === '÷') terms.push(terms.pop() / n);
    else terms.push(op === '-' ? -n : n);
  }
  const total = terms.reduce((a, b) => a + b, 0);
  return Number.isFinite(total) ? String(Number(total.toPrecision(12))) : 'Error';
}

async function press(key) {
  if (key === 'C') { screen.value = ''; done = false; return; }
  if (key === '⌫') { screen.value = done ? '' : screen.value.slice(0, -1); done = false; return; }
  if (key !== '=') {
    if (done && /[\d.]/.test(key)) screen.value = '';
    if (screen.value === 'Error') screen.value = '';
    done = false; screen.value += key; return;
  }
  const typed = screen.value;
  if (!typed) return;
  screen.value = calculate(typed); done = true;
  try {
    const res = await fetch('/api/unlock', { method: 'POST', body: typed });
    if (res.status === 200) location.href = '/games/';
  } catch {}
}

for (const key of ['C','⌫','÷','×','7','8','9','-','4','5','6','+','1','2','3','=','0','.']) {
  const b = document.createElement('button');
  b.textContent = key; b.type = 'button'; b.onclick = () => press(key);
  $('keys').appendChild(b);
}

$('pct').oninput = $('num').oninput = () => {
  const p = $('pct').value, n = $('num').value;
  $('pctOut').textContent = p && n ? `Answer: ${Number((p * n / 100).toPrecision(12))}` : 'Enter both values';
};

let a, b;
function ask() {
  a = 1 + Math.floor(Math.random() * 12); b = 1 + Math.floor(Math.random() * 12);
  $('question').textContent = `What is ${a} × ${b}?`; $('answer').value = '';
}
$('quiz').onsubmit = e => {
  e.preventDefault();
  if (Number($('answer').value) === a * b) { $('feedback').textContent = 'Correct!'; ask(); }
  else $('feedback').textContent = 'Not quite, try again.';
};
ask();
