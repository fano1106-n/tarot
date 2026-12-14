// Arcanum · aplicación de lectura de tarot (SPA sin dependencias)

// ---------- Utilidades ----------
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");

const Settings = {
  get() {
    try { return { deck: "rws", reversed: true, ...JSON.parse(localStorage.getItem("arcanum.settings")) }; }
    catch { return { deck: "rws", reversed: true }; }
  },
  set(patch) { localStorage.setItem("arcanum.settings", JSON.stringify({ ...this.get(), ...patch })); },
};

const Journal = {
  list() { try { return JSON.parse(localStorage.getItem("arcanum.journal")) || []; } catch { return []; } },
  save(list) { localStorage.setItem("arcanum.journal", JSON.stringify(list)); },
  add(entry) { const l = this.list(); l.unshift(entry); this.save(l); },
  update(id, patch) { this.save(this.list().map((e) => (e.id === id ? { ...e, ...patch } : e))); },
  remove(id) { this.save(this.list().filter((e) => e.id !== id)); },
  get(id) { return this.list().find((e) => e.id === id); },
};

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2600);
}

function openModal(html, onMount) {
  $("#modal-content").innerHTML = html;
  $("#modal").classList.remove("hidden");
  document.body.style.overflow = "hidden";
  onMount && onMount($("#modal-content"));
}
function closeModal() {
  $("#modal").classList.add("hidden");
  document.body.style.overflow = "";
}
$$("#modal [data-close]").forEach((el) => el.addEventListener("click", closeModal));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function deckOptions(selected) {
  return allDecks().map((d) => `<option value="${d.id}" ${d.id === selected ? "selected" : ""}>${esc(d.name)}${d.year ? " (" + d.year + ")" : ""}</option>`).join("");
}

function cardTitle(card, deck) {
  const num = cardNumberLabel(card, deck);
  return (num ? num + " · " : "") + card.name;
}

function chips(words, cls = "") { return words.map((w) => `<span class="chip ${cls}">${esc(w)}</span>`).join(""); }

function fmtDate(ts) {
  return new Date(ts).toLocaleString(L("es-ES", "en-GB"), { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// ---------- Router ----------
const routes = [
  [/^#?\/?$/, renderHome],
  [/^#\/lectura$/, renderReadingSetup],
  [/^#\/biblioteca$/, renderLibrary],
  [/^#\/carta\/([\w]+)$/, renderCardDetail],
  [/^#\/nacimiento$/, renderBirthCard],
  [/^#\/tarokka$/, () => renderTarokka()],
  [/^#\/mazos$/, renderDecks],
  [/^#\/mazos\/([\w-]+)$/, renderDeckEditor],
  [/^#\/diario$/, renderJournal],
  [/^#\/diario\/([\w-]+)$/, renderJournalEntry],
];
let cleanup = null;
function router() {
  if (cleanup) { cleanup(); cleanup = null; }
  closeModal();
  const h = location.hash || "#/";
  for (const [re, fn] of routes) {
    const m = h.match(re);
    if (m) {
      const top = h.split("/")[1] || "home";
      const map = { "": "home", lectura: "lectura", biblioteca: "biblioteca", carta: "biblioteca", nacimiento: "nacimiento", tarokka: "tarokka", mazos: "mazos", diario: "diario" };
      $$(".nav a").forEach((a) => a.classList.toggle("active", a.dataset.route === (map[top] || "home")));
      app.innerHTML = "";
      app.className = "view-enter";
      void app.offsetWidth;
      app.className = "view";
      fn(...m.slice(1));
      window.scrollTo(0, 0);
      return;
    }
  }
  location.hash = "#/";
}
window.addEventListener("hashchange", router);

// ---------- Inicio ----------
function renderHome() {
  const s = Settings.get();
  const deck = getDeck(s.deck);
  const fan = shuffle(CARDS.filter((c) => c.arcana === "major")).slice(0, 5);
  app.innerHTML = `
    <section class="hero">
      <div class="hero-fan">
        ${fan.map((c, i) => `<img src="${cardImage(c.id, deck.id)}" style="--i:${i - 2}" alt="${esc(c.name)}">`).join("")}
      </div>
      <h1>Arcanum</h1>
      <p class="lead">${L("Baraja, elige tus cartas y descubre su mensaje. Consulta el significado de los 78 arcanos al derecho y al revés en distintas ilustraciones.", "Shuffle, choose your cards and discover their message. Look up the upright and reversed meanings of all 78 arcana in different illustrations.")}</p>
      <div class="hero-actions">
        <a class="btn btn-gold" href="#/lectura">✦ ${L("Hacer una tirada", "Do a reading")}</a>
        <button class="btn" id="daily">☀ ${L("Carta del día", "Card of the day")}</button>
      </div>
    </section>
    <section class="tiles">
      <a class="tile" href="#/lectura"><span>🂠</span><h3>${L("Tiradas", "Spreads")}</h3><p>${L("Carta del día, sí o no, pasado-presente-futuro, amor y Cruz Celta.", "Card of the day, yes or no, past-present-future, love and Celtic Cross.")}</p></a>
      <a class="tile" href="#/biblioteca"><span>📖</span><h3>${L("Enciclopedia de cartas", "Card encyclopedia")}</h3><p>${L("Imagen y significados al derecho y al revés de cada arcano.", "Image and upright and reversed meanings of every arcanum.")}</p></a>
      <a class="tile" href="#/nacimiento"><span>✶</span><h3>${L("Carta de nacimiento", "Birth card")}</h3><p>${L("Calcula tus arcanos de personalidad y de alma a partir de tu fecha de nacimiento.", "Work out your personality and soul arcana from your date of birth.")}</p></a>
      <a class="tile" href="#/tarokka"><span>☾</span><h3>Tarokka</h3><p>${L("La lectura de Madame Eva para D&D (Curse of Strahd) con las 54 cartas de la baraja vistani.", "Madame Eva's reading for D&D (Curse of Strahd) with all 54 cards of the Vistani deck.")}</p></a>
      <a class="tile" href="#/mazos"><span>🎴</span><h3>${L("Mazos e ilustraciones", "Decks and illustrations")}</h3><p>${L("Rider-Waite, Marsella Dodal, Marsella CBD y tus mazos propios.", "Rider-Waite, Marseille Dodal, Marseille CBD and your own decks.")}</p></a>
      <a class="tile" href="#/diario"><span>📜</span><h3>${L("Diario", "Journal")}</h3><p>${L("Guarda tus lecturas y añade notas para revisarlas más adelante.", "Save your readings and add notes to review them later.")}</p></a>
    </section>`;
  $("#daily").onclick = () => {
    const card = CARDS[Math.floor(Math.random() * CARDS.length)];
    const rev = s.reversed && Math.random() < 0.5;
    showCardModal(card.id, deck.id, rev, L("Carta del día", "Card of the day"));
  };
}

// ---------- Modal con significado de una carta ----------
function showCardModal(cardId, deckId, reversed, positionName, positionHint) {
  const card = CARD_BY_ID[cardId];
  const deck = getDeck(deckId);
  openModal(`
    <div class="card-modal">
      <div class="cm-img ${reversed ? "is-rev" : ""}"><img src="${cardImage(cardId, deckId)}" alt=""></div>
      <div class="cm-text">
        ${positionName ? `<div class="pos-tag">${esc(positionName)}</div>` : ""}
        <h2>${esc(cardTitle(card, deck))}</h2>
        <div class="orient ${reversed ? "rev" : "up"}">${reversed ? L("▼ Al revés", "▼ Reversed") : L("▲ Al derecho", "▲ Upright")}</div>
        ${positionHint ? `<p class="muted small">${esc(positionHint)}</p>` : ""}
        <div class="chips">${chips(reversed ? card.kwRev : card.kwUp, reversed ? "rev" : "")}</div>
        <p>${esc(reversed ? card.reversed : card.upright)}</p>
        <details><summary>${reversed ? L("Ver significado al derecho", "See upright meaning") : L("Ver significado al revés", "See reversed meaning")}</summary>
          <p class="muted">${esc(reversed ? card.upright : card.reversed)}</p></details>
        <a class="btn btn-small" href="#/carta/${card.id}">${L("Ver ficha completa →", "See full card →")}</a>
      </div>
    </div>`);
}

// ---------- Tirada: configuración ----------
let readingState = null;

function renderReadingSetup() {
  const s = Settings.get();
  const selSpread = (readingState && readingState.spreadId) || "tres";
  app.innerHTML = `
    <h1 class="page-title">${L("Nueva tirada", "New reading")}</h1>
    <p class="subtitle">${L("Concéntrate en tu pregunta, elige el tipo de tirada y baraja.", "Focus on your question, choose a spread and shuffle.")}</p>
    <div class="setup">
      <div class="spread-grid">
        ${SPREADS.map((sp) => `
          <button class="spread-opt ${sp.id === selSpread ? "sel" : ""}" data-id="${sp.id}">
            <span class="sp-icon">${sp.icon}</span>
            <strong>${sp.name}</strong>
            <small>${sp.count} ${L("carta", "card")}${sp.count > 1 ? "s" : ""}</small>
            <em>${sp.desc}</em>
          </button>`).join("")}
      </div>
      <div class="setup-form panel">
        <label>${L("Tu pregunta (opcional)", "Your question (optional)")}
          <textarea id="q" rows="2" placeholder="${L("¿Qué necesito saber sobre…?", "What do I need to know about…?")}"></textarea></label>
        <label>${L("Mazo", "Deck")}
          <select id="deck">${deckOptions(s.deck)}</select></label>
        <label class="check"><input type="checkbox" id="rev" ${s.reversed ? "checked" : ""}> ${L("Permitir cartas invertidas", "Allow reversed cards")}</label>
        <div class="mode">
          <label class="radio"><input type="radio" name="mode" value="pick" checked> ${L("Elegir yo las cartas del abanico", "Pick the cards myself from the fan")}</label>
          <label class="radio"><input type="radio" name="mode" value="auto"> ${L("Que salgan al azar", "Draw them at random")}</label>
        </div>
        <button class="btn btn-gold btn-big" id="go">✦ ${L("Barajar", "Shuffle")}</button>
      </div>
    </div>`;
  let spreadId = selSpread;
  $$(".spread-opt").forEach((b) => b.onclick = () => {
    $$(".spread-opt").forEach((x) => x.classList.remove("sel"));
    b.classList.add("sel"); spreadId = b.dataset.id;
  });
  $("#go").onclick = () => {
    const deckId = $("#deck").value;
    const allowRev = $("#rev").checked;
    Settings.set({ deck: deckId, reversed: allowRev });
    const spread = SPREADS.find((x) => x.id === spreadId);
    readingState = {
      spreadId, deckId, allowRev, question: $("#q").value.trim(),
      mode: $("input[name=mode]:checked").value,
      pile: shuffle(CARDS.map((c) => c.id)).map((id) => ({ id, rev: allowRev && Math.random() < 0.5 })),
      drawn: [], revealed: [], spread,
    };
    runShuffle();
  };
}

function runShuffle() {
  const st = readingState;
  app.innerHTML = `
    <div class="shuffle-stage">
      <div class="shuffle-deck">${Array.from({ length: 10 }, (_, i) => `<div class="back-card sh" style="--i:${i}"></div>`).join("")}</div>
      <p class="subtitle">${L("Barajando…", "Shuffling…")}</p>
      ${st.question ? `<p class="question">“${esc(st.question)}”</p>` : ""}
    </div>`;
  const t = setTimeout(() => {
    if (st.mode === "auto") {
      st.drawn = st.pile.slice(0, st.spread.count);
      renderReadingTable();
    } else renderPicker();
  }, 1700);
  cleanup = () => clearTimeout(t);
}

function renderPicker() {
  const st = readingState;
  const n = st.spread.count;
  app.innerHTML = `
    <h1 class="page-title">${esc(st.spread.name)}</h1>
    ${st.question ? `<p class="question">“${esc(st.question)}”</p>` : ""}
    <p class="subtitle" id="pick-msg"></p>
    <div class="fan-wrap"><div class="fan" id="fan"></div></div>
    <div class="picked" id="picked"></div>
    <div class="center"><button class="btn btn-small" id="rand">${L("Completar al azar", "Fill in at random")}</button></div>`;
  const fan = $("#fan");
  const total = st.pile.length;
  fan.innerHTML = st.pile.map((p, i) => {
    const angle = (i - (total - 1) / 2) * (100 / total);
    return `<div class="fan-card back-card" data-i="${i}" style="--a:${angle}deg;--d:${i * 8}ms"></div>`;
  }).join("");
  const update = () => {
    const left = n - st.drawn.length;
    $("#pick-msg").textContent = left > 0
      ? L(`Elige ${left} carta${left > 1 ? "s" : ""} más · Posición: ${st.spread.positions[st.drawn.length].name}`,
          `Choose ${left} more card${left > 1 ? "s" : ""} · Position: ${st.spread.positions[st.drawn.length].name}`)
      : L("¡Listo!", "Done!");
    $("#picked").innerHTML = st.spread.positions.map((p, i) =>
      `<div class="slot ${st.drawn[i] ? "filled" : ""}"><div class="back-card mini"></div><span>${i + 1}. ${esc(p.name)}</span></div>`).join("");
    if (left === 0) setTimeout(renderReadingTable, 500);
  };
  fan.addEventListener("click", (e) => {
    const el = e.target.closest(".fan-card");
    if (!el || el.classList.contains("taken") || st.drawn.length >= n) return;
    el.classList.add("taken");
    st.drawn.push(st.pile[+el.dataset.i]);
    update();
  });
  $("#rand").onclick = () => {
    const taken = new Set(st.drawn.map((d) => d.id));
    const rest = shuffle(st.pile.filter((p) => !taken.has(p.id)));
    while (st.drawn.length < n) st.drawn.push(rest.pop());
    update();
  };
  update();
}

// Dibuja un tablero de tirada. Devuelve el elemento contenedor.
function layoutSpread(container, spread, drawn, deckId, opts = {}) {
  const deck = getDeck(deckId);
  const ratio = deck.ratio || 1.72;
  const pos = spread.positions;
  const maxX = Math.max(...pos.map((p) => p.x)) + 1;
  const maxY = Math.max(...pos.map((p) => p.y)) + 1;
  const showLabels = spread.count <= 5;
  const labelH = showLabels ? 34 : 0;
  const W = container.clientWidth || 800;
  const maxCardW = opts.maxCardW || 190;
  const availH = opts.maxH || Math.max(380, window.innerHeight - 260);
  const cw = Math.min(maxCardW, W / maxX, (availH - labelH) / (maxY * ratio));
  const ch = cw * ratio;
  const totalW = maxX * cw, totalH = maxY * ch + labelH;
  container.style.height = totalH + "px";
  container.innerHTML = `<div class="board" style="width:${totalW}px;height:${totalH}px">` + pos.map((p, i) => {
    const d = drawn[i];
    const rev = d && d.rev;
    return `
      <div class="tcard ${opts.revealed && opts.revealed[i] ? "flipped" : ""} ${p.rot ? "crossed" : ""}" data-i="${i}"
        style="left:${p.x * cw}px;top:${p.y * ch}px;width:${cw}px;height:${ch}px;--rot:${p.rot || 0}deg">
        <div class="tcard-inner">
          <div class="face back"><div class="back-card"></div></div>
          <div class="face front">${d ? `<img src="${cardImage(d.id, deckId)}" class="${rev ? "rev" : ""}" alt="">` : ""}</div>
        </div>
        <span class="badge">${i + 1}</span>
        ${showLabels ? `<span class="tlabel">${esc(p.name)}</span>` : ""}
      </div>`;
  }).join("") + "</div>";
  return container;
}

function readingSummary(spread, drawn) {
  const majors = drawn.filter((d) => CARD_BY_ID[d.id].arcana === "major").length;
  const revs = drawn.filter((d) => d.rev).length;
  const suits = {};
  drawn.forEach((d) => { const s = CARD_BY_ID[d.id].suit; if (s) suits[s] = (suits[s] || 0) + 1; });
  const notes = [];
  if (spread.yesNo) {
    const d = drawn[0]; const c = CARD_BY_ID[d.id];
    const negative = ["maj13", "maj15", "maj16", "maj18", "swords03", "swords09", "swords10", "cups05", "pentacles05"];
    let ans = d.rev ? "No" : L("Sí", "Yes");
    if (!d.rev && negative.includes(c.id)) ans = L("Probablemente no", "Probably not");
    if (d.rev && ["maj19", "maj21", "maj17", "cups10", "cups09"].includes(c.id)) ans = L("Sí, pero con retrasos", "Yes, but with delays");
    notes.push(`<div class="yesno">${ans}</div>`);
  }
  if (drawn.length >= 3) {
    if (majors / drawn.length >= 0.5) notes.push(L("Predominan los <b>Arcanos Mayores</b>: la situación tiene un peso importante en tu vida y responde a fuerzas profundas o al destino.", "<b>Major Arcana</b> dominate: the situation carries great weight in your life and answers to deep forces or fate."));
    else if (majors === 0) notes.push(L("No aparecen Arcanos Mayores: el asunto está en tus manos y depende de decisiones cotidianas.", "No Major Arcana appear: the matter is in your hands and depends on everyday decisions."));
    const top = Object.entries(suits).sort((a, b) => b[1] - a[1])[0];
    if (top && top[1] >= 2) notes.push(L(`Destaca el palo de <b>${SUITS[top[0]].name}</b> (${SUITS[top[0]].element}): la lectura gira en torno a ${SUITS[top[0]].theme}.`,
      `The suit of <b>${SUITS[top[0]].name}</b> (${SUITS[top[0]].element}) stands out: the reading revolves around ${SUITS[top[0]].theme}.`));
    if (revs / drawn.length > 0.5) notes.push(L("Muchas cartas invertidas: hay bloqueos, energías internas o retrasos que conviene atender.", "Many reversed cards: there are blocks, inner energies or delays that need attention."));
    else if (revs === 0) notes.push(L("Todas las cartas al derecho: la energía fluye con claridad.", "All cards upright: the energy flows clearly."));
  }
  return notes;
}

function interpretationList(spread, drawn, deckId, revealed) {
  const deck = getDeck(deckId);
  return spread.positions.map((p, i) => {
    const d = drawn[i];
    if (!revealed[i]) return `<div class="interp locked"><span class="num">${i + 1}</span><div><h4>${esc(p.name)}</h4><p class="muted">${L("Carta sin revelar", "Card not revealed")} · ${esc(p.hint)}</p></div></div>`;
    const c = CARD_BY_ID[d.id];
    return `
      <div class="interp" data-i="${i}">
        <span class="num">${i + 1}</span>
        <img src="${cardImage(d.id, deckId)}" class="${d.rev ? "rev" : ""}" alt="">
        <div>
          <h4>${esc(p.name)} <small class="muted">· ${esc(p.hint)}</small></h4>
          <div class="ititle">${esc(cardTitle(c, deck))} <span class="orient ${d.rev ? "rev" : "up"}">${d.rev ? L("al revés", "reversed") : L("al derecho", "upright")}</span></div>
          <div class="chips">${chips(d.rev ? c.kwRev : c.kwUp, d.rev ? "rev" : "")}</div>
          <p>${esc(d.rev ? c.reversed : c.upright)}</p>
        </div>
      </div>`;
  }).join("");
}

function renderReadingTable() {
  const st = readingState;
  st.revealed = st.spread.positions.map(() => false);
  app.innerHTML = `
    <h1 class="page-title">${esc(st.spread.name)}</h1>
    ${st.question ? `<p class="question">“${esc(st.question)}”</p>` : ""}
    <p class="subtitle">${L("Toca cada carta para darle la vuelta.", "Tap each card to turn it over.")}</p>
    <div class="board-wrap" id="board"></div>
    <div class="center actions">
      <button class="btn" id="reveal-all">${L("Revelar todas", "Reveal all")}</button>
      <button class="btn btn-gold hidden" id="save">📜 ${L("Guardar en diario", "Save to journal")}</button>
      <a class="btn" href="#/lectura">↺ ${L("Nueva tirada", "New reading")}</a>
    </div>
    <div id="summary"></div>
    <div id="interp" class="interp-list"></div>`;
  const board = $("#board");
  const draw = () => {
    layoutSpread(board, st.spread, st.drawn, st.deckId, { revealed: st.revealed });
    $$(".tcard", board).forEach((el) => el.onclick = () => onCard(+el.dataset.i));
  };
  const refreshText = () => {
    $("#interp").innerHTML = interpretationList(st.spread, st.drawn, st.deckId, st.revealed);
    $$(".interp[data-i]").forEach((el) => el.onclick = () => {
      const i = +el.dataset.i; const p = st.spread.positions[i];
      showCardModal(st.drawn[i].id, st.deckId, st.drawn[i].rev, p.name, p.hint);
    });
    const all = st.revealed.every(Boolean);
    $("#save").classList.toggle("hidden", !all);
    $("#reveal-all").classList.toggle("hidden", all);
    const notes = all ? readingSummary(st.spread, st.drawn) : [];
    $("#summary").innerHTML = notes.length ? `<div class="panel summary"><h3>${L("Lectura general", "Overall reading")}</h3>${notes.map((n) => n.startsWith("<div") ? n : `<p>${n}</p>`).join("")}</div>` : "";
  };
  const onCard = (i) => {
    if (!st.revealed[i]) {
      st.revealed[i] = true;
      $(`.tcard[data-i="${i}"]`, board).classList.add("flipped");
      refreshText();
    } else {
      const p = st.spread.positions[i];
      showCardModal(st.drawn[i].id, st.deckId, st.drawn[i].rev, p.name, p.hint);
    }
  };
  $("#reveal-all").onclick = () => {
    st.revealed.forEach((_, i) => setTimeout(() => {
      st.revealed[i] = true;
      const el = $(`.tcard[data-i="${i}"]`, board); el && el.classList.add("flipped");
      if (i === st.revealed.length - 1) refreshText();
    }, i * 220));
  };
  $("#save").onclick = () => {
    Journal.add({
      id: "r" + Date.now().toString(36), date: Date.now(), spreadId: st.spread.id,
      deckId: st.deckId, question: st.question, cards: st.drawn, notes: "",
    });
    $("#save").disabled = true; $("#save").textContent = L("✓ Guardada", "✓ Saved");
    toast(L("Lectura guardada en tu diario", "Reading saved to your journal"));
  };
  draw(); refreshText();
  const onResize = () => draw();
  window.addEventListener("resize", onResize);
  cleanup = () => window.removeEventListener("resize", onResize);
}

// ---------- Biblioteca de cartas ----------
let libState = { filter: "all", q: "" };
function renderLibrary() {
  const s = Settings.get();
  const filters = [["all", L("Todas", "All")], ["major", L("Arcanos Mayores", "Major Arcana")], ...Object.entries(SUITS).map(([k, v]) => [k, v.name])];
  app.innerHTML = `
    <h1 class="page-title">${L("Las 78 cartas", "The 78 cards")}</h1>
    <p class="subtitle">${L("Toca una carta para ver su imagen y sus significados al derecho y al revés.", "Tap a card to see its image and its upright and reversed meanings.")}</p>
    <div class="toolbar">
      <div class="tabs">${filters.map(([k, v]) => `<button data-f="${k}" class="${libState.filter === k ? "sel" : ""}">${v}</button>`).join("")}</div>
      <input type="search" id="search" placeholder="${L("Buscar carta o palabra clave…", "Search card or keyword…")}" value="${esc(libState.q)}">
      <select id="deck">${deckOptions(s.deck)}</select>
    </div>
    <div class="card-grid" id="grid"></div>`;
  const draw = () => {
    const deck = getDeck(Settings.get().deck);
    const q = libState.q.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const list = CARDS.filter((c) => {
      if (libState.filter === "major" && c.arcana !== "major") return false;
      if (libState.filter !== "all" && libState.filter !== "major" && c.suit !== libState.filter) return false;
      if (!q) return true;
      const hay = [c.name, c.marseille, ...c.kwUp, ...c.kwRev].filter(Boolean).join(" ").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      return hay.includes(q);
    });
    $("#grid").innerHTML = list.map((c) => `
      <a class="grid-card" href="#/carta/${c.id}">
        <img loading="lazy" src="${cardImage(c.id, deck.id)}" alt="${esc(c.name)}">
        <span>${esc(cardTitle(c, deck))}</span>
      </a>`).join("") || `<p class="muted">${L("No se encontraron cartas.", "No cards found.")}</p>`;
  };
  $$(".tabs button").forEach((b) => b.onclick = () => {
    libState.filter = b.dataset.f;
    $$(".tabs button").forEach((x) => x.classList.toggle("sel", x === b)); draw();
  });
  $("#search").oninput = (e) => { libState.q = e.target.value; draw(); };
  $("#deck").onchange = (e) => { Settings.set({ deck: e.target.value }); draw(); };
  draw();
}

// ---------- Ficha de carta ----------
function renderCardDetail(cardId, startRev) {
  const card = CARD_BY_ID[cardId];
  if (!card) { location.hash = "#/biblioteca"; return; }
  let deckId = Settings.get().deck;
  let reversed = false;
  const idx = CARDS.indexOf(card);
  const prev = CARDS[(idx + CARDS.length - 1) % CARDS.length];
  const next = CARDS[(idx + 1) % CARDS.length];

  app.innerHTML = `
    <div class="detail-nav">
      <a href="#/biblioteca" class="btn btn-small">← ${L("Todas las cartas", "All cards")}</a>
      <div>
        <a href="#/carta/${prev.id}" class="btn btn-small" title="${L("Anterior", "Previous")}">‹ ${esc(prev.name)}</a>
        <a href="#/carta/${next.id}" class="btn btn-small" title="${L("Siguiente", "Next")}">${esc(next.name)} ›</a>
      </div>
    </div>
    <div class="detail">
      <div class="detail-left">
        <div class="deck-tabs" id="deck-tabs"></div>
        <div class="big-card" id="big"><img id="big-img" alt=""></div>
        <div class="orient-toggle">
          <button id="o-up" class="sel">▲ ${L("Al derecho", "Upright")}</button>
          <button id="o-rev">▼ ${L("Al revés", "Reversed")}</button>
        </div>
      </div>
      <div class="detail-right">
        <div class="kicker" id="kicker"></div>
        <h1 id="title"></h1>
        <p class="desc">${esc(card.desc)}</p>
        <div class="meaning up" id="m-up">
          <h3>▲ ${L("Al derecho", "Upright")}</h3>
          <div class="chips">${chips(card.kwUp)}</div>
          <p>${esc(card.upright)}</p>
        </div>
        <div class="meaning rev" id="m-rev">
          <h3>▼ ${L("Al revés", "Reversed")}</h3>
          <div class="chips">${chips(card.kwRev, "rev")}</div>
          <p>${esc(card.reversed)}</p>
        </div>
      </div>
    </div>
    <h3 class="section-title">${L("Esta carta en otras ilustraciones", "This card in other illustrations")}</h3>
    <div class="other-decks" id="others"></div>`;

  const draw = () => {
    const deck = getDeck(deckId);
    $("#big-img").src = cardImage(card.id, deckId);
    $("#big").classList.toggle("is-rev", reversed);
    $("#o-up").classList.toggle("sel", !reversed);
    $("#o-rev").classList.toggle("sel", reversed);
    $("#m-up").classList.toggle("active", !reversed);
    $("#m-rev").classList.toggle("active", reversed);
    $("#title").textContent = card.name;
    const num = cardNumberLabel(card, deck);
    $("#kicker").textContent = card.arcana === "major"
      ? `${L("Arcano Mayor", "Major Arcana")} ${num}${deck.numbering === "marseille" ? " · " + card.marseille : ""}`
      : `${L("Arcano Menor", "Minor Arcana")} · ${SUITS[card.suit].name} · ${SUITS[card.suit].element}`;
    $("#deck-tabs").innerHTML = allDecks().map((d) => `<button data-d="${d.id}" class="${d.id === deckId ? "sel" : ""}">${esc(d.name)}</button>`).join("");
    $$("#deck-tabs button").forEach((b) => b.onclick = () => { deckId = b.dataset.d; Settings.set({ deck: deckId }); draw(); });
    $("#others").innerHTML = allDecks().map((d) => `
      <button class="other ${d.id === deckId ? "sel" : ""}" data-d="${d.id}">
        <img src="${cardImage(card.id, d.id)}" alt=""><span>${esc(d.name)}</span>
      </button>`).join("");
    $$("#others .other").forEach((b) => b.onclick = () => { deckId = b.dataset.d; Settings.set({ deck: deckId }); draw(); window.scrollTo({ top: 0, behavior: "smooth" }); });
  };
  $("#o-up").onclick = () => { reversed = false; draw(); };
  $("#o-rev").onclick = () => { reversed = true; draw(); };
  $("#big").onclick = () => { reversed = !reversed; draw(); };
  $("#m-up").onclick = () => { reversed = false; draw(); };
  $("#m-rev").onclick = () => { reversed = true; draw(); };
  draw();

  const onKey = (e) => {
    if (e.target.matches("input, textarea, select")) return;
    if (e.key === "ArrowLeft") location.hash = "#/carta/" + prev.id;
    if (e.key === "ArrowRight") location.hash = "#/carta/" + next.id;
    if (e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === " ") { e.preventDefault(); reversed = !reversed; draw(); }
  };
  document.addEventListener("keydown", onKey);
  cleanup = () => document.removeEventListener("keydown", onKey);
}

// ---------- Carta de nacimiento ----------
// Método de Mary K. Greer: día + mes + año, se suman los dígitos del total hasta obtener un número ≤ 22.
// 22 = El Loco. Si el número tiene dos cifras se reduce otra vez: la primera carta es la de personalidad
// y la última (1-9) la de alma. Caso especial 19 → 10 → 1 (Sol, Rueda, Mago).
const digitSum = (n) => String(n).split("").reduce((a, d) => a + +d, 0);

function birthNumbers(day, month, year) {
  const total = day + month + year;
  const steps = [`${day} + ${month} + ${year} = ${total}`];
  let n = total;
  while (n > 22) {
    const s = digitSum(n);
    steps.push(`${String(n).split("").join(" + ")} = ${s}`);
    n = s;
  }
  const chain = [n];
  if (n === 22) chain.push(4);
  else while (chain[chain.length - 1] >= 10) chain.push(digitSum(chain[chain.length - 1]));
  return { steps, chain };
}

// Número de arcano → id de carta según la numeración del mazo (en Marsella 8 = Justicia, 11 = Fuerza)
function majorIdForNumber(n, deck) {
  let k = n === 22 ? 0 : n;
  if (deck.numbering === "marseille") { if (k === 8) k = 11; else if (k === 11) k = 8; }
  return "maj" + String(k).padStart(2, "0");
}

function renderBirthCard() {
  const s = Settings.get();
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem("arcanum.birth")) || {}; } catch {}
  const thisYear = new Date().getFullYear();
  app.innerHTML = `
    <h1 class="page-title">${L("Carta de nacimiento", "Birth card")}</h1>
    <p class="subtitle">${L("Suma el día, el mes y el año de tu nacimiento y reduce sus dígitos para descubrir los arcanos que te acompañan toda la vida.", "Add up the day, month and year of your birth and reduce the digits to discover the arcana that accompany you throughout your life.")}</p>
    <div class="panel birth-form">
      <div class="row">
        <label>${L("Día", "Day")}<input type="number" id="b-day" min="1" max="31" value="${saved.day || ""}" placeholder="23"></label>
        <label>${L("Mes", "Month")}<input type="number" id="b-month" min="1" max="12" value="${saved.month || ""}" placeholder="7"></label>
        <label>${L("Año", "Year")}<input type="number" id="b-year" min="1" max="9999" value="${saved.year || ""}" placeholder="1985"></label>
        <label>${L("Carta del año", "Year card for")}<input type="number" id="b-cur" min="1" max="9999" value="${thisYear}"></label>
        <label>${L("Mazo", "Deck")}<select id="deck">${deckOptions(s.deck)}</select></label>
      </div>
      <button class="btn btn-gold" id="calc">✶ ${L("Calcular", "Calculate")}</button>
    </div>
    <div id="birth-result"></div>`;

  const roleText = {
    single: [L("Personalidad y alma", "Personality and soul"), L("Tu número se reduce a una sola cifra: la misma carta describe cómo te muestras al mundo y lo que buscas en lo profundo.", "Your number reduces to a single digit: the same card describes how you show yourself to the world and what you seek deep inside.")],
    personality: [L("Personalidad", "Personality"), L("Cómo te expresas, tus talentos y la forma en que los demás te perciben.", "How you express yourself, your talents and the way others perceive you.")],
    middle: [L("Carta puente", "Bridge card"), L("Solo aparece con el 19: el ciclo y el destino que unen tu personalidad y tu alma.", "Only appears with 19: the cycle and destiny linking your personality and your soul.")],
    soul: [L("Alma", "Soul"), L("Tu propósito profundo, la lección esencial de esta vida.", "Your deeper purpose, the essential lesson of this life.")],
    year: [L("Carta del año", "Year card"), L("La energía que marca tu año personal, de cumpleaños a cumpleaños.", "The energy shaping your personal year, from birthday to birthday.")],
  };

  const cardBlock = (n, role, deck, extra = "") => {
    const c = CARD_BY_ID[majorIdForNumber(n, deck)];
    const [title, hint] = roleText[role];
    return `
      <button class="birth-card" data-c="${c.id}" data-t="${esc(title)}" data-h="${esc(hint)}">
        <img src="${cardImage(c.id, deck.id)}" alt="${esc(c.name)}">
        <span class="pos-tag">${esc(title)}${extra}</span>
        <strong>${esc(cardTitle(c, deck))}</strong>
        <small class="muted">${esc(hint)}</small>
        <span class="chips">${chips(c.kwUp)}</span>
      </button>`;
  };

  const calc = () => {
    const day = +$("#b-day").value, month = +$("#b-month").value, year = +$("#b-year").value, cur = +$("#b-cur").value;
    const date = new Date(year, month - 1, day);
    if (!day || !month || !year || date.getMonth() !== month - 1 || date.getDate() !== day) {
      toast(L("Introduce una fecha válida", "Enter a valid date")); return;
    }
    const deckId = $("#deck").value;
    const deck = getDeck(deckId);
    Settings.set({ deck: deckId });
    localStorage.setItem("arcanum.birth", JSON.stringify({ day, month, year }));

    const b = birthNumbers(day, month, year);
    const roles = b.chain.length === 1 ? ["single"] : b.chain.length === 2 ? ["personality", "soul"] : ["personality", "middle", "soul"];
    const y = cur ? birthNumbers(day, month, cur) : null;
    const showStep = (r) => r.steps.concat(r.chain.length > 1 ? [r.chain.join(" → ")] : []).map((t) => `<code>${t}</code>`).join(" ");

    $("#birth-result").innerHTML = `
      <div class="panel">
        <h3>${L("Tus cartas de nacimiento", "Your birth cards")}</h3>
        <p class="muted small">${L("Cálculo", "Calculation")}: ${showStep(b)}${b.chain[0] === 22 ? " · " + L("22 = El Loco", "22 = The Fool") : ""}</p>
        <div class="birth-cards">${b.chain.map((n, i) => cardBlock(n, roles[i], deck)).join("")}</div>
      </div>
      ${y ? `<div class="panel">
        <h3>${L(`Tu año ${cur}`, `Your year ${cur}`)}</h3>
        <p class="muted small">${L("Mismo cálculo con el año elegido", "Same calculation with the chosen year")}: ${showStep(y)}</p>
        <div class="birth-cards">${cardBlock(y.chain[0], "year", deck, " " + cur)}</div>
      </div>` : ""}`;
    $$(".birth-card").forEach((el) => el.onclick = () => showCardModal(el.dataset.c, deckId, false, el.dataset.t, el.dataset.h));
  };
  $("#calc").onclick = calc;
  $$(".birth-form input").forEach((i) => i.onkeydown = (e) => { if (e.key === "Enter") calc(); });
  $("#deck").onchange = () => { if ($("#birth-result").innerHTML) calc(); };
  if (saved.day) calc();
}

// ---------- Mazos ----------
function renderDecks() {
  const s = Settings.get();
  const preview = ["maj00", "maj01", "maj17", "cups01"];
  app.innerHTML = `
    <h1 class="page-title">${L("Mazos e ilustraciones", "Decks and illustrations")}</h1>
    <p class="subtitle">${L("Elige el mazo con el que quieres leer, o crea uno propio con tus imágenes.", "Choose the deck you want to read with, or create your own with your images.")}</p>
    <div class="deck-list">
      ${allDecks().map((d) => `
        <div class="deck-item ${d.id === s.deck ? "current" : ""}">
          <div class="deck-preview">${preview.map((c) => `<img src="${cardImage(c, d.id)}" alt="">`).join("")}</div>
          <div class="deck-info">
            <h3>${esc(d.name)} ${d.year ? `<small>${esc(d.year)}</small>` : ""}</h3>
            <p class="muted">${esc(d.note || "")}</p>
            ${d.builtin ? "" : `<p class="small">${DeckStore.countImages(d.id)} / 78 ${L("imágenes cargadas", "images loaded")}</p>`}
            <div class="row">
              ${d.id === s.deck ? `<span class="pill">✓ ${L("Mazo actual", "Current deck")}</span>` : `<button class="btn btn-small" data-use="${d.id}">${L("Usar este mazo", "Use this deck")}</button>`}
              ${d.builtin ? "" : `<a class="btn btn-small" href="#/mazos/${d.id}">${L("Gestionar imágenes", "Manage images")}</a>`}
            </div>
          </div>
        </div>`).join("")}
    </div>
    <div class="panel new-deck">
      <h3>✚ ${L("Crear un mazo personalizado", "Create a custom deck")}</h3>
      <p class="muted">${L("¿Tienes otra baraja, como el <b>Tarot of the Divine</b> o el <b>English Magic Tarot</b>? Crea aquí un mazo y carga las imágenes de tus cartas (fotos o escaneos). Se guardan solo en este navegador.", "Have another deck, like the <b>Tarot of the Divine</b> or the <b>English Magic Tarot</b>? Create a deck here and load your card images (photos or scans). They are stored only in this browser.")}</p>
      <div class="row">
        <input id="new-name" type="text" list="deck-names" value="Tarot of the Divine" placeholder="${L("Nombre del mazo", "Deck name")}">
        <datalist id="deck-names"><option value="Tarot of the Divine"><option value="English Magic Tarot"></datalist>
        <select id="new-num"><option value="rws">${L("Numeración Rider-Waite (Fuerza 8, Justicia 11)", "Rider-Waite numbering (Strength 8, Justice 11)")}</option><option value="marseille">${L("Numeración Marsella (Justicia 8, Fuerza 11)", "Marseille numbering (Justice 8, Strength 11)")}</option></select>
        <button class="btn btn-gold" id="create">${L("Crear mazo", "Create deck")}</button>
      </div>
    </div>`;
  $$("[data-use]").forEach((b) => b.onclick = () => { Settings.set({ deck: b.dataset.use }); toast(L("Mazo seleccionado", "Deck selected")); renderDecks(); });
  $("#create").onclick = () => {
    const name = $("#new-name").value.trim() || L("Mi mazo", "My deck");
    const id = DeckStore.createDeck(name, $("#new-num").value);
    location.hash = "#/mazos/" + id;
  };
}

function renderDeckEditor(deckId) {
  const deck = allDecks().find((d) => d.id === deckId);
  if (!deck || deck.builtin) { location.hash = "#/mazos"; return; }
  app.innerHTML = `
    <div class="detail-nav"><a href="#/mazos" class="btn btn-small">← ${L("Mazos", "Decks")}</a></div>
    <h1 class="page-title"><input id="dname" class="title-input" value="${esc(deck.name)}"></h1>
    <p class="subtitle"><span id="count"></span> / 78 ${L("imágenes cargadas", "images loaded")}</p>
    <div class="panel">
      <h3>${L("Cargar imágenes en bloque", "Bulk image upload")}</h3>
      <p class="muted small">${L("Selecciona varias imágenes o una carpeta entera. Se reconocen nombres en español, inglés o francés:", "Select several images or a whole folder. Names in Spanish, English or French are recognised:")}
        <code>The Fool.jpg</code>, <code>00-fool.png</code>, <code>ace_of_cups.jpg</code>, <code>Queen of Swords.jpg</code>,
        <code>sota de oros.jpg</code>, <code>maj07.jpg</code>, <code>cups12.jpg</code>… ${L("Los que no se reconozcan podrás asignarlos a mano.", "Any that aren't recognised can be assigned by hand.")}</p>
      <div class="drop" id="drop">
        <p>${L("Arrastra aquí tus imágenes", "Drag your images here")}</p>
        <div class="row center">
          <label class="btn">📂 ${L("Elegir imágenes", "Choose images")}<input type="file" id="files" accept="image/*" multiple hidden></label>
          <label class="btn">🗂 ${L("Elegir carpeta", "Choose folder")}<input type="file" id="folder" webkitdirectory multiple hidden></label>
        </div>
      </div>
      <div id="report"></div>
    </div>
    <h3 class="section-title">${L("Cartas · toca una para asignar o cambiar su imagen", "Cards · tap one to assign or change its image")}</h3>
    <div class="card-grid slots" id="slots"></div>
    <div class="danger-zone">
      <button class="btn btn-danger" id="del">${L("Eliminar este mazo", "Delete this deck")}</button>
    </div>
    <input type="file" id="single" accept="image/*" hidden>`;

  const draw = () => {
    $("#count").textContent = DeckStore.countImages(deckId);
    $("#slots").innerHTML = CARDS.map((c) => {
      const has = !!DeckStore.cachedUrl(deckId, c.id);
      return `<button class="grid-card slot-card ${has ? "" : "empty"}" data-c="${c.id}">
        <img loading="lazy" src="${cardImage(c.id, deckId)}" alt=""><span>${esc(cardTitle(c, deck))}</span></button>`;
    }).join("");
  };
  let target = null;
  $("#slots").onclick = (e) => {
    const b = e.target.closest(".slot-card"); if (!b) return;
    const cid = b.dataset.c;
    const has = !!DeckStore.cachedUrl(deckId, cid);
    if (!has) { target = cid; $("#single").click(); return; }
    openModal(`<div class="center"><h3>${esc(CARD_BY_ID[cid].name)}</h3>
      <img src="${cardImage(cid, deckId)}" style="max-height:50vh;border-radius:10px"><div class="row center" style="margin-top:1rem">
      <button class="btn" id="m-change">${L("Cambiar imagen", "Change image")}</button><button class="btn btn-danger" id="m-del">${L("Quitar imagen", "Remove image")}</button></div></div>`, (el) => {
      $("#m-change", el).onclick = () => { target = cid; closeModal(); $("#single").click(); };
      $("#m-del", el).onclick = async () => { await DeckStore.removeImage(deckId, cid); closeModal(); draw(); };
    });
  };
  $("#single").onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (f && target) { await DeckStore.putImage(deckId, target, f); draw(); toast(L("Imagen asignada", "Image assigned")); }
  };

  const importFiles = async (files) => {
    files = [...files].filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    const ok = [], bad = [];
    $("#report").innerHTML = `<p class="muted">${L(`Procesando ${files.length} imágenes…`, `Processing ${files.length} images…`)}</p>`;
    for (const f of files) {
      const cid = FileMatcher.match(f.name);
      if (cid) { await DeckStore.putImage(deckId, cid, f); ok.push([f.name, cid]); } else bad.push(f);
    }
    draw();
    $("#report").innerHTML = `
      <p>✓ ${ok.length} ${L("imágenes reconocidas y asignadas.", "images recognised and assigned.")}</p>
      ${bad.length ? `<p class="warn">⚠ ${bad.length} ${L("no reconocidas. Asígnalas aquí:", "not recognised. Assign them here:")}</p>
        <div class="unmatched">${bad.map((f, i) => `
          <div class="um"><img src="${URL.createObjectURL(f)}"><small>${esc(f.name)}</small>
          <select data-u="${i}"><option value="">${L("— elegir carta —", "— choose card —")}</option>${CARDS.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join("")}</select></div>`).join("")}</div>` : ""}`;
    $$("#report select[data-u]").forEach((s) => s.onchange = async () => {
      if (!s.value) return;
      await DeckStore.putImage(deckId, s.value, bad[+s.dataset.u]);
      s.closest(".um").classList.add("done"); draw();
    });
  };
  $("#files").onchange = (e) => importFiles(e.target.files);
  $("#folder").onchange = (e) => importFiles(e.target.files);
  const drop = $("#drop");
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("over"); };
  drop.ondragleave = () => drop.classList.remove("over");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("over"); importFiles(e.dataTransfer.files); };
  $("#dname").onchange = (e) => { DeckStore.updateDeck(deckId, { name: e.target.value.trim() || L("Mi mazo", "My deck") }); toast(L("Nombre guardado", "Name saved")); };
  $("#del").onclick = async () => {
    if (!confirm(L(`¿Eliminar el mazo "${deck.name}" y todas sus imágenes?`, `Delete the deck "${deck.name}" and all its images?`))) return;
    await DeckStore.deleteDeck(deckId);
    if (Settings.get().deck === deckId) Settings.set({ deck: "rws" });
    location.hash = "#/mazos";
  };
  draw();
}

// ---------- Diario ----------
function renderJournal() {
  const list = Journal.list();
  app.innerHTML = `
    <h1 class="page-title">${L("Diario de lecturas", "Reading journal")}</h1>
    <p class="subtitle">${list.length ? L(`${list.length} lectura${list.length > 1 ? "s" : ""} guardada${list.length > 1 ? "s" : ""}`, `${list.length} saved reading${list.length > 1 ? "s" : ""}`) : L("Aún no has guardado ninguna lectura.", "You haven't saved any readings yet.")}</p>
    ${list.length ? "" : `<div class="center"><a class="btn btn-gold" href="#/lectura">✦ ${L("Hacer una tirada", "Do a reading")}</a></div>`}
    <div class="journal">
      ${list.map((e) => {
        const sp = SPREADS.find((s) => s.id === e.spreadId) || SPREADS[0];
        return `<a class="j-item" href="#/diario/${e.id}">
          <div class="j-thumbs">${e.cards.slice(0, 5).map((c) => `<img src="${cardImage(c.id, e.deckId)}" class="${c.rev ? "rev" : ""}">`).join("")}</div>
          <div><strong>${esc(sp.name)}</strong><div class="muted small">${fmtDate(e.date)} · ${esc(getDeck(e.deckId).name)}</div>
          ${e.question ? `<div class="question small">“${esc(e.question)}”</div>` : ""}</div>
        </a>`;
      }).join("")}
    </div>`;
}

function renderJournalEntry(id) {
  const e = Journal.get(id);
  if (!e) { location.hash = "#/diario"; return; }
  const sp = SPREADS.find((s) => s.id === e.spreadId) || SPREADS[0];
  const revealed = sp.positions.map(() => true);
  app.innerHTML = `
    <div class="detail-nav"><a href="#/diario" class="btn btn-small">← ${L("Diario", "Journal")}</a><button class="btn btn-small btn-danger" id="del">${L("Eliminar", "Delete")}</button></div>
    <h1 class="page-title">${esc(sp.name)}</h1>
    <p class="subtitle">${fmtDate(e.date)} · ${esc(getDeck(e.deckId).name)}</p>
    ${e.question ? `<p class="question">“${esc(e.question)}”</p>` : ""}
    <div class="board-wrap" id="board"></div>
    <div id="summary"></div>
    <div class="panel"><h3>${L("Mis notas", "My notes")}</h3><textarea id="notes" rows="4" placeholder="${L("¿Qué sentiste? ¿Se cumplió?", "How did it feel? Did it come true?")}">${esc(e.notes)}</textarea></div>
    <div class="interp-list">${interpretationList(sp, e.cards, e.deckId, revealed)}</div>`;
  const draw = () => {
    layoutSpread($("#board"), sp, e.cards, e.deckId, { revealed, maxH: 520 });
    $$(".tcard").forEach((el) => el.onclick = () => {
      const i = +el.dataset.i; showCardModal(e.cards[i].id, e.deckId, e.cards[i].rev, sp.positions[i].name, sp.positions[i].hint);
    });
  };
  const notes = readingSummary(sp, e.cards);
  $("#summary").innerHTML = notes.length ? `<div class="panel summary"><h3>${L("Lectura general", "Overall reading")}</h3>${notes.map((n) => n.startsWith("<div") ? n : `<p>${n}</p>`).join("")}</div>` : "";
  $$(".interp[data-i]").forEach((el) => el.onclick = () => {
    const i = +el.dataset.i; showCardModal(e.cards[i].id, e.deckId, e.cards[i].rev, sp.positions[i].name, sp.positions[i].hint);
  });
  $("#notes").oninput = (ev) => Journal.update(id, { notes: ev.target.value });
  $("#del").onclick = () => { if (confirm(L("¿Eliminar esta lectura?", "Delete this reading?"))) { Journal.remove(id); location.hash = "#/diario"; } };
  draw();
  window.addEventListener("resize", draw);
  cleanup = () => window.removeEventListener("resize", draw);
}

// ---------- Arranque ----------
// Si el almacenamiento tarda o no está disponible, la app arranca igualmente
let started = false;
const start = () => { if (!started) { started = true; router(); } };
setTimeout(start, 1500);
DeckStore.loadAll().then(() => { if (!started) start(); else if (!location.hash.startsWith("#/lectura")) router(); }).catch(start);
