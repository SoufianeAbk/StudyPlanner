// Maak werkblokken: maakt de werkblokken voor één deadline.

const ZONE = 'Europe/Brussels';
const START_UUR = 17; // een werkblok begint om 17:00
const UREN_STANDAARD = 2; // zo lang duurt een standaardblok

const nu = DateTime.now().setZone(ZONE);
const taak = $('Per deadline').first().json;
const deadline = DateTime.fromISO(taak.deadline, { zone: ZONE });

// Elke tekst in deze lijst wordt één werkblok. Nu is dat altijd één standaardblok.
const taken = ['Werken aan'];
const duur = UREN_STANDAARD;

// Vandaag kan alleen als het nog geen 17:00 is. Anders is morgen de eerste mogelijke dag.
let eersteDag = nu.startOf('day');
if (nu.hour >= START_UUR) {
  eersteDag = eersteDag.plus({ days: 1 });
}

const blokken = [];

for (let i = 0; i < taken.length; i++) {
  // Het laatste blok valt één dag voor de deadline, het blok daarvoor twee dagen, enzovoort.
  let dag = deadline.startOf('day').minus({ days: taken.length - i });
  if (dag < eersteDag) {
    dag = eersteDag;
  }

  // Elk volgend blok begint later op de avond. Zo overlappen ze niet als ze op dezelfde dag vallen.
  let start = dag.set({ hour: START_UUR + i * duur });

  // Zou het blok pas na de deadline klaar zijn, dan begint het op het volgende hele uur.
  if (start.plus({ hours: duur }) > deadline) {
    start = nu.startOf('hour').plus({ hours: 1 });
  }

  blokken.push({
    json: {
      naam: `${taken[i]}: ${taak.titel}`,
      omschrijving: `Deadline: ${deadline.toFormat('dd/MM/yyyy HH:mm')}. Ingepland door StudyPlanner.`,
      start: start.toISO(),
      eind: start.plus({ hours: duur }).toISO(),
    },
  });
}

return blokken;
