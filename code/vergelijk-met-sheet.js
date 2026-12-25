// Vergelijk met Sheet: geeft elke deadline uit de feed een actie: nieuw, gewijzigd of bekend.

// De input zijn de rijen uit de Google Sheet: één rij per deadline die al gepland is.
// We bewaren ze per uid, zodat we de rij van een deadline meteen terugvinden.
const rijen = {};

for (const item of $input.all()) {
  const rij = item.json;
  // Is de Sheet leeg, dan krijgen we één leeg item zonder uid. Dat slaan we over.
  if (!rij.uid) continue;
  rijen[rij.uid] = rij;
}

const resultaat = [];

// De deadlines zelf komen uit de feed, dus uit de node Verwijder dubbels.
for (const item of $("Verwijder dubbels").all()) {
  const taak = item.json;
  const rij = rijen[taak.uid];

  let actie = "bekend";
  let oudeDeadline = "";
  let oudeEvents = [];

  if (!rij) {
    // Deze uid staat nog niet in de Sheet.
    actie = "nieuw";
  } else if (rij.deadline !== taak.deadline) {
    // Zelfde uid, andere datum: de docent heeft de deadline gewijzigd.
    actie = "gewijzigd";
    oudeDeadline = rij.deadline;
    // In de Sheet staan de id's van de oude werkblokken in één cel, met komma's ertussen.
    // We maken er een lijst van, zodat elk oud werkblok apart verwijderd kan worden.
    if (rij.event_ids) oudeEvents = rij.event_ids.split(",");
  }

  resultaat.push({
    json: {
      uid: taak.uid,
      titel: taak.titel,
      deadline: taak.deadline,
      uren_tot_deadline: taak.uren_tot_deadline,
      actie: actie,
      oude_deadline: oudeDeadline,
      oude_events: oudeEvents,
    },
  });
}

return resultaat;
