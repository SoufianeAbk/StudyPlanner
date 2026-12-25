// Maak bericht: maakt één Telegram-bericht met wat vandaag en deze week telt.

const ZONE = "Europe/Brussels";
const UREN_DRINGEND = 48; // zelfde grens als in de node Dringend?
const DAGEN_WEEK = 7; // zoveel dagen na vandaag horen bij Deze week

const nu = DateTime.now().setZone(ZONE).setLocale("nl");

// Telegram leest het bericht als HTML. Een &, < of > in een titel moeten we dan anders schrijven.
function veilig(tekst) {
  return tekst
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

// Maakt een datum kort, bijvoorbeeld "vr 25/12 23:59".
function kort(datum) {
  const moment = DateTime.fromISO(datum, { zone: ZONE, locale: "nl" });
  return moment.toFormat("ccc dd/MM HH:mm");
}

// Deel 1: welke deadlines vallen vandaag of in de 7 dagen erna? De eerste komt bovenaan.
let vandaag = "";
let week = "";

const deadlines = $("Verwijder dubbels").all();
deadlines.sort((a, b) => a.json.uren_tot_deadline - b.json.uren_tot_deadline);

for (const item of deadlines) {
  const taak = item.json;

  // Deadlines die al voorbij zijn, slaan we over.
  if (taak.uren_tot_deadline <= 0) continue;

  // Hoeveel dagen na vandaag is dat? 0 is vandaag, 1 is morgen.
  const dag = DateTime.fromISO(taak.deadline, { zone: ZONE }).startOf("day");
  const dagen = dag.diff(nu.startOf("day"), "days").days;

  let teken = "•";
  if (taak.uren_tot_deadline < UREN_DRINGEND) teken = "🔴";
  const regel = `${teken} ${kort(taak.deadline)} ${veilig(taak.titel)}\n`;

  if (dagen === 0) {
    vandaag += regel;
  } else if (dagen <= DAGEN_WEEK) {
    week += regel;
  }
}

// Deel 2: wat heeft de workflow in deze run ingepland?
let nieuw = "";
let gewijzigd = "";

for (const item of $("Inplannen?").all(0)) {
  const taak = item.json;
  const titel = veilig(taak.titel);

  if (taak.actie === "nieuw") {
    nieuw += `• ${kort(taak.deadline)} ${titel}\n`;
  } else {
    gewijzigd += `• ${titel}: was ${kort(taak.oude_deadline)}, nu ${kort(taak.deadline)}\n`;
  }
}

// Deel 3: zet de stukken onder elkaar. Een stuk zonder deadlines laten we weg.
let bericht = `<b>StudyPlanner, ${nu.toFormat("cccc d MMMM")}</b>\n`;

if (vandaag === "" && week === "") bericht += "\nGeen deadlines deze week.\n";
if (vandaag !== "") bericht += `\n<b>Vandaag</b>\n${vandaag}`;
if (week !== "") bericht += `\n<b>Deze week</b>\n${week}`;
if (nieuw !== "") bericht += `\n<b>Nieuw ingepland</b>\n${nieuw}`;
if (gewijzigd !== "") bericht += `\n<b>Gewijzigd</b>\n${gewijzigd}`;

return [{ json: { bericht: bericht } }];
