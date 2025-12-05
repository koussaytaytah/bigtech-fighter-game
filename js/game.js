let playerHP = 100;
let enemyHP = 100;
let questionIndex = 0;
let bossIndex = 0;
let currentBossMaxHP = 100;
let timeLeft = 10;
let timerInterval = null;

const bosses = [
  { name: "Windows", hp: 50, img: "assets/images/windows.png" },
  { name: "Google", hp: 60, img: "assets/images/google.png" },
  { name: "Microsoft", hp: 70, img: "assets/images/microsoft.png" },
  { name: "Apple", hp: 80, img: "assets/images/apple.png" }
];

function startBoss() {
  console.log("startBoss called, bossIndex:", bossIndex);
  if (bossIndex < 0 || bossIndex >= bosses.length) {
    console.error("Invalid bossIndex");
    return;
  }
  currentBossMaxHP = bosses[bossIndex].hp;
  enemyHP = currentBossMaxHP;
  document.getElementById("enemy").innerText = bosses[bossIndex].name;
  document.getElementById("enemyImg").src = bosses[bossIndex].img;
  questionIndex = 0;
  updateBars();
  loadQuestion();
}

function updateBars() {
  const playerBar = document.getElementById("playerBar");
  const enemyBar = document.getElementById("enemyBar");
  if (!playerBar || !enemyBar) {
    console.error("Bar elements not found");
    return;
  }
  playerBar.style.width = Math.max(0, Math.min(100, playerHP)) + "%";
  const enemyPercent = currentBossMaxHP > 0 ? (enemyHP / currentBossMaxHP) * 100 : 0;
  enemyBar.style.width = Math.max(0, Math.min(100, enemyPercent)) + "%";
}

function startTimer() {
  // Clear existing timer
  if (timerInterval) clearInterval(timerInterval);
  
  timeLeft = 10;
  updateTimerDisplay();
  
  timerInterval = setInterval(() => {
    timeLeft--;
    console.log("Timer:", timeLeft); // Debug
    updateTimerDisplay();
    
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      timeoutAnswer();
    }
  }, 1000);
}

function updateTimerDisplay() {
  const timerEl = document.getElementById("timerNumber");
  const timerContainer = document.getElementById("timerContainer");
  
  if (!timerEl || !timerContainer) {
    console.error("Timer elements not found");
    return;
  }
  
  timerEl.innerText = timeLeft;
  
  // Animate and change color when time gets low
  if (timeLeft <= 3 && timeLeft > 0) {
    timerContainer.classList.add("timer-danger");
    timerEl.classList.add("pulse-animate");
    
    // Play warning sound
    const hitSound = document.getElementById("hitSound");
    if (hitSound) {
      hitSound.currentTime = 0;
      hitSound.play().catch(err => console.log("Sound play error:", err));
    }
  } else if (timeLeft > 3) {
    timerContainer.classList.remove("timer-danger");
    timerEl.classList.remove("pulse-animate");
  }
}

function timeoutAnswer() {
  disableAnswers();
  console.log("Time's up! Player takes damage.");
  
  // Player loses time, takes damage
  playerHP -= 15;
  const hitSound = document.getElementById("hitSound");
  if (hitSound) {
    hitSound.currentTime = 0;
    hitSound.play();
  }
  
  updateBars();
  questionIndex++;
  
  if (playerHP <= 0) {
    endGameLose();
    return;
  }
  
  // Load next question after delay
  setTimeout(() => loadQuestion(), 1000);
}

function loadQuestion() {
  console.log("loadQuestion called, questions:", typeof questions, questions ? questions.length : "undefined");
  
  if (typeof questions === 'undefined' || !Array.isArray(questions) || questions.length === 0) {
    console.error("Questions array not available!");
    alert("Error: Questions not loaded. Check console.");
    return;
  }
  
  if (questionIndex >= questions.length) {
    questionIndex = 0;
  }
  
  const q = questions[questionIndex];
  document.getElementById("question").innerText = q.question;
  
  let a = document.getElementById("answers");
  a.innerHTML = "";
  q.answers.forEach((ans, i) => {
    let b = document.createElement("button");
    b.innerText = ans;
    b.onclick = () => checkAnswer(i);
    a.appendChild(b);
  });
  
  // Start timer for this question
  startTimer();
}

function disableAnswers() {
  const a = document.getElementById("answers");
  a.querySelectorAll("button").forEach(btn => btn.disabled = true);
  // Stop timer
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function endGameWin() {
  console.log("Game Won!");
  disableAnswers();
  const winSound = document.getElementById("winSound");
  if (winSound) winSound.play();
  localStorage.setItem("score", Math.max(0, playerHP));
  setTimeout(() => window.location.href = "result.html", 500);
}

function endGameLose() {
  console.log("Game Lost!");
  disableAnswers();
  const loseSound = document.getElementById("loseSound");
  if (loseSound) loseSound.play();
  localStorage.setItem("score", 0);
  setTimeout(() => window.location.href = "result.html", 500);
}

function checkAnswer(i) {
  disableAnswers();
  
  if (typeof questions === 'undefined' || !Array.isArray(questions) || questions.length === 0) {
    endGameLose();
    return;
  }

  const correct = i === questions[questionIndex].correct;
  if (correct) {
    enemyHP -= 20;
  } else {
    playerHP -= 10;
  }
  
  const hitSound = document.getElementById("hitSound");
  if (hitSound) {
    hitSound.currentTime = 0;
    hitSound.play();
  }

  updateBars();
  questionIndex++;

  if (enemyHP <= 0) {
    bossIndex++;
    if (bossIndex >= bosses.length) {
      endGameWin();
      return;
    } else {
      setTimeout(() => startBoss(), 1000);
      return;
    }
  }

  if (playerHP <= 0) {
    endGameLose();
    return;
  }

  setTimeout(() => loadQuestion(), 500);
}

// Wait for DOM to be ready before starting
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    console.log("DOM loaded, starting game");
    startBoss();
  });
} else {
  console.log("DOM already loaded, starting game");
  startBoss();
}