// The moving figures on the homepage. Each one computes what it shows.
(() => {
  const { add, animate, on } = window.qalculusStage;

  // Mahalanobis distance: how far a point is from a cloud, given its shape.
  const cloud = document.querySelector("#cloud");
  if (cloud) {
    const svg = cloud.querySelector("svg");
    const label = cloud.querySelector("output");
    const tilt = -0.42;
    const [long, short] = [62, 25];
    const place = (u, v) => [
      200 + u * long * Math.cos(tilt) - v * short * Math.sin(tilt),
      130 + u * long * Math.sin(tilt) + v * short * Math.cos(tilt),
    ];

    [1, 2].forEach((d) => add(svg, "ellipse", {
      class: "contour", cx: 200, cy: 130, rx: d * long, ry: d * short,
      transform: `rotate(${(tilt * 180) / Math.PI} 200 130)`,
    }));

    // Points spread evenly by angle, with normally distributed distances.
    for (let i = 0; i < 46; i += 1) {
      const r = Math.sqrt(-2 * Math.log(1 - (i + 0.5) / 47)) * 0.82;
      const [cx, cy] = place(r * Math.cos(i * 2.4), r * Math.sin(i * 2.4));
      add(svg, "circle", { class: "sample", cx, cy, r: 2.6 });
    }

    const arm = add(svg, "line", { class: "arm", x1: 200, y1: 130 });
    const probe = add(svg, "circle", { class: "probe", r: 7 });

    animate(cloud, (t) => {
      const x = 200 + 150 * Math.sin(t * 0.55);
      const y = 130 + 88 * Math.sin(t * 0.83 + 0.6);
      const [dx, dy] = [x - 200, y - 130];
      const u = (dx * Math.cos(tilt) + dy * Math.sin(tilt)) / long;
      const v = (-dx * Math.sin(tilt) + dy * Math.cos(tilt)) / short;
      const distance = Math.hypot(u, v);

      arm.setAttribute("x2", x);
      arm.setAttribute("y2", y);
      probe.setAttribute("cx", x);
      probe.setAttribute("cy", y);
      probe.classList.toggle("outside", distance > 2);
      label.textContent = `Distance ${distance.toFixed(1)}: ${distance > 2 ? "unusual" : "fits in"}`;
    }, 2.2);
  }

  // Grover search on 32 items, simulated exactly. All amplitudes stay real.
  const grover = document.querySelector("#grover");
  if (grover) {
    const bars = grover.querySelector(".bars");
    const caption = grover.querySelector("p");
    const [next, again] = grover.querySelectorAll("button");
    const size = 32;
    const marked = 11;
    let rounds = 0;
    let state = [];
    const columns = Array.from({ length: size }, (_, i) => {
      const bar = document.createElement("i");
      bar.classList.toggle("marked", i === marked);
      bars.append(bar);
      return bar;
    });

    const show = () => {
      columns.forEach((bar, i) => {
        bar.style.transform = `scaleY(${Math.max(0.012, state[i] ** 2)})`;
      });
      const chance = `${(state[marked] ** 2 * 100).toFixed(1)}%`;
      caption.textContent = {
        0: `One of these 32 items is the right one. A blind guess finds it ${chance} of the time.`,
        4: `After 4 rounds the chance is ${chance}. This is the moment to look.`,
      }[rounds] || (rounds < 4
        ? `After ${rounds} round${rounds > 1 ? "s" : ""} the chance is ${chance}.`
        : `After ${rounds} rounds it has dropped to ${chance}. Going on too long undoes the work.`);
      next.disabled = rounds === 7;
    };
    const reset = () => {
      rounds = 0;
      state = Array(size).fill(1 / Math.sqrt(size));
      show();
    };
    const step = () => {
      state[marked] *= -1;
      const mean = state.reduce((sum, value) => sum + value, 0) / size;
      state = state.map((value) => 2 * mean - value);
      rounds += 1;
      show();
    };

    next.addEventListener("click", step);
    again.addEventListener("click", reset);
    reset();
  }

  // Exceptional point: E = ±sqrt(g² − 1). Take g once around the point g = 1
  // and the two values have swapped places. Two loops bring them home.
  const swap = document.querySelector("#swap");
  if (swap) {
    const svg = swap.querySelector("svg");
    const caption = swap.querySelector("p");
    const point = (angle) => {
      const [gr, gi] = [1 + 0.6 * Math.cos(angle), 0.6 * Math.sin(angle)];
      const [zr, zi] = [gr * gr - gi * gi - 1, 2 * gr * gi];
      const size = Math.sqrt(Math.hypot(zr, zi));
      return [size, Math.atan2(zi, zr)];
    };

    // Follow the root continuously by adding up small changes of its angle.
    const track = [];
    let turn = 0;
    let before = point(0)[1];
    for (let i = 0; i <= 720; i += 1) {
      const [size, angle] = point((i / 360) * 2 * Math.PI);
      const change = angle - before;
      turn += change - 2 * Math.PI * Math.round(change / (2 * Math.PI));
      before = angle;
      track.push([150 + 92 * size * Math.cos(turn / 2), 110 - 92 * size * Math.sin(turn / 2)]);
    }

    const line = (points) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
    add(svg, "path", { class: "contour", d: `${line(track)}Z` });
    const trails = ["a", "b"].map((name) => add(svg, "path", { class: `trail ${name}` }));
    const homes = [track[0], track[360]];
    homes.forEach(([cx, cy]) => add(svg, "circle", { class: "home", cx, cy, r: 13 }));
    const dots = ["a", "b"].map((name) => add(svg, "circle", { class: `value ${name}`, r: 8 }));

    animate(swap, (t) => {
      // Seven seconds for a loop, then a short rest, twice.
      const phase = (t % 17) / 8.5;
      const loop = Math.floor(phase);
      const x = Math.min(1, ((phase - loop) * 8.5) / 7);
      const step = Math.round((loop + x * x * (3 - 2 * x)) * 360);

      dots.forEach((dot, i) => {
        const at = (step + i * 360) % 720;
        const [cx, cy] = track[at];
        dot.setAttribute("cx", cx);
        dot.setAttribute("cy", cy);
        const tail = Array.from({ length: 50 }, (_, k) => track[(at - 49 + k + 720) % 720]);
        trails[i].setAttribute("d", line(tail));
      });

      const text = step < 360
        ? "First trip around. Each value is on its way to the other’s place."
        : step === 360
          ? "One full loop, and they have traded places."
          : step < 720
            ? "Second trip around, heading home."
            : "Two loops, and both are back where they began.";
      if (caption.textContent !== text) {
        caption.textContent = text;
      }
    }, 0);
  }

  // The agents at work on a small proof, one message at a time.
  const agents = document.querySelector("#agents");
  if (agents) {
    const messages = [...agents.querySelectorAll("li")];
    const roles = [...agents.querySelectorAll(".roles span")];
    const mistake = agents.querySelector(".mistake");
    const PAUSE = 2.6;
    const cycle = (messages.length + 2.4) * PAUSE;

    animate(agents, (t) => {
      const step = Math.floor((t % cycle) / PAUSE);
      messages.forEach((message, i) => message.classList.toggle("said", i <= step));
      const speaker = messages[Math.min(step, messages.length - 1)].dataset.agent;
      roles.forEach((role) => role.classList.toggle("active", role.dataset.agent === speaker));
      mistake.classList.toggle("struck", step >= 2);
    }, PAUSE * messages.length);
  }

  // Four fields, joined up. The nodes sway and signals pass between them.
  const platform = document.querySelector("#platform svg");
  if (platform) {
    const names = ["Mathematics", "AI", "Distributed data", "Quantum"];
    const homes = [[130, 80], [390, 66], [120, 270], [400, 282]];
    const pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
    const lines = pairs.map(() => add(platform, "line", { class: "link" }));
    const signals = pairs.map(() => add(platform, "circle", { class: "signal", r: 5 }));
    const nodes = names.map((name) => {
      const group = add(platform, "g", { class: "node" });
      add(group, "circle", { r: 58 });
      const words = name.split(" ");
      words.forEach((word, i) => {
        add(group, "text", { y: 5 + (i - (words.length - 1) / 2) * 19 }).textContent = word;
      });
      return group;
    });

    animate(platform, (t) => {
      const spots = homes.map(([x, y], i) => [
        x + 14 * Math.sin(t * 0.7 + i * 1.9),
        y + 12 * Math.cos(t * 0.6 + i * 2.6),
      ]);
      nodes.forEach((node, i) => node.setAttribute("transform", `translate(${spots[i].join(" ")})`));
      pairs.forEach(([from, to], i) => {
        const [[x1, y1], [x2, y2]] = [spots[from], spots[to]];
        Object.entries({ x1, y1, x2, y2 }).forEach(([key, value]) => lines[i].setAttribute(key, value));
        const back = Math.abs((((t * 0.26 + i * 0.37) % 2) + 2) % 2 - 1);
        signals[i].setAttribute("cx", x1 + (x2 - x1) * back);
        signals[i].setAttribute("cy", y1 + (y2 - y1) * back);
      });
    }, 1.2);
  }

  // Let each block rise into place the first time it is seen.
  if (on()) {
    const arrivals = new IntersectionObserver((entries) => {
      entries.filter((entry) => entry.isIntersecting).forEach(({ target }) => {
        arrivals.unobserve(target);
        target.classList.add("arrived");
      });
    }, { rootMargin: "0px 0px -8% 0px" });

    document.querySelectorAll("main section:not(.hero) .intro, .pipeline, .record, .figures > *, .agents, .notes li").forEach((node) => {
      if (node.getBoundingClientRect().top > innerHeight) {
        node.classList.add("arrives");
        arrivals.observe(node);
      }
    });
  }
})();
