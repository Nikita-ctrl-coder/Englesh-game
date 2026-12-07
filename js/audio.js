const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;
function ensureAudio() { if (!audioCtx) audioCtx = new AudioCtx(); if (audioCtx.state === "suspended") audioCtx.resume(); return audioCtx; }
function beep(freq, startTime, duration, type = "sine", gainValue = 0.15) {
  const ctx = ensureAudio(), osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.value = freq; osc.connect(gain); gain.connect(ctx.destination);
  gain.gain.setValueAtTime(gainValue, startTime); gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  osc.start(startTime); osc.stop(startTime + duration);
}
function playCorrect() { const t = ensureAudio().currentTime; beep(880, t, 0.12); beep(1320, t + 0.1, 0.25); }
function playWrong() { const t = ensureAudio().currentTime; beep(200, t, 0.35, "sawtooth", 0.12); beep(150, t + 0.05, 0.35, "sawtooth", 0.12); }
function playTick() { beep(1000, ensureAudio().currentTime, 0.05, "square", 0.06); }

let currentAudio = null;
function speak(text) {
  if (currentAudio) { currentAudio.pause(); currentAudio.currentTime = 0; }
  currentAudio = new Audio(`sounds/${text.toLowerCase()}.mp3`);
  currentAudio.play().catch(e => console.log(`Не найден звук: ${text}.mp3`));
}

let bgMusic = null, currentTrackIndex = 0, isMusicPlaying = false;
function updatePlayerUI() {
  const trackTitle = document.getElementById('trackTitle');
  const playBtn = document.getElementById('playPauseBtn');
  if (!trackTitle || !playBtn) return;
  if (PLAYLIST.length === 0) { trackTitle.textContent = "Нет треков"; return; }
  trackTitle.textContent = PLAYLIST[currentTrackIndex].title;
  playBtn.textContent = isMusicPlaying ? "⏸" : "▶️";
}
function playMusic() {
  if (!bgMusic) {
    bgMusic = new Audio(PLAYLIST[currentTrackIndex].file);
    bgMusic.loop = true; bgMusic.volume = 0.15;
    bgMusic.addEventListener('ended', () => { nextTrack(); });
  }
  bgMusic.play().then(() => { isMusicPlaying = true; updatePlayerUI(); }).catch(e => console.log("Ошибка музыки:", e));
}
function pauseMusic() { if (bgMusic) { bgMusic.pause(); isMusicPlaying = false; updatePlayerUI(); } }
function nextTrack() {
  currentTrackIndex = (currentTrackIndex + 1) % PLAYLIST.length;
  if (bgMusic) bgMusic.pause();
  bgMusic = new Audio(PLAYLIST[currentTrackIndex].file);
  bgMusic.loop = true; bgMusic.volume = 0.15;
  playMusic();
}
function prevTrack() {
  currentTrackIndex = (currentTrackIndex - 1 + PLAYLIST.length) % PLAYLIST.length;
  if (bgMusic) bgMusic.pause();
  bgMusic = new Audio(PLAYLIST[currentTrackIndex].file);
  bgMusic.loop = true; bgMusic.volume = 0.15;
  playMusic();
}