import { useEffect, useRef, useState } from "react";
import { GameStatus } from "../../types/game";
import { useGameStore } from "../../store/useGameStore";
import { useTouchControlsStore } from "../../store/useTouchControlsStore";

const JOYSTICK_RADIUS = 44;

type TouchListLike = {
  length: number;
  item: (index: number) => { identifier: number; clientX: number; clientY: number } | null;
};

function clampVector(x: number, y: number) {
  const length = Math.hypot(x, y);

  if (length <= 1 || length === 0) {
    return { x, y };
  }

  return {
    x: x / length,
    y: y / length,
  };
}

export default function TouchControls() {
  const gameStatus = useGameStore((state) => state.gameStatus);
  const setMovement = useTouchControlsStore((state) => state.setMovement);
  const setDash = useTouchControlsStore((state) => state.setDash);
  const setJump = useTouchControlsStore((state) => state.setJump);
  const resetTouchControls = useTouchControlsStore((state) => state.reset);
  const joystickBaseRef = useRef<HTMLDivElement>(null);
  const joystickPointerIdRef = useRef<number | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [stickOffset, setStickOffset] = useState({ x: 0, y: 0 });
  const jumpTouchIdRef = useRef<number | null>(null);
  const dashTouchIdRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const coarsePointerQuery = window.matchMedia("(pointer: coarse)");
    const updateIsTouchDevice = () => {
      setIsTouchDevice(coarsePointerQuery.matches || window.innerWidth <= 900);
    };

    updateIsTouchDevice();
    coarsePointerQuery.addEventListener("change", updateIsTouchDevice);
    window.addEventListener("resize", updateIsTouchDevice);

    return () => {
      coarsePointerQuery.removeEventListener("change", updateIsTouchDevice);
      window.removeEventListener("resize", updateIsTouchDevice);
    };
  }, []);

  useEffect(() => {
    if (gameStatus === GameStatus.Playing) {
      return;
    }

    joystickPointerIdRef.current = null;
    setStickOffset({ x: 0, y: 0 });
    resetTouchControls();
  }, [gameStatus, resetTouchControls]);

  const updateMovementFromPointer = (clientX: number, clientY: number) => {
    const joystickBase = joystickBaseRef.current;

    if (!joystickBase) {
      return;
    }

    const bounds = joystickBase.getBoundingClientRect();
    const centerX = bounds.left + bounds.width / 2;
    const centerY = bounds.top + bounds.height / 2;
    const normalizedX = (clientX - centerX) / JOYSTICK_RADIUS;
    const normalizedY = (clientY - centerY) / JOYSTICK_RADIUS;
    const clampedVector = clampVector(normalizedX, normalizedY);

    setStickOffset({
      x: clampedVector.x * JOYSTICK_RADIUS,
      y: clampedVector.y * JOYSTICK_RADIUS,
    });
    setMovement(clampedVector.x, clampedVector.y);
  };

  const resetJoystick = () => {
    joystickPointerIdRef.current = null;
    setStickOffset({ x: 0, y: 0 });
    setMovement(0, 0);
  };

  const findTouchById = (touches: TouchListLike, touchId: number | null) => {
    if (touchId === null) {
      return null;
    }

    for (let index = 0; index < touches.length; index += 1) {
      const touch = touches.item(index);

      if (touch?.identifier === touchId) {
        return touch;
      }
    }

    return null;
  };

  if (!isTouchDevice || gameStatus !== GameStatus.Playing) {
    return null;
  }

  return (
    <div className="touch-controls">
      <div
        ref={joystickBaseRef}
        className="touch-joystick"
        onTouchStart={(event) => {
          if (gameStatus !== GameStatus.Playing || joystickPointerIdRef.current !== null) {
            return;
          }

          const touch = event.changedTouches[0];

          if (!touch) {
            return;
          }

          joystickPointerIdRef.current = touch.identifier;
          updateMovementFromPointer(touch.clientX, touch.clientY);
        }}
        onTouchMove={(event) => {
          if (gameStatus !== GameStatus.Playing) {
            return;
          }

          const activeTouch = findTouchById(event.touches, joystickPointerIdRef.current);

          if (!activeTouch) {
            return;
          }

          updateMovementFromPointer(activeTouch.clientX, activeTouch.clientY);
        }}
        onTouchEnd={(event) => {
          const endedTouch = findTouchById(event.changedTouches, joystickPointerIdRef.current);

          if (!endedTouch) {
            return;
          }

          resetJoystick();
        }}
        onTouchCancel={() => {
          resetJoystick();
        }}
        onPointerDown={(event) => {
          if (gameStatus !== GameStatus.Playing) {
            return;
          }

          joystickPointerIdRef.current = event.pointerId;
          event.currentTarget.setPointerCapture(event.pointerId);
          updateMovementFromPointer(event.clientX, event.clientY);
        }}
        onPointerMove={(event) => {
          if (gameStatus !== GameStatus.Playing || joystickPointerIdRef.current !== event.pointerId) {
            return;
          }

          updateMovementFromPointer(event.clientX, event.clientY);
        }}
        onPointerUp={(event) => {
          if (joystickPointerIdRef.current !== event.pointerId) {
            return;
          }

          event.currentTarget.releasePointerCapture(event.pointerId);
          resetJoystick();
        }}
        onPointerCancel={(event) => {
          if (joystickPointerIdRef.current !== event.pointerId) {
            return;
          }

          resetJoystick();
        }}
      >
        <div className="touch-joystick__ring" />
        <div
          className="touch-joystick__stick"
          style={{ transform: `translate(${stickOffset.x}px, ${stickOffset.y}px)` }}
        />
      </div>

      <div className="touch-actions">
        <button
          type="button"
          className="touch-action touch-action--jump"
          onTouchStart={(event) => {
            if (gameStatus !== GameStatus.Playing || jumpTouchIdRef.current !== null) {
              return;
            }

            const touch = event.changedTouches[0];

            if (!touch) {
              return;
            }

            jumpTouchIdRef.current = touch.identifier;
            setJump(true);
          }}
          onTouchEnd={(event) => {
            const endedTouch = findTouchById(event.changedTouches, jumpTouchIdRef.current);

            if (!endedTouch) {
              return;
            }

            jumpTouchIdRef.current = null;
            setJump(false);
          }}
          onTouchCancel={() => {
            jumpTouchIdRef.current = null;
            setJump(false);
          }}
          onPointerDown={(event) => {
            if (gameStatus !== GameStatus.Playing) {
              return;
            }

            event.currentTarget.setPointerCapture(event.pointerId);
            setJump(true);
          }}
          onPointerUp={(event) => {
            event.currentTarget.releasePointerCapture(event.pointerId);
            setJump(false);
          }}
          onPointerCancel={() => {
            jumpTouchIdRef.current = null;
            setJump(false);
          }}
        >
          Jump
        </button>

        <button
          type="button"
          className="touch-action touch-action--dash"
          onTouchStart={(event) => {
            if (gameStatus !== GameStatus.Playing || dashTouchIdRef.current !== null) {
              return;
            }

            const touch = event.changedTouches[0];

            if (!touch) {
              return;
            }

            dashTouchIdRef.current = touch.identifier;
            setDash(true);
          }}
          onTouchEnd={(event) => {
            const endedTouch = findTouchById(event.changedTouches, dashTouchIdRef.current);

            if (!endedTouch) {
              return;
            }

            dashTouchIdRef.current = null;
            setDash(false);
          }}
          onTouchCancel={() => {
            dashTouchIdRef.current = null;
            setDash(false);
          }}
          onPointerDown={(event) => {
            if (gameStatus !== GameStatus.Playing) {
              return;
            }

            event.currentTarget.setPointerCapture(event.pointerId);
            setDash(true);
          }}
          onPointerUp={(event) => {
            event.currentTarget.releasePointerCapture(event.pointerId);
            setDash(false);
          }}
          onPointerCancel={() => {
            dashTouchIdRef.current = null;
            setDash(false);
          }}
        >
          Dash
        </button>
      </div>
    </div>
  );
}
