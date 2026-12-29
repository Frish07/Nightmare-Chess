import { kitten, hollow, tendrils } from "./cat";
import { Chess, SQUARES } from "chess.js";
import { lessons } from "./lessons";
import { portrait } from "./portrait";
import { playMove } from "./sound";
import "./style.css";
import "./story.css";

if (new URLSearchParams(location.search).has("classic"))
  import("./main").then(({ classic }) => classic());
else run();

function run() {
  const $ = (s) => document.querySelector(s);
  $("#app").innerHTML = `<div class="story">
<header><strong><img src="/pieces/wn.svg">Nightmare <em>Chess</em></strong><a href="?classic">Свободная игра</a><button id="audio" aria-label="Звук">Звук вкл.</button></header>
<section class="stage"><div class="field"><div class="strip"><b id="chapter"></b><span id="counter"></span></div><div id="grid"></div>
<div class="strip"><b id="turn"></b><span id="notation"></span></div></div>
<section class="lesson"><div id="teacher"></div><div class="name">Тренер Леви</div>
<div id="speech" aria-live="polite"></div><div id="steps"></div><button id="action" class="primary"></button></section>
</section><div id="effects"></div></div>`;
  const board = $("#grid"),
    coach = $("#teacher"),
    action = $("#action");
  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  let claws = [],
    seal = null;
  let game,
    mode,
    index,
    selected,
    locked,
    last,
    brilliant,
    round,
    units,
    targets,
    muted = false;
  const rand = (list) => list[Math.floor(Math.random() * list.length)];
  const at = (s) => board.querySelector('[data-square="' + s + '"]');
  const get = (s) => (units ? units[s] : game.get(s));
  const find = (type) =>
    SQUARES.find((s) => get(s)?.type === type && get(s).color === "w");
  const sound = (hit = false) => {
    if (!muted) playMove(hit);
  };
  $("#audio").onclick = (e) => {
    muted = !muted;
    e.currentTarget.textContent = muted ? "Звук выкл." : "Звук вкл.";
  };
  function talk(line, label, fn) {
    const text = document.createElement("span");
    text.textContent = line;
    $("#speech").replaceChildren(text);
    action.hidden = !label;
    action.textContent = label || "";
    action.onclick = () => {
      action.hidden = true;
      fn?.();
    };
  }
  function title(name, count = "") {
    $("#chapter").textContent = name;
    $("#counter").textContent = count;
    $("#steps").innerHTML =
      mode === "lesson"
        ? lessons
            .map((_, n) => `<i class="${n <= index ? "done" : ""}"></i>`)
            .join("")
        : "";
  }
  function ready(label = "Ваш ход") {
    locked = false;
    $("#turn").textContent = label;
  }
  function lock(label = "Ход тренера") {
    selected = null;
    locked = true;
    $("#turn").textContent = label;
  }
  function load(stage, fen) {
    claws = [];
    seal = null;
    mode = stage;
    game = new Chess(fen);
    units = null;
    last = brilliant = null;
    targets = [];
    $("#notation").textContent = "";
    lock();
    draw();
  }
  function offsets(s, t) {
    const a = SQUARES.indexOf(s),
      b = SQUARES.indexOf(t);
    return [Math.abs((a % 8) - (b % 8)), Math.abs((a >> 3) - (b >> 3))];
  }
  const distance = (s, t) => Math.max(...offsets(s, t));
  function moves(s) {
    if (!s || get(s)?.color !== "w" || (mode === "fork" && get(s).type !== "n"))
      return [];
    if (!units)
      return game.moves({ square: s, verbose: true }).map((m) => m.to);
    return SQUARES.filter(
      (t) =>
        !get(t) &&
        (get(s).type === "k"
          ? distance(s, t) === 1
          : offsets(s, t).join("") === "12" || offsets(s, t).join("") === "21"),
    );
  }
  function draw() {
    const legal = moves(selected);
    board.innerHTML = SQUARES.map((s, i) => {
      const p = get(s),
        mark = targets.includes(s),
        img =
          p &&
          (p.type === "coach"
            ? portrait(true)
            : `<img draggable="false" class="piece" src="/pieces/${p.type === "tree" ? "tree" : p.color + p.type}.svg">`);
      return `<button data-square="${s}" aria-label="${s} ${p ? p.color + p.type : ""}" class="square ${(i + (i >> 3)) % 2 ? "dark" : "light"} ${last?.includes(s) ? "last-move" : ""} ${selected === s ? "selected" : ""} ${mark ? "danger" : ""} ${claws.includes(s) ? "claw" : ""} ${s === seal ? "seal" : ""} ${mode === "cross" && s[1] === "8" && !mark ? "gate" : ""}">
 ${i % 8 === 0 ? '<span class="rank coordinate">' + s[1] + "</span>" : ""}${i >= 56 ? '<span class="file coordinate">' + s[0] + "</span>" : ""}
 ${img || ""}${legal.includes(s) ? '<span class="legal ' + (p ? "capture" : "") + '"></span>' : ""}${brilliant === s ? '<b class="gem">!!</b>' : ""}</button>`;
    }).join("");
  }
  function fly(el, dest, ms, arc = false) {
    if (!el) return Promise.resolve();
    const a = el.getBoundingClientRect(),
      b = dest.getBoundingClientRect();
    const ghost = el.cloneNode(true);
    Object.assign(ghost.style, {
      position: "fixed",
      left: a.left + "px",
      top: a.top + "px",
      width: a.width + "px",
      height: a.height + "px",
    });
    $("#effects").append(ghost);
    el.style.visibility = "hidden";
    const x = b.left + b.width / 2 - a.left - a.width / 2,
      y = b.top + b.height / 2 - a.top - a.height / 2;
    return ghost
      .animate(
        [
          { transform: "none" },
          {
            transform: `translate(${x / 2}px,${y / 2 - (arc ? 90 : 0)}px) scale(${arc ? 1.6 : 1})`,
          },
          { transform: `translate(${x}px,${y}px) scale(${b.width / a.width})` },
        ],
        { duration: ms, easing: "ease-in-out" },
      )
      .finished.then(() => ghost.remove());
  }
  async function play(m, star = false) {
    const result = game.move(m);
    await fly(at(result.from).querySelector("img"), at(result.to), 250);
    sound(!!result.captured);
    last = [result.from, result.to];
    brilliant = star ? result.to : null;
    $("#notation").textContent = result.san + (star ? " !!" : "");
    draw();
    return result;
  }
  function start() {
    document.body.classList.remove("horror");
    coach.innerHTML = portrait();
    index = 0;
    load("intro");
    title("Тренировка", "Белые · Вы");
    lock("Знакомство");
    talk(
      "Привет! Я Леви. Покажу тебе десять блестящих ходов. После ответа чёрных найди продолжение за белых. Попробуем?",
      "Начать тренировку",
      lesson,
    );
  }
  async function lesson() {
    const [fen, a, b, , hint] = lessons[index];
    load("lesson", fen);
    title("Блестящий ход", index + 1 + " / 10");
    talk("Смотри внимательно. " + a + "!! А теперь ответ чёрных…");
    await delay(350);
    await play(a, true);
    const star = brilliant;
    await delay(850);
    await play(b);
    brilliant = star;
    draw();
    $("#notation").textContent = a + "!!   " + b;
    talk(hint);
    ready();
  }
  function fork(repeat = false) {
    load("fork", "6k1/8/2q1p3/8/3N4/8/8/6K1 w - - 0 1");
    title("Вилка", "Конь d4");
    talk(
      repeat
        ? "Отлично, повторим."
        : "На десерт — вилка. Конь напал на ферзя и пешку. Куда пойдёшь?",
    );
    ready("Сделайте ход конём");
  }
  async function choose(s) {
    if (locked) return;
    if (!moves(selected).includes(s)) {
      selected = selected !== s && moves(s).length ? s : null;
      draw();
      return;
    }
    const from = selected;
    lock();
    if (units) {
      await fly(at(from).querySelector("img"), at(s), 220);
      units[s] = units[from];
      delete units[from];
      sound();
      draw();
      if (mode === "cross" || mode === "seals") return trialMove(from, s);
      return mode === "forest" ? grow() : jump();
    }
    const m = await play({ from, to: s, promotion: "q" });
    if (mode === "lesson") {
      const answer = lessons[index][3];
      lock("Разбор хода");
      talk(
        m.san === answer
          ? [
              "Отлично! Именно так.",
              "Блестяще! Ты увидел идею.",
              "Верно! Продолжай в том же духе.",
            ][index % 3]
          : "Не расстраивайся. Я задумал " + answer + ". Давай попробуем ещё.",
        index === 9 ? "Последняя задача" : "Дальше",
        () => (++index < 10 ? lesson() : fork()),
      );
    } else if (mode === "fork") {
      if (s === "c6") {
        await delay(400);
        return fork(true);
      }
      document.body.classList.add("horror");
      coach.innerHTML = portrait(true);
      sound(true);
      talk("Я сказал — ферзя. Садись напротив. Теперь я играю чёрными.");
      await delay(2600);
      load("duel");
      title("Против Леви");
      round = 0;
      talk("Делай первый ход. Я смотрю.");
      ready();
    } else if (mode === "ally") await reflect();
    else await duel(m);
  }
  board.onclick = (e) => choose(e.target.closest("button")?.dataset.square);
  let drag;
  board.onpointerdown = (e) => {
    drag = e.target.closest("button")?.dataset.square;
  };
  board.onpointerup = (e) => {
    const end = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-square]")?.dataset.square;
    if (!locked && end && moves(drag).includes(end)) {
      selected = drag;
      choose(end);
    }
    drag = null;
  };
  start();
  function point(x, y, source = $(".levi") || coach) {
    const r = source.getBoundingClientRect();
    return {
      getBoundingClientRect: () => ({
        left: r.left + x * r.width - 3,
        top: r.top + y * r.height - 3,
        width: 6,
        height: 6,
      }),
    };
  }
  async function beam(source, dest, style = "", burn = false) {
    const r = dest.getBoundingClientRect();
    const rays = [0.4, 0.6].map((x) => {
      const p = point(
        x,
        source.id === "cat" ? (style === "curse" ? 0.355 : 0.455) : 0.415,
        source,
      ).getBoundingClientRect();
      const dx = r.left + r.width / 2 - p.left - 3,
        dy = r.top + r.height / 2 - p.top - 3;
      const ray = document.createElement("div");
      ray.className = "ray " + style;
      Object.assign(ray.style, {
        left: p.left + 3 + "px",
        top: p.top + 3 + "px",
        width: Math.hypot(dx, dy) + "px",
        rotate: Math.atan2(dy, dx) + "rad",
      });
      $("#effects").append(ray);
      return ray;
    });
    sound(true);
    if (burn) dest.classList.add("burn");
    await delay(480);
    rays.forEach((el) => el.remove());
  }
  async function zap(s, source = $(".levi") || coach, style = "") {
    await beam(source, at(s), style, true);
    if (units) delete units[s];
    else game.remove(s);
    draw();
    await delay(160);
  }
  const victims = () =>
    SQUARES.filter((s) => get(s)?.color === "w" && get(s).type !== "k");
  const values = { p: 1, b: 3, n: 3, r: 5, q: 9, k: 0 };
  async function duel(m) {
    round++;
    title("Против Леви", "Ход " + round);
    const barbs = [
      "Уже на первом ходу?",
      "Ты вообще смотришь на доску?",
      "Даже пешки отворачиваются.",
      "Думал, я не замечу?",
      "У меня от этого аппетит разыгрался.",
      "Какая жалость. Мне нравилась эта фигура.",
      "Ты всё ещё считаешь варианты?",
      "Посмотри, сколько места я тебе освободил.",
    ];
    const insult =
      "Худший ход. " + (barbs[round - 1] || rand(barbs.slice(1, 4)));
    talk(insult);
    await delay(1350);
    if (round === 1) await zap(find("q"));
    else if (
      get(m.to)?.type !== "k" &&
      game.findPiece({ type: "q", color: "b" }).length
    ) {
      const queen = game.findPiece({ type: "q", color: "b" })[0];
      const threat = game
        .attackers(queen, "w")
        .find((s) => get(s)?.type !== "k");
      if (threat) await zap(threat);
    }
    while (game.isCheck()) {
      const attacker = game
        .attackers(game.findPiece({ type: "k", color: "b" })[0], "w")
        .find((s) => get(s).type !== "k");
      if (!attacker) break;
      talk("Худший ход. Моему королю никто не угрожает.");
      await zap(attacker);
    }
    if (round === 5) {
      let rook = SQUARES.find(
        (s) => get(s)?.color === "b" && get(s).type === "r",
      );
      if (!rook) {
        rook = SQUARES.find((s) => !get(s));
        game.put({ color: "b", type: "r" }, rook);
        draw();
      }
      talk("Худший ход. Я проголодался. Можно мне одну ладью?");
      await delay(1500);
      await fly(at(rook).querySelector("img"), point(0.5, 0.6), 950, true);
      game.remove(rook);
      sound(true);
      draw();
      for (let i = 0; i < 2 && victims().length; i++)
        await zap(rand(victims()));
    } else if (round > 5) {
      for (let i = 0; i < 2 && victims().length; i++)
        await zap(rand(victims()));
    }
    const options = game.moves({ verbose: true });
    if (!options.length || !victims().length || round >= 12)
      return transfer("forest");
    const score = (o) =>
      (values[o.captured] || 0) * 5 +
      (round > 5 && o.san.includes("+") ? 3 : 0) +
      Math.random();
    const replies = options.filter(
      (o) =>
        round >= 5 ||
        (!/[+#]/.test(o.san) && o.piece !== "r" && !game.isAttacked(o.to, "w")),
    );
    const reply = (replies.length ? replies : options)
      .map((o) => [score(o), o])
      .sort((a, b) => b[0] - a[0])[0][1];
    await play(reply);
    if (game.isGameOver() || !victims().length) return transfer("forest");
    ready(game.isCheck() ? "Шах · Ваш ход" : "Ваш ход");
  }
  async function transfer(next) {
    lock("Поражение");
    talk(
      next === "forest"
        ? "Я выиграл. Твоему королю пора подышать свежим воздухом."
        : "У корней нет свободных полей. Попробуй ускакать от меня.",
    );
    await delay(1900);
    const king = at(find("k")).querySelector("img");
    const flight = fly(king, at("e1"), 1200, true);
    board.animate(
      [
        { opacity: 1 },
        { opacity: 0, transform: "scale(.7) rotate(-8deg)" },
        { opacity: 0 },
      ],
      { duration: 650 },
    );
    await delay(600);
    mode = next;
    round = 0;
    units = { e1: { color: "w", type: "k" } };
    targets = [];
    last = null;
    $("#notation").textContent = "";
    if (next === "forest") units.d8 = { color: "b", type: "tree" };
    else units.b1 = { color: "w", type: "n" };
    draw();
    at("e1").querySelector("img").style.visibility = "hidden";
    board.animate([{ opacity: 0, transform: "scale(1.2)" }, { opacity: 1 }], {
      duration: 600,
    });
    title(next === "forest" ? "Лес" : "Последний урок");
    await flight;
    draw();
    if (next === "forest") {
      talk(
        "Только король и одно дерево. Каждый раз, когда оно шагает, корни остаются. Не дай себя окружить.",
      );
      ready("Ход короля");
    } else {
      talk("Хватит прятаться за фигурами. Я спускаюсь.");
      await fly(coach.querySelector("svg"), at("d8"), 1050, true);
      units.d8 = { color: "b", type: "coach" };
      draw();
      warn();
    }
  }
  async function grow() {
    round++;
    const king = find("k");
    const roots = SQUARES.filter((s) => get(s)?.type === "tree");
    const options = SQUARES.filter(
      (s) => !get(s) && roots.some((r) => distance(s, r) === 1),
    );
    const closest = Math.min(...options.map((s) => distance(s, king)));
    if (!options.length) return transfer("escape");
    const dest = rand(options.filter((s) => distance(s, king) === closest));
    const root = roots.find((s) => distance(s, dest) === 1);
    const clone = at(root).querySelector("img").cloneNode();
    at(root).append(clone);
    await fly(clone, at(dest), 420);
    units[dest] = { color: "b", type: "tree" };
    sound(true);
    draw();
    title("Лес", roots.length + 1 + " деревьев");
    if (!moves(king).length || distance(dest, king) === 1) {
      talk("Корни добрались до тебя.");
      await delay(850);
      return transfer("escape");
    }
    talk(
      round < 4 ? "Слышишь, как растут ветви?" : "На твоём месте я бы бежал.",
    );
    ready("Ход короля");
  }
  function warn() {
    const next = round % 2 ? find("n") : find("k");
    const other = round % 2 ? find("k") : find("n");
    const anchors = SQUARES.filter(
      (s) =>
        distance(s, next) === 1 &&
        distance(s, other) > 1 &&
        moves(next).some((t) => distance(t, s) > 1),
    );
    const anchor = rand(anchors);
    targets = anchor ? SQUARES.filter((s) => distance(s, anchor) <= 1) : [next];
    draw();
    title("Уклонение", round + " / 7");
    talk(
      round
        ? "Ещё прыжок. Успеешь?"
        : "Уводи короля или коня с красных клеток. После твоего хода я прыгну туда.",
    );
    ready("Уклонитесь от удара");
  }
  async function jump() {
    const old = SQUARES.find((s) => get(s)?.type === "coach");
    const hit = targets.some((s) => get(s)?.color === "w");
    const dest =
      rand(targets.filter((s) => !get(s))) ||
      rand(SQUARES.filter((s) => !get(s)));
    await fly(at(old).querySelector("svg"), at(dest), 500, true);
    delete units[old];
    units[dest] = { color: "b", type: "coach" };
    targets = [];
    sound(true);
    draw();
    board.animate(
      [
        { transform: "translateX(-6px)" },
        { transform: "translateX(6px)" },
        { transform: "none" },
      ],
      { duration: 180 },
    );
    if (hit) {
      talk("Попался! Вернёмся на шаг назад.");
      await delay(950);
      round = Math.max(0, round - 1);
    } else round++;
    if (round < 7) return warn();
    talk("Всё. Моё терпение лопнуло.");
    await delay(1700);
    coach.querySelector("svg").style.visibility = "visible";
    delete units[dest];
    draw();
    await zap(find("k"));
    await zap(find("n"));
    coach.className = "pair";
    coach.innerHTML =
      '<div class="levi">' +
      portrait(true) +
      '</div><div id="cat">' +
      kitten +
      "</div>";
    $(".name").textContent = "Леви и котёнок";
    title("Вторая попытка");
    talk(
      "Котёнок: «Слышишь меня? Я верну тебе фигуры. Когда он выстрелит, я отражу луч. Играй!»",
    );
    await delay(3500);
    load("ally");
    round = 0;
    title("Ответный удар", "Белые · Вы");
    ready();
  }

  async function reflect() {
    round++;
    const cat = $("#cat");
    talk(
      round === 1
        ? "Леви: «Опять тот же ход? Прощайся с ферзём»."
        : "Леви: «Уйди с дороги!»",
    );
    await delay(1100);
    await beam($(".levi"), cat);
    cat.animate([{ filter: "brightness(3)" }, { filter: "none" }], {
      duration: 480,
    });
    const black = SQUARES.filter(
      (s) => get(s)?.color === "b" && get(s).type !== "k",
    );
    const target = black.sort(
      (a, b) => values[get(b).type] - values[get(a).type],
    )[0];
    if (target) await zap(target, cat, "reflected");
    const balance = SQUARES.reduce((score, s) => {
      const p = get(s);
      return p ? score + (p.color === "w" ? 1 : -1) * values[p.type] : score;
    }, 0);
    title("Ответный удар", "Материал " + (balance >= 0 ? "+" : "") + balance);
    const replies = game.moves({ verbose: true });
    if ((balance > 0 && round >= 3) || !replies.length || round >= 6)
      return captureCat();
    const safe = replies.filter((m) => !m.san.includes("#") && !m.captured);
    await play(rand(safe.length ? safe : replies));
    if (game.isGameOver()) return captureCat();
    talk(
      round === 1
        ? "Котёнок: «Видишь? Твой ферзь цел. Смотри, что стало с его ферзём!»"
        : "Котёнок: «Мы впереди! Ещё один ход…»",
    );
    ready(game.isCheck() ? "Шах · Ваш ход" : "Ваш ход");
  }

  async function captureCat() {
    lock("Преимущество белых");
    talk("Леви: «Ты выигрываешь? А ведь я не разрешал тебе брать помощника».");
    await delay(2100);
    $(".levi").innerHTML = tendrils + portrait(true, true);
    coach.insertAdjacentHTML(
      "beforeend",
      `<svg class="grip" viewBox="0 0 400 200"><path d="M75 143Q100 30 225 90T350 120Q370 160 273 140"/><path d="M123 150Q216 221 304 152T279 72"/></svg>`,
    );
    sound(true);
    await delay(1500);
    $("#cat").innerHTML = hollow;
    coach.classList.add("corrupt");
    $(".name").textContent = "Леви и Кот";
    await delay(850);
    $(".grip").remove();
    talk("Кот: «Я верну тебе фигуры. По одной. В коробку».");
    await delay(1800);
    const pieces = victims();
    for (let i = 0; i < pieces.length; i += 2) {
      await Promise.all(
        pieces
          .slice(i, i + 2)
          .map((s, j) => zap(s, j ? $("#cat") : $(".levi"), j ? "curse" : "")),
      );
    }
    await zap(find("k"), $("#cat"), "curse");
    lock("Победа Леви и Кота");
    talk("Леви: «Вот теперь нас двое. Посмотрим, как далеко ты уйдёшь».");
    await delay(2500);
    trial("cross");
  }

  function trial(stage) {
    load(stage);
    round = 0;
    units =
      stage === "cross"
        ? { e1: { color: "w", type: "k" } }
        : { b1: { color: "w", type: "n" } };
    talk(
      stage === "cross"
        ? "Доведи короля до золотого края. Красные клетки простреливает Леви, фиолетовые сторожит Кот. Удар отбросит тебя назад."
        : "Разбей конём три золотые печати. Леви и Кот меняют ловушки после каждого хода. Попадание вернёт коня на прежнюю клетку.",
    );
    traps();
  }

  function knightStep(pos, goal) {
    const queue = [goal],
      seen = new Set(queue);
    for (const square of queue) {
      for (const next of SQUARES) {
        const [x, y] = offsets(square, next);
        if (x * y !== 2 || seen.has(next)) continue;
        if (next === pos) return square;
        queue.push(next);
        seen.add(next);
      }
    }
  }

  function traps() {
    const cross = mode === "cross";
    const pos = find(cross ? "k" : "n");
    const movesNow = moves(pos);
    // Keep a forward exit open and both attacks visible even in a corner.
    const forward = cross ? movesNow.filter((t) => t[1] > pos[1]) : movesNow;
    if (!cross && !seal)
      seal = rand(
        SQUARES.filter(
          (t) => t !== pos && !forward.includes(t) && distance(t, pos) > 3,
        ),
      );
    const escape = cross
      ? rand(forward)
      : forward.includes(seal)
        ? seal
        : knightStep(pos, seal);

    const unsafe = movesNow.filter((t) => t !== escape);
    const laser = rand(unsafe);
    const paw =
      rand(unsafe.filter((t) => t !== laser)) ||
      rand(SQUARES.filter((t) => ![pos, escape, laser].includes(t)));
    const columns = SQUARES.filter(
      (t) => t[0] === laser[0] && ![escape, paw, pos].includes(t),
    );
    claws = SQUARES.filter((t) => {
      const [x, y] = offsets(paw, t);
      return x === y && ![escape, pos].includes(t) && !columns.includes(t);
    });
    targets = [...columns, ...claws];
    title(
      cross ? "Перекрёстный огонь" : "Разрыв печати",
      cross ? pos[1] + " / 8" : round + " / 3",
    );
    $("#notation").textContent = cross
      ? "Цель · 8-я горизонталь"
      : "Печать · " + seal;
    draw();
    ready(cross ? "Ход короля" : "Ваш ход · Конь");
  }

  async function trialMove(from, to) {
    const hit = targets.includes(to);
    const shot =
      hit && !claws.includes(to)
        ? to
        : rand(targets.filter((s) => !claws.includes(s)));
    const paw = claws.includes(to) ? to : rand(claws);
    await Promise.all([
      beam($(".levi"), at(shot)),
      beam($("#cat"), at(paw), "curse"),
    ]);
    if (hit) {
      talk(
        claws.includes(to)
          ? "Кот: «Поймал. Ещё раз?»"
          : "Леви: «Снова под луч. Никакого прогресса».",
      );
      await fly(at(to).querySelector("img"), at(from), 300);
      units[from] = units[to];
      delete units[to];
    } else if (mode === "cross" && to[1] === "8") {
      return trial("seals");
    } else if (to === seal) {
      seal = null;
      round++;
      sound(true);
      if (round === 3) {
        targets = [];
        claws = [];
        draw();
        lock("Печати разбиты");
        title("Разрыв печати", "3 / 3");
        talk("Кот: «Дверь открыта. Угадай, куда она ведёт?»");
        await delay(2200);
        talk(
          "Леви: «Нужно начать сначала и играть ровно до тех пор, пока не научишься играть».",
        );
        await delay(4800);
        coach.className = "";
        $(".name").textContent = "Тренер Леви";
        return start();
      }
      talk("Кот: «Хрустнуло. Осталось " + (3 - round) + "».");
    }
    traps();
  }
}
