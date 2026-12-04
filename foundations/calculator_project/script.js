"use strict";

/* ------------------------------------------------------------------ *
 * Pure math functions
 * ------------------------------------------------------------------ */

const add = (a, b) => a + b;
const subtract = (a, b) => a - b;
const multiply = (a, b) => a * b;
const divide = (a, b) => a / b;

function operate(operator, a, b) {
  switch (operator) {
    case "+":
      return add(a, b);
    case "-":
      return subtract(a, b);
    case "*":
      return multiply(a, b);
    case "/":
      return divide(a, b);
    default:
      return b;
  }
}

/* ------------------------------------------------------------------ *
 * State
 * ------------------------------------------------------------------ */

const MAX_DIGITS = 12;
const ERROR_MESSAGE = "Can't divide by zero 😏";
const OPERATOR_SYMBOLS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

const state = {
  current: "0", // the number currently shown / being typed
  firstOperand: null, // stored number before the pending operator
  operator: null, // "+", "-", "*" or "/"
  waitingForSecond: false, // an operator was just chosen
  showingResult: false, // display holds a result, not user input
  error: false, // divide-by-zero lockout
};

const displayEl = document.getElementById("display");
const historyEl = document.getElementById("history");
const keysEl = document.getElementById("keys");

/* ------------------------------------------------------------------ *
 * Rendering
 * ------------------------------------------------------------------ */

function toDisplay(text) {
  return String(text).replace(/-/g, "−");
}

function countDigits(text) {
  return text.replace(/\D/g, "").length;
}

function historyText() {
  if (state.error || state.operator === null || state.firstOperand === null) {
    return "";
  }

  let text = `${toDisplay(state.firstOperand)} ${OPERATOR_SYMBOLS[state.operator]}`;
  if (!state.waitingForSecond) {
    text += ` ${toDisplay(state.current)}`;
  }
  return text;
}

function render() {
  const displayText = state.error ? ERROR_MESSAGE : toDisplay(state.current);

  displayEl.textContent = displayText;
  displayEl.classList.toggle("is-error", state.error);
  displayEl.classList.toggle(
    "is-long",
    !state.error && displayText.length > 10 && displayText.length <= 15,
  );
  displayEl.classList.toggle("is-xlong", !state.error && displayText.length > 15);

  historyEl.textContent = historyText() || "\u00a0";
}

/* ------------------------------------------------------------------ *
 * State transitions
 * ------------------------------------------------------------------ */

function resetState() {
  state.current = "0";
  state.firstOperand = null;
  state.operator = null;
  state.waitingForSecond = false;
  state.showingResult = false;
  state.error = false;
}

function clearAll() {
  resetState();
  render();
}

function showError() {
  state.error = true;
  render();
}

function formatResult(value) {
  if (!Number.isFinite(value)) {
    showError();
    return null;
  }
  // Keep ~12 significant digits so long decimals don't overflow the display.
  return String(parseFloat(value.toPrecision(12)));
}

function compute(a, operator, b) {
  if (operator === "/" && b === 0) {
    showError();
    return null;
  }
  return formatResult(operate(operator, a, b));
}

function inputDigit(digit) {
  if (state.error) resetState();
  if (state.showingResult) resetState();

  if (state.waitingForSecond) {
    state.waitingForSecond = false;
    state.current = digit;
  } else if (state.current === "0") {
    state.current = digit;
  } else {
    if (countDigits(state.current) >= MAX_DIGITS) return;
    state.current += digit;
  }

  state.showingResult = false;
  render();
}

function inputDecimal() {
  if (state.error) resetState();
  if (state.showingResult) resetState();

  if (state.waitingForSecond) {
    state.waitingForSecond = false;
    state.current = "0.";
  } else if (!state.current.includes(".")) {
    state.current += ".";
  }

  state.showingResult = false;
  render();
}

function chooseOperator(nextOperator) {
  if (state.error) return;

  // Consecutive operator presses only replace the pending operator.
  if (state.waitingForSecond) {
    state.operator = nextOperator;
    render();
    return;
  }

  // A complete pair is pending: evaluate it before starting the next one.
  if (state.operator !== null && state.firstOperand !== null) {
    const result = compute(
      state.firstOperand,
      state.operator,
      Number(state.current),
    );
    if (result === null) return;
    state.current = result;
  }

  state.firstOperand = Number(state.current);
  state.operator = nextOperator;
  state.waitingForSecond = true;
  state.showingResult = false;
  render();
}

function evaluate() {
  if (state.error) return;
  if (
    state.operator === null ||
    state.firstOperand === null ||
    state.waitingForSecond
  ) {
    // Not enough information for a calculation yet.
    return;
  }

  const result = compute(
    state.firstOperand,
    state.operator,
    Number(state.current),
  );
  if (result === null) return;

  state.current = result;
  state.firstOperand = null;
  state.operator = null;
  state.waitingForSecond = false;
  state.showingResult = true;
  render();
}

function backspace() {
  if (state.error || state.showingResult || state.waitingForSecond) return;

  state.current =
    state.current.length > 1 ? state.current.slice(0, -1) : "0";
  render();
}

/* ------------------------------------------------------------------ *
 * Input wiring
 * ------------------------------------------------------------------ */

function handleKey(key) {
  if (/^[0-9]$/.test(key)) {
    inputDigit(key);
  } else if (key === ".") {
    inputDecimal();
  } else if (Object.hasOwn(OPERATOR_SYMBOLS, key)) {
    chooseOperator(key);
  } else if (key === "=") {
    evaluate();
  } else if (key === "clear") {
    clearAll();
  } else if (key === "backspace") {
    backspace();
  }
}

function flashKey(key) {
  const button = keysEl.querySelector(`button[data-key="${key}"]`);
  if (!button) return;

  button.classList.add("is-pressed");
  setTimeout(() => button.classList.remove("is-pressed"), 120);
}

const KEYBOARD_MAP = {
  "+": "+",
  "-": "-",
  "*": "*",
  "/": "/",
  x: "*",
  X: "*",
  ".": ".",
  ",": ".",
  "=": "=",
  Enter: "=",
  Backspace: "backspace",
  Escape: "clear",
  c: "clear",
  C: "clear",
  Delete: "clear",
};

keysEl.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-key]");
  if (!button) return;
  handleKey(button.dataset.key);
});

document.addEventListener("keydown", (event) => {
  const key = /^[0-9]$/.test(event.key)
    ? event.key
    : KEYBOARD_MAP[event.key];

  if (key === undefined) return;

  // Stops Enter from double-firing a focused button and "/" from opening
  // quick-find in some browsers.
  event.preventDefault();
  handleKey(key);
  flashKey(key);
});

render();
