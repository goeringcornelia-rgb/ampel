// daten.js - Quellen, Regeln, Lebensmittelliste, Einstellungen
// Paclitaxel-Ampel: Paclitaxel (Taxan, Chemotherapie)

export const QUELLEN = {
  FI: {
    label: "Fachinformation Paclitaxel (Taxol und Generika)",
    url: "https://www.bfarm.de/"
  },
  DB: {
    label: "DrugBank: Paclitaxel (DB01229), Abbau über CYP2C8 und CYP3A4, Transport durch P-Glykoprotein",
    url: "https://go.drugbank.com/drugs/DB01229"
  },
  S3: {
    label: "S3-Leitlinie Komplementärmedizin in der Behandlung onkologischer PatientInnen (Leitlinienprogramm Onkologie)",
    url: "https://www.leitlinienprogramm-onkologie.de/leitlinien/komplementaermedizin/"
  },
  AGO: {
    label: "AGO Kommission Mamma, Empfehlungen 2026: Komplementäre Therapie",
    url: "https://www.ago-online.de/"
  },
  EVIQ: {
    label: "eviQ, Krebsinformationsdienst Australien: Patienteninformation Paclitaxel",
    url: "https://www.eviq.org.au/medical-oncology/breast/neoadjuvant-adjuvant/4103-breast-neoadjuvant-adjuvant-paclitaxel-weekly/patient-information"
  },
  HERSH: {
    label: "Hershman et al. 2013, J Clin Oncol 31:2627–2633: Acetyl-L-Carnitin bei Nervenschäden durch Taxane",
    url: "https://doi.org/10.1200/JCO.2012.44.8738"
  },
  ASCO: {
    label: "ASCO-Leitlinie 2020: Vorbeugung und Behandlung von Nervenschäden durch Chemotherapie",
    url: "https://ascopubs.org/doi/10.1200/JCO.20.01399"
  },
  QUER: {
    label: "Laborstudie: Quercetin hemmt CYP2C8 (PubMed 12920504)",
    url: "https://pubmed.ncbi.nlm.nih.gov/12920504/"
  },
  GRAPE: {
    label: "US-amerikanische Arzneimittelbehörde FDA: Grapefruit und Arzneimittelwechselwirkungen",
    url: "https://www.fda.gov/consumers/consumer-updates/grapefruit-juice-and-some-drugs-dont-mix"
  },
  NEUTRO: {
    label: "Deutsche Gesellschaft für Ernährungsmedizin: Ernährung bei Neutropenie und Mukositis",
    url: "https://www.dgem.de/"
  },
  WCRF: {
    label: "World Cancer Research Fund: Empfehlungen für Menschen nach einer Krebserkrankung",
    url: "https://www.wcrf.org/diet-activity-and-cancer/"
  },
  OFF: {
    label: "Produktdaten und Zutatenlisten aus Open Food Facts, einer offenen Datenbank",
    url: "https://world.openfoodfacts.org/"
  },
  OWN: {
    label: "Eigene Ausschlüsse, in dieser App unter „Infos“ gewählt",
    url: null
  }
};

export const STUFEN = {
  green: { word: "Unbedenklich", line: "Kein kritischer Inhaltsstoff gefunden." },
  orange: { word: "Selten", line: "Nur gelegentlich, nicht regelmäßig." },
  red: { word: "Meiden", line: "Nicht essen oder trinken." }
};

export const RANG = { green: 0, orange: 1, red: 2 };

// Regeln für Zutatenlisten
export const REGELN = [
  {
    level: "red",
    title: "Grapefruit oder Verwandte",
    detail:
      "Grapefruit, Pomelo, Sweetie und Bitterorange hemmen das Enzym CYP3A4 im Darm. Paclitaxel wird über CYP2C8 und in geringerem Umfang über CYP3A4 abgebaut. Wie stark das bei der Infusion ins Blut wirkt, ist nicht sicher untersucht; Fachquellen raten trotzdem, diese Früchte während der Therapie zu meiden, weil höhere Wirkstoffspiegel Nervenschäden und Blutbildveränderungen verstärken können. Ein zeitlicher Abstand zur Infusion hilft nicht, die Wirkung hält bis zu zwei Tage an. Süße Orangen und Mandarinen sind nicht betroffen.",
    source: "GRAPE",
    re: /grapefruit|pampelmuse|pomelo|sweetie|oroblanco|bitterorange|pomeranze|sevilla.?orange|seville orange|citrus paradisi|citrus maxima|citrus aurantium|bitter orange/
  },
  {
    level: "red",
    title: "Johanniskraut",
    detail:
      "Johanniskraut beschleunigt den Abbau vieler Arzneimittel über CYP3A4 und P-Glykoprotein. Es kann die Wirkung von Paclitaxel abschwächen. Die S3-Leitlinie warnt vor einer Wirkungsminderung während der Chemotherapie. Das gilt für Tee, Saft und Kapseln.",
    source: "S3",
    re: /johanniskraut|hypericum|st\.? ?john/
  },
  {
    level: "red",
    title: "Curcumin-Präparat",
    detail:
      "Curcumin hemmt im Labor CYP3A4 und P-Glykoprotein und könnte so den Paclitaxel-Spiegel erhöhen. Die AGO rät von Kurkuma-Präparaten während der Chemotherapie ab. Kurkuma als Gewürz im Essen fällt nicht darunter.",
    source: "AGO",
    re: /curcumin|kurkuma.?extrakt|curcuma.?extrakt|turmeric.?extrakt|gelbwurz.?extrakt|\be ?100\b/
  },
  {
    level: "red",
    title: "Piperin-Extrakt",
    detail:
      "Piperin hemmt im Labor CYP3A4 und P-Glykoprotein und verstärkt die Aufnahme anderer Stoffe. Es könnte den Paclitaxel-Spiegel erhöhen. Schwarzer Pfeffer als Gewürz fällt nicht darunter.",
    source: "DB",
    re: /piperin|bioperine/
  },
  {
    level: "red",
    title: "Berberin oder Goldsiegel",
    detail:
      "Berberin hemmt die Enzyme CYP3A4 und CYP2D6 und bremst den Arzneimitteltransport aus der Zelle. Es könnte den Paclitaxel-Spiegel verändern. Meiden.",
    source: "DB",
    re: /berberin|goldenseal|hydrastis/
  },
  {
    level: "red",
    title: "Ginseng",
    detail:
      "Die AGO rät während der Chemotherapie ab. Ginseng beeinflusst Enzyme wie CYP3A4, über die Paclitaxel zum Teil abgebaut wird.",
    source: "AGO",
    re: /ginseng|panax/
  },
  {
    level: "red",
    title: "Reishi (Ganoderma)",
    detail:
      "Die AGO rät ab. Reishi greift in den Abbau über CYP3A4 ein. Andere Speisepilze sind unbedenklich.",
    source: "AGO",
    re: /reishi|ganoderma|lackporling/
  },
  {
    level: "red",
    title: "Teufelskralle oder Cancer Bush",
    detail: "Von diesen Pflanzenpräparaten rät die AGO während der Krebstherapie ab.",
    source: "AGO",
    re: /teufelskralle|harpagophytum|sutherlandia|cancer bush/
  },
  {
    level: "red",
    title: "Grüntee-Extrakt",
    detail:
      "Hoch dosierte Grüntee-Extrakte hemmen CYP3A4 und den Arzneimitteltransport. Die AGO empfiehlt solche Präparate während der Chemotherapie nicht. Grüner Tee als Getränk fällt nicht darunter.",
    source: "AGO",
    re: /gruntee.?extrakt|gruner.?tee.?extrakt|green tea extract|egcg|epigallocatechin/
  },
  {
    level: "red",
    title: "Acetyl-L-Carnitin",
    detail:
      "In einer großen Studie mit 409 Frauen verstärkte Acetyl-L-Carnitin die Nervenschäden durch Taxane nach 24 Wochen sogar. Zur Vorbeugung von Nervenschäden raten die Fachgesellschaften davon ab. Während der Therapie mit Paclitaxel meiden.",
    source: "HERSH",
    re: /acetyl.?l.?carnitin|acetylcarnitin|acetyl.?carnitin|levocarnitin|\balcar\b/
  },
  {
    level: "red",
    title: "Alkohol",
    detail:
      "Alkohol verstärkt Übelkeit und Schleimhautentzündung und kann die Nerven zusätzlich belasten. Während der Chemotherapie ganz meiden.",
    source: "FI",
    re: /^$/
  },
  {
    level: "red",
    title: "Rohes oder nicht durchgegartes Tierisches",
    detail:
      "Während der Chemotherapie sind die Abwehrkräfte zeitweise stark gesenkt. Roher Fisch, rohes Fleisch, rohe Eier und Rohmilchkäse können Keime enthalten, die dann schwer verlaufen. Bitte vollständig durchgaren und pasteurisierte Ware wählen.",
    source: "NEUTRO",
    re: /sushi|sashimi|\btatar\b|tartar|\bmett\b|raucherlachs|gravad|matjes|rohmilch|roh.?milch|weichkase|\bbrie\b|camembert|roquefort|gorgonzola|blauschimmel|munster|limburger|tiramisu|mayonnaise|\bmayo\b|rohei|hollandaise|sabaione|zabaione|sprossen|keimsprossen|alfalfa|leberwurst|\bpate\b|pastete|mettwurst|salami|rohschinken|parmaschinken|serrano|chorizo/
  },
  {
    level: "orange",
    title: "Quercetin-Präparat",
    detail:
      "Quercetin hemmt im Labor das Enzym CYP2C8, über das Paclitaxel überwiegend abgebaut wird. Ob übliche Präparate den Spiegel am Menschen verändern, ist nicht geklärt. Vorsichtshalber nur nach Rücksprache.",
    source: "QUER",
    re: /quercetin/
  },
  {
    level: "orange",
    title: "Traubensilberkerze",
    detail:
      "Die AGO gibt keine allgemeine Empfehlung. Nur nach Rücksprache mit dem Behandlungsteam verwenden.",
    source: "AGO",
    re: /traubensilberkerze|cimicifuga|black cohosh/
  },
  {
    level: "orange",
    title: "Mariendistel-Extrakt",
    detail:
      "Silymarin aus der Mariendistel hemmt im Labor CYP3A4. Daten am Menschen sind schwach. Nur nach Rücksprache.",
    source: "DB",
    re: /mariendistel|silymarin|silybum|milk thistle/
  },
  {
    level: "orange",
    title: "Ginkgo",
    detail:
      "Ginkgo greift in den Arzneimittelabbau ein und kann die Blutungsneigung erhöhen. Während der Chemotherapie nur nach Rücksprache.",
    source: "DB",
    re: /ginkgo/
  },
  {
    level: "orange",
    title: "Granatapfel",
    detail:
      "Granatapfelsaft hemmt im Labor CYP3A4. Für ein Glas gelegentlich gibt es keinen Anlass zur Sorge; Konzentrate und Kapseln besser meiden.",
    source: "GRAPE",
    re: /granatapfel|pomegranate/
  },
  {
    level: "orange",
    title: "Sternfrucht",
    detail:
      "Sternfrucht hemmt im Labor CYP3A4 ähnlich wie Grapefruit. Daten am Menschen fehlen. Nur selten.",
    source: "GRAPE",
    re: /sternfrucht|karambol|carambol|star fruit/
  },
  {
    level: "orange",
    title: "Bergamotte",
    detail:
      "Bergamotte enthält Furanocumarine wie die Grapefruit. In Earl-Grey-Tee sind die Mengen gering, deshalb nur gelegentlich.",
    source: "GRAPE",
    re: /bergamott|bergamot/
  },
  {
    level: "orange",
    title: "Rooibos-Tee",
    detail:
      "Die AGO bewertet Rooibos mit „eher nicht“, bei schwacher Datenlage. Gelegentlich eine Tasse ist vertretbar.",
    source: "AGO",
    re: /rooibos|rotbusch|aspalathus/
  },
  {
    level: "orange",
    title: "Scharfes Essen",
    detail:
      "Scharfe Gewürze reizen die Schleimhaut. Während der Chemotherapie kommt es häufig zu Entzündungen im Mund und im Magen-Darm-Trakt. In dieser Zeit besser mild essen.",
    source: "NEUTRO",
    re: /chili|jalapeno|habanero|peperoni|tabasco|sriracha|wasabi|sambal/
  },
  {
    level: "orange",
    title: "Energy-Drink",
    detail:
      "Energy-Drinks enthalten viel Koffein und Zucker und reizen den Magen. Für ausreichend Trinken sind Wasser und Kräutertee die bessere Wahl.",
    source: "NEUTRO",
    re: /energy.?drink|red bull|monster energy|taurin/
  },
  {
    level: "orange",
    title: "Wurst oder Schinken",
    detail:
      "Verarbeitetes Fleisch gilt als krebserregend. Der WCRF empfiehlt Menschen nach einer Krebserkrankung, wenig oder gar nichts davon zu essen. Während der Chemotherapie kommt der Schutz vor Keimen hinzu.",
    source: "WCRF",
    re: /wurst|wurstchen|salami|schinken|\bspeck|bacon|mortadella|leberkas|kassler|chorizo|pastrami|aufschnitt|sausage|\bham\b|cabanossi|mettwurst/
  }
];

export const ROTES_FLEISCH = {
  level: "orange",
  title: "Rotes Fleisch",
  detail:
    "Der WCRF empfiehlt rotes Fleisch nur in Maßen, höchstens etwa 350 bis 500 g gegart pro Woche. Wichtig ist, dass es vollständig durchgegart ist.",
  source: "WCRF",
  re: /rindfleisch|schweinefleisch|lammfleisch|\brind\b|\bschwein|\blamm\b|\bbeef\b|\bpork\b|hackfleisch/
};

export const OFF_TAGS = {
  praeparate: ["en:dietary-supplements", "en:food-supplements", "en:vitamins", "en:vitamin-supplements"],
  getraenke: ["en:beverages", "en:drinks", "en:beverages-and-beverages-preparations"],
  alkohol: [
    "en:alcoholic-beverages",
    "en:wines",
    "en:beers",
    "en:spirits",
    "en:liqueurs",
    "en:ciders",
    "en:sparkling-wines",
    "en:red-wines",
    "en:white-wines",
    "en:rose-wines",
    "en:champagnes",
    "en:cocktails"
  ]
};

export const ALKOHOL_WORT = /(^|[^h])wein\b|weinschorle|\bbier\b|pils\b|weizenbier|\bsekt\b|prosecco|champagner|likor|schnaps|wodka|vodka|whisk|\bgin\b|\brum\b|cognac|weinbrand|aperol|spritz\b|\bcider\b|radler|\bwine\b|\bbeer\b|liqueur/;
export const ALKOHOLFREI = /alkoholfrei|alcohol.?free|non.?alcoholic|entalkoholisiert|\b0[,.]0\s?%/;

// Eigene Ausschlüsse in den Infos
export const EIGENE_AUSSCHLUESSE = [
  { id: "weizen", label: "Weizen (auch Dinkel)", re: /weizen|dinkel|\bwheat\b|hartweizengriess|\bspelt\b|seitan/ },
  {
    id: "huelsen",
    label: "Hülsenfrüchte (auch Soja, Erdnuss, Lupine)",
    re: /bohne|linse|erbse|lupine|\bsoja|\bsoy|tofu|edamame|tempeh|erdnuss|peanut|lentil|chickpea|\bbeans?\b|\bpeas?\b|hummus/,
    strip: /(kaffee|kakao|vanille|tonka|coffee|cocoa|vanilla)[\s-]?(bohne|bean)\w*|soja[\s-]*(lecithin|lezithin)|soy[\s-]*lecithin|zuckererbse/g,
    allergens: ["en:peanuts", "en:soybeans", "en:lupin"]
  },
  {
    id: "nuesse",
    label: "Nüsse",
    re: /haselnuss|mandel|walnuss|cashew|pistazie|macadamia|pekannuss|paranuss|\bnuss|nusse\b|\bnuts?\b|hazelnut|almond|walnut/,
    strip: /muskatnuss|kokosnuss|kokos|nutmeg|coconut|erdnuss|peanut/g,
    allergens: ["en:nuts"]
  },
  {
    id: "fisch",
    label: "Fisch",
    re: /fisch|lachs|thunfisch|hering|makrele|sardine|sardelle|kabeljau|seelachs|forelle|\bfish\b|anchov|salmon|\btuna\b/,
    allergens: ["en:fish"]
  },
  {
    id: "milch",
    label: "Milch und Laktose",
    re: /milch|laktose|lactose|sahne|\bbutter|molke|\bmilk\b|\bcream\b|\bwhey\b|joghurt|quark|kase\b/,
    strip: /kokosmilch|mandelmilch|hafermilch|erdnussbutter|kakaobutter|sheabutter|coconut milk|cocoa butter/g,
    allergens: ["en:milk"]
  }
];

export const STANDARD_EINSTELLUNGEN = { weizen: false, huelsen: false, nuesse: false, fisch: false, milch: false };

// Zyklus: Abstand zwischen den Gaben
export const ZYKLUS_LAENGEN = [
  { tage: 7, label: "7 Tage (wöchentlich)" },
  { tage: 14, label: "14 Tage (dosisdicht, alle zwei Wochen)" },
  { tage: 21, label: "21 Tage (alle drei Wochen)" }
];

// Tage im Zyklus mit der niedrigsten Abwehr, je nach Abstand der Gaben
export const NADIR_FENSTER = { 7: [2, 5], 14: [4, 9], 21: [5, 12] };

// Eingebaute Lebensmittelliste
export const GRUPPEN = {
  GRAPEFRUIT: "Grapefruit und Verwandte",
  PFLANZEN: "Pflanzenpräparate",
  NERVEN: "Nerven und Vitamine",
  ALKOHOL: "Alkohol",
  INFEKTION: "Schutz vor Infektionen",
  PRAEPARATE: "Präparate und Getränke"
};

export const LEBENSMITTEL = [
  // Grapefruit und Verwandte
  { name: "Grapefruit", group: GRUPPEN.GRAPEFRUIT, level: "red", source: "GRAPE", alias: "grapefruitsaft pampelmuse", why: "Hemmt das Enzym CYP3A4. Paclitaxel wird über CYP2C8 und CYP3A4 abgebaut. Während der Therapie ganz meiden, auch als Saft. Süße Orangen und Mandarinen sind nicht betroffen." },
  { name: "Pomelo", group: GRUPPEN.GRAPEFRUIT, level: "red", source: "GRAPE", alias: "pampelmuse", why: "Enthält dieselben Furanocumarine wie Grapefruit. Meiden." },
  { name: "Sweetie (Oroblanco)", group: GRUPPEN.GRAPEFRUIT, level: "red", source: "GRAPE", alias: "oroblanco", why: "Kreuzung aus Grapefruit und Pomelo mit denselben Inhaltsstoffen. Meiden." },
  { name: "Bitterorange, Pomeranze", group: GRUPPEN.GRAPEFRUIT, level: "red", source: "GRAPE", alias: "sevilla orange orangenmarmelade bitter marmelade", why: "Enthält Furanocumarine wie Grapefruit. Auch in englischer Orangenmarmelade enthalten. Die süße Orange ist unbedenklich." },
  { name: "Grapefruitsaft", group: GRUPPEN.GRAPEFRUIT, level: "red", source: "GRAPE", alias: "grapefruit nektar", why: "Hemmt CYP3A4 bis zu zwei Tage lang. Ein zeitlicher Abstand zur Infusion hilft nicht. Meiden." },
  { name: "Sternfrucht (Karambole)", group: GRUPPEN.GRAPEFRUIT, level: "orange", source: "GRAPE", alias: "karambole carambola", why: "Hemmt im Labor CYP3A4 ähnlich wie Grapefruit, Daten am Menschen fehlen. Nur selten." },
  { name: "Bergamotte", group: GRUPPEN.GRAPEFRUIT, level: "orange", source: "GRAPE", why: "Enthält Furanocumarine. Als Aroma in kleinen Mengen, nur gelegentlich." },
  { name: "Earl Grey", group: GRUPPEN.GRAPEFRUIT, level: "orange", source: "GRAPE", alias: "tee bergamotte", why: "Enthält Bergamotte-Aroma mit geringen Mengen Furanocumarinen. Gelegentlich in Ordnung; anderer schwarzer Tee ist unbedenklich." },
  { name: "Granatapfelsaft", group: GRUPPEN.GRAPEFRUIT, level: "orange", source: "GRAPE", alias: "granatapfel pomegranate", why: "Hemmt im Labor CYP3A4. Ein Glas gelegentlich ist vertretbar, Konzentrate besser meiden." },

  // Pflanzenpräparate
  { name: "Johanniskraut", group: GRUPPEN.PFLANZEN, level: "red", source: "S3", alias: "johanniskraut tee hypericum", why: "Beschleunigt den Abbau über CYP3A4 und P-Glykoprotein und kann die Wirkung von Paclitaxel abschwächen. Meiden, auch als Tee." },
  { name: "Curcumin-Kapseln", group: GRUPPEN.PFLANZEN, level: "red", source: "AGO", alias: "kurkuma kapseln curcumin praparat", why: "Curcumin hemmt im Labor CYP3A4 und P-Glykoprotein. Die AGO rät von Kurkuma-Präparaten während der Chemotherapie ab." },
  { name: "Piperin-Extrakt", group: GRUPPEN.PFLANZEN, level: "red", source: "DB", alias: "bioperine schwarzer pfeffer extrakt", why: "Piperin hemmt im Labor CYP3A4 und P-Glykoprotein. Schwarzer Pfeffer als Gewürz fällt nicht darunter." },
  { name: "Berberin, Goldsiegel", group: GRUPPEN.PFLANZEN, level: "red", source: "DB", alias: "goldenseal hydrastis", why: "Hemmt CYP3A4 und den Arzneimitteltransport. Meiden." },
  { name: "Ginseng", group: GRUPPEN.PFLANZEN, level: "red", source: "AGO", alias: "panax", why: "Beeinflusst Abbau-Enzyme wie CYP3A4. Die AGO rät während der Chemotherapie ab." },
  { name: "Reishi", group: GRUPPEN.PFLANZEN, level: "red", source: "AGO", alias: "ganoderma lackporling", why: "Hemmt CYP3A4. Die AGO rät ab. Andere Speisepilze sind unbedenklich." },
  { name: "Teufelskralle, Cancer Bush", group: GRUPPEN.PFLANZEN, level: "red", source: "AGO", alias: "harpagophytum sutherlandia", why: "Von diesen Pflanzenpräparaten rät die AGO während der Krebstherapie ab." },
  { name: "Grüntee-Extrakt", group: GRUPPEN.PFLANZEN, level: "red", source: "AGO", alias: "egcg kapseln antioxidantien", why: "Hoch dosierte Extrakte hemmen CYP3A4. Die AGO empfiehlt sie während der Chemotherapie nicht." },
  { name: "Grüner Tee (Getränk)", group: GRUPPEN.PFLANZEN, level: "green", source: "AGO", alias: "matcha sencha", why: "Als Getränk unbedenklich. Nur die hoch dosierten Extrakte in Kapselform sind gemeint." },
  { name: "Quercetin-Präparat", group: GRUPPEN.PFLANZEN, level: "orange", source: "QUER", alias: "quercetin kapseln", why: "Hemmt im Labor CYP2C8, über das Paclitaxel überwiegend abgebaut wird. Am Menschen nicht geklärt. Nur nach Rücksprache." },
  { name: "Mariendistel-Extrakt", group: GRUPPEN.PFLANZEN, level: "orange", source: "DB", alias: "silymarin milk thistle", why: "Silymarin hemmt im Labor CYP3A4. Daten am Menschen sind schwach. Nur nach Rücksprache." },
  { name: "Ginkgo", group: GRUPPEN.PFLANZEN, level: "orange", source: "DB", alias: "ginkgo biloba", why: "Greift in den Arzneimittelabbau ein und kann die Blutungsneigung erhöhen. Nur nach Rücksprache." },
  { name: "Traubensilberkerze", group: GRUPPEN.PFLANZEN, level: "orange", source: "AGO", alias: "cimicifuga black cohosh", why: "Nur im Einzelfall und nach Rücksprache mit dem Behandlungsteam." },
  { name: "Rooibos-Tee", group: GRUPPEN.PFLANZEN, level: "orange", source: "AGO", alias: "rotbusch rooibos", why: "Die AGO bewertet Rooibos mit „eher nicht“, bei schwacher Datenlage. Gelegentlich vertretbar." },
  { name: "Kurkuma (Gewürz)", group: GRUPPEN.PFLANZEN, level: "orange", source: "AGO", alias: "curcuma curry gelbwurz", why: "Als Gewürz in kleinen Mengen vertretbar. Nicht täglich in großen Mengen." },
  { name: "Kurkuma-Latte, Kurkuma-Shot", group: GRUPPEN.PFLANZEN, level: "orange", source: "AGO", alias: "goldene milch ingwer shot", why: "Hoch dosiertes Curcumin kann den Abbau von Paclitaxel verändern. Gelegentlich in Ordnung, nicht regelmäßig." },
  { name: "Ingwer", group: GRUPPEN.PFLANZEN, level: "green", source: "NEUTRO", alias: "ingwertee ginger", why: "Ingwer gilt als gut verträglich und kann gegen Übelkeit helfen. Als Tee oder im Essen unbedenklich." },

  // Nerven und Vitamine
  { name: "Acetyl-L-Carnitin", group: GRUPPEN.NERVEN, level: "red", source: "HERSH", alias: "alc acetylcarnitin l carnitin", why: "Verstärkte in einer Studie mit 409 Frauen die Nervenschäden durch Taxane nach 24 Wochen. Zur Vorbeugung nicht einsetzen. Meiden." },
  { name: "Vitamin-B6-Präparat", group: GRUPPEN.NERVEN, level: "red", source: "S3", alias: "pyridoxin pyridoxal vitamin b6", why: "Vitamin B6 in hohen Dosen kann selbst Nervenschäden verursachen. Die S3-Leitlinie sieht keine ausreichenden Daten zur Vorbeugung von Nervenschäden. Nur nach ärztlicher Rücksprache." },
  { name: "Vitamin-E-Präparat", group: GRUPPEN.NERVEN, level: "orange", source: "S3", alias: "tocopherol tokoferol", why: "Die S3-Leitlinie empfiehlt Vitamin E nicht zur Vorbeugung oder Behandlung von Nervenschäden durch die Chemotherapie." },
  { name: "Hochdosiertes Vitamin C", group: GRUPPEN.NERVEN, level: "orange", source: "S3", alias: "ascorbinsaure antioxidantien", why: "Die S3-Leitlinie rät von hoch dosiertem Vitamin C während der Tumortherapie ab. Obst und Gemüse sind davon nicht betroffen." },
  { name: "Vitamin D", group: GRUPPEN.NERVEN, level: "orange", source: "AGO", alias: "vitamin d3 cholecalciferol", why: "Die AGO empfiehlt Vitamin D nur nach Messung des Blutspiegels." },
  { name: "Selen, Zink als Präparat", group: GRUPPEN.NERVEN, level: "orange", source: "S3", alias: "spurenelemente nahrungserganzung", why: "Nur bei nachgewiesenem Mangel einnehmen. Vorher mit dem Behandlungsteam abstimmen." },
  { name: "Multivitamin-Präparate", group: GRUPPEN.NERVEN, level: "orange", source: "AGO", alias: "vitamintabletten nahrungserganzung", why: "Bei ausgewogener Ernährung von der AGO nicht empfohlen. Enthält das Präparat Vitamin B6 in hoher Dosis, gilt die B6-Regel. Vorher abstimmen." },

  // Alkohol
  { name: "Wein", group: GRUPPEN.ALKOHOL, level: "red", source: "FI", alias: "rotwein weisswein rose weinschorle", why: "Alkohol verstärkt Übelkeit und Schleimhautentzündung und kann die Nerven zusätzlich belasten. Während der Chemotherapie meiden." },
  { name: "Sekt, Prosecco", group: GRUPPEN.ALKOHOL, level: "red", source: "FI", alias: "champagner schaumwein", why: "Alkohol verstärkt Übelkeit und Schleimhautentzündung. Während der Chemotherapie meiden." },
  { name: "Bier", group: GRUPPEN.ALKOHOL, level: "red", source: "FI", alias: "pils weizenbier radler", why: "Alkohol verstärkt Übelkeit und Schleimhautentzündung. Während der Chemotherapie meiden." },
  { name: "Schnaps, Likör", group: GRUPPEN.ALKOHOL, level: "red", source: "FI", alias: "wodka whisky gin rum aperol cocktail", why: "Alkohol verstärkt Übelkeit und Schleimhautentzündung. Während der Chemotherapie meiden." },
  { name: "Alkoholfreies Bier", group: GRUPPEN.ALKOHOL, level: "orange", source: "FI", alias: "alkoholfrei", why: "Oft bis 0,5 Prozent Restalkohol. Gelegentlich in Ordnung, „0,0 Prozent“ ist besser." },
  { name: "Alkoholfreier Wein, Sekt", group: GRUPPEN.ALKOHOL, level: "orange", source: "FI", alias: "alkoholfrei entalkoholisiert", why: "Oft bis 0,5 Prozent Restalkohol. Gelegentlich in Ordnung, „0,0 Prozent“ ist besser." },

  // Schutz vor Infektionen
  { name: "Sushi, Sashimi", group: GRUPPEN.INFEKTION, level: "red", source: "NEUTRO", alias: "roher fisch maki nigiri", why: "Roher Fisch kann Keime tragen. In der Phase der niedrigsten Abwehrkräfte können daraus schwere Infektionen werden. Meiden." },
  { name: "Räucherlachs, Gravad", group: GRUPPEN.INFEKTION, level: "red", source: "NEUTRO", alias: "matjes geraeuchert", why: "Geräucherter und gebeizter Fisch ist nicht erhitzt und kann Listerien tragen. Meiden." },
  { name: "Mett, Tartar, rohes Hackfleisch", group: GRUPPEN.INFEKTION, level: "red", source: "NEUTRO", alias: "hackepeter beef tartare", why: "Rohes Fleisch kann Keime tragen. Nur vollständig durchgegart essen." },
  { name: "Rohschinken, Salami", group: GRUPPEN.INFEKTION, level: "red", source: "NEUTRO", alias: "parmaschinken serrano chorizo", why: "Roh gereifte Wurstwaren sind nicht erhitzt. In der Phase der niedrigsten Abwehrkräfte meiden." },
  { name: "Leberwurst, Pâté, Pastete", group: GRUPPEN.INFEKTION, level: "red", source: "NEUTRO", alias: "streichwurst", why: "Wurst aus der Dose oder vom Bäcker ist nicht keimfrei. Meiden." },
  { name: "Tiramisu, rohe Eier", group: GRUPPEN.INFEKTION, level: "red", source: "NEUTRO", alias: "zabaione mayonnaise rohei hollandaise", why: "Rohe Eier können Salmonellen tragen. Meiden, auch in Mayonnaise und Desserts." },
  { name: "Rohmilchkäse, Weichkäse, Blauschimmel", group: GRUPPEN.INFEKTION, level: "red", source: "NEUTRO", alias: "brie camembert roquefort gorgonzola munster limburger ziegenkaese", why: "Weichkäse aus Rohmilch kann Listerien tragen. Besser pasteurisierte Hart- und Frischkäse wählen." },
  { name: "Sprossen, Keimsprossen", group: GRUPPEN.INFEKTION, level: "red", source: "NEUTRO", alias: "alfalfa sojasprossen", why: "Sprossen sind ein bekannter Träger von Keimen und lassen sich kaum keimfrei waschen. Meiden." },
  { name: "Blattsalat, Fertigsalate", group: GRUPPEN.INFEKTION, level: "orange", source: "NEUTRO", alias: "salat rohkost", why: "Gründlich waschen und zügig verzehren. Abgepackte Salate aus der Kühltheke besser meiden." },
  { name: "Ungewaschenes Obst und Gemüse", group: GRUPPEN.INFEKTION, level: "orange", source: "NEUTRO", alias: "rohkost obst", why: "Vor dem Essen gründlich waschen und bei Bedarf schälen. Angeschnittenes Obst nicht lange stehen lassen." },
  { name: "Frisch gepresster Saft", group: GRUPPEN.INFEKTION, level: "orange", source: "NEUTRO", alias: "smoothie frisch entsaftet", why: "Frisch gepresst und nicht erhitzt. Besser pasteurisierten Saft oder abgekochtes Wasser nehmen." },

  // Präparate und Getränke
  { name: "Soja-Isoflavon-Konzentrate, Rotklee", group: GRUPPEN.PRAEPARATE, level: "orange", source: "AGO", alias: "isoflavone rotklee klimakterium", why: "Konzentrierte Pflanzenöstrogene. Die AGO rät bei Brustkrebs ab. Soja als Lebensmittel ist davon nicht betroffen." },
  { name: "Tofu, Edamame, Sojadrink", group: GRUPPEN.PRAEPARATE, level: "green", source: "AGO", alias: "soja sojamilch tempeh", why: "Soja als Lebensmittel bewertet die AGO neutral. Übliche Mengen sind unbedenklich. Sojalecithin und Sojaöl ebenfalls." },
  { name: "Energy-Drink", group: GRUPPEN.PRAEPARATE, level: "orange", source: "NEUTRO", alias: "red bull taurin", why: "Viel Koffein und Zucker, reizt den Magen. Wasser und Kräutertee sind die bessere Wahl." },
  { name: "Scharfes Essen", group: GRUPPEN.PRAEPARATE, level: "orange", source: "NEUTRO", alias: "chili tabasco sriracha wasabi", why: "Scharfe Gewürze reizen die Schleimhaut. Bei Entzündungen im Mund und Magen-Darm-Trakt besser mild essen." },
  { name: "Rotes Fleisch", group: GRUPPEN.PRAEPARATE, level: "orange", source: "WCRF", alias: "rind schwein lamm steak", why: "Nur in Maßen, höchstens etwa 350 bis 500 g gegart pro Woche. Wichtig ist, dass es vollständig durchgegart ist." },
  { name: "Wurst, Salami", group: GRUPPEN.PRAEPARATE, level: "orange", source: "WCRF", alias: "aufschnitt bratwurst wiener", why: "Verarbeitetes Fleisch gilt als krebserregend. Der WCRF rät zu wenig oder gar nichts." },
  { name: "Kaffee, schwarzer Tee", group: GRUPPEN.PRAEPARATE, level: "green", source: "NEUTRO", alias: "espresso", why: "In üblichen Mengen unbedenklich. Bei Magenbeschwerden oder Sodbrennen besser einschränken." }
];
