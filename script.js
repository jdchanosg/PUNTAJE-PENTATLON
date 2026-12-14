"use strict";

const categoryInput = document.querySelector("#category");
const clearButton = document.querySelector("#clear-button");
const totalScoreOutput = document.querySelector("#total-score");
const completedCountOutput = document.querySelector("#completed-count");
const totalCategoryOutput = document.querySelector("#total-category");
const crossCountryDistance = document.querySelector("#cross-country-distance");

const inputIds = [
  "shooting-score",
  "obstacle-course-time",
  "swimming-time",
  "grenade-result",
  "cross-country-time",
];

const scoreOutputs = {
  shooting: document.querySelector("#shooting-points"),
  obstacleCourse: document.querySelector("#obstacle-course-points"),
  swimming: document.querySelector("#swimming-points"),
  grenades: document.querySelector("#grenades-points"),
  crossCountry: document.querySelector("#cross-country-points"),
};

function parseDecimal(value) {
  const normalized = value.trim().replace(",", ".");
  if (!/^\d+(?:\.\d+)?$/.test(normalized)) return null;
  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function parseTime(value) {
  const input = value.trim();
  if (!input) return null;

  if (input.includes(":")) {
    const parts = input.split(":");
    if (parts.length !== 2 || !/^\d+$/.test(parts[0])) return null;
    const minutes = Number(parts[0]);
    const seconds = parseDecimal(parts[1]);
    if (seconds === null || seconds >= 60) return null;
    return minutes * 60 + seconds;
  }

  return parseDecimal(input);
}

function roundTimeUpToTenth(seconds) {
  return Math.ceil(seconds * 10 - 1e-9) / 10;
}

function displayPoints(points) {
  return points.toLocaleString("es-ES", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

function setError(discipline, message) {
  document.querySelector(`#${discipline}-error`).textContent = message;
}

function calculateShooting() {
  const scoreText = document.querySelector("#shooting-score").value.trim();
  const output = scoreOutputs.shooting;
  setError("shooting", "");
  if (!scoreText) {
    output.textContent = "—";
    return null;
  }

  const score = parseDecimal(scoreText);
  if (score === null || score < 0 || score > 200) {
    setError("shooting", "Ingresa un puntaje entre 0 y 200.");
    output.textContent = "—";
    return null;
  }

  const points = (score - 110) * 15;
  output.textContent = displayPoints(points);
  return points;
}

function calculateTimedDiscipline({ inputId, output, errorId, base, multiplier = 7 }) {
  const input = document.querySelector(`#${inputId}`).value.trim();
  setError(errorId, "");
  if (!input) {
    output.textContent = "—";
    return null;
  }

  const seconds = parseTime(input);
  if (seconds === null || seconds <= 0) {
    setError(errorId, "Usa mm:ss.d o segundos; el tiempo debe ser mayor que cero.");
    output.textContent = "—";
    return null;
  }

  const officialTime = roundTimeUpToTenth(seconds);
  const points = 1000 + multiplier * (base - officialTime);
  output.textContent = displayPoints(points);
  return points;
}

function calculateSwimming() {
  const isFemale = categoryInput.value === "female";
  return calculateTimedDiscipline({
    inputId: "swimming-time",
    output: scoreOutputs.swimming,
    errorId: "swimming",
    base: isFemale ? 35 : 31.5,
    multiplier: 24,
  });
}

function calculateGrenades() {
  const input = document.querySelector("#grenade-result").value.trim();
  const output = scoreOutputs.grenades;
  setError("grenades", "");
  if (!input) {
    output.textContent = "—";
    return null;
  }

  const parts = input.split("+");
  if (parts.length < 1 || parts.length > 2) {
    setError("grenades", "Usa un puntaje o el formato precisión+distancia.");
    output.textContent = "—";
    return null;
  }

  const precision = parseDecimal(parts[0]);
  const distance = parts.length === 2 ? parseDecimal(parts[1]) : 0;
  if (precision === null || distance === null) {
    setError("grenades", "Escribe números válidos, por ejemplo 122+56.48.");
    output.textContent = "—";
    return null;
  }

  const total = parts.length === 2 ? precision + Math.floor(distance * 10 + 1e-9) / 10 : precision;
  const points = 1000 + 4 * (total - 170);
  output.textContent = displayPoints(points);
  return points;
}

function calculateAll() {
  const isFemale = categoryInput.value === "female";
  const points = [
    calculateShooting(),
    calculateTimedDiscipline({
      inputId: "obstacle-course-time",
      output: scoreOutputs.obstacleCourse,
      errorId: "obstacle-course",
      base: 160,
    }),
    calculateSwimming(),
    calculateGrenades(),
    calculateTimedDiscipline({
      inputId: "cross-country-time",
      output: scoreOutputs.crossCountry,
      errorId: "cross-country",
      base: isFemale ? 960 : 1680,
      multiplier: 1,
    }),
  ];

  const completed = points.filter((score) => score !== null);
  const total = completed.reduce((sum, score) => sum + score, 0);
  totalScoreOutput.innerHTML = `${displayPoints(total).replace(/,(\d)$/, '<span>,$1</span>')}`;
  completedCountOutput.textContent = `${completed.length} de 5 pruebas completadas`;
  totalCategoryOutput.textContent = isFemale ? "FEMENINO" : "MASCULINO";
  crossCountryDistance.textContent = `${isFemale ? "4,000" : "8,000"} m · Tiempo final`;
}

function clearAll() {
  inputIds.forEach((id) => {
    const input = document.getElementById(id);
    if (input instanceof HTMLInputElement && input.type === "number") {
      input.value = "0";
    } else if (input instanceof HTMLInputElement) {
      input.value = "";
    } else if (input instanceof HTMLSelectElement) {
      input.selectedIndex = 0;
    }
  });
  calculateAll();
  document.querySelector("#shooting-score").focus();
}

inputIds.forEach((id) => {
  const input = document.getElementById(id);
  input.addEventListener("input", calculateAll);
  input.addEventListener("change", calculateAll);
});
categoryInput.addEventListener("change", calculateAll);
clearButton.addEventListener("click", clearAll);

calculateAll();

if (window.lucide) {
  window.lucide.createIcons();
} else {
  window.addEventListener("load", () => window.lucide?.createIcons(), { once: true });
}
