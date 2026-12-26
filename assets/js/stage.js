// Shared by the moving figures: the play and pause button, and a clock that
// only runs while a figure is in view and motion is on.
window.qalculusStage = (() => {
  const SVG = "http://www.w3.org/2000/svg";
  const root = document.documentElement;
  const listeners = [];
  const buttons = document.querySelectorAll(".motion-toggle");
  const on = () => root.dataset.motion !== "off";

  const label = () => {
    buttons.forEach((button) => {
      button.textContent = button.dataset[on() ? "pause" : "play"];
    });
  };

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      root.dataset.motion = on() ? "off" : "on";
      try {
        localStorage.setItem("qalculus-motion", root.dataset.motion);
      } catch {
        // The choice still holds for this page when storage is unavailable.
      }
      label();
      listeners.forEach((listener) => listener(on()));
    });
  });
  label();

  // Call draw(seconds) on every frame. With motion off, the figure shows the
  // moment given by stillAt, which should be its most useful one.
  const animate = (figure, draw, stillAt = 0) => {
    let frame = 0;
    let time = 0;
    let last = 0;
    let visible = false;

    const tick = (now) => {
      time += Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      draw(time);
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (visible && on()) {
        if (waiting) {
          waiting = false;
          time = 0;
        }
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    // A figure that has only been shown still starts from the beginning.
    let waiting = !on();
    if (waiting) {
      time = stillAt;
    }
    draw(time);
    listeners.push(update);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(figure);
  };

  const add = (parent, name, attributes) => {
    const node = document.createElementNS(SVG, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    parent.append(node);
    return node;
  };

  return { add, animate, on, onChange: (listener) => listeners.push(listener) };
})();
