// Lees ICS: maakt van de tekst van de Canvas-feed één item per deadline.

const ZONE = "Europe/Brussels";
const nu = DateTime.now();

// Is het antwoord van Canvas helemaal leeg, dan bestaat het veld data niet.
// Met || "" werken we dan verder met een lege tekst, en stopt de code onderaan met een duidelijke fout.
const feed = $input.first().json.data || "";

// Canvas knipt lange regels in stukken. Het vervolg begint met een spatie of tab.
// We plakken die stukken aan elkaar, anders verliest een lange titel zijn einde.
const tekst = feed.replace(/\r?\n[ \t]/g, "");

// Elk agenda-item begint met BEGIN:VEVENT. Het stuk daarvoor is de kop van de feed.
// Die kop slaan we over met slice(1).
const blokken = tekst.split("BEGIN:VEVENT").slice(1);

const deadlines = [];

for (const blok of blokken) {
  let uid = "";
  let titel = "";
  let datum = "";

  // Elke regel is NAAM:waarde. We hebben maar drie velden nodig.
  for (const regel of blok.split(/\r?\n/)) {
    const waarde = regel.slice(regel.indexOf(":") + 1).trim();
    if (regel.startsWith("UID")) uid = waarde;
    if (regel.startsWith("SUMMARY")) titel = waarde;
    if (regel.startsWith("DTSTART")) datum = waarde;
  }

  // Alleen opdrachten zijn deadlines. Lessen en andere items slaan we over.
  if (!uid.startsWith("event-assignment")) continue;

  // Canvas zet een \ voor komma's en puntkomma's in een titel. Die halen we weg.
  titel = titel.replaceAll("\\,", ",").replaceAll("\\;", ";");

  let deadline;
  if (datum.endsWith("Z")) {
    // Met Z: datum en uur in UTC. fromISO zet dat om naar Brusselse tijd.
    deadline = DateTime.fromISO(datum, { zone: ZONE });
  } else {
    // Zonder Z: alleen een datum. Zo schrijft Canvas een deadline van 23:59.
    deadline = DateTime.fromISO(datum.slice(0, 8), { zone: ZONE }).set({
      hour: 23,
      minute: 59,
    });
  }

  // Een deadline met een ongeldige datum mag niet stil verdwijnen: stop met een fout.
  if (!deadline.isValid) {
    throw new Error(`Ongeldige datum in de Canvas-feed bij "${titel}"`);
  }

  deadlines.push({
    json: {
      uid: uid,
      titel: titel,
      deadline: deadline.toISO(),
      uren_tot_deadline: deadline.diff(nu, "hours").hours,
    },
  });
}

// Geen enkele deadline: dan is de feed leeg of onleesbaar.
if (deadlines.length === 0) {
  throw new Error(
    "Geen deadlines gevonden: de Canvas-feed is leeg of onleesbaar",
  );
}

return deadlines;
