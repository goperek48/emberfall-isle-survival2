// Cinderhollow — input: keyboard state, mouse position and clicks.
// One clear job: turn browser events into a plain object the loop reads.
window.CH = window.CH || {};
CH.makeInput = function (canvas) {
  const input = {
    keys: {}, mouseX: 0, mouseY: 0, mouseDown: false, clicked: false, clickX: 0, clickY: 0,
    pressed: {}, // edge-triggered keys, cleared each frame by main.js
  };
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys[e.key.toLowerCase()] = true;
    input.pressed[e.key.toLowerCase()] = true;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase())) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => { input.keys[e.key.toLowerCase()] = false; });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouseX = (e.clientX - r.left) * (canvas.width / r.width);
    input.mouseY = (e.clientY - r.top) * (canvas.height / r.height);
  });
  canvas.addEventListener('mousedown', (e) => {
    input.mouseDown = true; input.clicked = true; input.clickX = input.mouseX; input.clickY = input.mouseY;
    if (e.button === 0) e.preventDefault();
  });
  window.addEventListener('mouseup', () => { input.mouseDown = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  input.clearPressed = function () { input.pressed = {}; input.clicked = false; };
  return input;
};
