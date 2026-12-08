// Tiradas disponibles. x en anchos de carta, y en altos de carta. rot = rotación en grados.
// Los textos usan L(español, inglés) según el idioma activo (ver i18n.js).
const SPREADS = [
  {
    id: "dia", name: L("Carta del día", "Card of the day"), icon: "☀", count: 1,
    desc: L("Una sola carta para orientar tu jornada.", "A single card to guide your day."),
    positions: [{ name: L("Mensaje del día", "Message of the day"), hint: L("La energía que te acompaña hoy.", "The energy that accompanies you today."), x: 0, y: 0 }],
  },
  {
    id: "sino", name: L("Sí o No", "Yes or No"), icon: "⚖", count: 1,
    desc: L("Respuesta directa: al derecho tiende al sí, al revés tiende al no.", "A direct answer: upright leans yes, reversed leans no."),
    positions: [{ name: L("Respuesta", "Answer"), hint: L("Al derecho = sí · Al revés = no.", "Upright = yes · Reversed = no."), x: 0, y: 0 }],
    yesNo: true,
  },
  {
    id: "tres", name: L("Pasado · Presente · Futuro", "Past · Present · Future"), icon: "⌛", count: 3,
    desc: L("La tirada clásica para ver la evolución de una situación.", "The classic spread to see how a situation evolves."),
    positions: [
      { name: L("Pasado", "Past"), hint: L("Lo que dio origen a la situación.", "What gave rise to the situation."), x: 0, y: 0 },
      { name: L("Presente", "Present"), hint: L("Dónde estás ahora.", "Where you are now."), x: 1.25, y: 0 },
      { name: L("Futuro", "Future"), hint: L("Hacia dónde se encamina.", "Where it is heading."), x: 2.5, y: 0 },
    ],
  },
  {
    id: "consejo", name: L("Situación · Obstáculo · Consejo", "Situation · Obstacle · Advice"), icon: "✧", count: 3,
    desc: L("Para entender un problema y saber cómo actuar.", "To understand a problem and know how to act."),
    positions: [
      { name: L("Situación", "Situation"), hint: L("El estado actual del asunto.", "The current state of the matter."), x: 0, y: 0 },
      { name: L("Obstáculo", "Obstacle"), hint: L("Lo que bloquea o dificulta.", "What blocks or hinders."), x: 1.25, y: 0 },
      { name: L("Consejo", "Advice"), hint: L("La actitud recomendada.", "The recommended attitude."), x: 2.5, y: 0 },
    ],
  },
  {
    id: "amor", name: L("Tirada del amor", "Love spread"), icon: "♥", count: 5,
    desc: L("Explora una relación: ambos lados, el vínculo y su evolución.", "Explore a relationship: both sides, the bond and how it evolves."),
    positions: [
      { name: L("Tú", "You"), hint: L("Lo que sientes y aportas.", "What you feel and bring."), x: 0, y: 1.25 },
      { name: L("La otra persona", "The other person"), hint: L("Lo que siente y aporta.", "What they feel and bring."), x: 2.5, y: 1.25 },
      { name: L("La relación", "The relationship"), hint: L("El vínculo que os une.", "The bond between you."), x: 1.25, y: 0 },
      { name: L("Obstáculo", "Obstacle"), hint: L("Lo que dificulta la relación.", "What makes the relationship difficult."), x: 1.25, y: 1.25 },
      { name: L("Futuro", "Future"), hint: L("Hacia dónde evoluciona.", "Where it is heading."), x: 1.25, y: 2.5 },
    ],
  },
  {
    id: "cruz", name: L("Cruz Celta", "Celtic Cross"), icon: "✠", count: 10,
    desc: L("La tirada más completa: diez posiciones para un análisis profundo.", "The most complete spread: ten positions for an in-depth analysis."),
    positions: [
      { name: L("Situación actual", "Present situation"), hint: L("El corazón del asunto.", "The heart of the matter."), x: 1.25, y: 1.65 },
      { name: L("Desafío", "Challenge"), hint: L("Lo que se cruza en tu camino.", "What crosses your path."), x: 1.25, y: 1.65, rot: 90 },
      { name: L("Base", "Foundation"), hint: L("El origen, lo inconsciente.", "The root, the unconscious."), x: 1.25, y: 2.8 },
      { name: L("Pasado reciente", "Recent past"), hint: L("Lo que está quedando atrás.", "What is being left behind."), x: 0, y: 1.65 },
      { name: L("Lo consciente", "Conscious goals"), hint: L("Tus metas e ideales.", "Your goals and ideals."), x: 1.25, y: 0.5 },
      { name: L("Futuro próximo", "Near future"), hint: L("Lo que está por llegar.", "What is about to come."), x: 2.5, y: 1.65 },
      { name: L("Tú mismo", "Yourself"), hint: L("Tu actitud ante la situación.", "Your attitude toward the situation."), x: 3.9, y: 3.3 },
      { name: L("Entorno", "Environment"), hint: L("Las personas e influencias externas.", "People and external influences."), x: 3.9, y: 2.2 },
      { name: L("Esperanzas y miedos", "Hopes and fears"), hint: L("Lo que deseas o temes.", "What you wish for or fear."), x: 3.9, y: 1.1 },
      { name: L("Resultado", "Outcome"), hint: L("El desenlace probable.", "The likely outcome."), x: 3.9, y: 0 },
    ],
  },
];
