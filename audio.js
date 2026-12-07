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