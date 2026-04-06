let audioContext: AudioContext | null = null;

function getAudioContext() {
  if (typeof window === "undefined") {
    return null;
  }

  const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioContextCtor) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextCtor();
  }

  return audioContext;
}

export function playCoinCollectSound() {
  const context = getAudioContext();

  if (!context) {
    return;
  }

  if (context.state === "suspended") {
    void context.resume();
  }

  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gainNode = context.createGain();
  const sparkleOscillator = context.createOscillator();
  const sparkleGain = context.createGain();

  oscillator.type = "triangle";
  oscillator.frequency.setValueAtTime(920, now);
  oscillator.frequency.exponentialRampToValueAtTime(1480, now + 0.12);

  sparkleOscillator.type = "sine";
  sparkleOscillator.frequency.setValueAtTime(1840, now);
  sparkleOscillator.frequency.exponentialRampToValueAtTime(2400, now + 0.08);

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(0.12, now + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);

  sparkleGain.gain.setValueAtTime(0.0001, now);
  sparkleGain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
  sparkleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

  oscillator.connect(gainNode);
  sparkleOscillator.connect(sparkleGain);
  gainNode.connect(context.destination);
  sparkleGain.connect(context.destination);

  oscillator.start(now);
  sparkleOscillator.start(now);
  oscillator.stop(now + 0.22);
  sparkleOscillator.stop(now + 0.16);
}
