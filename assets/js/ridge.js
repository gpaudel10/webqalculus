// The mountains on the homepage are a made-up series of numbers. The three
// buttons run real, simple versions of the methods on that series.
(() => {
  const { add, animate, on, onChange } = window.qalculusStage;

  // A small seeded generator, so the ridge is the same on every visit.
  const seeded = (seed) => () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  // Midpoint displacement: split a line again and again, moving each midpoint.
  const makeRidge = (seed, start, roughness) => {
    const random = seeded(seed);
    let points = start;
    let step = 0.24;

    while (points.length < 129) {
      const next = [];
      points.forEach((value, i) => {
        next.push(value);
        if (i < points.length - 1) {
          next.push((value + points[i + 1]) / 2 + (random() - 0.5) * step);
        }
      });
      points = next;
      step *= roughness;
    }

    return points;
  };

  const rollingMean = (values, half) => values.map((_, i) => {
    const part = values.slice(Math.max(0, i - half), i + half + 1);
    return part.reduce((sum, value) => sum + value, 0) / part.length;
  });

  // A peak counts when it stands well above the lowest ground between it and
  // higher ground on either side. That height is called its prominence.
  const findPeaks = (values, prominence) => values.flatMap((value, i) => {
    if (i === 0 || i === values.length - 1 || value <= values[i - 1] || value < values[i + 1]) {
      return [];
    }

    const base = (direction) => {
      let low = value;
      for (let j = i + direction; j >= 0 && j < values.length && values[j] <= value; j += direction) {
        low = Math.min(low, values[j]);
      }
      return low;
    };

    return value - Math.max(base(-1), base(1)) >= prominence ? [i] : [];
  });

  // Points whose gap from the local average is over two standard deviations.
  const findUnusual = (values) => {
    const mean = rollingMean(values, 5);
    const gaps = values.map((value, i) => value - mean[i]);
    const spread = Math.sqrt(gaps.reduce((sum, gap) => sum + gap * gap, 0) / gaps.length);
    return gaps.flatMap((gap, i) => (Math.abs(gap) > 2 * spread ? [i] : []));
  };

  const far = makeRidge(77, [0.5, 0.62, 0.8, 0.55, 0.7, 0.98, 0.66, 0.84, 0.6], 0.55);
  const mid = makeRidge(4242, [0.72, 0.5, 0.66, 0.9, 0.52, 0.6, 0.86, 0.58, 0.74], 0.58);
  const near = makeRidge(1912, [0.3, 0.68, 0.4, 0.55, 0.92, 0.42, 0.74, 0.36, 0.5], 0.62);

  document.querySelectorAll(".ridge").forEach((ridge) => {
    const svg = add(ridge, "svg", { "aria-hidden": "true" });
    const caption = document.querySelector("#ridge-caption");
    const buttons = [...document.querySelectorAll(".try .choices button")];
    const interactive = ridge.id === "signal";
    let method = "peaks";
    let first = true;
    let width = 0;
    let outline;
    let outlineLength = 0;
    let glow;
    let walker;

    const draw = () => {
      const height = ridge.clientHeight;
      width = ridge.clientWidth;
      svg.replaceChildren();
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);

      // Phones show the middle of the range, so the peaks keep their shape.
      const view = (values) => (width < 700 ? values.slice(38, 103) : values);
      const path = (values, top, low, spare = 2) => values
        .map((value, i) => {
          const x = (i / (values.length - 1)) * (width + spare * 2) - spare;
          const y = low - value * (low - top);
          return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`;
        })
        .join("");
      const hill = (values, top, low, name) => {
        const spare = name === "near" ? 2 : 30;
        add(svg, "path", { class: name, d: `${path(view(values), top, low, spare)}V${height + 2}H${-spare}Z` });
      };

      const top = height * 0.16;
      const low = height * 1.12;
      hill(far, -height * 0.02, height * 0.8, "far");
      hill(mid, height * 0.12, height * 0.95, "mid");
      hill(near, top, low, "near");

      if (!interactive) {
        return;
      }

      const values = view(near);
      const mark = (i, order) => {
        const dot = add(svg, "circle", {
          class: "mark",
          cx: (i / (values.length - 1)) * width,
          cy: low - values[i] * (low - top),
          r: 6.5,
        });
        dot.style.animationDelay = `${(first ? 1500 : 0) + order * 90}ms`;
      };

      outline = add(svg, "path", { class: `outline${first ? " draw" : ""}`, pathLength: 1, d: path(values, top, low) });

      outlineLength = outline.getTotalLength();
      glow = add(svg, "circle", { class: "walker-glow", r: 11, cx: -40 });
      walker = add(svg, "circle", { class: "walker", r: 4.5, cx: -40 });

      if (method === "smooth") {
        add(svg, "path", { class: "line draw", pathLength: 1, d: path(rollingMean(values, 6), top, low) });
        caption.textContent = "A rolling average takes out the jitter, so you can see where things are heading.";
      } else if (method === "unusual") {
        const found = findUnusual(values);
        found.forEach(mark);
        caption.textContent = `${found.length} points sit unusually far from the ground around them. Worth a closer look.`;
      } else {
        const found = findPeaks(values, 0.1);
        found.forEach(mark);
        caption.textContent = `${found.length} peaks stand clearly above their surroundings. The small bumps don’t count.`;
      }
    };

    new ResizeObserver(() => {
      if (ridge.clientWidth !== width) {
        draw();
      }
    }).observe(ridge);

    if (interactive) {
      animate(ridge, (time) => {
        if (outlineLength && time > 2.4 && on()) {
          const spot = outline.getPointAtLength((((time - 2.4) / 18) % 1) * outlineLength);
          [glow, walker].forEach((dot) => {
            dot.setAttribute("cx", spot.x);
            dot.setAttribute("cy", spot.y);
          });
        }
      });
      onChange((moving) => {
        first = moving;
        draw();
      });
      buttons.forEach((button) => {
        button.addEventListener("click", () => {
          method = button.dataset.method;
          first = false;
          buttons.forEach((other) => other.setAttribute("aria-pressed", String(other === button)));
          draw();
        });
      });
    }
  });

  // Draw the small sketches and count up the big number once they are in view.
  const count = (node) => {
    const total = Number(node.dataset.count);
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / 1600);
      node.textContent = Math.round(total * (1 - (1 - progress) ** 4)).toLocaleString("en-US");
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  };

  const watcher = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
      watcher.unobserve(target);
      target.classList.add("seen");
      if (target.dataset.count && on()) {
        count(target);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll(".questions > div, [data-count]").forEach((node) => watcher.observe(node));
})();
