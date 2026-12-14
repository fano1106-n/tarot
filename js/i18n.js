// Idioma de la interfaz (es / en). Se guarda en el navegador.
const LANG = (() => {
  try { return localStorage.getItem("arcanum.lang") === "en" ? "en" : "es"; } catch { return "es"; }
})();

// L("texto en español", "English text") -> devuelve el del idioma activo
function L(es, en) { return LANG === "en" ? en : es; }

function setLang(lang) {
  try { localStorage.setItem("arcanum.lang", lang); } catch {}
  location.reload();
}

// Textos estáticos de index.html
document.addEventListener("DOMContentLoaded", () => {
  document.documentElement.lang = LANG;
  document.title = L("Arcanum · Lectura de Tarot", "Arcanum · Tarot Reading");
  const nav = { home: ["Inicio", "Home"], lectura: ["Tirada", "Reading"], biblioteca: ["Cartas", "Cards"], nacimiento: ["Nacimiento", "Birth card"], tarokka: ["Tarokka", "Tarokka"], mazos: ["Mazos", "Decks"], diario: ["Diario", "Journal"] };
  document.querySelectorAll(".nav a[data-route]").forEach((a) => { const t = nav[a.dataset.route]; if (t) a.textContent = L(...t); });
  const x = document.querySelector(".modal-x"); if (x) x.setAttribute("aria-label", L("Cerrar", "Close"));
  const btn = document.getElementById("lang-btn");
  if (btn) {
    btn.textContent = LANG === "en" ? "ES" : "EN";
    btn.title = L("Switch to English", "Cambiar a español");
    btn.onclick = () => setLang(LANG === "en" ? "es" : "en");
  }
});
