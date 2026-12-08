// Mazos incluidos + mazos personalizados (imágenes propias guardadas en el navegador).

const BUILTIN_DECKS = [
  {
    id: "rws", name: "Rider-Waite-Smith", year: "1909",
    note: L("Ilustraciones de Pamela Colman Smith. Dominio público.", "Illustrations by Pamela Colman Smith. Public domain."),
    numbering: "rws", builtin: true, path: "assets/decks/rws/", ratio: 1.73,
  },
  {
    id: "dodal", name: "Marsella · Jean Dodal", year: "1701",
    note: L("Tarot de Marsella tradicional de Lyon. Dominio público.", "Traditional Tarot de Marseille from Lyon. Public domain."),
    numbering: "marseille", builtin: true, path: "assets/decks/dodal/", ratio: 1.84,
  },
  {
    id: "bendov", name: "Marsella · CBD (Ben-Dov)", year: "2009",
    note: L("Restauración del Conver por Yoav Ben-Dov. Licencia CC BY 3.0.", "Restoration of the Conver deck by Yoav Ben-Dov. CC BY 3.0 licence."),
    numbering: "marseille", builtin: true, path: "assets/decks/bendov/", ratio: 1.94,
  },
];

// ---------- Almacenamiento de mazos personalizados ----------
const DeckStore = (() => {
  const LS_KEY = "arcanum.customDecks";
  const urlCache = {}; // "deck/card" -> objectURL
  let dbPromise = null;

  function db() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open("arcanum", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("images");
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    return dbPromise;
  }
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((resolve, reject) => {
      const t = d.transaction("images", mode);
      const store = t.objectStore("images");
      const out = fn(store);
      t.oncomplete = () => resolve(out && out.result !== undefined ? out.result : out);
      t.onerror = () => reject(t.error);
    });
  }

  function listCustom() {
    try { return JSON.parse(localStorage.getItem(LS_KEY)) || []; } catch { return []; }
  }
  function saveCustom(list) { localStorage.setItem(LS_KEY, JSON.stringify(list)); }

  function createDeck(name, numbering = "rws") {
    const list = listCustom();
    const id = "custom-" + Date.now().toString(36);
    list.push({ id, name, numbering, note: "Mazo personalizado con tus propias imágenes.", year: "" });
    saveCustom(list);
    return id;
  }
  function updateDeck(id, patch) {
    const list = listCustom().map((d) => (d.id === id ? { ...d, ...patch } : d));
    saveCustom(list);
  }
  async function deleteDeck(id) {
    saveCustom(listCustom().filter((d) => d.id !== id));
    await tx("readwrite", (s) => {
      CARDS.forEach((c) => s.delete(id + "/" + c.id));
      s.delete(id + "/back");
    });
    Object.keys(urlCache).forEach((k) => {
      if (k.startsWith(id + "/")) { URL.revokeObjectURL(urlCache[k]); delete urlCache[k]; }
    });
  }

  async function resize(file, max = 700) {
    try {
      const bmp = await createImageBitmap(file);
      const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
      c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
      return await new Promise((r) => c.toBlob(r, "image/jpeg", 0.9));
    } catch { return file; }
  }

  async function putImage(deckId, cardId, file) {
    const blob = await resize(file);
    const key = deckId + "/" + cardId;
    await tx("readwrite", (s) => s.put(blob, key));
    if (urlCache[key]) URL.revokeObjectURL(urlCache[key]);
    urlCache[key] = URL.createObjectURL(blob);
  }
  async function removeImage(deckId, cardId) {
    const key = deckId + "/" + cardId;
    await tx("readwrite", (s) => s.delete(key));
    if (urlCache[key]) { URL.revokeObjectURL(urlCache[key]); delete urlCache[key]; }
  }

  // Carga en memoria todas las imágenes personalizadas (para render síncrono)
  async function loadAll() {
    const d = await db();
    return new Promise((resolve) => {
      const t = d.transaction("images", "readonly");
      const req = t.objectStore("images").openCursor();
      req.onsuccess = () => {
        const cur = req.result;
        if (cur) {
          if (!urlCache[cur.key]) urlCache[cur.key] = URL.createObjectURL(cur.value);
          cur.continue();
        } else resolve();
      };
      req.onerror = () => resolve();
    });
  }

  function cachedUrl(deckId, cardId) { return urlCache[deckId + "/" + cardId] || null; }
  function countImages(deckId) { return CARDS.filter((c) => urlCache[deckId + "/" + c.id]).length; }

  return { listCustom, createDeck, updateDeck, deleteDeck, putImage, removeImage, loadAll, cachedUrl, countImages };
})();

function allDecks() {
  return [...BUILTIN_DECKS, ...DeckStore.listCustom().map((d) => ({ ...d, builtin: false,
    note: d.note === "Mazo personalizado con tus propias imágenes." ? L(d.note, "Custom deck with your own images.") : d.note }))];
}
function getDeck(id) { return allDecks().find((d) => d.id === id) || BUILTIN_DECKS[0]; }

// Imagen de reserva generada (SVG) cuando un mazo personalizado no tiene la carta
function placeholderImage(card, deck, missingFile = false) {
  const isMaj = card.arcana === "major";
  const color = isMaj ? "#c9a24a" : SUITS[card.suit].color;
  const sym = isMaj ? "✦" : { wands: "🜂", cups: "🜄", swords: "🜁", pentacles: "🜃" }[card.suit];
  const num = isMaj ? cardNumberLabel(card, deck) : RANKS[card.rank - 1];
  const name = card.name.replace(/&/g, "&amp;");
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 520'>
  <defs><linearGradient id='g' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#1d1640'/><stop offset='1' stop-color='#0b0a1d'/></linearGradient></defs>
  <rect width='300' height='520' rx='18' fill='url(#g)'/>
  <rect x='12' y='12' width='276' height='496' rx='12' fill='none' stroke='${color}' stroke-width='3'/>
  <rect x='22' y='22' width='256' height='476' rx='8' fill='none' stroke='${color}' stroke-opacity='.4'/>
  <text x='150' y='70' fill='${color}' font-family='Georgia' font-size='30' text-anchor='middle'>${num}</text>
  <circle cx='150' cy='255' r='80' fill='none' stroke='${color}' stroke-opacity='.6' stroke-width='2'/>
  <text x='150' y='285' fill='${color}' font-family='Georgia' font-size='90' text-anchor='middle'>${sym}</text>
  <text x='150' y='450' fill='#f1e6c8' font-family='Georgia' font-size='24' text-anchor='middle'>${name}</text>
  <text x='150' y='480' fill='${color}' fill-opacity='.7' font-family='Georgia' font-size='13' text-anchor='middle'>${missingFile ? L("imagen no disponible", "image not available") : L("sin imagen · añádela en Mazos", "no image · add it in Decks")}</text>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// Si falla la imagen de un mazo incluido (archivo ausente o dañado), se muestra la carta generada
document.addEventListener("error", (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || img.dataset.fallback) return;
  const m = (img.getAttribute("src") || "").match(/assets\/decks\/([\w-]+)\/(\w+)\.jpg$/);
  if (!m || !CARD_BY_ID[m[2]]) return;
  img.dataset.fallback = "1";
  img.src = placeholderImage(CARD_BY_ID[m[2]], getDeck(m[1]), true);
}, true);

function cardImage(cardId, deckId) {
  const deck = getDeck(deckId);
  const card = CARD_BY_ID[cardId];
  if (deck.builtin) return deck.path + cardId + ".jpg";
  return DeckStore.cachedUrl(deck.id, cardId) || placeholderImage(card, deck);
}

// Numeración: en Marsella Justicia es VIII y Fuerza XI
function cardNumberLabel(card, deck) {
  if (card.arcana !== "major") return "";
  let n = card.number;
  if (deck && deck.numbering === "marseille") { if (n === 8) n = 11; else if (n === 11) n = 8; }
  return ROMAN[n];
}
function cardDisplayName(card, deck) {
  return card.name;
}

// ---------- Reconocer cartas por nombre de archivo ----------
const FileMatcher = (() => {
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/\.[a-z0-9]+$/, "").replace(/[_\-.]+/g, " ").replace(/\s+/g, " ").trim();

  const SUIT_WORDS = {
    wands: ["wands", "wand", "rods", "rod", "staves", "staffs", "staff", "batons", "baton", "bastos", "basto", "clubs", "sceptres"],
    cups: ["cups", "cup", "chalices", "chalice", "copas", "copa", "coupes", "coupe", "hearts", "grails"],
    swords: ["swords", "sword", "espadas", "espada", "epees", "epee", "blades", "spades"],
    pentacles: ["pentacles", "pentacle", "pents", "coins", "coin", "disks", "discs", "disk", "oros", "oro", "deniers", "denier", "diamonds", "stones"],
  };
  const RANK_WORDS = [
    [1, ["ace", "as", "one", "uno", "i"]], [2, ["two", "dos", "deux", "ii"]], [3, ["three", "tres", "trois", "iii"]],
    [4, ["four", "cuatro", "quatre", "iv"]], [5, ["five", "cinco", "cinq", "v"]], [6, ["six", "seis", "vi"]],
    [7, ["seven", "siete", "sept", "vii"]], [8, ["eight", "ocho", "huit", "viii"]], [9, ["nine", "nueve", "neuf", "ix"]],
    [10, ["ten", "diez", "dix", "x"]], [11, ["page", "sota", "knave", "valet", "princess", "jack", "daughter"]],
    [12, ["knight", "caballero", "caballo", "cavalier", "prince", "son"]], [13, ["queen", "reina", "reine", "mother"]],
    [14, ["king", "rey", "roi", "father"]],
  ];
  const MAJOR_WORDS = [
    [0, ["fool", "loco", "mat", "le mat"]], [1, ["magician", "magus", "juggler", "mago", "bateleur"]],
    [2, ["high priestess", "priestess", "popess", "sacerdotisa", "papesse", "papisa"]],
    [3, ["empress", "emperatriz", "imperatrice"]], [4, ["emperor", "emperador", "empereur"]],
    [5, ["hierophant", "pope", "sumo sacerdote", "papa", "pape", "hierofante"]],
    [6, ["lovers", "enamorados", "amoureux", "lover"]], [7, ["chariot", "carro"]],
    [8, ["strength", "fortitude", "fuerza", "force", "lust"]], [9, ["hermit", "ermitano", "hermite"]],
    [10, ["wheel of fortune", "wheel", "rueda", "fortune", "roue"]], [11, ["justice", "justicia", "adjustment"]],
    [12, ["hanged man", "hanged", "colgado", "pendu"]], [13, ["death", "muerte", "mort", "arcane sans nom"]],
    [14, ["temperance", "templanza", "art"]], [15, ["devil", "diablo", "diable"]],
    [16, ["tower", "torre", "maison dieu", "maison"]], [17, ["star", "estrella", "etoile"]],
    [18, ["moon", "luna", "lune"]], [19, ["sun", "sol", "soleil"]], [20, ["judgement", "judgment", "juicio", "jugement", "aeon"]],
    [21, ["world", "mundo", "monde", "universe"]],
  ];
  const has = (text, w) => new RegExp("(^| )" + w + "( |$)").test(text);
  const pad = (n) => String(n).padStart(2, "0");
  const ORDER = CARDS.map((c) => c.id);

  function match(filename) {
    const t = norm(filename);
    const direct = t.replace(/ /g, "").match(/^(maj|wands|cups|swords|pentacles)(\d{2})$/);
    if (direct && CARD_BY_ID[direct[1] + direct[2]]) return direct[1] + direct[2];

    // Menores
    for (const [suit, words] of Object.entries(SUIT_WORDS)) {
      if (words.some((w) => has(t, w))) {
        const rest = words.reduce((acc, w) => acc.replace(new RegExp("(^| )" + w + "( |$)", "g"), " "), t);
        for (const [rank, rw] of RANK_WORDS) if (rank > 10 && rw.some((w) => has(rest, w))) return suit + pad(rank);
        const nums = (rest.match(/\d+/g) || []).map(Number).filter((n) => n >= 1 && n <= 14);
        if (nums.length) return suit + pad(nums[nums.length - 1]);
        for (const [rank, rw] of RANK_WORDS) if (rw.some((w) => has(rest, w))) return suit + pad(rank);
      }
    }
    // Mayores por nombre (frases largas primero)
    const flat = MAJOR_WORDS.flatMap(([n, ws]) => ws.map((w) => [n, w])).sort((a, b) => b[1].length - a[1].length);
    for (const [n, w] of flat) if (w.length > 3 && has(t, w)) return "maj" + pad(n);
    for (const [n, w] of flat) if (w.length <= 3 && has(t, w) && w !== "art") return "maj" + pad(n);
    // Solo número: 0-77 en orden del mazo
    const only = t.match(/^(\d{1,2})$/);
    if (only && +only[1] < 78) return ORDER[+only[1]];
    const lead = t.match(/^(\d{1,2}) /);
    if (lead && +lead[1] <= 21) return "maj" + pad(+lead[1]);
    return null;
  }
  return { match };
})();
