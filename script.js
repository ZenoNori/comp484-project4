// =========================
// QUIZ CONFIGURATION
// =========================

// Each location has:
// - name: what shows in the question list
// - bounds: {north, south, east, west} rectangle where a double-click is considered correct
//
// NOTE: These coordinates are JUST EXAMPLES.
// Replace them with actual CSUN building rectangles.
const QUIZ_LOCATIONS = [
  {
    name: "Where is the Bookstore?",
    bounds: {
      north: 34.2408,
      south: 34.2402,
      east: -118.5300,
      west: -118.5308,
    },
  },
  {
    name: "Where is Bayramian Hall?",
    bounds: {
      north: 34.2405,
      south: 34.2400,
      east: -118.5280,
      west: -118.5288,
    },
  },
  {
    name: "Where is Jacaranda Hall?",
    bounds: {
      north: 34.2404,
      south: 34.2398,
      east: -118.5268,
      west: -118.5276,
    },
  },
  {
    name: "Where is Manzanita Hall?",
    bounds: {
      north: 34.2401,
      south: 34.2395,
      east: -118.5303,
      west: -118.5311,
    },
  },
  {
    // Professor's location
    name: "Where is the Art and Design Center — D6?",
    bounds: {
      // rectangle around CSUN Art & Design Center
      north: -118.531506,
      south: 34.236881,
      east: -118.527741,
      west: 34.244236,
    },
  },
];

// Map + quiz state variables
let map;
let currentIndex = 0;
let correctCount = 0;
let incorrectCount = 0;
let answerRectangles = []; // store rectangles so we can keep them visible
let gameStarted = false;
let startTime = null;
let timerInterval = null;

// =========================
// INITIALIZE MAP
// =========================

function initMap() {
  // Example center on CSUN campus (approx) – adjust as needed.
  const csunCenter = { lat: 34.2400, lng: -118.5290 };

  map = new google.maps.Map(document.getElementById("map"), {
    center: csunCenter,
    zoom: 17,
    mapTypeId: "roadmap",
    disableDefaultUI: true,
    draggable: false,
    zoomControl: false,
    scrollwheel: false,
    disableDoubleClickZoom: true,
  });

  renderQuestions();
  setActiveQuestion(0);
  setStatus("");

  // Double click handler
  map.addListener("dblclick", onMapDoubleClick);
}

// =========================
// QUIZ LOGIC
// =========================

function onMapDoubleClick(e) {
  if (currentIndex >= QUIZ_LOCATIONS.length) {
    // Game already finished
    return;
  }

  // Start timer on first interaction
  if (!gameStarted) {
    startGameTimer();
    gameStarted = true;
  }

  const clickedLatLng = e.latLng;
  const location = QUIZ_LOCATIONS[currentIndex];

  const isCorrect = checkWithinBounds(clickedLatLng, location.bounds);

  if (isCorrect) {
    correctCount++;
    setStatus("Your answer is correct!", "correct");
    markQuestionAs("correct");
    drawRectangle(location.bounds, "#00ff00");
  } else {
    incorrectCount++;
    setStatus("Sorry, wrong location.", "incorrect");
    markQuestionAs("incorrect");
    drawRectangle(location.bounds, "#ff0000");
  }

  currentIndex++;

  if (currentIndex < QUIZ_LOCATIONS.length) {
    setActiveQuestion(currentIndex);
  } else {
    endGame();
  }
}

// Check if clicked point is inside rectangle bounds
function checkWithinBounds(latLng, bounds) {
  const lat = latLng.lat();
  const lng = latLng.lng();

  return (
    lat <= bounds.north &&
    lat >= bounds.south &&
    lng <= bounds.east &&
    lng >= bounds.west
  );
}

// Draw a rectangle (green for correct, red for incorrect)
function drawRectangle(bounds, color) {
  const rect = new google.maps.Rectangle({
    strokeColor: color,
    strokeOpacity: 0.8,
    strokeWeight: 2,
    fillColor: color,
    fillOpacity: 0.25,
    map: map,
    bounds: bounds,
  });

  answerRectangles.push(rect);
}

// =========================
// UI HELPERS
// =========================

function renderQuestions() {
  const listEl = document.getElementById("question-list");
  listEl.innerHTML = "";

  QUIZ_LOCATIONS.forEach((loc, index) => {
    const div = document.createElement("div");
    div.className = "question-item";
    div.textContent = loc.name;
    div.dataset.index = index;
    listEl.appendChild(div);
  });
}

function setActiveQuestion(index) {
  const items = document.querySelectorAll(".question-item");
  items.forEach((item) => {
    item.classList.remove("active");
    if (parseInt(item.dataset.index, 10) === index) {
      item.classList.add("active");
    }
  });
  setStatus(""); // clear status message for new question
}

function markQuestionAs(result) {
  const items = document.querySelectorAll(".question-item");
  const item = items[currentIndex];

  if (item) {
    item.classList.remove("active");
    if (result === "correct") {
      item.classList.add("correct");
    } else if (result === "incorrect") {
      item.classList.add("incorrect");
    }
  }
}

// Status text under the questions
function setStatus(text, type) {
  const statusEl = document.getElementById("status");
  statusEl.textContent = text;

  statusEl.style.color =
    type === "correct" ? "green" : type === "incorrect" ? "red" : "black";
}

// Final summary after five locations
function endGame() {
  stopGameTimer();

  const summaryEl = document.getElementById("summary");
  summaryEl.textContent = `${correctCount} Correct, ${incorrectCount} Incorrect`;
}

// =========================
// TIMER (EXTRA FEATURE)
// =========================

function startGameTimer() {
  startTime = performance.now();
  timerInterval = setInterval(updateTimerDisplay, 100);
}

function stopGameTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  updateTimerDisplay(); // final update
}

function updateTimerDisplay() {
  if (!startTime) return;
  const now = performance.now();
  const seconds = ((now - startTime) / 1000).toFixed(1);
  document.getElementById("time-value").textContent = seconds;
}
