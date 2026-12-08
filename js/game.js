let mode = null, gameQuestions = [], index = 0, answers = [], userChoices = [], answered = false, timeLeft = TIME_LIMIT, timerId = null, hoverTimeout = null;
let currentWord = "", currentPos = 0, lettersState = [], usedStack = [], hintUsed = false, hintPos = 0;

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

// Функция для получения кода картинки из эмодзи
function getEmojiCode(emoji) {
  const points = [];
  for (let i = 0; i < emoji.length; i++) {
    points.push(emoji.codePointAt(i).toString(16));
    if (emoji.codePointAt(i) > 0xffff) i++;
  }
  return points.join('-');
}

// Универсальная функция для отрисовки картинки
function getVisualHtml(q, size = "150px") {
  // Ссылка на красивую SVG-иконку
  const iconUrl = `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${getEmojiCode(q.emoji)}.svg`;
  return `<img src="${iconUrl}" class="word-image" style="max-height: ${size};">`;
}

function startGame() {
  if (mode === "story") { renderStoryMenu(); return; }
  const pool = shuffle(WORDS);
  if (mode === "quiz") {
    gameQuestions = pool.map(w => {
      const otherWords = WORDS.filter(x => x.en !== w.en);
      const wrongOptions = shuffle(otherWords).slice(0, 3).map(x => x.en);
      const options = shuffle([w.en, ...wrongOptions]);
      return { ...w, options, answerIndex: options.indexOf(w.en) };
    });
  } else if (mode === "listen") {
    gameQuestions = pool.map(w => {
      const otherWords = WORDS.filter(x => x.emoji !== w.emoji);
      const wrongOptions = shuffle(otherWords).slice(0, 3).map(x => x.en); 
      const options = shuffle([w.en, ...wrongOptions]);
      return { ...w, options, answerIndex: options.indexOf(w.en) };
    });
  } else {
    gameQuestions = pool;
  }
  index = 0; answers = new Array(gameQuestions.length).fill(null); 
  userChoices = new Array(gameQuestions.length).fill(null);
  streak = 0;
  renderQuestion();
}

function renderQuestion() {
  answered = false; clearInterval(timerId); clearTimeout(hoverTimeout); if (currentAudio) currentAudio.pause();
  hintUsed = false; hintPos = 0;
  if (index >= gameQuestions.length) return renderFinishScreen();
  const q = gameQuestions[index]; timeLeft = TIME_LIMIT;
  if (mode === "quiz") renderQuiz(q); 
  else if (mode === "spell") renderSpell(q);
  else if (mode === "listen") renderListen(q);
  if (userChoices[index] === null || userChoices[index] === undefined) startTimer();
}

function topbarAndProgress() {
  return `<div class="topbar"><span>Вопрос ${index + 1} из ${gameQuestions.length}</span><span class="coin-display" style="font-weight:700; color:#d97706; margin-left:8px;">🪙 ${coins}</span><button id="homeBtn" title="В главное меню" style="background:none; border:none; font-size:20px; cursor:pointer; padding:0 5px; margin-left:auto; margin-right:10px;">🏠</button><span class="timer" id="timer">⏱ ${TIME_LIMIT}</span></div><div class="progress"><div style="width:${(index / gameQuestions.length) * 100}%"></div></div>`;
}

function backButtonHtml() { return `<div class="bottom-nav"><button id="backBtn" ${index === 0 ? "disabled" : ""}>← Назад</button></div>`; }
function bindBackButton() {
  const btn = document.getElementById('backBtn'); if (!btn) return;
  btn.addEventListener('click', () => { ensureAudio(); if (index > 0) { if (currentAudio) currentAudio.pause(); index--; renderQuestion(); } });
}

function startTimer() {
  const timerEl = document.getElementById('timer');
  timerId = setInterval(() => {
    timeLeft--;
    if (timerEl) { timerEl.textContent = `⏱ ${timeLeft}`; if (timeLeft <= 5) timerEl.classList.add('low'); }
    if (timeLeft <= 5 && timeLeft > 0) playTick();
    if (timeLeft <= 0) { clearInterval(timerId); if (!answered) onTimeOut(); }
  }, 1000);
}

function showNextButton() {
  const feedback = document.getElementById('feedback'); if (!feedback) return;
  const old = document.getElementById('nextWrap'); if (old) old.remove();
  const wrap = document.createElement('div'); wrap.className = "controls"; wrap.id = "nextWrap"; wrap.style.marginTop = "16px";
  const isLast = index === gameQuestions.length - 1;
  const nextBtn = document.createElement('button'); nextBtn.className = "primary"; nextBtn.textContent = isLast ? "К результатам →" : "Дальше →";
  nextBtn.onclick = () => { ensureAudio(); if (currentAudio) currentAudio.pause(); index++; renderQuestion(); };
  wrap.appendChild(nextBtn); feedback.parentNode.insertBefore(wrap, feedback.nextSibling);
}

// РЕЖИМ 1: ВИКТОРИНА
function renderQuiz(q) {
  const prevChoice = userChoices[index];
  const isAnswered = prevChoice !== null && prevChoice !== undefined;
  let optionsHtml = '';
  q.options.forEach((opt, i) => {
    let cls = 'opt'; let disabled = '';
    if (isAnswered) { disabled = 'disabled'; if (i === q.answerIndex) cls += ' correct'; else if (i === prevChoice) cls += ' wrong'; }
    optionsHtml += `<button class="${cls}" data-i="${i}" ${disabled}>${opt}</button>`;
  });
  let feedbackHtml = ''; let feedbackClass = '';
  if (isAnswered) {
    if (prevChoice === q.answerIndex) { feedbackHtml = `✅ Правильно! ${q.en} = ${q.ru}`; feedbackClass = 'feedback ok'; }
    else { feedbackHtml = `❌ Неверно. Правильно: ${q.en}`; feedbackClass = 'feedback fail'; }
  }
  app.innerHTML = `${topbarAndProgress()}${getVisualHtml(q)}<div class="word-ru">${q.ru}</div><div class="prompt">Как это будет по-английски?</div><div class="options" id="options">${optionsHtml}</div><div class="feedback ${feedbackClass}" id="feedback">${feedbackHtml}</div>${backButtonHtml()}`;
  if (!isAnswered) {
    document.querySelectorAll('.opt').forEach(btn => {
      btn.addEventListener('mouseenter', () => { clearTimeout(hoverTimeout); const text = btn.textContent; hoverTimeout = setTimeout(() => speak(text), 250); });
      btn.addEventListener('mouseleave', () => clearTimeout(hoverTimeout));
      btn.addEventListener('click', () => { ensureAudio(); selectAnswer(+btn.dataset.i); });
    });
  } else { showNextButton(); }
  bindBackButton();
}

// РЕЖИМ 2: АУДИРОВАНИЕ
function renderListen(q) {
  const prevChoice = userChoices[index];
  const isAnswered = prevChoice !== null && prevChoice !== undefined;
  let optionsHtml = '';
  q.options.forEach((opt, i) => {
    const wordObj = WORDS.find(w => w.en === opt);
    const visual = wordObj ? getVisualHtml(wordObj, "60px") : opt;
    let cls = 'opt'; let disabled = '';
    if (isAnswered) { disabled = 'disabled'; if (i === q.answerIndex) cls += ' correct'; else if (i === prevChoice) cls += ' wrong'; }
    optionsHtml += `<button class="${cls}" data-i="${i}" style="height:100px; display:flex; align-items:center; justify-content:center;" ${disabled}>${visual}</button>`;
  });
  let feedbackHtml = ''; let feedbackClass = '';
  if (isAnswered) {
    if (prevChoice === q.answerIndex) { feedbackHtml = `✅ Правильно! Это ${q.en} = ${q.ru}`; feedbackClass = 'feedback ok'; }
    else { feedbackHtml = `❌ Неверно. Правильно: ${q.emoji} (${q.en})`; feedbackClass = 'feedback fail'; }
  }
  app.innerHTML = `${topbarAndProgress()}<div class="prompt">Послушай слово и выбери картинку</div><div style="text-align:center; margin-bottom:20px;"><button id="playWordBtn" style="font-size:40px; padding:20px; border-radius:50%; border:2px solid #dfe5ec; background:#fff; cursor:pointer;">🔊</button></div><div class="options" id="options">${optionsHtml}</div><div class="feedback ${feedbackClass}" id="feedback">${feedbackHtml}</div>${backButtonHtml()}`;
  
  document.getElementById('playWordBtn').addEventListener('click', () => { ensureAudio(); speak(q.en); });
  setTimeout(() => speak(q.en), 500);

  if (!isAnswered) {
    document.querySelectorAll('.opt').forEach(btn => btn.addEventListener('click', () => { ensureAudio(); selectAnswer(+btn.dataset.i); }));
  } else { showNextButton(); }
  bindBackButton();
}

// РЕЖИМ 3: СОБЕРИ СЛОВО
function renderSpell(q) {
  const prevChoice = userChoices[index];
  const isAnswered = prevChoice !== null && prevChoice !== undefined;
  currentWord = q.en; currentPos = 0; usedStack = [];
  const extraCount = currentWord.length <= 3 ? 1 : 2, alphabet = "abcdefghijklmnopqrstuvwxyz", extras = [];
  while (extras.length < extraCount) { const c = alphabet[Math.floor(Math.random() * alphabet.length)]; if (!currentWord.includes(c)) extras.push(c); }
  const allLetters = shuffle((currentWord + extras.join("")).split("")); lettersState = allLetters.map(char => ({ char, used: false }));
  let slotsHtml = '';
  if (isAnswered) {
    const built = prevChoice || "";
    currentWord.split("").forEach((char, i) => {
      const userChar = built[i] || "";
      const isCorrect = userChar === char;
      slotsHtml += `<div class="slot filled ${isCorrect ? 'correct' : 'wrong'}">${userChar}</div>`;
    });
  } else { slotsHtml = currentWord.split("").map(() => `<div class="slot"></div>`).join(""); }
  let lettersHtml = '';
  lettersState.forEach((l, i) => { if (isAnswered) lettersHtml += `<button class="letter-btn" disabled>${l.char}</button>`; else lettersHtml += `<button class="letter-btn" data-i="${i}">${l.char}</button>`; });
  let feedbackHtml = ''; let feedbackClass = '';
  if (isAnswered) {
    if (prevChoice === currentWord) { feedbackHtml = `✅ Правильно! ${currentWord} = ${q.ru}`; feedbackClass = 'feedback ok'; }
    else { feedbackHtml = `❌ Неверно. Правильно: ${currentWord}`; feedbackClass = 'feedback fail'; }
  }
  app.innerHTML = `${topbarAndProgress()}${getVisualHtml(q, "100px")}<div class="word-ru">${q.ru}</div><div class="prompt">Собери английское слово из букв</div><div class="answer-slots" id="slots">${slotsHtml}</div><div class="letters" id="letters">${lettersHtml}</div><div class="controls">${isAnswered ? '' : '<button id="undo">⌫ Стереть</button><button id="hint">💡 Подсказка</button><button id="check" class="primary" disabled>Проверить</button>'}</div><div class="feedback ${feedbackClass}" id="feedback">${feedbackHtml}</div>${backButtonHtml()}`;
  if (!isAnswered) {
    document.querySelectorAll('.letter-btn').forEach(btn => btn.addEventListener('click', () => { ensureAudio(); pressLetter(+btn.dataset.i); }));
    document.getElementById('undo').addEventListener('click', () => { ensureAudio(); undoLetter(); });
    document.getElementById('check').addEventListener('click', () => { ensureAudio(); checkSpellAnswer(); });
    document.getElementById('hint').addEventListener('click', () => { ensureAudio(); useHint(); });
  } else { showNextButton(); }
  bindBackButton();
}

function updateCheckButton() { const btn = document.getElementById('check'); if (btn) btn.disabled = currentPos < currentWord.length; }
function pressLetter(idx) {
  if (answered) return;
  const letter = lettersState[idx]; if (letter.used) return;
  letter.used = true; usedStack.push(idx);
  const slot = document.querySelectorAll('.slot')[currentPos]; slot.textContent = letter.char; slot.classList.add('filled');
  const btn = document.querySelectorAll('.letter-btn')[idx]; btn.classList.add('used'); btn.disabled = true;
  currentPos++; updateCheckButton();
}
function undoLetter() {
  if (answered || currentPos === 0) return;
  if (hintUsed && currentPos <= hintPos) return;
  const idx = usedStack.pop(), letter = lettersState[idx]; letter.used = false; currentPos--;
  const slot = document.querySelectorAll('.slot')[currentPos]; slot.textContent = ""; slot.classList.remove('filled', 'correct', 'wrong');
  const btn = document.querySelectorAll('.letter-btn')[idx]; btn.classList.remove('used'); btn.disabled = false;
  updateCheckButton();
}
function useHint() {
  if (answered) return;
  if (hintPos >= currentWord.length) return;
  if (!hintUsed) { hintUsed = true; }
  const targetChar = currentWord[hintPos];
  let foundIdx = -1;
  for (let i = 0; i < lettersState.length; i++) { if (!lettersState[i].used && lettersState[i].char === targetChar) { foundIdx = i; break; } }
  if (foundIdx !== -1) {
    pressLetter(foundIdx);
    hintPos++;
    const slot = document.querySelectorAll('.slot')[currentPos - 1]; slot.style.color = "#f59e0b";
    if (hintPos >= currentWord.length) { document.getElementById('hint').style.display = 'none'; }
  }
}

function checkSpellAnswer() {
  if (answered || currentPos < currentWord.length) return;
  answered = true; clearInterval(timerId);
  const slots = document.querySelectorAll('.slot'), built = Array.from(slots).map(s => s.textContent).join("");
  const q = gameQuestions[index], feedback = document.getElementById('feedback'), isCorrect = built === currentWord; 
  userChoices[index] = built;
  totalAnswered++;
  if (isCorrect) { 
    slots.forEach(s => s.classList.add('correct')); 
    feedback.textContent = `✅ Правильно! ${currentWord} = ${q.ru}` + (hintUsed ? " (с подсказкой)" : ""); 
    feedback.className = "feedback ok"; playCorrect(); setTimeout(() => speak(currentWord), 300); 
    answers[index] = hintUsed ? 0.5 : true; 
    if (!hintUsed) { coins++; streak++; totalCorrect++; if (streak > bestStreak) bestStreak = streak; } else { streak = 0; }
  }
  else { 
    slots.forEach((s, i) => { if (s.textContent === currentWord[i]) s.classList.add('correct'); else s.classList.add('wrong'); }); 
    feedback.textContent = `❌ Неверно. Правильно: ${currentWord}`; feedback.className = "feedback fail"; playWrong(); setTimeout(() => speak(currentWord), 300); answers[index] = false; streak = 0; 
  }
  updateCoinsUI(); saveStats();
  document.querySelectorAll('.letter-btn').forEach(b => b.disabled = true);
  const undoBtn = document.getElementById('undo'); if (undoBtn) undoBtn.disabled = true;
  const checkBtn = document.getElementById('check'); if (checkBtn) checkBtn.disabled = true;
  const hintBtn = document.getElementById('hint'); if (hintBtn) hintBtn.disabled = true;
  showNextButton();
}

function selectAnswer(chosen) {
  if (answered) return;
  answered = true; clearInterval(timerId); clearTimeout(hoverTimeout); if (currentAudio) currentAudio.pause();
  const q = gameQuestions[index], buttons = document.querySelectorAll('.opt'), feedback = document.getElementById('feedback');
  buttons.forEach((b, i) => { b.disabled = true; if (i === q.answerIndex) b.classList.add('correct'); if (i === chosen && i !== q.answerIndex) b.classList.add('wrong'); });
  const isCorrect = chosen === q.answerIndex; answers[index] = isCorrect;
  userChoices[index] = chosen;
  totalAnswered++;
  if (isCorrect) { 
    coins++; streak++; totalCorrect++;
    if (streak > bestStreak) bestStreak = streak;
    feedback.textContent = `✅ Правильно! ${q.en} = ${q.ru}`; 
    if (streak >= 3) { feedback.textContent += ` 🔥 ${streak} подряд!`; }
    feedback.className = "feedback ok"; playCorrect(); setTimeout(() => speak(q.en), 300); 
  }
  else if (chosen === -1) { streak = 0; feedback.textContent = `⏰ Время вышло! Это ${q.en}`; feedback.className = "feedback fail"; playWrong(); setTimeout(() => speak(q.en), 300); }
  else { streak = 0; feedback.textContent = `❌ Неверно. Правильно: ${q.en}`; feedback.className = "feedback fail"; playWrong(); setTimeout(() => speak(q.en), 300); }
  updateCoinsUI(); saveStats(); showNextButton();
}

function onTimeOut() {
  if (mode === "quiz" || mode === "listen") selectAnswer(-1);
  else {
    answered = true; answers[index] = false; userChoices[index] = ""; streak = 0;
    const q = gameQuestions[index], feedback = document.getElementById('feedback');
    if (feedback) { feedback.textContent = `⏰ Время вышло! Это ${q.en}`; feedback.className = "feedback fail"; }
    playWrong(); setTimeout(() => speak(q.en), 300);
    document.querySelectorAll('.letter-btn').forEach(b => b.disabled = true);
    const undoBtn = document.getElementById('undo'); if (undoBtn) undoBtn.disabled = true;
    const checkBtn = document.getElementById('check'); if (checkBtn) checkBtn.disabled = true;
    const hintBtn = document.getElementById('hint'); if (hintBtn) hintBtn.disabled = true;
    showNextButton();
  }
}

function renderFinishScreen() {
  clearInterval(timerId); if (currentAudio) currentAudio.pause();
  app.innerHTML = `<div class="results"><h2>Ты ответил на все вопросы! 🎯</h2><p style="color:#888; margin-bottom: 24px;">Готов узнать результат?</p><button id="showResults">Показать результаты</button><button id="backToLast" class="secondary">← Вернуться к последнему вопросу</button></div>`;
  document.getElementById('showResults').onclick = () => { ensureAudio(); renderResults(); };
  document.getElementById('backToLast').onclick = () => { ensureAudio(); index = gameQuestions.length - 1; renderQuestion(); };
}

function renderResults() {
  const rawScore = answers.reduce((acc, val) => acc + (val === true ? 1 : (val === 0.5 ? 0.5 : 0)), 0);
  const total = gameQuestions.length;
  const percent = (rawScore / total) * 100;
  let rank = "💪 Новичок, но старается!";
  if (percent === 100) { rank = "🏆 Мастер английского!"; }
  else if (percent >= 80) { rank = "🌟 Отличник"; }
  else if (percent >= 50) { rank = "👍 Хорошист"; }
  app.innerHTML = `<div class="results"><h2>Молодец! Игра окончена</h2><div class="big">${rawScore} / ${total}</div><p style="font-size:20px; font-weight:bold; margin: 10px 0;">${rank}</p><p style="font-size:18px; color:#d97706;">Ты заработал: 🪙 ${coins} монет!</p><button id="again">Играть снова</button><button id="changeMode" class="secondary">Сменить режим</button></div>`;
  document.getElementById('again').onclick = () => { ensureAudio(); startGame(); };
  document.getElementById('changeMode').onclick = () => { ensureAudio(); renderModeSelect(); };
}