// Tarokka · baraja de adivinación de Barovia (D&D 5e, Curse of Strahd).
// 54 cartas: baraja común (40: cuatro palos del 1 al 9 + Maestro) y baraja alta (14).
// Los textos son interpretaciones propias; las localizaciones concretas de la aventura
// las decide el DM con el libro (no se reproducen aquí).

const TK_SUITS = {
  swords: { name: L("Espadas", "Swords"), sym: "⚔", tarot: L("Espadas", "Swords"), color: "#c9d3e6",
    theme: L("la agresión, la violencia y el poder de las armas", "aggression, violence and the power of arms") },
  stars: { name: L("Estrellas", "Stars"), sym: "✶", tarot: L("Bastos", "Wands"), color: "#b9a2ff",
    theme: L("la magia arcana, el saber y el deseo de poder", "arcane magic, knowledge and the hunger for power") },
  coins: { name: L("Monedas", "Coins"), sym: "◉", tarot: L("Oros", "Pentacles"), color: "#e6c46a",
    theme: L("la riqueza, la avaricia y lo material", "wealth, greed and material things") },
  glyphs: { name: L("Glifos", "Glyphs"), sym: "⚜", tarot: L("Copas", "Cups"), color: "#8fd6c0",
    theme: L("la fe, el espíritu y la fuerza de voluntad", "faith, spirit and willpower") },
};

// [nombre ES, nombre EN, significado ES, significado EN] · índice 0 = Uno … 8 = Nueve, 9 = Maestro
const TK_COMMON = {
  swords: [
    ["Vengador", "Avenger", "La justicia buscada con el filo: alguien que no olvida una afrenta.", "Justice sought with a blade: someone who never forgets a wrong."],
    ["Paladín", "Paladin", "Un protector juramentado; la causa noble que exige sacrificio.", "A sworn protector; the noble cause that demands sacrifice."],
    ["Soldado", "Soldier", "Disciplina y obediencia; la guerra hecha rutina.", "Discipline and obedience; war made routine."],
    ["Mercenario", "Mercenary", "La lealtad que se compra y se vende al mejor postor.", "Loyalty bought and sold to the highest bidder."],
    ["Mirmidón", "Myrmidon", "Fuerza bruta al servicio de otro; un guerrero sin voluntad propia.", "Brute strength serving another; a warrior with no will of their own."],
    ["Berserker", "Berserker", "La furia desatada que no distingue amigo de enemigo.", "Unleashed fury that cannot tell friend from foe."],
    ["Encapuchado", "Hooded One", "Un rostro oculto; violencia que llega desde las sombras.", "A hidden face; violence that comes from the shadows."],
    ["Dictador", "Dictator", "El dominio impuesto por la fuerza; la tiranía.", "Rule imposed by force; tyranny."],
    ["Torturador", "Torturer", "La crueldad por placer; el dolor como herramienta.", "Cruelty for pleasure; pain as a tool."],
    ["Guerrero", "Warrior", "El combatiente supremo, el valor y la fuerza en estado puro.", "The supreme fighter, courage and strength in their purest form."],
  ],
  stars: [
    ["Transmutador", "Transmuter", "Algo que cambia de forma; un descubrimiento inesperado.", "Something that changes shape; an unexpected discovery."],
    ["Adivino", "Diviner", "El conocimiento de lo que vendrá; una verdad revelada.", "Knowledge of what is to come; a truth revealed."],
    ["Encantador", "Enchanter", "La mente sometida; un hechizo que nubla la voluntad.", "The mind enthralled; a spell that clouds the will."],
    ["Abjurador", "Abjurer", "Protección y sellos; una barrera que guarda algo.", "Protection and wards; a barrier that guards something."],
    ["Elementalista", "Elementalist", "Las fuerzas de la naturaleza desatadas: fuego, agua, tierra y aire.", "The forces of nature unleashed: fire, water, earth and air."],
    ["Evocador", "Evoker", "Poder destructivo y directo; la magia como arma.", "Direct, destructive power; magic as a weapon."],
    ["Ilusionista", "Illusionist", "Nada es lo que parece; el engaño y el disfraz.", "Nothing is as it seems; deceit and disguise."],
    ["Nigromante", "Necromancer", "El dominio sobre la muerte; los que no descansan.", "Mastery over death; those who do not rest."],
    ["Conjurador", "Conjurer", "Algo invocado desde otro lugar; un visitante inesperado.", "Something summoned from elsewhere; an unexpected visitor."],
    ["Mago", "Wizard", "El saber arcano supremo, el misterio y la magia.", "Supreme arcane knowledge, mystery and magic."],
  ],
  coins: [
    ["Espadachín", "Swashbuckler", "Audacia y encanto; quien roba al rico con una sonrisa.", "Daring and charm; one who robs the rich with a smile."],
    ["Filántropo", "Philanthropist", "La generosidad, sincera o interesada; un regalo con historia.", "Generosity, sincere or self-serving; a gift with a past."],
    ["Comerciante", "Trader", "El trueque y el trato justo; algo se intercambia.", "Barter and fair dealing; something changes hands."],
    ["Mercader", "Merchant", "Un bien raro y valioso; el precio de las cosas.", "A rare and valuable good; the price of things."],
    ["Miembro del gremio", "Guild Member", "La comunidad de oficio; la fuerza de los que se unen.", "A community of craft; the strength of those who band together."],
    ["Mendigo", "Beggar", "La pobreza y la necesidad; lo que se ha perdido.", "Poverty and need; what has been lost."],
    ["Ladrón", "Thief", "Lo que se arrebata en secreto; una pérdida o un robo.", "What is taken in secret; a loss or a theft."],
    ["Recaudador", "Tax Collector", "La corrupción del poder; una deuda que hay que pagar.", "The corruption of power; a debt that must be paid."],
    ["Avaro", "Miser", "La riqueza escondida y acaparada; el oro que no sirve a nadie.", "Hidden, hoarded wealth; gold that serves no one."],
    ["Pícaro", "Rogue", "La astucia, el sigilo y la fortuna de los audaces.", "Cunning, stealth and the fortune of the bold."],
  ],
  glyphs: [
    ["Monje", "Monk", "La serenidad y la disciplina del cuerpo y el espíritu.", "Serenity and the discipline of body and spirit."],
    ["Misionero", "Missionary", "Quien lleva la fe a tierras oscuras; la esperanza que viaja.", "One who carries faith into dark lands; hope on the road."],
    ["Sanador", "Healer", "La curación y el alivio; una herida que puede cerrarse.", "Healing and relief; a wound that can close."],
    ["Pastor", "Shepherd", "El que guía y protege al débil; el cuidado de otros.", "One who guides and protects the weak; care for others."],
    ["Druida", "Druid", "La naturaleza salvaje y antigua; el equilibrio de la tierra.", "Wild, ancient nature; the balance of the land."],
    ["Anarquista", "Anarchist", "La rebelión contra el orden; la fe que se rompe.", "Rebellion against order; faith that breaks."],
    ["Charlatán", "Charlatan", "Falsa fe y promesas vacías; un mentiroso con buenas palabras.", "False faith and empty promises; a liar with fine words."],
    ["Obispo", "Bishop", "La ambición disfrazada de devoción; poder en la jerarquía.", "Ambition dressed as devotion; power within the hierarchy."],
    ["Traidor", "Traitor", "La traición de quien juró lealtad; la fe vendida.", "Betrayal by one who swore loyalty; faith sold."],
    ["Sacerdote", "Priest", "La fe verdadera y el poder de lo divino.", "True faith and the power of the divine."],
  ],
};

// [id, nombre ES, nombre EN, símbolo, significado ES, significado EN, como aliado ES, EN, como guarida ES, EN]
const TK_HIGH = [
  ["artifact", "Artefacto", "Artifact", "⚱",
    "Un objeto de poder que guarda un secreto.", "An object of power that holds a secret.",
    "Alguien ligado a un objeto valioso o a quien lo custodia.", "Someone bound to a precious object or to its keeper.",
    "Un lugar donde se guardan reliquias y tesoros.", "A place where relics and treasures are kept."],
  ["beast", "Bestia", "Beast", "☾",
    "La naturaleza salvaje que vive dentro de nosotros; la maldición de la sangre.", "The wild nature within; a curse of the blood.",
    "Alguien que lucha contra su propia bestia interior.", "Someone fighting the beast inside them.",
    "Un lugar salvaje, de colmillos y aullidos.", "A wild place of fangs and howls."],
  ["broken", "El Quebrado", "Broken One", "⛓",
    "La derrota, la pérdida y la desesperación.", "Defeat, loss and despair.",
    "Alguien herido por la vida que aún puede levantarse.", "Someone broken by life who may still rise.",
    "Un lugar de dolor y de cosas rotas.", "A place of pain and broken things."],
  ["darklord", "Señor Oscuro", "Dark Lord", "♛",
    "El poder absoluto y corrupto; el tirano de la tierra.", "Absolute, corrupt power; the tyrant of the land.",
    "Alguien que conoce los caminos de los poderosos.", "Someone who knows the ways of the powerful.",
    "El trono del poder, el corazón de su dominio.", "The seat of power, the heart of the domain."],
  ["donjon", "Mazmorra", "Donjon", "♜",
    "El aislamiento y el encierro, en cuerpo o en mente.", "Isolation and imprisonment, of body or mind.",
    "Un prisionero, o alguien que conoce bien las celdas.", "A prisoner, or someone who knows the cells well.",
    "Una prisión, una torre, una celda olvidada.", "A prison, a tower, a forgotten cell."],
  ["executioner", "Verdugo", "Executioner", "⚖",
    "La muerte impuesta por otros; la justicia o la venganza.", "Death imposed by others; justice or vengeance.",
    "Alguien que ha condenado o ha sido condenado injustamente.", "Someone who has condemned, or been wrongly condemned.",
    "Un lugar de juicios y de castigos.", "A place of judgement and punishment."],
  ["ghost", "Fantasma", "Ghost", "☁",
    "El pasado que regresa; una deuda pendiente con los muertos.", "The past returning; a debt owed to the dead.",
    "Un espíritu atado a este mundo que busca descanso.", "A spirit bound to this world, seeking rest.",
    "Un lugar embrujado por recuerdos.", "A place haunted by memories."],
  ["horseman", "Jinete", "Horseman", "♞",
    "La muerte inevitable; el desastre que llega al galope.", "Inevitable death; disaster arriving at a gallop.",
    "Alguien que ha visto la muerte de cerca y no le teme.", "Someone who has faced death and does not fear it.",
    "Un lugar de muerte: tumbas, criptas, osarios.", "A place of death: tombs, crypts, ossuaries."],
  ["innocent", "Inocente", "Innocent", "❦",
    "La pureza y la vulnerabilidad; algo que debe protegerse.", "Purity and vulnerability; something that must be protected.",
    "Alguien puro de corazón que necesita protección.", "Someone pure of heart who needs protection.",
    "Un lugar sagrado o de recogimiento, ahora profanado.", "A sacred or sheltered place, now profaned."],
  ["marionette", "Marioneta", "Marionette", "♙",
    "La manipulación; alguien que mueve los hilos.", "Manipulation; someone pulling the strings.",
    "Un sirviente o una creación que podría cambiar de amo.", "A servant or a creation that could change masters.",
    "Un taller o un lugar lleno de títeres y engaños.", "A workshop or place full of puppets and deceits."],
  ["mists", "Brumas", "Mists", "≋",
    "Lo desconocido; el destino que no se deja ver.", "The unknown; a fate that refuses to be seen.",
    "Un extranjero, alguien que llegó a través de la niebla.", "An outsider, someone who came through the mist.",
    "Un lugar velado, a medio camino entre mundos.", "A veiled place, halfway between worlds."],
  ["raven", "Cuervo", "Raven", "⚚",
    "Un mensajero oculto; la información que llega a quien sabe escuchar.", "A hidden messenger; information that reaches those who listen.",
    "Alguien que vigila desde las sombras y sabe más de lo que dice.", "Someone who watches from the shadows and knows more than they say.",
    "Un lugar alto, desde el que todo se observa.", "A high place from which everything is watched."],
  ["seer", "Vidente", "Seer", "☉",
    "La visión interior; una verdad que solo se revela al sabio.", "Inner vision; a truth revealed only to the wise.",
    "Alguien que comprende lo que otros no ven.", "Someone who understands what others cannot see.",
    "Un lugar de estudio, de libros o de visiones.", "A place of study, of books or of visions."],
  ["tempter", "Tentador", "Tempter", "♆",
    "La tentación y la corrupción; un deseo prohibido.", "Temptation and corruption; a forbidden desire.",
    "Alguien que ha sido seducido por el mal y busca redimirse.", "Someone seduced by evil who seeks redemption.",
    "Un lugar de placeres que esconde un veneno.", "A place of pleasures that hides a poison."],
];

const TK_ORDINAL = [L("Uno", "One"), L("Dos", "Two"), L("Tres", "Three"), L("Cuatro", "Four"), L("Cinco", "Five"),
  L("Seis", "Six"), L("Siete", "Seven"), L("Ocho", "Eight"), L("Nueve", "Nine"), L("Maestro", "Master")];

const TAROKKA = (() => {
  const cards = [];
  Object.entries(TK_COMMON).forEach(([suit, list]) => list.forEach((c, i) => {
    const s = TK_SUITS[suit];
    cards.push({
      id: "tk-" + suit + (i + 1), deck: "common", suit, rank: i + 1, sym: s.sym, color: s.color,
      name: L(c[0], c[1]),
      label: i === 9 ? L(`Maestro de ${s.name}`, `Master of ${s.name}`) : L(`${TK_ORDINAL[i]} de ${s.name}`, `${TK_ORDINAL[i]} of ${s.name}`),
      meaning: L(c[2], c[3]),
    });
  }));
  TK_HIGH.forEach((h) => cards.push({
    id: "tk-" + h[0], deck: "high", sym: h[3], color: "#e8a0a0",
    name: L(h[1], h[2]), label: L("Baraja alta", "High deck"),
    meaning: L(h[4], h[5]), ally: L(h[6], h[7]), lair: L(h[8], h[9]),
  }));
  return cards;
})();
const TK_BY_ID = Object.fromEntries(TAROKKA.map((c) => [c.id, c]));

// Lectura de Madame Eva: 3 cartas de la baraja común y 2 de la alta, en forma de cruz.
// x/y en anchos/altos de carta. Orden de revelado: 1 izquierda, 2 arriba, 3 derecha, 4 abajo, 5 centro.
const TK_POSITIONS = [
  { deck: "common", x: 0, y: 1, name: L("La historia", "The history"), item: L("Tomo de Strahd", "Tome of Strahd"),
    hint: L("Un saber antiguo que revela la verdadera naturaleza del enemigo.", "Ancient knowledge that reveals the true nature of the enemy.") },
  { deck: "common", x: 1, y: 0, name: L("La protección", "The protection"), item: L("Símbolo Sagrado de Ravenkind", "Holy Symbol of Ravenkind"),
    hint: L("Un símbolo de esperanza y luz contra los no muertos.", "A symbol of hope and light against the undead.") },
  { deck: "common", x: 2, y: 1, name: L("El poder", "The power"), item: L("Espada Solar", "Sunsword"),
    hint: L("Un arma de luz capaz de herir a la oscuridad.", "A weapon of light able to wound the darkness.") },
  { deck: "high", x: 1, y: 2, name: L("El aliado", "The ally"), item: L("Enemigo de Strahd", "Strahd's enemy"),
    hint: L("Quien os ayudará en la lucha contra el señor oscuro.", "The one who will help you in the fight against the dark lord.") },
  { deck: "high", x: 1, y: 1, name: L("El enemigo", "The enemy"), item: L("Dónde aguarda Strahd", "Where Strahd waits"),
    hint: L("El lugar donde el señor oscuro os espera para el enfrentamiento final.", "The place where the dark lord awaits you for the final battle.") },
];

// Texto de la carta según la posición que ocupa
function tkReading(card, pos) {
  if (pos.deck === "high") return pos === TK_POSITIONS[3] ? card.ally : card.lair;
  return card.meaning;
}

// Carta dibujada en HTML (no hay imágenes de la Tarokka)
function tkCardFace(card) {
  const big = card.deck === "high";
  const num = big ? "" : card.rank === 10 ? "M" : card.rank;
  return `<div class="tk-face ${big ? "high" : ""}" style="--tk:${card.color}">
    <span class="tk-num">${num}</span>
    <span class="tk-sym">${card.sym}</span>
    <span class="tk-name">${esc(card.name)}</span>
    <span class="tk-sub">${esc(big ? L("Baraja alta", "High deck") : TK_SUITS[card.suit].name)}</span>
  </div>`;
}

function showTarokkaModal(cardId, posIndex) {
  const c = TK_BY_ID[cardId];
  const pos = posIndex != null ? TK_POSITIONS[posIndex] : null;
  openModal(`
    <div class="card-modal">
      <div class="cm-img tk-modal-card">${tkCardFace(c)}</div>
      <div class="cm-text">
        ${pos ? `<div class="pos-tag">${posIndex + 1} · ${esc(pos.name)} · ${esc(pos.item)}</div>` : ""}
        <h2>${esc(c.name)}</h2>
        <p class="muted small">${esc(c.label)}${c.suit ? " · " + L("equivale a", "corresponds to") + " " + TK_SUITS[c.suit].tarot : ""}</p>
        <p>${esc(c.meaning)}</p>
        ${c.deck === "high" ? `
          <h4 class="tk-h">${L("Como aliado", "As an ally")}</h4><p>${esc(c.ally)}</p>
          <h4 class="tk-h">${L("Como lugar del enfrentamiento", "As the place of confrontation")}</h4><p>${esc(c.lair)}</p>`
        : `<p class="muted small">${L("Palo de", "Suit of")} ${TK_SUITS[c.suit].name}: ${TK_SUITS[c.suit].theme}.</p>`}
        ${pos ? `<p class="muted small">${esc(pos.hint)}</p>` : ""}
      </div>
    </div>`);
}

// ---------- Pantalla ----------
const TkStore = {
  get() { try { return JSON.parse(localStorage.getItem("arcanum.tarokka")); } catch { return null; } },
  set(v) { localStorage.setItem("arcanum.tarokka", JSON.stringify(v)); },
};

function tkDraw() {
  const common = shuffle(TAROKKA.filter((c) => c.deck === "common"));
  const high = shuffle(TAROKKA.filter((c) => c.deck === "high"));
  return { cards: TK_POSITIONS.map((p) => (p.deck === "common" ? common.pop() : high.pop()).id), revealed: TK_POSITIONS.map(() => false), date: Date.now() };
}

function renderTarokka() {
  let st = TkStore.get();
  if (!st || !Array.isArray(st.cards) || st.cards.length !== 5 || !st.cards.every((id) => TK_BY_ID[id])) st = null;

  app.innerHTML = `
    <h1 class="page-title">☾ ${L("Lectura de la Tarokka", "Tarokka Reading")}</h1>
    <p class="subtitle">${L("La baraja de los vistani de Barovia (D&D · <i>Curse of Strahd</i>). Tres cartas de la baraja común revelan dónde aguardan los tesoros; dos de la baraja alta, el aliado y el lugar del enfrentamiento final.", "The Vistani deck of Barovia (D&D · <i>Curse of Strahd</i>). Three cards from the common deck reveal where the treasures lie; two from the high deck, the ally and the place of the final battle.")}</p>
    <div class="center actions" style="margin-top:1rem">
      <button class="btn btn-gold" id="tk-new">✦ ${L("Barajar y repartir", "Shuffle and deal")}</button>
      <button class="btn hidden" id="tk-next">☾ ${L("Revelar la siguiente", "Reveal the next")}</button>
      <button class="btn hidden" id="tk-copy">⧉ ${L("Copiar lectura", "Copy reading")}</button>
    </div>
    <div class="board-wrap" id="tk-board"></div>
    <div id="tk-interp" class="interp-list"></div>
    <details class="panel tk-dm">
      <summary>${L("Herramientas del DM · fijar cartas a mano", "DM tools · set cards by hand")}</summary>
      <p class="muted small">${L("Si quieres una lectura concreta, elige aquí cada carta. Consulta el libro de la aventura para saber qué localización corresponde a cada carta.", "If you want a specific reading, choose each card here. Check the adventure book for the location each card points to.")}</p>
      <div class="tk-selects" id="tk-selects"></div>
    </details>
    <h3 class="section-title">${L("Las 54 cartas de la Tarokka", "The 54 Tarokka cards")}</h3>
    <p class="muted small">${L("Equivalencias con el tarot", "Tarot equivalents")}: ${Object.values(TK_SUITS).map((s) => `${s.sym} ${s.name} ≈ ${s.tarot}`).join(" · ")} · ${L("Baraja alta ≈ Arcanos Mayores", "High deck ≈ Major Arcana")}.</p>
    <div class="tk-grid" id="tk-all">${TAROKKA.map((c) => `<button class="tk-mini" data-c="${c.id}" title="${esc(c.label)}">${tkCardFace(c)}</button>`).join("")}</div>`;

  $("#tk-all").onclick = (e) => { const b = e.target.closest(".tk-mini"); if (b) showTarokkaModal(b.dataset.c); };

  const board = $("#tk-board");
  const draw = () => {
    if (!st) { board.innerHTML = `<p class="muted center">${L("Concéntrate y pulsa «Barajar y repartir». Madame Eva revela las cartas una a una.", "Focus and press “Shuffle and deal”. Madame Eva reveals the cards one by one.")}</p>`; board.style.height = ""; return; }
    const ratio = 1.6;
    const W = board.clientWidth || 600;
    const cw = Math.min(150, (W - 20) / 3.3, (Math.max(420, window.innerHeight - 220)) / (3 * ratio + 0.6));
    const ch = cw * ratio, gx = cw * 1.15, gy = ch * 1.08;
    board.style.height = (2 * gy + ch + 34) + "px";
    board.innerHTML = `<div class="board" style="width:${2 * gx + cw}px;height:${2 * gy + ch + 34}px">` + TK_POSITIONS.map((p, i) => `
      <div class="tcard ${st.revealed[i] ? "flipped" : ""}" data-i="${i}" style="left:${p.x * gx}px;top:${p.y * gy}px;width:${cw}px;height:${ch}px;--rot:0deg">
        <div class="tcard-inner">
          <div class="face back"><div class="back-card tk-back ${p.deck}"></div></div>
          <div class="face front">${tkCardFace(TK_BY_ID[st.cards[i]])}</div>
        </div>
        <span class="badge">${i + 1}</span>
      </div>`).join("") + "</div>";
    $$(".tcard", board).forEach((el) => el.onclick = () => onCard(+el.dataset.i));
  };
  const nextIndex = () => (st ? st.revealed.indexOf(false) : -1);
  const refresh = () => {
    $("#tk-next").classList.toggle("hidden", !st || nextIndex() === -1);
    $("#tk-copy").classList.toggle("hidden", !st || nextIndex() !== -1);
    $("#tk-interp").innerHTML = !st ? "" : TK_POSITIONS.map((p, i) => {
      const c = TK_BY_ID[st.cards[i]];
      if (!st.revealed[i]) return `<div class="interp locked"><span class="num">${i + 1}</span><div><h4>${esc(p.name)} <small class="muted">· ${esc(p.item)}</small></h4><p class="muted">${L("Carta sin revelar", "Card not revealed")} · ${esc(p.hint)}</p></div></div>`;
      return `<div class="interp" data-i="${i}"><span class="num">${i + 1}</span>
        <div class="tk-thumb">${tkCardFace(c)}</div>
        <div><h4>${esc(p.name)} <small class="muted">· ${esc(p.item)}</small></h4>
          <div class="ititle">${esc(c.name)} <small class="muted">· ${esc(c.label)}</small></div>
          <p>${esc(tkReading(c, p))}</p>
          <p class="muted small">${esc(p.hint)}</p></div></div>`;
    }).join("");
    $$("#tk-interp .interp[data-i]").forEach((el) => el.onclick = () => showTarokkaModal(st.cards[+el.dataset.i], +el.dataset.i));
    $("#tk-selects").innerHTML = TK_POSITIONS.map((p, i) => `
      <label>${i + 1}. ${esc(p.name)} · ${esc(p.item)}
        <select data-i="${i}">${TAROKKA.filter((c) => c.deck === p.deck).map((c) =>
          `<option value="${c.id}" ${st && st.cards[i] === c.id ? "selected" : ""} ${st && st.cards.includes(c.id) && st.cards[i] !== c.id ? "disabled" : ""}>${esc(c.deck === "high" ? c.name : `${c.label} · ${c.name}`)}</option>`).join("")}
        </select></label>`).join("");
    $$("#tk-selects select").forEach((s) => s.onchange = () => {
      if (!st) st = tkDraw();
      st.cards[+s.dataset.i] = s.value;
      TkStore.set(st); draw(); refresh();
    });
  };
  const reveal = (i) => {
    st.revealed[i] = true; TkStore.set(st);
    $(`.tcard[data-i="${i}"]`, board).classList.add("flipped");
    refresh();
  };
  const onCard = (i) => { if (!st.revealed[i]) reveal(i); else showTarokkaModal(st.cards[i], i); };

  $("#tk-new").onclick = () => { st = tkDraw(); TkStore.set(st); draw(); refresh(); };
  $("#tk-next").onclick = () => { const i = nextIndex(); if (i !== -1) reveal(i); };
  $("#tk-copy").onclick = async () => {
    const txt = [L("Lectura de la Tarokka", "Tarokka Reading")].concat(TK_POSITIONS.map((p, i) => {
      const c = TK_BY_ID[st.cards[i]];
      return `${i + 1}. ${p.name} (${p.item}): ${c.name}${c.deck === "common" ? " — " + c.label : ""}. ${tkReading(c, p)}`;
    })).join("\n");
    try { await navigator.clipboard.writeText(txt); toast(L("Lectura copiada", "Reading copied")); }
    catch { toast(L("No se pudo copiar", "Could not copy")); }
  };

  draw(); refresh();
  const onResize = () => draw();
  window.addEventListener("resize", onResize);
  cleanup = () => window.removeEventListener("resize", onResize);
}
