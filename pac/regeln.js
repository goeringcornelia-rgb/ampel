// regeln.js - Bewertungslogik der Paclitaxel-Ampel
import {
  QUELLEN,
  STUFEN,
  RANG,
  REGELN,
  ROTES_FLEISCH,
  OFF_TAGS,
  ALKOHOL_WORT,
  ALKOHOLFREI,
  EIGENE_AUSSCHLUESSE,
  LEBENSMITTEL,
  NADIR_FENSTER
} from "./daten.js";

export function normalisieren(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function spurenEntfernen(text) {
  return String(text || "")
    .replace(/(kann\s+)?spuren\s+(von|enthalten)[^.]*\.?/g, " ")
    .replace(/may contain[^.]*\.?/g, " ");
}

function tagsText(tags) {
  return (tags || [])
    .map((t) => String(t).replace(/^[a-z]{2}:/, "").replace(/-/g, " "))
    .join(" ; ");
}

function zahl(wert) {
  if (typeof wert === "number" && isFinite(wert)) return wert;
  if (typeof wert === "string" && wert.trim() !== "" && isFinite(Number(wert))) return Number(wert);
  return undefined;
}

function zahlDeutsch(wert) {
  return wert.toLocaleString("de-DE", { maximumFractionDigits: 1 });
}

function tagTrifft(tags, gesucht) {
  if (!tags || !gesucht) return false;
  return tags.some((t) => gesucht.includes(t));
}

function staerker(a, b) {
  if (!a) return b;
  if (!b) return a;
  return RANG[b] > RANG[a] ? b : a;
}

export function stufeWort(level) {
  return level ? STUFEN[level].word : "Unklar";
}

export function quellenLabel(key) {
  return (QUELLEN[key] || { label: key }).label;
}

// Bewertet ein Produkt mit Zutatenliste (Open Food Facts oder eigenes Produkt)
export function produktBewerten(produkt, einstellungen, phase) {
  const name = normalisieren(produkt.name);
  const zutaten = produkt.ingredients ? spurenEntfernen(normalisieren(produkt.ingredients)) : "";
  const zutatenTags = normalisieren(tagsText(produkt.ingredientsTags));
  const kategorien = produkt.categoriesTags || [];
  const kategorienText = normalisieren(tagsText(kategorien));
  const alles = [name, zutaten, zutatenTags, kategorienText].join(" ; ");

  const hatZutaten = zutaten.trim().length > 3 || ((produkt.ingredientsTags || []).length > 0);
  const befunde = [];
  const merken = (befund) => {
    if (!befunde.some((b) => b.title === befund.title)) befunde.push(befund);
  };

  const istPraeparat =
    tagTrifft(kategorien, OFF_TAGS.praeparate) ||
    /nahrungserganzungsmittel|food supplement|dietary supplement|kapseln|tabletten|presslinge|\bkapsel\b/.test(alles);
  const istGetraenk =
    tagTrifft(kategorien, OFF_TAGS.getraenke) ||
    /\bsaft|saft\b|limonade|\bdrink|cola\b|getrank|nektar|smoothie|eistee|schorle|\bjuice|\bshot\b/.test(name);

  // Regeln über die Zutatenliste
  for (const regel of REGELN) {
    if (regel.title === "Alkohol") continue;
    if (regel.title === "Curcumin-Präparat") continue;
    if (regel.re.test(alles)) {
      merken({ level: regel.level, title: regel.title, detail: regel.detail, source: regel.source });
    }
  }

  // Curcumin: Präparat rot, Gewürz orange
  if (/kurkuma|curcuma|turmeric|curcumin|gelbwurz/.test(alles)) {
    const praeparat = istPraeparat || /curcumin|extrakt|extract|kapsel|capsul|tablett/.test(name);
    merken(
      praeparat
        ? {
            level: "red",
            title: "Curcumin-Präparat",
            detail:
              "Curcumin hemmt im Labor CYP3A4 und P-Glykoprotein und könnte den Paclitaxel-Spiegel erhöhen. Die AGO rät von Kurkuma-Präparaten während der Chemotherapie ab.",
            source: "AGO"
          }
        : {
            level: "orange",
            title: "Kurkuma",
            detail:
              "Als Gewürz in kleinen Mengen vertretbar. Hoch dosiertes Curcumin kann den Abbau von Paclitaxel verändern, deshalb Kurkuma-Getränke und -Shots nur selten.",
            source: "AGO"
          }
    );
  }

  // Vitamin B6: nur das ausdrückliche B6-Präparat ist rot
  if (/vitamin ?b ?6|pyridoxin|pyridoxal|pyridoxamin/.test(name)) {
    merken({
      level: "red",
      title: "Vitamin-B6-Präparat",
      detail:
        "Vitamin B6 in hohen Dosen kann selbst Nervenschäden verursachen. Die S3-Leitlinie sieht keine ausreichenden Daten für Vitamin B6 zur Vorbeugung von Nervenschäden durch die Chemotherapie. Während der Therapie mit Paclitaxel, das ebenfalls Nerven schädigen kann, nur nach ärztlicher Rücksprache.",
      source: "S3"
    });
  }

  // Vitamin E: nicht zur Vorbeugung oder Behandlung von Nervenschäden
  if (/vitamin.?e\b|tocopherol|tokoferol/.test(name)) {
    merken({
      level: "orange",
      title: "Vitamin-E-Präparat",
      detail:
        "Die S3-Leitlinie empfiehlt Vitamin E weder zur Vorbeugung noch zur Behandlung von Nervenschäden durch die Chemotherapie.",
      source: "S3"
    });
  }

  // Hoch dosiertes Vitamin C
  if (/vitamin.?c\b|ascorbinsaure/.test(name)) {
    merken({
      level: "orange",
      title: "Hochdosiertes Vitamin C",
      detail:
        "Die S3-Leitlinie rät von hoch dosiertem Vitamin C während der Tumortherapie ab. Obst und Gemüse sind davon nicht betroffen.",
      source: "S3"
    });
  }

  // Rotes Fleisch, wenn keine Wurst gefunden wurde
  if (!befunde.some((b) => b.title === "Wurst oder Schinken") && ROTES_FLEISCH.re.test(alles)) {
    merken({
      level: ROTES_FLEISCH.level,
      title: ROTES_FLEISCH.title,
      detail: ROTES_FLEISCH.detail,
      source: ROTES_FLEISCH.source
    });
  }

  // Alkohol
  const alkoholWert = zahl(produkt.nutriments && produkt.nutriments.alcohol_100g);
  const alkoholZahl = alkoholWert !== undefined ? alkoholWert : zahl(produkt.nutriments && produkt.nutriments.alcohol);
  const alkoholfrei = ALKOHOLFREI.test(name);
  const istAlkoholKategorie = tagTrifft(kategorien, OFF_TAGS.alkohol);

  if (alkoholZahl !== undefined && alkoholZahl > 1.2) {
    merken({
      level: "red",
      title: "Alkohol (" + zahlDeutsch(alkoholZahl) + " % vol)",
      detail:
        "Alkohol verstärkt Übelkeit und Schleimhautentzündung und kann die Nerven zusätzlich belasten. Während der Chemotherapie meiden.",
      source: "FI"
    });
  } else if (alkoholfrei && (istAlkoholKategorie || ALKOHOL_WORT.test(name))) {
    if (alkoholZahl === undefined || alkoholZahl > 0) {
      merken({
        level: "orange",
        title: "Alkoholfrei mit Restalkohol",
        detail: "Alkoholfreie Getränke enthalten oft bis 0,5 Prozent Alkohol. Gelegentlich in Ordnung; „0,0 Prozent“ ist die bessere Wahl.",
        source: "FI"
      });
    }
  } else if (istAlkoholKategorie || (istGetraenk && ALKOHOL_WORT.test(name)) || (!hatZutaten && ALKOHOL_WORT.test(name))) {
    merken({
      level: "red",
      title: "Alkoholisches Getränk",
      detail:
        "Alkohol verstärkt Übelkeit und Schleimhautentzündung und kann die Nerven zusätzlich belasten. Während der Chemotherapie meiden.",
      source: "FI"
    });
  } else if (ALKOHOL_WORT.test(zutaten)) {
    merken({
      level: "orange",
      title: "Alkoholische Zutat",
      detail: "Enthält Wein, Likör, Rum oder Ähnliches, meist in geringer Menge. Nur gelegentlich.",
      source: "FI"
    });
  }

  // Nahrungsergänzung
  if (istPraeparat && !befunde.some((b) => b.level === "red")) {
    merken({
      level: "orange",
      title: "Nahrungsergänzungsmittel",
      detail:
        "Die AGO empfiehlt Vitamin-, Selen- und Antioxidantien-Präparate während der Chemotherapie nicht, Vitamin D nur nach Messung des Spiegels. Vor der Einnahme mit dem Behandlungsteam abstimmen.",
      source: "AGO"
    });
  }

  // Eigene Ausschlüsse
  for (const regel of EIGENE_AUSSCHLUESSE) {
    if (!einstellungen[regel.id]) continue;
    const pruef = regel.strip ? alles.replace(regel.strip, " ") : alles;
    if (regel.re.test(pruef) || tagTrifft(produkt.allergensTags, regel.allergens || [])) {
      befunde.unshift({
        level: "red",
        title: "Eigene Regel: " + regel.label,
        detail: "Sie haben diese Zutat in den Infos ausgeschlossen.",
        source: "OWN"
      });
    }
  }

  // In der Phase der niedrigsten Abwehr die Infektionsregel verschärfen
  if (phase && phase.nadir) {
    const infekt = befunde.find((b) => b.title === "Rohes oder nicht durchgegartes Tierisches");
    if (infekt) {
      infekt.detail +=
        " Sie sind nach Ihrer Angabe gerade an Tag " + phase.tag + " des Zyklus, in der Zeit der niedrigsten Abwehrkräfte. Jetzt besonders streng.";
    }
  }

  befunde.sort((a, b) => RANG[b.level] - RANG[a.level]);
  let level = null;
  for (const b of befunde) level = staerker(level, b.level);

  if (hatZutaten) {
    if (!level) {
      befunde.push({
        level: "green",
        title: "Keine kritische Zutat gefunden",
        detail:
          "In der Zutatenliste steht nichts, was mit Paclitaxel oder der Abwehrlage zusammenhängt. Nährwerte, Zucker, Fett und Salz bewertet die App nicht.",
        source: produkt.manual ? "AGO" : "OFF"
      });
      return { level: "green", findings: befunde };
    }
    return { level, findings: befunde };
  }

  return {
    level,
    findings: befunde,
    note: level
      ? "Die Zutatenliste fehlt in der Datenbank. Bewertet wurden nur Name und Kategorie. Prüfen Sie die Zutaten auf der Packung oder legen Sie das Produkt mit seinen Zutaten selbst an."
      : "Die Zutatenliste fehlt in der Datenbank, deshalb ist keine sichere Bewertung möglich. Legen Sie das Produkt mit seinen Zutaten selbst an."
  };
}

// Bewertet einen Eintrag aus der eingebauten Lebensmittelliste
export function lebensmittelBewerten(eintrag, einstellungen) {
  const befunde = [{ level: eintrag.level, title: eintrag.name, detail: eintrag.why, source: eintrag.source }];
  let level = eintrag.level;
  const heu = normalisieren(eintrag.name + " " + (eintrag.alias || "") + " " + (eintrag.group || ""));
  for (const regel of EIGENE_AUSSCHLUESSE) {
    if (!einstellungen[regel.id]) continue;
    const pruef = regel.strip ? heu.replace(regel.strip, " ") : heu;
    if (regel.re.test(pruef)) {
      befunde.unshift({
        level: "red",
        title: "Eigene Regel: " + regel.label,
        detail: "Sie haben diese Zutat in den Infos ausgeschlossen.",
        source: "OWN"
      });
      level = "red";
    }
  }
  return { level, findings: befunde };
}

// Zerlegt einen Text in Wörter. Ein Buchstabe wie „d“ trifft nur ein Wort, das mit d beginnt,
// und nicht jedes Wort, das irgendwo ein d enthält.
function woerterVon(text) {
  return normalisieren(text).match(/[a-z0-9]+/g) || [];
}

function passtZuWoertern(text, woerter) {
  const heu = woerterVon(text);
  return woerter.every((w) => heu.some((t) => t.startsWith(w)));
}

// Sucht in der eingebauten Liste
export function lebensmittelSuchen(suchtext) {
  const begriff = normalisieren(suchtext).trim();
  if (!begriff) return [];
  const woerter = begriff.split(/[\s-]+/).filter(Boolean);
  return LEBENSMITTEL.filter((eintrag) =>
    passtZuWoertern(eintrag.name + " " + (eintrag.alias || "") + " " + eintrag.group, woerter)
  ).slice(0, 30);
}

export function eigenesProduktPasst(produkt, suchtext) {
  const begriff = normalisieren(suchtext).trim();
  if (!begriff) return false;
  const woerter = begriff.split(/[\s-]+/).filter(Boolean);
  return passtZuWoertern([produkt.name, produkt.brand, produkt.code, produkt.ingredients].filter(Boolean).join(" "), woerter);
}

// Zyklusphase aus Startdatum und Abstand zwischen den Gaben
export function zyklusPhase(zyklus, jetzt) {
  if (!zyklus || !zyklus.start) return null;
  const start = new Date(zyklus.start + "T00:00:00");
  if (isNaN(start.getTime())) return null;
  const heute = jetzt ? new Date(jetzt) : new Date();
  heute.setHours(0, 0, 0, 0);
  const tage = Math.floor((heute.getTime() - start.getTime()) / 86400000);
  if (tage < 0) return null;
  const laenge = zyklus.laenge || 7;
  const tag = (tage % laenge) + 1;
  const nummer = (zyklus.nummer || 1) + Math.floor(tage / laenge);
  const fenster = NADIR_FENSTER[laenge] || NADIR_FENSTER[7];
  return {
    tag,
    nummer,
    laenge,
    nadir: tag >= fenster[0] && tag <= fenster[1],
    tageSeitStart: tage
  };
}
