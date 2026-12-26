// Shared by the moving figures: a clock that only runs while a figure is in view.
window.qalculusStage = (() => {
  const SVG = "http://www.w3.org/2000/svg";

  // Call draw(seconds) on every frame.
  const animate = (figure, draw) => {
    let frame = 0;
    let time = 0;
    let last = 0;

    const tick = (now) => {
      time += Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      draw(time);
      frame = requestAnimationFrame(tick);
    };

    draw(time);
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }).observe(figure);
  };

  const add = (parent, name, attributes) => {
    const node = document.createElementNS(SVG, name);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    parent.append(node);
    return node;
  };

  return { add, animate };
})();
