import moveSound from "../assets/audio/move-self.mp3";
import captureSound from "../assets/audio/capture.mp3";

const moveAudio = new Audio(moveSound);
const captureAudio = new Audio(captureSound);

export function playMoveSound(isCapture: boolean) {
  const audio = isCapture ? captureAudio : moveAudio;
  audio.currentTime = 0;
  audio.play().catch(() => {});
}
