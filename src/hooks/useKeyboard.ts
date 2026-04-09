import { useEffect, useState } from "react";
import type { KeyboardState } from "../types/game";

const initialState: KeyboardState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  dash: false,
  jump: false,
};

export function useKeyboard() {
  const [keys, setKeys] = useState<KeyboardState>(initialState);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      setKeys((prev) => ({
        ...prev,
        forward: event.code === "KeyW" ? true : prev.forward,
        backward: event.code === "KeyS" ? true : prev.backward,
        left: event.code === "KeyA" ? true : prev.left,
        right: event.code === "KeyD" ? true : prev.right,
        dash: event.code === "ShiftLeft" || event.code === "ShiftRight" ? true : prev.dash,
        jump: event.code === "Space" ? true : prev.jump,
      }));
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      setKeys((prev) => ({
        ...prev,
        forward: event.code === "KeyW" ? false : prev.forward,
        backward: event.code === "KeyS" ? false : prev.backward,
        left: event.code === "KeyA" ? false : prev.left,
        right: event.code === "KeyD" ? false : prev.right,
        dash: event.code === "ShiftLeft" || event.code === "ShiftRight" ? false : prev.dash,
        jump: event.code === "Space" ? false : prev.jump,
      }));
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  return keys;
}
