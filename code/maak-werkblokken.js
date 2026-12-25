// Maak werkblokken: maakt 1 tot 3 werkblokken voor één deadline.

const ZONE = "Europe/Brussels";
const START_UUR = 17; // het eerste werkblok begint om 17:00
const UREN_STANDAARD = 2; // zo lang duurt een standaardblok
const UREN_DEELTAAK = 1; // zo lang duurt een blok voor één deeltaak

const nu = DateTime.now().setZone(ZONE);
const taak = $("Per deadline").first().json;
const deadline = DateTime.fromISO(taak.deadline, { zone: ZONE });

// Elke tekst in deze lijst wordt één werkblok. We beginnen met één standaardblok.
// Dat blijft zo als de deadline dringend is of als het antwoord van het model niet klopt.
let taken = ["Werken aan"];
let duur = UREN_STANDAARD;

// Het antwoord van het model staat in text. Bij een dringende deadline of een modelfout is er geen text.
const tekst = $input.first().json.text || "";

// Soms zet het model er uitleg rond. Daarom nemen we het stuk van de eerste { tot de laatste }.
const stuk = tekst.slice(tekst.indexOf("{"), tekst.lastIndexOf("}") + 1);

try {
  const deeltaken = JSON.parse(stuk).taken;

  // Controle: het moet een lijst zijn met 2 of 3 teksten, en geen enkele tekst mag leeg zijn.
  let goed =
    Array.isArray(deeltaken) && deeltaken.length >= 2 && deeltaken.length <= 3;
  if (goed) {
    for (const deeltaak of deeltaken) {
      if (typeof deeltaak !== "string" || deeltaak.trim() === "") goed = false;
    }
  }

  if (goed) {
    taken = deeltaken;
    duur = UREN_DEELTAAK;
  }
} catch (fout) {
  // Geen geldige JSON: we houden het standaardblok.
}

// Vandaag kan alleen als het nog geen 17:00 is. Anders is morgen de eerste mogelijke dag.
let eersteDag = nu.startOf("day");
if (nu.hour >= START_UUR) {
  eersteDag = eersteDag.plus({ days: 1 });
}

const blokken = [];

for (let i = 0; i < taken.length; i++) {
  // Het laatste blok valt één dag voor de deadline, het blok daarvoor twee dagen, enzovoort.
  let dag = deadline.startOf("day").minus({ days: taken.length - i });
  if (dag < eersteDag) {
    dag = eersteDag;
  }

  // Elk volgend blok begint later op de avond. Zo overlappen ze niet als ze op dezelfde dag vallen.
  let start = dag.set({ hour: START_UUR + i * duur });

  // Zou het blok pas na de deadline klaar zijn, dan begint het op het volgende hele uur.
  if (start.plus({ hours: duur }) > deadline) {
    start = nu.startOf("hour").plus({ hours: 1 });
  }

  blokken.push({
    json: {
      naam: `${taken[i]}: ${taak.titel}`,
      omschrijving: `Deadline: ${deadline.toFormat("dd/MM/yyyy HH:mm")}. Ingepland door StudyPlanner.`,
      start: start.toISO(),
      eind: start.plus({ hours: duur }).toISO(),
    },
  });
}

return blokken;
