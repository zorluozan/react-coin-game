import { create } from "zustand";

type TouchControlsState = {
  moveX: number;
  moveZ: number;
  dash: boolean;
  jump: boolean;
  setMovement: (moveX: number, moveZ: number) => void;
  setDash: (pressed: boolean) => void;
  setJump: (pressed: boolean) => void;
  reset: () => void;
};

function clampAxis(value: number) {
  return Math.max(-1, Math.min(1, value));
}

export const useTouchControlsStore = create<TouchControlsState>((set) => ({
  moveX: 0,
  moveZ: 0,
  dash: false,
  jump: false,
  setMovement: (moveX, moveZ) =>
    set({
      moveX: clampAxis(moveX),
      moveZ: clampAxis(moveZ),
    }),
  setDash: (pressed) => set({ dash: pressed }),
  setJump: (pressed) => set({ jump: pressed }),
  reset: () =>
    set({
      moveX: 0,
      moveZ: 0,
      dash: false,
      jump: false,
    }),
}));
