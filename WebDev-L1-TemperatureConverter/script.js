// Get the elements we need
const form = document.getElementById('converter');
const tempInput = document.getElementById('temp');
const unitSelect = document.getElementById('unit');
const errorBox = document.getElementById('error');
const results = document.getElementById('results');
const outC = document.getElementById('out-c');
const outF = document.getElementById('out-f');
const outK = document.getElementById('out-k');

// Lowest possible value in each unit (absolute zero)
const ABSOLUTE_ZERO = { C: -273.15, F: -459.67, K: 0 };
const UNIT_NAME = { C: 'Celsius', F: 'Fahrenheit', K: 'Kelvin' };
const UNIT_SYMBOL = { C: '°C', F: '°F', K: 'K' };

// Check the input. Returns { ok, value, message }
function validate(raw, unit) {
  const text = raw.trim();

  if (text === '') {
    return { ok: false, message: 'Please enter a temperature.' };
  }
  // Accepts: 25, -5, +3.5, .5, 12.
  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(text)) {
    return { ok: false, message: 'Please enter a valid number (digits only, for example 25 or -4.5).' };
  }

  const value = Number(text);
  if (value < ABSOLUTE_ZERO[unit]) {
    return {
      ok: false,
      message: 'That is below absolute zero. The lowest possible temperature is ' +
               ABSOLUTE_ZERO[unit] + ' ' + UNIT_SYMBOL[unit] + '.'
    };
  }
  return { ok: true, value: value };
}

// Convert any unit to Celsius, then Celsius to all units
function convertAll(value, unit) {
  let c;
  if (unit === 'C') c = value;
  else if (unit === 'F') c = (value - 32) * 5 / 9;
  else c = value - 273.15;

  return {
    C: c,
    F: c * 9 / 5 + 32,
    K: c + 273.15
  };
}

// Round to 2 decimals and avoid showing "-0.00"
function format(n) {
  const rounded = Math.round(n * 100) / 100;
  return (Object.is(rounded, -0) ? 0 : rounded).toFixed(2);
}

function showError(message) {
  errorBox.textContent = message;
  tempInput.classList.add('invalid');
  results.hidden = true;
}

function clearError() {
  errorBox.textContent = '';
  tempInput.classList.remove('invalid');
}

// Real-time validation while typing or changing the unit
function liveCheck() {
  results.hidden = true; // old result is out of date
  if (tempInput.value.trim() === '') {
    clearError();
    return;
  }
  const check = validate(tempInput.value, unitSelect.value);
  if (check.ok) clearError();
  else showError(check.message);
}

tempInput.addEventListener('input', liveCheck);
unitSelect.addEventListener('change', liveCheck);

// Convert button (also runs when pressing Enter)
form.addEventListener('submit', function (event) {
  event.preventDefault();

  const unit = unitSelect.value;
  const check = validate(tempInput.value, unit);

  if (!check.ok) {
    showError(check.message);
    return;
  }

  clearError();
  const out = convertAll(check.value, unit);

  outC.textContent = format(out.C) + ' °C';
  outF.textContent = format(out.F) + ' °F';
  outK.textContent = format(out.K) + ' K';
  results.hidden = false;
});