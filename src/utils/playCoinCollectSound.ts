const COIN_COLLECT_SOUND_PATH = "/coin-collect-sound.mp3";
const COIN_COLLECT_SOUND_VOLUME = 0.72;

let coinCollectAudio: HTMLAudioElement | null = null;

export function playCoinCollectSound() {
  if (typeof Audio === "undefined") {
    return;
  }

  if (!coinCollectAudio) {
    coinCollectAudio = new Audio(COIN_COLLECT_SOUND_PATH);
    coinCollectAudio.preload = "auto";
    coinCollectAudio.volume = COIN_COLLECT_SOUND_VOLUME;
  }

  coinCollectAudio.currentTime = 0;
  void coinCollectAudio.play();
}
