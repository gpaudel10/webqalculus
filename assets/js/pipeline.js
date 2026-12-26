// A small, made-up set of loans goes through read, prepare, calculate and
// write. Every number in the figure is worked out from the loans below.
(() => {
  const { animate } = window.qalculusStage;
  const pipeline = document.querySelector("#pipeline");
  if (!pipeline) {
    return;
  }

  // Balance, yearly rate in hundredths of a percent (null when missing), region.
  const loans = [
    [5200, 750, 0], [12400, 625, 1], [8000, null, 2], [3600, 900, 0],
    [15000, 575, 2], [7400, 800, 1], [9800, 650, 0], [4300, null, 1],
  ].map(([balance, rate, region], i) => ({
    balance, rate, region,
    start: i * 1.8,
    cents: rate === null ? 0 : (balance * rate) / 100,
  }));

  const TRAVEL = 1.5;
  const PREPARE = 0.8;
  const ARRIVE = TRAVEL * 2 + PREPARE;
  const finished = loans.at(-1).start + ARRIVE;
  const WRITE = finished + 0.5;
  const REPORT = WRITE + 1.3;
  const CYCLE = REPORT + 6;

  const money = (cents) => (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2 });
  const ease = (x) => x * x * (3 - 2 * x);
  const ports = [...pipeline.querySelectorAll(".port")];
  const bars = [...pipeline.querySelectorAll(".totals i")];
  const written = [...pipeline.querySelectorAll(".table i")];
  const stations = [...pipeline.querySelectorAll(".station")];
  const report = pipeline.querySelector(".report");
  const field = Object.fromEntries([...report.querySelectorAll("[data-field]")].map((node) => [node.dataset.field, node]));
  const largest = Math.max(...[0, 1, 2].map((region) => loans
    .filter((loan) => loan.region === region)
    .reduce((sum, loan) => sum + loan.cents, 0)));

  const makeChip = (name) => {
    const chip = document.createElement("span");
    chip.className = `chip ${name}`;
    chip.setAttribute("aria-hidden", "true");
    pipeline.append(chip);
    return chip;
  };
  const chips = loans.map(() => makeChip("loan"));
  const result = makeChip("result");
  result.textContent = "Totals";

  let spots = [];
  const measure = () => {
    const home = pipeline.getBoundingClientRect();
    spots = ports.map((port) => {
      const box = port.getBoundingClientRect();
      return [box.left + box.width / 2 - home.left, box.top + box.height / 2 - home.top];
    });
  };
  const move = (chip, from, to, x, drop = 0) => {
    const left = spots[from][0] + (spots[to][0] - spots[from][0]) * x;
    const top = spots[from][1] + (spots[to][1] - spots[from][1]) * x + drop;
    chip.style.transform = `translate(${left.toFixed(1)}px, ${top.toFixed(1)}px) translate(-50%, -50%)`;
  };
  const write = (node, text) => {
    if (node.textContent !== text) {
      node.textContent = text;
    }
  };

  const draw = (time) => {
    const t = time % CYCLE;
    const sums = [0, 0, 0];
    let read = 0;
    let missing = 0;
    let busyPrepare = false;

    loans.forEach((loan, i) => {
      const chip = chips[i];
      const age = t - loan.start;
      const dropped = loan.rate === null && age > TRAVEL + PREPARE;
      const ready = age > TRAVEL + PREPARE / 2;
      chip.classList.toggle("ready", ready && loan.rate !== null);
      chip.classList.toggle("missing", ready && loan.rate === null);
      write(chip, !ready
        ? `${loan.balance.toLocaleString("en-US")} at ${loan.rate === null ? "NA" : `${loan.rate / 100}%`}`
        : loan.rate === null ? "no rate" : money(loan.cents));

      if (age >= 0) {
        read += 1;
      }
      if (age < 0 || age > ARRIVE) {
        chip.style.opacity = 0;
      } else if (dropped) {
        const x = Math.min(1, (age - TRAVEL - PREPARE) / 0.5);
        move(chip, 1, 1, 0, x * x * 46);
        chip.style.opacity = 1 - x;
      } else {
        chip.style.opacity = Math.min(1, age * 5);
        if (age < TRAVEL) {
          move(chip, 0, 1, ease(age / TRAVEL));
        } else {
          busyPrepare = busyPrepare || age < TRAVEL + PREPARE;
          move(chip, 1, 2, ease(Math.max(0, (age - TRAVEL - PREPARE) / TRAVEL)));
        }
      }
      if (loan.rate === null) {
        missing += age > TRAVEL + PREPARE ? 1 : 0;
      } else if (age > ARRIVE) {
        sums[loan.region] += loan.cents;
      }
    });

    bars.forEach((bar, i) => {
      bar.style.transform = `scaleY(${Math.max(0.03, sums[i] / largest)})`;
    });

    const leaving = (t - WRITE) / (REPORT - WRITE);
    result.style.opacity = leaving > 0 && leaving < 1 ? 1 : 0;
    if (leaving < 0.5) {
      move(result, 2, 3, ease(Math.max(0, leaving) * 2));
    } else {
      move(result, 3, 4, ease(Math.min(1, leaving * 2 - 1)));
    }
    written.forEach((row, i) => row.classList.toggle("on", leaving > 0.5 + i * 0.12));

    stations[0].classList.toggle("busy", t < loans.at(-1).start + 0.6);
    stations[1].classList.toggle("busy", busyPrepare);
    stations[2].classList.toggle("busy", t > ARRIVE && t < WRITE);
    stations[3].classList.toggle("busy", leaving > 0.4 && leaving < 1.4);

    const done = t >= REPORT;
    report.classList.toggle("done", done);
    write(field.state, done ? "Finished" : "Running");
    write(field.read, String(read));
    write(field.missing, String(missing));
    ["north", "hills", "south"].forEach((name, i) => write(field[name], money(sums[i])));
  };

  measure();
  let latest = 0;
  animate(pipeline, (time) => {
    latest = time;
    draw(time);
  }, REPORT + 1);
  new ResizeObserver(() => {
    measure();
    draw(latest);
  }).observe(pipeline);
})();
