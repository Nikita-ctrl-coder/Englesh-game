let coins = Number(localStorage.getItem('quizCoins')) || 0;
let streak = 0, bestStreak = Number(localStorage.getItem('bestStreak')) || 0;
let totalAnswered = Number(localStorage.getItem('totalAnswered')) || 0;
let totalCorrect = Number(localStorage.getItem('totalCorrect')) || 0;
let hasNightTheme = localStorage.getItem('hasNightTheme') === 'true';
let nightThemeOn = localStorage.getItem('nightThemeOn') === 'true';
let titleClicks = 0;
let ownedPets = JSON.parse(localStorage.getItem('ownedPets')) || [];
let petPositions = JSON.parse(localStorage.getItem('petPositions')) || {};
let petsVisible = localStorage.getItem('petsVisible') !== 'false'; // По умолчанию включены
let lastBonusDate = localStorage.getItem('lastBonusDate') || null;
let completedLevels = JSON.parse(localStorage.getItem('completedLevels')) || [];
const app = document.getElementById('app');

function updateCoinsUI() { document.querySelectorAll('.coin-display').forEach(el => el.textContent = `🪙 ${coins}`); localStorage.setItem('quizCoins', coins); }
function saveStats() { localStorage.setItem('bestStreak', bestStreak); localStorage.setItem('totalAnswered', totalAnswered); localStorage.setItem('totalCorrect', totalCorrect); }
function savePets() { localStorage.setItem('ownedPets', JSON.stringify(ownedPets)); }
function saveLevels() { localStorage.setItem('completedLevels', JSON.stringify(completedLevels)); }
function savePetPositions() { localStorage.setItem('petPositions', JSON.stringify(petPositions)); }

function togglePetsVisibility() {
  petsVisible = !petsVisible;
  localStorage.setItem('petsVisible', petsVisible.toString());
  spawnPets();
  renderPets();
}

// ===== ПЛАВАЮЩИЕ ПИТОМЦЫ =====
function spawnPets() {
  const container = document.getElementById('petsContainer');
  if (!container) return;
  container.innerHTML = ''; // Очищаем старых

  if (!petsVisible) return; // Если выключено — ничего не рисуем

  ownedPets.forEach((id, index) => {
    const petData = PETS.find(p => p.id === id);
    if (!petData) return;

    const petEl = document.createElement('div');
    petEl.className = 'floating-pet';
    petEl.textContent = petData.emoji;
    petEl.id = `pet-${id}`;

    // Берем сохраненную позицию (в процентах) или ставим внизу экрана
    let posX = petPositions[id] ? petPositions[id].x : 50 + (index * 10);
    let posY = petPositions[id] ? petPositions[id].y : 80 + (index % 3 * 5);

    // Ограничиваем, чтобы не улетели за экран при первом запуске
    posX = Math.max(5, Math.min(posX, 90));
    posY = Math.max(5, Math.min(posY, 90));

    petEl.style.left = posX + 'vw'; // Используем vw (проценты от ширины экрана)
    petEl.style.top = posY + 'vh';  // Используем vh (проценты от высоты экрана)

    // Логика перетаскивания
    let isDragging = false;
    let startX, startY, initialX, initialY;

    const onStart = (e) => {
      isDragging = true;
      petEl.style.cursor = 'grabbing';
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      startX = clientX; startY = clientY;
      
      // Получаем текущие координаты в пикселях
      const rect = petEl.getBoundingClientRect();
      initialX = rect.left;
      initialY = rect.top;
      
      e.preventDefault();
    };

    const onMove = (e) => {
      if (!isDragging) return;
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      
      let newX = initialX + (clientX - startX);
      let newY = initialY + (clientY - startY);

      // Ограничиваем экраном (чтобы не улетели)
      newX = Math.max(0, Math.min(newX, window.innerWidth - 50));
      newY = Math.max(0, Math.min(newY, window.innerHeight - 50));

      petEl.style.left = newX + 'px';
      petEl.style.top = newY + 'px';
      
      // Переводим обратно в проценты для сохранения
      petPositions[id] = { 
        x: (newX / window.innerWidth) * 100, 
        y: (newY / window.innerHeight) * 100 
      };
    };

    const onEnd = () => {
      if (isDragging) {
        isDragging = false;
        petEl.style.cursor = 'grab';
        savePetPositions();
      }
    };

    petEl.addEventListener('mousedown', onStart);
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);
    
    petEl.addEventListener('touchstart', onStart, { passive: false });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);

    container.appendChild(petEl);
  });
}
// ==============================

function checkDailyBonus() {
  const today = new Date().toDateString();
  if (lastBonusDate !== today) {
    coins += 10;
    lastBonusDate = today;
    localStorage.setItem('lastBonusDate', today);
    updateCoinsUI();
    setTimeout(() => alert("🎁 Ежедневный бонус: +10 монет!"), 500);
  }
}

function renderModeSelect() {
  clearInterval(timerId); if (currentAudio) currentAudio.pause();
  app.innerHTML = `<div class="mode-select"><h2 id="mainTitle" style="cursor:pointer; user-select:none;">Выбери игру</h2><button class="mode-btn" data-mode="quiz">📝 Викторина<small>Выбери правильный перевод из вариантов</small></button><button class="mode-btn" data-mode="spell">🔤 Собери слово<small>Составь английское слово из букв</small></button><button class="mode-btn" data-mode="listen">🎧 Аудирование<small>Услышь слово и выбери картинку</small></button><button class="mode-btn" data-mode="story">📖 Сюжетный режим<small>Проходи уровни и зарабатывай награды</small></button><button class="mode-btn" id="statsBtn" style="border-color:#d97706;">📊 Моя статистика<small>Посмотреть успехи</small></button></div>`;
  document.getElementById('mainTitle').addEventListener('click', () => { titleClicks++; if (titleClicks >= 5) { titleClicks = 0; renderAdminPanel(); } setTimeout(() => { titleClicks = 0; }, 2000); });
  document.querySelectorAll('.mode-btn[data-mode]').forEach(btn => btn.addEventListener('click', () => { ensureAudio(); mode = btn.dataset.mode; startGame(); }));
  document.getElementById('statsBtn').addEventListener('click', () => { ensureAudio(); renderStats(); });
}

function renderAdminPanel() {
  clearInterval(timerId); if (currentAudio) currentAudio.pause();
  app.innerHTML = `<div class="results" style="text-align:left;"><h2 style="text-align:center; color:#d33;">🔐 Админ-панель</h2><p style="text-align:center; color:#888; margin-bottom:20px;">Только для взрослых</p><div style="background:#fafbfc; padding:16px; border-radius:12px; border:2px solid #dfe5ec; margin-bottom:16px;"><p style="margin:0 0 10px 0; font-weight:bold;">Текущий баланс: 🪙 ${coins}</p><div style="display:flex; gap:10px; align-items:center;"><input type="number" id="coinInput" placeholder="Введите число" style="flex:1; padding:10px; border:2px solid #dfe5ec; border-radius:8px; font-size:16px;"><button id="addCoinsBtn" style="background:#2ea44f;">+ Добавить</button><button id="spendCoinsBtn" style="background:#d33;">- Списать</button></div></div><div style="background:#fafbfc; padding:16px; border-radius:12px; border:2px solid #dfe5ec; margin-bottom:16px;"><p style="margin:0 0 10px 0; font-weight:bold;">Сброс данных</p><button id="resetStatsBtn" style="width:100%; margin-bottom:8px; background:#d97706;">Сбросить статистику (вопросы)</button><button id="resetAllBtn" style="width:100%; background:#d33;">Полный сброс игры</button></div><button id="adminBackBtn" class="secondary" style="width:100%;">← Выйти</button></div>`;
  document.getElementById('addCoinsBtn').addEventListener('click', () => { const val = Number(document.getElementById('coinInput').value); if (val > 0) { coins += val; updateCoinsUI(); renderAdminPanel(); } });
  document.getElementById('spendCoinsBtn').addEventListener('click', () => { const val = Number(document.getElementById('coinInput').value); if (val > 0 && coins >= val) { coins -= val; updateCoinsUI(); renderAdminPanel(); } else if (val > coins) alert("Недостаточно монет!"); });
  document.getElementById('resetStatsBtn').addEventListener('click', () => { if (confirm("Сбросить статистику?")) { totalAnswered = 0; totalCorrect = 0; bestStreak = 0; saveStats(); alert("Сброшено!"); renderAdminPanel(); } });
  document.getElementById('resetAllBtn').addEventListener('click', () => { if (confirm("ПОЛНЫЙ СБРОС?")) { localStorage.clear(); location.reload(); } });
  document.getElementById('adminBackBtn').addEventListener('click', () => { renderModeSelect(); });
}

function renderStats() {
  clearInterval(timerId); if (currentAudio) currentAudio.pause();
  const wrongTotal = totalAnswered - totalCorrect;
  const accuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
  app.innerHTML = `<div class="results"><h2>📊 Твоя статистика</h2><p style="font-size:18px; margin: 10px 0;">Всего ответов: <strong>${totalAnswered}</strong></p><p style="font-size:18px; margin: 10px 0; color:#2ea44f;">✅ Верных: <strong>${totalCorrect}</strong></p><p style="font-size:18px; margin: 10px 0; color:#d33;">❌ Неверных: <strong>${wrongTotal}</strong></p><p style="font-size:18px; margin: 10px 0; color:#d97706;">🔥 Лучшая серия: <strong>${bestStreak}</strong></p><p style="font-size:20px; font-weight:bold; margin: 20px 0;">Точность: ${accuracy}%</p><button id="statsBack">← В главное меню</button></div>`;
  document.getElementById('statsBack').onclick = () => { ensureAudio(); renderModeSelect(); };
}

function renderShop() {
  clearInterval(timerId); if (currentAudio) currentAudio.pause();
  app.innerHTML = `<div class="mode-select"><h2>🛒 Магазин</h2><p style="color:#888; margin-bottom:20px;">Твой баланс: <strong>🪙 ${coins} монет</strong></p><div class="shop-item"><div class="shop-item-info"><div class="shop-item-title">🌙 Тёмная тема</div><div class="shop-item-desc">Включить или выключить</div></div><button id="toggleTheme">${!hasNightTheme ? '50 🪙' : (nightThemeOn ? 'Выключить' : 'Включить')}</button></div><div class="shop-item"><div class="shop-item-info"><div class="shop-item-title">🍫 Шоколадка</div><div class="shop-item-desc">Настоящая! Покажи код родителям.</div></div><button id="buyChoco" ${coins >= 300 ? '' : 'disabled'}>300 🪙</button></div><div id="promoArea"></div><button id="shopBackBtn" class="secondary" style="margin-top:20px; width:100%;">← Назад</button></div>`;
  document.getElementById('toggleTheme').addEventListener('click', () => {
    if (!hasNightTheme) {
      if (coins >= 50) { coins -= 50; hasNightTheme = true; nightThemeOn = true; localStorage.setItem('hasNightTheme', 'true'); localStorage.setItem('nightThemeOn', 'true'); document.body.classList.add('night-theme'); updateCoinsUI(); renderShop(); }
    } else {
      nightThemeOn = !nightThemeOn; localStorage.setItem('nightThemeOn', nightThemeOn.toString());
      if (nightThemeOn) document.body.classList.add('night-theme'); else document.body.classList.remove('night-theme');
      renderShop();
    }
  });
  document.getElementById('buyChoco').addEventListener('click', () => {
    if (coins >= 300) {
      coins -= 300; updateCoinsUI();
      const randomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
      document.getElementById('promoArea').innerHTML = `<div class="promo-code">🎉 Твой код на шоколадку:<br>CHOCO-${randomCode}</div><p style="font-size:12px; color:#888; margin-top:8px;">Сделай скриншот и покажи его родителям!</p>`;
      document.getElementById('buyChoco').disabled = true;
    }
  });
  document.getElementById('shopBackBtn').addEventListener('click', () => { ensureAudio(); renderModeSelect(); });
}

function renderPets() {
  clearInterval(timerId); if (currentAudio) currentAudio.pause();
  let gridHtml = '';
  PETS.forEach(pet => {
    const isOwned = ownedPets.includes(pet.id);
    gridHtml += `<div class="pet-card"><div class="pet-emoji">${pet.emoji}</div><div class="pet-name">${pet.name}</div>`;
    if (!isOwned) {
      gridHtml += `<button class="buy-pet-btn" data-id="${pet.id}" data-price="${pet.price}" style="margin-top:6px; padding:4px 8px; font-size:12px; border-radius:6px; border:none; background:#3b82f6; color:#fff; cursor:pointer;">${pet.price} 🪙</button>`;
    } else {
      gridHtml += `<div style="font-size:12px; color:#2ea44f; margin-top:6px; font-weight:bold;">✅ Мой</div>`;
    }
    gridHtml += `</div>`;
  });

  const toggleText = petsVisible ? 'Выключить' : 'Включить';
  const toggleClass = petsVisible ? 'background:#d33;' : 'background:#2ea44f;';

  app.innerHTML = `<div class="mode-select">
    <h2>🐾 Мои питомцы</h2>
    <p style="color:#888; margin-bottom:20px;">Баланс: 🪙 ${coins}</p>
    
    <div class="pet-toggle-container">
      <div style="font-weight:bold;">Показывать питомцев на экране</div>
      <button id="togglePetsBtn" style="padding:8px 16px; border:none; border-radius:8px; color:#fff; cursor:pointer; ${toggleClass}">${toggleText}</button>
    </div>

    <div class="pets-grid">${gridHtml}</div>
    <button id="petsBackBtn" class="secondary" style="margin-top:20px; width:100%;">← Назад</button>
  </div>`;
  
  document.getElementById('togglePetsBtn').addEventListener('click', togglePetsVisibility);

  document.querySelectorAll('.buy-pet-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const price = Number(btn.dataset.price);
      if (coins >= price) { 
        coins -= price; ownedPets.push(id); updateCoinsUI(); savePets(); renderPets(); playCorrect(); 
        spawnPets(); // Спавним нового питомца на экран
      }
      else { alert("Недостаточно монет!"); }
    });
  });
  document.getElementById('petsBackBtn').addEventListener('click', () => { ensureAudio(); renderModeSelect(); });
}

function renderStoryMenu() {
  clearInterval(timerId); if (currentAudio) currentAudio.pause();
  let levelsHtml = '';
  STORY_LEVELS.forEach(lvl => {
    const isCompleted = completedLevels.includes(lvl.id);
    levelsHtml += `<div class="shop-item" style="margin-bottom:10px;"><div class="shop-item-info"><div class="shop-item-title">${lvl.name}</div><div class="shop-item-desc">${isCompleted ? '✅ Пройден' : 'Награда: 🪙 ' + lvl.reward}</div></div><button class="start-level-btn" data-id="${lvl.id}">${isCompleted ? 'Повторить' : 'Играть'}</button></div>`;
  });
  app.innerHTML = `<div class="mode-select"><h2>📖 Сюжетный режим</h2><p style="color:#888; margin-bottom:20px;">Проходи уровни и зарабатывай награды</p>${levelsHtml}<button id="storyBackBtn" class="secondary" style="margin-top:20px; width:100%;">← Назад</button></div>`;
  document.querySelectorAll('.start-level-btn').forEach(btn => btn.addEventListener('click', () => { startStoryLevel(Number(btn.dataset.id)); }));
  document.getElementById('storyBackBtn').addEventListener('click', () => { ensureAudio(); renderModeSelect(); });
}

function startStoryLevel(levelId) {
  const level = STORY_LEVELS.find(l => l.id === levelId);
  if (!level) return;
  const levelWords = level.words.map(w => WORDS.find(x => x.en === w)).filter(Boolean);
  gameQuestions = levelWords.map(w => {
    const otherWords = WORDS.filter(x => x.en !== w.en);
    const wrongOptions = shuffle(otherWords).slice(0, 3).map(x => x.en);
    const options = shuffle([w.en, ...wrongOptions]);
    return { ...w, options, answerIndex: options.indexOf(w.en) };
  });
  mode = "quiz";
  index = 0; answers = new Array(gameQuestions.length).fill(null); 
  userChoices = new Array(gameQuestions.length).fill(null);
  streak = 0;
  renderQuestion();
  
  const originalFinish = window.renderFinishScreen;
  window.renderFinishScreen = function() {
    const rawScore = answers.reduce((acc, val) => acc + (val === true ? 1 : 0), 0);
    const total = gameQuestions.length;
    if (rawScore >= total * 0.8) {
      if (!completedLevels.includes(level.id)) {
        completedLevels.push(level.id); saveLevels();
        coins += level.reward; updateCoinsUI();
        alert(`🎉 Уровень пройден! Награда: +${level.reward} монет!`);
      } else { alert("🎉 Отлично! Уровень уже был пройден."); }
    } else {
      alert(`Ты набрал ${rawScore} из ${total}. Нужно хотя бы 80% для прохождения.`);
    }
    renderStoryMenu();
    window.renderFinishScreen = originalFinish;
  };
}

function createSnowflakes() {
  const count = 25; const snowChars = ["❄", "❅", "❆", "•"];
  for (let i = 0; i < count; i++) {
    const snow = document.createElement("div"); snow.className = "snowflake"; snow.textContent = snowChars[Math.floor(Math.random() * snowChars.length)];
    snow.style.left = Math.random() * 100 + "vw"; snow.style.fontSize = (Math.random() * 20 + 10) + "px";
    snow.style.animationDuration = (Math.random() * 10 + 8) + "s"; snow.style.animationDelay = Math.random() * 10 + "s";
    snow.style.opacity = Math.random() * 0.7 + 0.3; document.body.appendChild(snow);
  }
}

document.addEventListener('click', (e) => { if (e.target && e.target.id === 'homeBtn') { ensureAudio(); if (currentAudio) currentAudio.pause(); renderModeSelect(); } });
document.getElementById('shopBtn').addEventListener('click', () => { ensureAudio(); renderShop(); });
document.getElementById('petsBtn').addEventListener('click', () => { ensureAudio(); renderPets(); });

if (nightThemeOn) { document.body.classList.add('night-theme'); }
checkDailyBonus();
renderModeSelect();
createSnowflakes();
spawnPets(); // Запускаем питомцев при старте