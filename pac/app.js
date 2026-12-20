// app.js - Oberfläche der Paclitaxel-Ampel
import {
  QUELLEN,
  STUFEN,
  EIGENE_AUSSCHLUESSE,
  LEBENSMITTEL,
  GRUPPEN,
  STANDARD_EINSTELLUNGEN,
  ZYKLUS_LAENGEN
} from "./daten.js";
import {
  produktBewerten,
  lebensmittelBewerten,
  lebensmittelSuchen,
  eigenesProduktPasst,
  zyklusPhase,
  stufeWort,
  quellenLabel
} from "./regeln.js";

const SPEICHER = {
  einstellungen: "pac-settings",
  verlauf: "pac-history",
  eigene: "pac-own",
  zyklus: "pac-cycle"
};

const state = {
  tab: "scan",
  einstellungen: laden(SPEICHER.einstellungen, { ...STANDARD_EINSTELLUNGEN }),
  verlauf: laden(SPEICHER.verlauf, []),
  eigene: laden(SPEICHER.eigene, []),
  zyklus: laden(SPEICHER.zyklus, { start: "", nummer: 1, laenge: 7 }),
  result: null,
  suche: "",
  offTreffer: null,
  offStatus: "idle",
  offFehler: "",
  entwurf: null,
  startCode: "",
  scanLaeuft: false,
  scanFehler: "",
  codeEingabe: "",
  codeFehler: "",
  nichtGefunden: null,
  zutatenName: "",
  zutatenText: "",
  zutatenMerken: false,
  zutatenFehler: "",
  loeschenBestaetigen: false
};

let videoEl = null;
let detektor = null;
let erkennungLaeuft = false;

/* ---------- Speicher ---------- */

function laden(schluessel, standard) {
  try {
    const roh = window.localStorage.getItem(schluessel);
    if (!roh) return standard;
    return JSON.parse(roh);
  } catch (e) {
    return standard;
  }
}

function sichern(schluessel, wert) {
  try {
    window.localStorage.setItem(schluessel, JSON.stringify(wert));
  } catch (e) {
    /* Speicher voll oder gesperrt */
  }
}

/* ---------- Hilfen ---------- */

function esc(text) {
  return String(text == null ? "" : text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function neueId() {
  return "r" + Math.random().toString(36).slice(2, 10);
}

function phaseJetzt() {
  return zyklusPhase(state.zyklus);
}

/* ---------- Bausteine ---------- */

function ampel(level, groesse) {
  const lampen = ["red", "orange", "green"]
    .map((l) => '<span class="lamp lamp--' + l + (level === l ? " is-on" : "") + '"></span>')
    .join("");
  return '<div class="light light--' + (groesse || "large") + '" aria-hidden="true">' + lampen + "</div>";
}

function chip(level) {
  if (!level) return '<span class="chip chip--none">Unklar</span>';
  return (
    '<span class="chip chip--' + level + '"><span class="chip-dot" aria-hidden="true"></span>' + STUFEN[level].word + "</span>"
  );
}

function zyklusBanner() {
  const phase = phaseJetzt();
  if (!phase) {
    return (
      '<div class="cycle"><div class="cycle-main"><span class="cycle-day">Zyklus nicht eingetragen</span>' +
      '<span class="cycle-hint">Mit Startdatum zeigt die App den Tag im Zyklus und die Phase der niedrigsten Abwehrkräfte.</span></div>' +
      '<button type="button" class="cycle-edit" data-akt="zyklus-oeffnen">Eintragen</button></div>'
    );
  }
  const hinweis = phase.nadir
    ? "Abwehrkräfte jetzt am niedrigsten. Rohe Lebensmittel besonders streng meiden."
    : "Abwehrkräfte noch nicht am Tiefpunkt oder schon wieder im Aufbau.";
  return (
    '<div class="cycle"><div class="cycle-main"><span class="cycle-day">Zyklus ' + phase.nummer + " · Tag " + phase.tag + " von " + phase.laenge + "</span>" +
    '<span class="cycle-hint' + (phase.nadir ? " cycle-hint--warn" : "") + '">' + hinweis + "</span></div>" +
    '<button type="button" class="cycle-edit" data-akt="zyklus-oeffnen">Ändern</button></div>'
  );
}

/* ---------- Ergebnis ---------- */

function ergebnisAnsicht() {
  const r = state.result;
  const level = r.evaluation.level;
  const befunde = (r.evaluation.findings || [])
    .map(
      (b) =>
        '<li class="finding finding--' + b.level + '">' +
        '<div class="finding-top"><strong>' + esc(b.title) + "</strong>" + chip(b.level) + "</div>" +
        "<p>" + esc(b.detail) + "</p>" +
        '<p class="source">Quelle: ' + esc(quellenLabel(b.source)) + "</p></li>"
    )
    .join("");

  return (
    '<section class="result result--' + (level || "none") + '" aria-labelledby="result-title">' +
    '<div class="result-head">' + ampel(level) +
    '<div><p class="verdict-word">' + (level ? STUFEN[level].word : "Keine Bewertung") + "</p>" +
    '<p class="verdict-line">' + (level ? STUFEN[level].line : "Es fehlen Angaben zum Produkt.") + "</p></div></div>" +
    '<div class="result-product">' +
    (r.image ? '<img class="product-img" src="' + esc(r.image) + '" alt="">' : "") +
    '<div><h2 id="result-title" tabindex="-1">' + esc(r.title) + "</h2>" +
    (r.subtitle ? '<p class="muted">' + esc(r.subtitle) + "</p>" : "") +
    (r.code ? '<p class="muted small">Strichcode ' + esc(r.code) + "</p>" : "") +
    "</div></div>" +
    (r.evaluation.note ? '<p class="note">' + esc(r.evaluation.note) + "</p>" : "") +
    '<h3 class="section-title">Begründung</h3>' +
    '<ul class="findings">' + befunde + "</ul>" +
    '<p class="disclaimer small">Die Ampel ersetzt keine ärztliche Beratung. Bei Präparaten, Tees und Nahrungsergänzung fragen Sie Ihre Onkologin, Ihren Onkologen oder die Apotheke.</p>' +
    (r.ownId ? '<button type="button" class="btn btn--secondary btn--wide" data-akt="eigenes-bearbeiten" data-id="' + esc(r.ownId) + '">Eigenes Produkt bearbeiten</button>' : "") +
    '<button type="button" class="btn btn--primary btn--wide" data-akt="zurueck">Nächstes Produkt prüfen</button>' +
    "</section>"
  );
}

/* ---------- Scannen ---------- */

function scanAnsicht() {
  const phase = phaseJetzt();
  let status = "";
  if (state.scanFehler) status = '<p class="status status--warn" role="status">' + esc(state.scanFehler) + "</p>";
  else if (state.codeFehler) status = '<p class="status status--warn" role="status">' + esc(state.codeFehler) + "</p>";

  return (
    "<section>" +
    '<h2 class="screen-title">Produkt scannen</h2>' +
    zyklusBanner() +
    '<div class="viewfinder" id="viewfinder">' +
    '<div class="viewfinder-idle">' + ampel(null, "small") +
    "<p>Halten Sie den Strichcode auf der Packung vor die Kamera.</p></div>" +
    "</div>" +
    '<div class="actions">' +
    (state.scanLaeuft
      ? '<button type="button" class="btn btn--secondary" data-akt="kamera-stop">Kamera beenden</button>'
      : '<button type="button" class="btn btn--primary" data-akt="kamera-start">Kamera starten</button>') +
    '<button type="button" class="btn btn--secondary" data-akt="foto">Foto aufnehmen</button>' +
    "</div>" +
    '<input type="file" id="foto-feld" accept="image/*" capture="environment" hidden>' +
    status +
    (state.nichtGefunden
      ? '<button type="button" class="btn btn--secondary btn--wide" data-akt="selbst-anlegen" data-code="' + esc(state.nichtGefunden) + '">Dieses Produkt jetzt selbst anlegen</button>'
      : "") +
    '<div class="field"><label for="code">Nummer unter dem Strichcode</label>' +
    '<div class="inline"><input id="code" inputmode="numeric" autocomplete="off" placeholder="z. B. 4008400404127" value="' + esc(state.codeEingabe) + '">' +
    '<button type="button" class="btn btn--primary" data-akt="code-pruefen">Prüfen</button></div></div>' +
    '<p class="note small">Ihre eigenen Produkte prüft die App zuerst. Erst wenn dort kein Strichcode passt, fragt sie die offene Produktdatenbank.</p>' +
    (phase && phase.nadir
      ? '<div class="alert"><strong>Tag ' + phase.tag + " im Zyklus</strong><p>In dieser Zeit sind die weißen Blutkörperchen am niedrigsten. Fieber ab 38,3 Grad ist ein Notfall: rufen Sie sofort Ihre Klinik an, auch nachts.</p></div>"
      : "") +
    "</section>"
  );
}

/* ---------- Suchen ---------- */

function suchAnsicht() {
  const begriff = state.suche.trim();
  const treffer = lebensmittelSuchen(begriff);
  const eigeneTreffer = begriff ? state.eigene.filter((p) => eigenesProduktPasst(p, begriff)) : [];

  const eigeneListe = eigeneTreffer.length
    ? '<h3 class="section-title">Ihre eigenen Produkte</h3><ul class="list">' +
      eigeneTreffer
        .map(
          (p) =>
            '<li><button type="button" class="row" data-akt="eigenes-oeffnen" data-id="' + esc(p.id) + '">' +
            '<span class="row-main"><span class="row-title">' + esc(p.name) + "</span>" +
            '<span class="row-sub">' + esc([p.brand, p.code].filter(Boolean).join(" · ") || "Eigenes Produkt") + "</span></span>" +
            chip(produktBewerten(eigenesAlsProdukt(p), state.einstellungen, phaseJetzt()).level) +
            "</button></li>"
        )
        .join("") +
      "</ul>"
    : "";

  const listenTreffer = treffer.length
    ? '<ul class="list" aria-label="Treffer aus der Lebensmittelliste">' +
      treffer
        .map(
          (e) =>
            '<li><button type="button" class="row" data-akt="lebensmittel" data-name="' + esc(e.name) + '">' +
            '<span class="row-main"><span class="row-title">' + esc(e.name) + "</span>" +
            '<span class="row-sub">' + esc(e.group) + "</span></span>" +
            chip(lebensmittelBewerten(e, state.einstellungen).level) +
            "</button></li>"
        )
        .join("") +
      "</ul>"
    : "";

  const offListe =
    state.offStatus === "error"
      ? '<p class="status status--warn">Die Produktdatenbank ist gerade nicht erreichbar. Bitte später erneut versuchen.</p>'
      : state.offTreffer
      ? '<ul class="list" aria-label="Treffer aus der Produktdatenbank">' +
        (state.offTreffer.length
          ? state.offTreffer
              .map((p, i) => {
                const bewertung = produktBewerten(offProdukt(p), state.einstellungen, phaseJetzt());
                return (
                  '<li><button type="button" class="row" data-akt="off-produkt" data-i="' + i + '">' +
                  '<span class="row-main"><span class="row-title">' + esc(offProdukt(p).name) + "</span>" +
                  '<span class="row-sub">' + esc([p.brands, p.quantity].filter(Boolean).join(", ")) + "</span></span>" +
                  chip(bewertung.level) +
                  "</button></li>"
                );
              })
              .join("")
          : '<li class="muted">Keine Produkte gefunden.</li>') +
        "</ul>"
      : "";

  const browse = !begriff
    ? '<p class="muted small">In der Liste stehen nur Lebensmittel und Getränke mit Bezug zu Paclitaxel, den Nerven oder der Abwehrlage. Lebensmittel, die nur einer gesunden Ernährung dienen, fehlen bewusst.</p>' +
      '<div class="browse">' +
      Object.values(GRUPPEN)
        .map((gruppe) => {
          const eintraege = LEBENSMITTEL.filter((e) => e.group === gruppe);
          return (
            "<details><summary>" + esc(gruppe) + " (" + eintraege.length + ")</summary>" +
            '<ul class="list">' +
            eintraege
              .map(
                (e) =>
                  '<li><button type="button" class="row" data-akt="lebensmittel" data-name="' + esc(e.name) + '">' +
                  '<span class="row-main"><span class="row-title">' + esc(e.name) + "</span></span>" +
                  chip(lebensmittelBewerten(e, state.einstellungen).level) +
                  "</button></li>"
              )
              .join("") +
            "</ul></details>"
          );
        })
        .join("") +
      "</div>"
    : "";

  return (
    "<section>" +
    '<h2 class="screen-title">Lebensmittel suchen</h2>' +
    '<div class="field"><label for="suche">Name des Lebensmittels oder Getränks</label>' +
    '<input id="suche" type="search" autocomplete="off" placeholder="z. B. Grapefruit, Sushi, Bier" value="' + esc(state.suche) + '"></div>' +
    (begriff
      ? eigeneListe +
        listenTreffer +
        (!treffer.length && !eigeneTreffer.length
          ? '<p class="muted">Nicht in der Liste. Dort stehen nur Lebensmittel und Getränke, die mit Paclitaxel, den Nerven oder der Abwehrlage zusammenhängen. Fehlt ein Produkt, legen Sie es unter „Eigene“ mit seiner Zutatenliste an.</p>'
          : "") +
        (begriff.length >= 3
          ? '<button type="button" class="btn btn--secondary btn--wide" data-akt="off-suche"' +
            (state.offStatus === "loading" ? " disabled" : "") +
            ">" +
            (state.offStatus === "loading" ? "Suche läuft …" : "„" + esc(begriff) + "“ in der Produktdatenbank suchen") +
            "</button>"
          : "") +
        offListe
      : browse) +
    '<div class="card"><h3 class="section-title">Zutatenliste prüfen</h3>' +
    '<p class="muted small">Für Produkte, die in keiner Datenbank stehen: Zutaten von der Packung abtippen oder einfügen.</p>' +
    '<div class="field"><label for="zutaten-name">Produktname</label>' +
    '<input id="zutaten-name" value="' + esc(state.zutatenName) + '" placeholder="z. B. Früchtetee Sommer"></div>' +
    '<div class="field"><label for="zutaten-text">Zutaten</label>' +
    '<textarea id="zutaten-text" rows="4" placeholder="z. B. Hibiskus, Apfelstücke, Grapefruitschale, Aroma">' + esc(state.zutatenText) + "</textarea></div>" +
    '<label class="check"><input type="checkbox" id="zutaten-merken"' + (state.zutatenMerken ? " checked" : "") + ">" +
    '<span class="check-box" aria-hidden="true"></span><span>Als eigenes Produkt merken</span></label>' +
    (state.zutatenFehler ? '<p class="status status--warn">' + esc(state.zutatenFehler) + "</p>" : "") +
    '<button type="button" class="btn btn--primary btn--wide" data-akt="zutaten-pruefen">Zutaten bewerten</button>' +
    "</div></section>"
  );
}

/* ---------- Eigene Produkte ---------- */

function eigenesFormular(entwurf, startCode) {
  const p = entwurf === "new" ? null : entwurf;
  return (
    '<form class="card own-form" id="eigenes-form" aria-labelledby="eigenes-titel">' +
    '<h3 class="section-title" id="eigenes-titel">' + (p ? "Produkt bearbeiten" : "Neues Produkt") + "</h3>" +
    '<div class="field"><label for="eig-name">Produktname</label>' +
    '<input id="eig-name" data-feld="name" autocomplete="off" value="' + esc(p ? p.name : "") + '" placeholder="z. B. Haferdrink Natur"></div>' +
    '<div class="field"><label for="eig-marke">Marke (optional)</label>' +
    '<input id="eig-marke" data-feld="brand" autocomplete="off" value="' + esc(p ? p.brand || "" : "") + '" placeholder="z. B. Alnatura"></div>' +
    '<div class="field"><label for="eig-code">Strichcode (optional)</label>' +
    '<input id="eig-code" data-feld="code" inputmode="numeric" autocomplete="off" value="' + esc(p ? p.code || "" : startCode || "") + '" placeholder="Ziffern unter dem Strichcode"></div>' +
    '<div class="field"><label for="eig-zutaten">Zutaten von der Packung</label>' +
    '<textarea id="eig-zutaten" data-feld="ingredients" rows="5" placeholder="Zutatenliste abtippen oder einfügen, z. B. Wasser, Hafer 12 %, Sonnenblumenöl, Salz">' + esc(p ? p.ingredients : "") + "</textarea>" +
    '<p class="muted small">Die Zutatenliste steht klein unter der Nährwerttabelle. Je vollständiger sie ist, desto sicherer die Bewertung.</p></div>' +
    (state.zutatenFehler ? '<p class="status status--warn">' + esc(state.zutatenFehler) + "</p>" : "") +
    '<button type="submit" class="btn btn--primary btn--wide">Speichern und prüfen</button>' +
    '<button type="button" class="btn btn--secondary btn--wide" data-akt="eigenes-abbrechen">Abbrechen</button>' +
    (p
      ? state.loeschenBestaetigen
        ? '<div class="confirm" role="alertdialog" aria-label="Produkt löschen"><p>Dieses Produkt löschen?</p>' +
          '<div class="inline"><button type="button" class="btn btn--danger" data-akt="eigenes-loeschen" data-id="' + esc(p.id) + '">Löschen</button>' +
          '<button type="button" class="btn btn--secondary" data-akt="loeschen-abbrechen">Abbrechen</button></div></div>'
        : '<button type="button" class="btn btn--secondary btn--wide" data-akt="loeschen-fragen">Produkt löschen</button>'
      : "") +
    "</form>"
  );
}

function eigeneAnsicht() {
  if (state.entwurf !== null) {
    return (
      "<section>" +
      '<h2 class="screen-title">Eigene Produkte</h2>' +
      eigenesFormular(state.entwurf, state.startCode) +
      "</section>"
    );
  }
  const liste = state.eigene.length
    ? '<ul class="list own-list">' +
      state.eigene
        .map((p) => {
          const bewertung = produktBewerten(eigenesAlsProdukt(p), state.einstellungen, phaseJetzt());
          return (
            '<li class="own-item"><button type="button" class="row" data-akt="eigenes-oeffnen" data-id="' + esc(p.id) + '">' +
            '<span class="row-main"><span class="row-title">' + esc(p.name) + "</span>" +
            '<span class="row-sub">' + esc([p.brand, p.code].filter(Boolean).join(" · ") || "Ohne Strichcode") + "</span></span>" +
            chip(bewertung.level) +
            "</button>" +
            '<button type="button" class="btn btn--secondary own-edit" data-akt="eigenes-bearbeiten" data-id="' + esc(p.id) + '">Ändern</button></li>'
          );
        })
        .join("") +
      "</ul>"
    : '<p class="note">Noch kein eigenes Produkt. Name und Zutatenliste genügen; den Strichcode können Sie zusätzlich eintragen.</p>';

  return (
    "<section>" +
    '<h2 class="screen-title">Eigene Produkte</h2>' +
    '<p class="muted">Legen Sie hier an, was Sie regelmäßig kaufen. Danach genügt beim Scannen der Strichcode: die App prüft Ihre Liste vor der allgemeinen Datenbank.</p>' +
    '<button type="button" class="btn btn--primary btn--wide" data-akt="eigenes-neu">Produkt anlegen</button>' +
    liste +
    '<p class="note small">Eigene Produkte bleiben auf diesem Gerät gespeichert, wie der Verlauf. Eine Sicherung gibt es nicht; nach dem Löschen der Websitedaten sind sie weg.</p>' +
    "</section>"
  );
}

/* ---------- Verlauf ---------- */

function verlaufAnsicht() {
  const liste = state.verlauf.length
    ? '<ul class="list">' +
      state.verlauf
        .map(
          (r, i) =>
            '<li><button type="button" class="row" data-akt="verlauf-oeffnen" data-i="' + i + '">' +
            '<span class="row-main"><span class="row-title">' + esc(r.title) + "</span>" +
            '<span class="row-sub">' +
            new Date(r.at).toLocaleString("de-DE", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }) +
            "</span></span>" +
            chip(r.evaluation.level) +
            "</button></li>"
        )
        .join("") +
      "</ul>"
    : '<p class="muted">Noch nichts geprüft. Gescannte und gesuchte Produkte erscheinen hier.</p>';

  const loeschen = state.verlauf.length
    ? state.loeschenBestaetigen
      ? '<div class="confirm" role="alertdialog" aria-label="Verlauf löschen"><p>Den gesamten Verlauf löschen?</p>' +
        '<div class="inline"><button type="button" class="btn btn--danger" data-akt="verlauf-loeschen">Löschen</button>' +
        '<button type="button" class="btn btn--secondary" data-akt="loeschen-abbrechen">Abbrechen</button></div></div>'
      : '<button type="button" class="btn btn--secondary btn--wide" data-akt="loeschen-fragen">Verlauf löschen</button>'
    : "";

  return (
    "<section>" +
    '<h2 class="screen-title">Verlauf</h2>' +
    liste +
    loeschen +
    "</section>"
  );
}

/* ---------- Infos ---------- */

function infoAnsicht() {
  const legende = ["green", "orange", "red"]
    .map(
      (l) =>
        '<li class="legend-row legend--' + l + '"><span class="chip-dot" aria-hidden="true"></span>' +
        "<span><strong>" + STUFEN[l].word + ":</strong> " + STUFEN[l].line + "</span></li>"
    )
    .join("");

  const ausschluesse = EIGENE_AUSSCHLUESSE.map(
    (a) =>
      '<label class="check"><input type="checkbox" data-ausschluss="' + a.id + '"' + (state.einstellungen[a.id] ? " checked" : "") + ">" +
      '<span class="check-box" aria-hidden="true"></span><span>' + esc(a.label) + "</span></label>"
  ).join("");

  const quellen = Object.entries(QUELLEN)
    .filter(([key]) => key !== "OWN")
    .map(([, q]) => "<li>" + (q.url ? '<a href="' + esc(q.url) + '" rel="noopener" target="_blank">' + esc(q.label) + "</a>" : esc(q.label)) + "</li>")
    .join("");

  const laengen = ZYKLUS_LAENGEN.map(
    (z) =>
      '<option value="' + z.tage + '"' + (Number(state.zyklus.laenge) === z.tage ? " selected" : "") + ">" + esc(z.label) + "</option>"
  ).join("");

  return (
    "<section>" +
    '<h2 class="screen-title">So bewertet die Ampel</h2>' +
    '<ul class="legend">' + legende + "</ul>" +
    '<h3 class="section-title">Was geprüft wird</h3>' +
    '<p class="small">Paclitaxel wird in der Leber über die Enzyme CYP2C8 und CYP3A4 abgebaut und über den Transporter P-Glykoprotein verteilt. Auf die Infusion selbst hat Essen keinen Einfluss. Wichtig sind deshalb vor allem Präparate, Tees und Alkohol, die diese Enzyme oder den Transport verändern.</p>' +
    '<p class="small">Rot sind Stoffe, die den Abbau von Paclitaxel verändern können, und alles, was während der Chemotherapie wegen der Keimgefahr oder der Nerven abzuraten ist: Grapefruit und Verwandte, Johanniskraut, Curcumin-Präparate, Piperin, Berberin, Ginseng, Reishi, Grüntee-Extrakt, Alkohol, rohe tierische Lebensmittel, Acetyl-L-Carnitin und hoch dosiertes Vitamin B6.</p>' +
    '<p class="small">Orange sind Lebensmittel und Präparate, die nur in Maßen oder nur nach Rücksprache in Frage kommen, etwa Vitamin- und Spurenelementpräparate, Vitamin E, Quercetin, scharfes Essen, Wurst und rotes Fleisch. Das Gesamturteil richtet sich nach dem strengsten Befund.</p>' +
    '<p class="small">Eine allgemeine Nährwertbewertung nimmt die App nicht vor. Zucker, Fett, Salz und der Nutri-Score bleiben außen vor, weil sie mit Paclitaxel nichts zu tun haben.</p>' +

    '<h3 class="section-title">Ihr Zyklus</h3>' +
    '<div class="card"><p class="muted small">Paclitaxel wird wöchentlich gegeben, also alle 7 Tage. Das ist voreingestellt. Tragen Sie den ersten Tag des laufenden Zyklus ein. Die App zeigt dann den Tag im Zyklus und weist auf die Phase der niedrigsten Abwehrkräfte hin (bei 7 Tagen Tag 2 bis 5).</p>' +
    '<div class="field"><label for="zyklus-start">Erster Tag des Zyklus</label>' +
    '<input id="zyklus-start" type="date" value="' + esc(state.zyklus.start || "") + '"></div>' +
    '<div class="field"><label for="zyklus-nummer">Nummer des Zyklus</label>' +
    '<input id="zyklus-nummer" type="number" min="1" max="30" inputmode="numeric" value="' + esc(state.zyklus.nummer || 1) + '"></div>' +
    '<div class="field"><label for="zyklus-laenge">Abstand zwischen den Gaben</label>' +
    '<select id="zyklus-laenge">' + laengen + "</select></div>" +
    '<button type="button" class="btn btn--primary btn--wide" data-akt="zyklus-speichern">Zyklus speichern</button>' +
    (state.zyklus.start ? '<button type="button" class="btn btn--secondary btn--wide" data-akt="zyklus-loeschen">Eintrag löschen</button>' : "") +
    "</div>" +

    '<h3 class="section-title">Eigene Ausschlüsse</h3>' +
    '<fieldset class="card"><p class="muted small">Was Sie hier wählen, zeigt die Ampel zusätzlich rot.</p>' + ausschluesse + "</fieldset>" +

    '<h3 class="section-title">Wichtig bei Fieber</h3>' +
    '<div class="alert"><strong>Fieber ab 38,3 Grad ist ein Notfall</strong>' +
    "<p>Unter Paclitaxel sinken die weißen Blutkörperchen vorübergehend ab. Eine Infektion kann dann schnell schwer verlaufen. Rufen Sie bei Fieber, Schüttelfrost oder einem schlechten Allgemeinzustand sofort Ihre Klinik an, auch nachts. Nehmen Sie nicht selbst Fieber senkende Mittel, ohne vorher gefragt zu haben.</p></div>" +

    '<h3 class="section-title">Wichtig bei Nervenschäden</h3>' +
    '<div class="note"><p class="small">Kribbeln, Taubheit oder Brennen in Händen und Füßen sind die häufigste Nebenwirkung von Paclitaxel. Melden Sie es früh Ihrem Behandlungsteam: Je nach Ausmaß kann die Dosis angepasst werden. Bei Taubheit schützen Sie Hände und Füße vor Hitze, Kälte und Verletzungen. Vitamin B6, Vitamin E und Acetyl-L-Carnitin helfen nach der Datenlage nicht; Acetyl-L-Carnitin verstärkte die Beschwerden in einer Studie sogar.</p></div>' +

    '<h3 class="section-title">Quellen</h3>' +
    '<ul class="sources">' + quellen + "</ul>" +
    '<p class="note small">Die Ampel ersetzt keine ärztliche Beratung. Sie prüft Zutatenlisten auf bekannte Stichwörter und kann Fehler in den Produktdaten nicht erkennen. Produktdaten stammen aus Open Food Facts, einer offenen Datenbank, die Freiwillige pflegen. Verlauf, eigene Produkte, Zyklus und Einstellungen bleiben auf diesem Gerät. Stand: Dezember 2026.</p>' +
    "</section>"
  );
}

/* ---------- Datenbank ---------- */

function offProdukt(p) {
  return {
    name: p.product_name_de || p.product_name || p.generic_name_de || "Unbenanntes Produkt",
    brand: p.brands,
    ingredients: p.ingredients_text_de || p.ingredients_text,
    ingredientsTags: p.ingredients_tags,
    categoriesTags: p.categories_tags,
    allergensTags: p.allergens_tags,
    nutriments: p.nutriments
  };
}

function eigenesAlsProdukt(p) {
  return { name: p.name, brand: p.brand, ingredients: p.ingredients, manual: true };
}

const OFF_FELDER =
  "code,product_name,product_name_de,generic_name_de,brands,quantity,ingredients_text,ingredients_text_de,ingredients_tags,categories_tags,allergens_tags,nutriments,image_front_small_url";

async function produktHolen(code) {
  const url = "https://world.openfoodfacts.org/api/v2/product/" + encodeURIComponent(code) + ".json?fields=" + OFF_FELDER;
  const antwort = await fetch(url);
  if (antwort.status === 404) return null;
  if (!antwort.ok) throw new Error("http");
  const daten = await antwort.json();
  return daten.status === 1 && daten.product ? daten.product : null;
}

async function produkteSuchen(begriff) {
  const url =
    "https://world.openfoodfacts.org/cgi/search.pl?search_terms=" +
    encodeURIComponent(begriff) +
    "&search_simple=1&action=process&json=1&page_size=20&fields=" +
    OFF_FELDER;
  const antwort = await fetch(url);
  if (!antwort.ok) throw new Error("http");
  const daten = await antwort.json();
  return daten.products || [];
}

/* ---------- Ablauf ---------- */

function ergebnisZeigen(r) {
  state.result = r;
  state.verlauf = [r, ...state.verlauf.filter((x) => !(x.title === r.title && x.code === r.code))].slice(0, 60);
  sichern(SPEICHER.verlauf, state.verlauf);
  window.scrollTo({ top: 0 });
  render();
}

function lebensmittelZeigen(name) {
  const eintrag = LEBENSMITTEL.find((e) => e.name === name);
  if (!eintrag) return;
  ergebnisZeigen({
    id: neueId(),
    title: eintrag.name,
    subtitle: eintrag.group,
    evaluation: lebensmittelBewerten(eintrag, state.einstellungen),
    at: new Date().toISOString()
  });
}

function eigenesZeigen(p) {
  ergebnisZeigen({
    id: neueId(),
    ownId: p.id,
    title: p.name,
    subtitle: p.brand ? "Eigenes Produkt · " + p.brand : "Eigenes Produkt",
    code: p.code,
    evaluation: produktBewerten(eigenesAlsProdukt(p), state.einstellungen, phaseJetzt()),
    at: new Date().toISOString()
  });
}

async function codePruefen(code) {
  const ziffern = String(code).replace(/\D/g, "");
  state.codeFehler = "";
  state.nichtGefunden = null;
  if (ziffern.length < 8) {
    state.codeFehler = "Bitte die vollständige Nummer unter dem Strichcode eingeben (8 bis 14 Ziffern).";
    render();
    return;
  }
  const eigenes = state.eigene.find((p) => p.code && String(p.code).replace(/\D/g, "") === ziffern);
  if (eigenes) {
    eigenesZeigen(eigenes);
    return;
  }
  state.scanLaeuft = false;
  state.codeEingabe = ziffern;
  render();
  try {
    const produkt = await produktHolen(ziffern);
    if (!produkt) {
      state.nichtGefunden = ziffern;
      state.codeFehler = "Das Produkt " + ziffern + " steht nicht in der Datenbank.";
      render();
      return;
    }
    const p = offProdukt(produkt);
    ergebnisZeigen({
      id: neueId(),
      title: p.name,
      subtitle: [p.brand, produkt.quantity].filter(Boolean).join(", ") || undefined,
      image: produkt.image_front_small_url,
      code: ziffern,
      evaluation: produktBewerten(p, state.einstellungen, phaseJetzt()),
      at: new Date().toISOString()
    });
  } catch (e) {
    state.codeFehler = "Die Produktdatenbank ist nicht erreichbar. Prüfen Sie die Internetverbindung.";
    render();
  }
}

/* ---------- Kamera ---------- */

function holeVideo() {
  if (!videoEl) {
    videoEl = document.createElement("video");
    videoEl.id = "kamera";
    videoEl.muted = true;
    videoEl.playsInline = true;
    videoEl.setAttribute("aria-label", "Kamerabild");
  }
  return videoEl;
}

async function kameraStarten() {
  state.scanFehler = "";
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    state.scanFehler = "Die Kamera lässt sich hier nicht starten. Nutzen Sie „Foto aufnehmen“ oder tippen Sie die Nummer ein.";
    render();
    return;
  }
  try {
    const strom = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false });
    state.strom = strom;
    state.scanLaeuft = true;
    render();
    const v = holeVideo();
    v.srcObject = strom;
    v.play().catch(() => {});
    if ("BarcodeDetector" in window) erkennungStarten();
  } catch (e) {
    state.scanLaeuft = false;
    state.scanFehler = "Kein Kamerazugriff. Erlauben Sie die Kamera in den Browser-Einstellungen oder nutzen Sie „Foto aufnehmen“.";
    render();
  }
}

function kameraBeenden() {
  erkennungLaeuft = false;
  if (state.strom) {
    state.strom.getTracks().forEach((t) => t.stop());
    state.strom = null;
  }
  state.scanLaeuft = false;
  if (videoEl) videoEl.srcObject = null;
  render();
}

async function erkennungStarten() {
  if (erkennungLaeuft) return;
  try {
    if (!detektor) {
      detektor = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"] });
    }
  } catch (e) {
    return;
  }
  erkennungLaeuft = true;
  const schleife = async () => {
    if (!erkennungLaeuft) return;
    try {
      const codes = await detektor.detect(holeVideo());
      if (codes && codes.length && codes[0].rawValue) {
        const wert = codes[0].rawValue;
        erkennungLaeuft = false;
        kameraBeenden();
        codePruefen(wert);
        return;
      }
    } catch (e) {
      /* weiter versuchen */
    }
    window.setTimeout(schleife, 350);
  };
  schleife();
}

async function fotoPruefen(datei) {
  if (!datei) return;
  state.scanFehler = "";
  if (!("BarcodeDetector" in window)) {
    state.scanFehler = "Dieser Browser kann Strichcodes nicht aus einem Foto lesen. Tippen Sie die Nummer unter dem Strichcode ein.";
    render();
    return;
  }
  const url = URL.createObjectURL(datei);
  try {
    if (!detektor) detektor = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e", "code_128"] });
    const bild = new Image();
    bild.src = url;
    await bild.decode();
    const codes = await detektor.detect(bild);
    if (codes && codes.length && codes[0].rawValue) {
      codePruefen(codes[0].rawValue);
    } else {
      state.scanFehler = "Im Foto war kein Strichcode lesbar. Fotografieren Sie ihn näher und gerade, oder legen Sie das Produkt unter „Eigene“ selbst an.";
      render();
    }
  } catch (e) {
    state.scanFehler = "Im Foto war kein Strichcode lesbar. Fotografieren Sie ihn näher und gerade, oder tippen Sie die Nummer ein.";
    render();
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ---------- Zeichnen ---------- */

const REITER = [
  { id: "scan", label: "Scannen" },
  { id: "search", label: "Suchen" },
  { id: "own", label: "Eigene" },
  { id: "history", label: "Verlauf" },
  { id: "info", label: "Infos" }
];

function inhalt() {
  if (state.result) return ergebnisAnsicht();
  if (state.tab === "scan") return scanAnsicht();
  if (state.tab === "search") return suchAnsicht();
  if (state.tab === "own") return eigeneAnsicht();
  if (state.tab === "history") return verlaufAnsicht();
  return infoAnsicht();
}

function render() {
  const root = document.getElementById("root");
  const reiter = REITER.map(
    (r) =>
      '<button type="button" class="tab' + (state.tab === r.id && !state.result ? " is-active" : "") + '"' +
      ' data-akt="tab" data-tab="' + r.id + '"' +
      (state.tab === r.id && !state.result ? ' aria-current="page"' : "") + ">" +
      '<span class="tab-mark" aria-hidden="true"></span>' + r.label + "</button>"
  ).join("");

  root.innerHTML =
    '<div class="app">' +
    '<header class="top"><div class="brand">' +
    ampel(state.result ? state.result.evaluation.level : null, "small") +
    "<div><h1>Paclitaxel-Ampel</h1><p>Was Paclitaxel betrifft</p></div>" +
    "</div></header>" +
    '<main class="main">' + inhalt() + "</main>" +
    '<nav class="tabs" aria-label="Bereiche">' + reiter + "</nav>" +
    "</div>";

  // Kamera wieder einsetzen
  const vf = document.getElementById("viewfinder");
  if (vf && state.scanLaeuft && state.strom) {
    const v = holeVideo();
    vf.innerHTML = "";
    vf.appendChild(v);
    vf.classList.add("is-live");
    if (!v.srcObject) v.srcObject = state.strom;
    v.play().catch(() => {});
  }

  bindeFormulare();
}

function bindeFormulare() {
  const form = document.getElementById("eigenes-form");
  if (form) {
    form.addEventListener("submit", (ereignis) => {
      ereignis.preventDefault();
      eigenesSpeichern();
    });
    form.querySelectorAll("[data-feld]").forEach((feld) => {
      feld.addEventListener("input", () => {
        if (!state.entwurfDaten) state.entwurfDaten = {};
        state.entwurfDaten[feld.dataset.feld] = feld.value;
      });
    });
    if (state.entwurf && state.entwurf !== "new") {
      state.entwurfDaten = { ...state.entwurf };
    } else {
      state.entwurfDaten = state.entwurfDaten || {};
    }
  }

  const fotoFeld = document.getElementById("foto-feld");
  if (fotoFeld) {
    fotoFeld.addEventListener("change", (ereignis) => {
      const datei = ereignis.target.files && ereignis.target.files[0];
      ereignis.target.value = "";
      fotoPruefen(datei);
    });
  }
}

/* ---------- Eingaben ---------- */

function eigenesSpeichern() {
  const d = state.entwurfDaten || {};
  const name = (d.name || "").trim();
  const zutaten = (d.ingredients || "").trim();
  if (name.length < 2) {
    state.zutatenFehler = "Bitte den Produktnamen eintragen.";
    render();
    return;
  }
  if (zutaten.length < 3) {
    state.zutatenFehler = "Bitte die Zutatenliste von der Packung eintragen. Ohne sie kann die Ampel nichts prüfen.";
    render();
    return;
  }
  state.zutatenFehler = "";
  const alt = state.entwurf && state.entwurf !== "new" ? state.entwurf : null;
  const produkt = {
    id: alt ? alt.id : "e" + Math.random().toString(36).slice(2, 10),
    name: name,
    brand: (d.brand || "").trim() || undefined,
    code: (d.code || "").replace(/\D/g, "") || undefined,
    ingredients: zutaten,
    at: alt ? alt.at : new Date().toISOString()
  };
  state.eigene = state.eigene.some((p) => p.id === produkt.id)
    ? state.eigene.map((p) => (p.id === produkt.id ? produkt : p))
    : [produkt, ...state.eigene];
  sichern(SPEICHER.eigene, state.eigene);
  state.entwurf = null;
  state.entwurfDaten = null;
  eigenesZeigen(produkt);
}

/* ---------- Klicks ---------- */

document.addEventListener("click", (ereignis) => {
  const ziel = ereignis.target.closest("[data-akt]");
  if (!ziel) return;
  const akt = ziel.dataset.akt;

  if (akt === "tab") {
    state.result = null;
    state.tab = ziel.dataset.tab;
    state.entwurf = null;
    state.zutatenFehler = "";
    state.loeschenBestaetigen = false;
    render();
    window.scrollTo({ top: 0 });
    return;
  }
  if (akt === "zurueck") {
    state.result = null;
    render();
    window.scrollTo({ top: 0 });
    return;
  }
  if (akt === "lebensmittel") {
    lebensmittelZeigen(ziel.dataset.name);
    return;
  }
  if (akt === "eigenes-oeffnen") {
    const p = state.eigene.find((x) => x.id === ziel.dataset.id);
    if (p) eigenesZeigen(p);
    return;
  }
  if (akt === "eigenes-bearbeiten") {
    const p = state.eigene.find((x) => x.id === ziel.dataset.id);
    if (p) {
      state.result = null;
      state.tab = "own";
      state.entwurf = p;
      state.entwurfDaten = { ...p };
      state.zutatenFehler = "";
      state.loeschenBestaetigen = false;
      render();
      window.scrollTo({ top: 0 });
    }
    return;
  }
  if (akt === "eigenes-neu") {
    state.entwurf = "new";
    state.entwurfDaten = { name: "", brand: "", code: "", ingredients: "" };
    state.startCode = "";
    state.zutatenFehler = "";
    render();
    return;
  }
  if (akt === "eigenes-abbrechen") {
    state.entwurf = null;
    state.entwurfDaten = null;
    state.zutatenFehler = "";
    state.loeschenBestaetigen = false;
    render();
    return;
  }
  if (akt === "eigenes-loeschen") {
    state.eigene = state.eigene.filter((p) => p.id !== ziel.dataset.id);
    sichern(SPEICHER.eigene, state.eigene);
    state.entwurf = null;
    state.entwurfDaten = null;
    state.loeschenBestaetigen = false;
    render();
    return;
  }
  if (akt === "loeschen-fragen") {
    state.loeschenBestaetigen = true;
    render();
    return;
  }
  if (akt === "loeschen-abbrechen") {
    state.loeschenBestaetigen = false;
    render();
    return;
  }
  if (akt === "verlauf-oeffnen") {
    const r = state.verlauf[Number(ziel.dataset.i)];
    if (r) {
      state.result = r;
      render();
      window.scrollTo({ top: 0 });
    }
    return;
  }
  if (akt === "verlauf-loeschen") {
    state.verlauf = [];
    sichern(SPEICHER.verlauf, []);
    state.loeschenBestaetigen = false;
    render();
    return;
  }
  if (akt === "kamera-start") {
    kameraStarten();
    return;
  }
  if (akt === "kamera-stop") {
    kameraBeenden();
    return;
  }
  if (akt === "foto") {
    const feld = document.getElementById("foto-feld");
    if (feld) feld.click();
    return;
  }
  if (akt === "code-pruefen") {
    const feld = document.getElementById("code");
    codePruefen(feld ? feld.value : state.codeEingabe);
    return;
  }
  if (akt === "selbst-anlegen") {
    state.result = null;
    state.tab = "own";
    state.entwurf = "new";
    state.entwurfDaten = { name: "", brand: "", code: ziel.dataset.code || "", ingredients: "" };
    state.startCode = ziel.dataset.code || "";
    render();
    window.scrollTo({ top: 0 });
    return;
  }
  if (akt === "off-suche") {
    offSucheStarten();
    return;
  }
  if (akt === "off-produkt") {
    const roh = state.offTreffer[Number(ziel.dataset.i)];
    if (!roh) return;
    const p = offProdukt(roh);
    ergebnisZeigen({
      id: neueId(),
      title: p.name,
      subtitle: [p.brand, roh.quantity].filter(Boolean).join(", ") || undefined,
      image: roh.image_front_small_url,
      code: roh.code,
      evaluation: produktBewerten(p, state.einstellungen, phaseJetzt()),
      at: new Date().toISOString()
    });
    return;
  }
  if (akt === "zutaten-pruefen") {
    const name = (document.getElementById("zutaten-name") || {}).value || "";
    const text = (document.getElementById("zutaten-text") || {}).value || "";
    const merken = document.getElementById("zutaten-merken");
    if (text.trim().length < 3) {
      state.zutatenFehler = "Bitte mindestens eine Zutat eintragen.";
      render();
      return;
    }
    if (merken && merken.checked && name.trim().length < 2) {
      state.zutatenFehler = "Zum Merken bitte einen Produktnamen eintragen.";
      render();
      return;
    }
    state.zutatenFehler = "";
    if (merken && merken.checked) {
      const produkt = {
        id: "e" + Math.random().toString(36).slice(2, 10),
        name: name.trim(),
        ingredients: text.trim(),
        at: new Date().toISOString()
      };
      state.eigene = [produkt, ...state.eigene];
      sichern(SPEICHER.eigene, state.eigene);
      eigenesZeigen(produkt);
      return;
    }
    ergebnisZeigen({
      id: neueId(),
      title: name.trim() || "Eigene Zutatenliste",
      subtitle: "Eigene Zutatenliste",
      evaluation: produktBewerten({ name: name.trim(), ingredients: text.trim(), manual: true }, state.einstellungen, phaseJetzt()),
      at: new Date().toISOString()
    });
    return;
  }
  if (akt === "zyklus-oeffnen") {
    state.result = null;
    state.tab = "info";
    render();
    window.scrollTo({ top: 0 });
    return;
  }
  if (akt === "zyklus-speichern") {
    const start = (document.getElementById("zyklus-start") || {}).value || "";
    const nummer = Number((document.getElementById("zyklus-nummer") || {}).value || 1);
    const laenge = Number((document.getElementById("zyklus-laenge") || {}).value || 21);
    state.zyklus = { start: start, nummer: isFinite(nummer) && nummer > 0 ? nummer : 1, laenge: laenge };
    sichern(SPEICHER.zyklus, state.zyklus);
    render();
    return;
  }
  if (akt === "zyklus-loeschen") {
    state.zyklus = { start: "", nummer: 1, laenge: 7 };
    sichern(SPEICHER.zyklus, state.zyklus);
    render();
    return;
  }
});

/* ---------- Eingabefelder ---------- */

document.addEventListener("input", (ereignis) => {
  const feld = ereignis.target;
  if (feld.id === "suche") {
    state.suche = feld.value;
    state.offTreffer = null;
    state.offStatus = "idle";
    render();
    const neu = document.getElementById("suche");
    if (neu) {
      neu.focus();
      const laenge = neu.value.length;
      neu.setSelectionRange(laenge, laenge);
    }
    return;
  }
  if (feld.id === "code") {
    state.codeEingabe = feld.value;
    return;
  }
  if (feld.id === "zutaten-name") {
    state.zutatenName = feld.value;
    return;
  }
  if (feld.id === "zutaten-text") {
    state.zutatenText = feld.value;
    return;
  }
});

document.addEventListener("change", (ereignis) => {
  const feld = ereignis.target;
  if (feld.dataset && feld.dataset.ausschluss) {
    state.einstellungen = { ...state.einstellungen, [feld.dataset.ausschluss]: feld.checked };
    sichern(SPEICHER.einstellungen, state.einstellungen);
    render();
  }
  if (feld.id === "zutaten-merken") {
    state.zutatenMerken = feld.checked;
  }
});

document.addEventListener("keydown", (ereignis) => {
  if (ereignis.key === "Enter" && ereignis.target.id === "code") {
    ereignis.preventDefault();
    codePruefen(ereignis.target.value);
  }
});

async function offSucheStarten() {
  state.offStatus = "loading";
  state.offFehler = "";
  render();
  try {
    state.offTreffer = await produkteSuchen(state.suche.trim());
    state.offStatus = "idle";
  } catch (e) {
    state.offStatus = "error";
    state.offTreffer = null;
  }
  render();
}

render();
