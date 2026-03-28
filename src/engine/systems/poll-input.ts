import type { World } from "koota";
import { Input } from "../traits/input";

const keyState = {
  forward: 0,
  strafe: 0,
  jump: false,
  sprint: false,
};

let mouseDeltaX = 0;
let mouseDeltaY = 0;
let pointerLocked = false;
let listenersAttached = false;

function onKeyDown(e: KeyboardEvent): void {
  switch (e.code) {
    case "KeyW":
    case "ArrowUp":
      keyState.forward = 1;
      break;
    case "KeyS":
    case "ArrowDown":
      keyState.forward = -1;
      break;
    case "KeyA":
    case "ArrowLeft":
      keyState.strafe = -1;
      break;
    case "KeyD":
    case "ArrowRight":
      keyState.strafe = 1;
      break;
    case "Space":
      keyState.jump = true;
      break;
    case "ShiftLeft":
    case "ShiftRight":
      keyState.sprint = true;
      break;
  }
}

function onKeyUp(e: KeyboardEvent): void {
  switch (e.code) {
    case "KeyW":
    case "ArrowUp":
      if (keyState.forward === 1) keyState.forward = 0;
      break;
    case "KeyS":
    case "ArrowDown":
      if (keyState.forward === -1) keyState.forward = 0;
      break;
    case "KeyA":
    case "ArrowLeft":
      if (keyState.strafe === -1) keyState.strafe = 0;
      break;
    case "KeyD":
    case "ArrowRight":
      if (keyState.strafe === 1) keyState.strafe = 0;
      break;
    case "Space":
      keyState.jump = false;
      break;
    case "ShiftLeft":
    case "ShiftRight":
      keyState.sprint = false;
      break;
  }
}

function onMouseMove(e: MouseEvent): void {
  if (!pointerLocked) return;
  mouseDeltaX += e.movementX;
  mouseDeltaY += e.movementY;
}

function onPointerLockChange(): void {
  pointerLocked = document.pointerLockElement !== null;
}

function onCanvasClick(): void {
  if (!pointerLocked) {
    document.querySelector("canvas")?.requestPointerLock();
  }
}

export function attachInputListeners(): void {
  if (listenersAttached) return;
  listenersAttached = true;
  document.addEventListener("keydown", onKeyDown);
  document.addEventListener("keyup", onKeyUp);
  document.addEventListener("mousemove", onMouseMove);
  document.addEventListener("pointerlockchange", onPointerLockChange);
  document.addEventListener("click", onCanvasClick);
}

export function detachInputListeners(): void {
  if (!listenersAttached) return;
  listenersAttached = false;
  document.removeEventListener("keydown", onKeyDown);
  document.removeEventListener("keyup", onKeyUp);
  document.removeEventListener("mousemove", onMouseMove);
  document.removeEventListener("pointerlockchange", onPointerLockChange);
  document.removeEventListener("click", onCanvasClick);
}

export function pollInput(world: World): void {
  world.query(Input).updateEach(([input]) => {
    input.forward = keyState.forward;
    input.strafe = keyState.strafe;
    input.jump = keyState.jump;
    input.sprint = keyState.sprint;
    input.mouseDeltaX = mouseDeltaX;
    input.mouseDeltaY = mouseDeltaY;
    input.pointerLocked = pointerLocked;
  });
  mouseDeltaX = 0;
  mouseDeltaY = 0;
}

export { keyState as _keyState };
