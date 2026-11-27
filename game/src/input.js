// Farmyard Dash — keyboard and pointer input. One small state object tells
// the game what the player asked for this frame: jump, duck, start, restart
// or pause. Keyboard and mouse/touch both answer at once, and losing the
// window pauses the run instead of letting the turkey run blind.
export function createInput(canvas, hooks) {
  const state = {
    jumpQueued: false,
    duckHeld: false,
    startQueued: false,
    restartQueued: false,
    pauseQueued: false,
  };

  function pressJump() {
    state.jumpQueued = true;
    hooks.onGesture();
  }

  function pressStartOrRestart() {
    state.startQueued = true;
    state.restartQueued = true;
    hooks.onGesture();
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    const code = event.code;
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      event.preventDefault();
      pressJump();
      pressStartOrRestart();
    } else if (code === 'ArrowDown' || code === 'KeyS') {
      event.preventDefault();
      state.duckHeld = true;
      hooks.onGesture();
    } else if (code === 'KeyR') {
      state.restartQueued = true;
      hooks.onGesture();
    } else if (code === 'KeyP' || code === 'Escape') {
      state.pauseQueued = true;
    } else if (code === 'Enter') {
      pressStartOrRestart();
    } else if (code === 'KeyM') {
      hooks.onMuteToggle();
    }
  }

  function onKeyUp(event) {
    if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      state.duckHeld = false;
    }
  }

  function onPointerDown(event) {
    event.preventDefault();
    hooks.onGesture();
    // A tap is a jump while running; on a menu screen the same tap starts.
    pressJump();
    pressStartOrRestart();
  }

  function onBlur() {
    hooks.onBlur();
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('blur', onBlur);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) onBlur();
  });

  return {
    state,
    consumeJump() {
      const queued = state.jumpQueued;
      state.jumpQueued = false;
      return queued;
    },
    consumeStart() {
      const queued = state.startQueued;
      state.startQueued = false;
      return queued;
    },
    consumeRestart() {
      const queued = state.restartQueued;
      state.restartQueued = false;
      return queued;
    },
    consumePause() {
      const queued = state.pauseQueued;
      state.pauseQueued = false;
      return queued;
    },
    isDucking() {
      return state.duckHeld;
    },
  };
}
