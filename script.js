// QUIZ CONFIGURATION

// Each location has:
// - name: what shows in the question list
// - bounds: {north, south, east, west} rectangle where a double-click is considered correct

const QUIZ_LOCATIONS = [
  {
    name: "Where is the Bookstore?",
    bounds: {
      north: 34.237771,
      south: 34.237221,
      east: -118.527654,
      west: -118.528710,
    },
  },
  {
    name: "Where is Bayramian Hall?",
    bounds: {
      north: 34.240706,
      south: 34.239952,
      east: -118.530130,
      west: -118.531450,
    },
  },
  {
    name: "Where is Jacaranda Hall?",
    bounds: {
      north: 34.241905,
      south: 34.241018,
      east: -118.527833,
      west: -118.529491,
    },
  },
  {
    name: "Where is Manzanita Hall?",
    bounds: {
      north: 34.237822,
      south: 34.236882,
      east: -118.529481,
      west: -118.530661,
    },
  },
  {
    // Professor's location
    name: "Where is the Art and Design Center — D6?",
    bounds: {
      // rectangle around CSUN Art & Design Center
      north: 34.244205,
      south: 34.242906,
      east: -118.529374,
      west: -118.530452,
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

// INITIALIZE MAP

function initMap() {
  const csunCenter = { lat: 34.2400, lng: -118.5290 };

  map = new google.maps.Map(document.getElementById("map"), {
    center: csunCenter,
    zoom: 16.9,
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

// QUIZ LOGIC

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

// UI HELPERS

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

// TIMER (EXTRA FEATURE)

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
