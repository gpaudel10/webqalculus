// The double-slit experiment. The waves are the sum of small circular waves
// from each open slit, and particles land with the chance those waves give.
(() => {
  const { animate, on, onChange } = window.qalculusStage;
  const figure = document.querySelector("#slits");
  if (!figure) {
    return;
  }

  const [WIDTH, HEIGHT, WALL] = [440, 180, 96];
  const WAVE = (2 * Math.PI) / 10;
  const SLITS = [HEIGHT / 2 - 27, HEIGHT / 2 + 27];
  const HALF = 5;
  const wave = figure.querySelector(".wave");
  const hits = figure.querySelector(".hits");
  const caption = figure.querySelector("p");
  const button = figure.querySelector("button");
  const paint = wave.getContext("2d");
  const dots = hits.getContext("2d");
  wave.width = WIDTH;
  wave.height = HEIGHT;
  const image = paint.createImageData(WIDTH, HEIGHT);

  // One complex number for every pixel. Time only turns its phase.
  const solve = (open) => {
    const real = new Float32Array(WIDTH * HEIGHT);
    const imaginary = new Float32Array(WIDTH * HEIGHT);
    for (let y = 0; y < HEIGHT; y += 1) {
      for (let x = 0; x < WIDTH; x += 1) {
        const at = y * WIDTH + x;
        if (x < WALL) {
          real[at] = 0.55 * Math.cos(WAVE * (x - WALL));
          imaginary[at] = 0.55 * Math.sin(WAVE * (x - WALL));
          continue;
        }
        open.forEach((middle) => {
          for (let s = -HALF; s <= HALF; s += 2) {
            const [dx, dy] = [x - WALL + 1, y - middle - s];
            const r = Math.hypot(dx, dy);
            const size = (dx / r) * 1.15 / Math.sqrt(r + 6);
            real[at] += size * Math.cos(WAVE * r);
            imaginary[at] += size * Math.sin(WAVE * r);
          }
        });
      }
    }

    // The running total of the chances down the screen at the right.
    let total = 0;
    const chances = Array.from({ length: HEIGHT }, (_, y) => {
      const at = y * WIDTH + WIDTH - 1;
      total += real[at] ** 2 + imaginary[at] ** 2;
      return total;
    });
    return { open, real, imaginary, chances: chances.map((chance) => chance / total) };
  };

  const both = solve(SLITS);
  const single = solve([SLITS[0]]);
  let now = both;
  let landed = 0;
  let owed = 0;
  let before = 0;

  const land = (count) => {
    dots.fillStyle = "#e8c14e";
    for (let i = 0; i < count; i += 1) {
      const pick = Math.random();
      const row = now.chances.findIndex((chance) => chance >= pick) + Math.random();
      dots.globalAlpha = 0.85;
      dots.beginPath();
      dots.arc(Math.random() * hits.width, (row / HEIGHT) * hits.height, hits.height / 260, 0, 7);
      dots.fill();
    }
    landed += count;
  };
  const clear = () => {
    dots.clearRect(0, 0, hits.width, hits.height);
    landed = 0;
    owed = 0;
  };
  const describe = () => {
    const particles = `${landed.toLocaleString("en-US")} particle${landed === 1 ? "" : "s"}`;
    if (landed < 120) {
      caption.textContent = `${particles} so far. Each one lands in a single spot.`;
      return;
    }
    caption.textContent = now === both
      ? `${particles}, one at a time. Nobody told them to form stripes.`
      : `${particles}. With one slit covered, the stripes are gone.`;
  };

  const drawWave = (time) => {
    const [turnReal, turnImaginary] = [Math.cos(time * 4), Math.sin(time * 4)];
    const data = image.data;
    for (let at = 0; at < WIDTH * HEIGHT; at += 1) {
      const value = now.real[at] * turnReal + now.imaginary[at] * turnImaginary;
      const crest = value > 0;
      data[at * 4] = crest ? 176 : 4;
      data[at * 4 + 1] = crest ? 226 : 34;
      data[at * 4 + 2] = crest ? 222 : 40;
      data[at * 4 + 3] = Math.min(235, Math.abs(value) * 330);
    }
    paint.putImageData(image, 0, 0);
    paint.fillStyle = "#f1f8f7";
    const gaps = now.open.flatMap((middle) => [middle - HALF, middle + HALF]);
    [0, ...gaps].forEach((top, i, edges) => {
      if (i % 2 === 0) {
        paint.fillRect(WALL - 3, top, 3, (edges[i + 1] ?? HEIGHT) - top);
      }
    });
  };

  const size = () => {
    const scale = Math.min(2, devicePixelRatio || 1);
    hits.width = hits.clientWidth * scale;
    hits.height = hits.clientHeight * scale;
    clear();
  };
  const settle = () => {
    clear();
    if (!on()) {
      land(1400);
      drawWave(0.4);
    }
    describe();
  };

  size();
  settle();
  animate(figure, (time) => {
    drawWave(time);
    if (on()) {
      // Slowly at first, so single arrivals can be seen, then faster.
      owed += Math.min(0.05, Math.max(0, time - before)) * Math.min(160, 4 + landed * 0.35);
      before = time;
      const count = Math.floor(owed);
      if (count) {
        owed -= count;
        if (landed > 2600) {
          clear();
        }
        land(count);
        describe();
      }
    }
  }, 0.4);

  button.addEventListener("click", () => {
    now = now === both ? single : both;
    button.textContent = now === both ? "Cover one slit" : "Open both slits";
    settle();
  });
  onChange((moving) => {
    if (moving && landed >= 1400) {
      clear();
    }
  });

  let width = hits.clientWidth;
  new ResizeObserver(() => {
    if (hits.clientWidth !== width) {
      width = hits.clientWidth;
      size();
      settle();
    }
  }).observe(hits);
})();
