// TODO (Tom): Nummern eintragen, nur Ziffern mit Landesvorwahl, also 49 und dann die Nummer ohne führende 0.
// Sobald sie drinstehen, erscheinen die Anruf-Knöpfe und WhatsApp öffnet direkt den Chat mit Tom.
const KONTAKT = { telefon: "", whatsapp: "" };

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];

/* Anrufen nur zeigen, wenn eine Nummer da ist */
if (KONTAKT.telefon) {
  $$("[data-tel]").forEach((a) => (a.href = "tel:+" + KONTAKT.telefon));
  $$("[data-tel-block]").forEach((e) => (e.hidden = false));
  $$("[data-ersatz]").forEach((e) => (e.hidden = true));
}
if (KONTAKT.whatsapp) $("#k-hinweis").hidden = true;

/* Live-Vorschau im Handy */
const BRANCHEN = {
  werkstatt: { muster: "Werkstatt Muster", titel: "Ihre Kfz-Werkstatt in", liste: ["Inspektion", "Reifenwechsel", "Bremsen"] },
  nagelstudio: { muster: "Nagelstudio Muster", titel: "Schöne Nägel in", liste: ["Neumodellage", "Auffüllen", "Maniküre"] },
  friseur: { muster: "Salon Muster", titel: "Ihr Friseur in", liste: ["Schnitt", "Farbe", "Styling"] },
  handwerk: { muster: "Muster Handwerk", titel: "Ihr Handwerker in", liste: ["Renovierung", "Montage", "Reparatur"] },
  praxis: { muster: "Praxis Muster", titel: "Ihre Praxis in", liste: ["Sprechzeiten", "Leistungen", "Termin anfragen"] },
};
const pName = $("#p-name");
const pOrt = $("#p-ort");
let branche = "werkstatt";

function zeichne() {
  const b = BRANCHEN[branche];
  $("#s-name").textContent = pName.value.trim() || b.muster;
  $("#s-h").textContent = b.titel + " " + (pOrt.value.trim() || "Darmstadt");
  $("#s-liste").replaceChildren(...b.liste.map((t) => Object.assign(document.createElement("li"), { textContent: t })));
  pName.placeholder = b.muster;
  $("#schirm").dataset.b = branche;
  $$(".s-bild img").forEach((i) => i.classList.toggle("an", i.dataset.b === branche));
  $$(".chips button").forEach((c) => c.setAttribute("aria-pressed", c.dataset.b === branche));
}
$$(".chips button").forEach((c) => c.addEventListener("click", () => { branche = c.dataset.b; zeichne(); }));

/* Eingaben aus der Vorschau gleich ins Anfrageformular übernehmen */
const kBetrieb = $("#k-betrieb");
const kOrt = $("#k-ort");
[[pName, kBetrieb], [pOrt, kOrt]].forEach(([von, nach]) =>
  von.addEventListener("input", () => { nach.value = von.value; zeichne(); }));
$("#probe").addEventListener("submit", (e) => { e.preventDefault(); $("#kontakt").scrollIntoView(); });
zeichne();

/* Paket aus der Preisliste übernehmen */
$$("[data-paket]").forEach((a) => a.addEventListener("click", () => { $("#k-paket").value = a.dataset.paket; }));

/* Anfrage als WhatsApp-Nachricht */
function pruefe(feld) {
  const leer = !feld.value.trim();
  feld.setAttribute("aria-invalid", leer);
  document.getElementById(feld.getAttribute("aria-describedby")).hidden = !leer;
  return !leer;
}
[kBetrieb, kOrt].forEach((f) => f.addEventListener("input", () => f.hasAttribute("aria-invalid") && pruefe(f)));
$("#anfrage").addEventListener("submit", (e) => {
  e.preventDefault();
  const falsch = [kBetrieb, kOrt].filter((f) => !pruefe(f));
  if (falsch.length) return falsch[0].focus();
  const paket = $("#k-paket").value;
  const text = `Servus Tom, ich hätte gern einen Webseiten-Entwurf für ${kBetrieb.value.trim()} in ${kOrt.value.trim()}.` +
    (paket ? ` Mich interessiert das Paket ${paket}.` : "");
  window.open(`https://wa.me/${KONTAKT.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
});

/* Chat: Nachrichten erscheinen einmal nacheinander */
const chat = $("#chat");
$$("#chat .b").forEach((b, i) => b.style.setProperty("--n", i));
if ("IntersectionObserver" in window) {
  chat.classList.add("warten");
  new IntersectionObserver((es, o) => {
    if (es.some((e) => e.isIntersecting)) { chat.classList.remove("warten"); o.disconnect(); }
  }, { threshold: 0.2 }).observe(chat);

  /* Aktionsleiste am Handy: erst nach den Knöpfen oben, nicht über dem Formular */
  const leiste = $("#leiste");
  let oben = true, formular = false;
  const io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      if (e.target.id === "anfrage") formular = e.isIntersecting;
      else oben = e.isIntersecting || e.boundingClientRect.top > 0;
    });
    leiste.classList.toggle("da", !oben && !formular);
  });
  io.observe($(".knoepfe"));
  io.observe($("#anfrage"));
} else {
  $("#leiste").classList.add("da");
}
