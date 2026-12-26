# StudyPlanner

Een n8n-workflow die elke ochtend de deadlines uit mijn Canvas-kalender haalt, werkblokken in Google Agenda zet en via Telegram meldt wat vandaag en deze week telt.

Eindwerk van Soufiane Abakkiou voor het vak Code Automation.

## Wat de workflow doet

- Start elke ochtend om 07:00 (tijdzone `Europe/Brussels`).
- Leest de opdrachten uit de Canvas-kalenderfeed. Lessen en andere agenda-items tellen niet mee.
- Zet elke nieuwe deadline binnen 14 dagen als rij in een Google Sheet en plant er 1 tot 3 werkblokken voor in Google Agenda.
- Laat een taalmodel de deadline opsplitsen in 2 of 3 deeltaken. Klopt het antwoord niet, dan komt er één standaardblok van 2 uur.
- Plant bij een dringende deadline (minder dan 48 uur) meteen één blok van 2 uur, zonder model.
- Vervangt de werkblokken als de datum van een deadline wijzigt.
- Stuurt elke dag één Telegram-bericht met Vandaag, Deze week, Nieuw ingepland en Gewijzigd. Dringende deadlines krijgen 🔴.
- Meldt een mislukte automatische run in Telegram, via een tweede workflow.

## Opbouw

```
Elke ochtend 07:00 > Haal feed-URL > Haal Canvas-feed op > Lees ICS > Verwijder dubbels > Lees Sheet

Lees Sheet    boven:  Vergelijk met Sheet > Inplannen? > Per deadline
              onder:  Maak bericht > Stuur Telegram

Per deadline  boven:  Splits oude werkblokken > Verwijder oud werkblok
(loop)        onder:  Dringend?  dringend > Maak werkblokken
                                 normaal  > Splits in deeltaken > Maak werkblokken
                      Maak werkblokken > Zet in agenda > Bewaar in Sheet > terug naar Per deadline
```

n8n voert de bovenste tak eerst volledig uit. Daardoor verdwijnen oude werkblokken vóór er nieuwe komen, en wordt het bericht pas na het plannen gemaakt.

| Node                  | Code                          | Wat de code doet                                    |
| --------------------- | ----------------------------- | --------------------------------------------------- |
| `Lees ICS`            | `code/lees-ics.js`            | Leest de kalenderfeed: één item per opdracht        |
| `Vergelijk met Sheet` | `code/vergelijk-met-sheet.js` | Noemt elke deadline nieuw, gewijzigd of bekend      |
| `Maak werkblokken`    | `code/maak-werkblokken.js`    | Controleert het antwoord van het model, kiest tijden |
| `Maak bericht`        | `code/maak-bericht.js`        | Stelt het Telegram-bericht op                       |

## Mappen

```
code/        de code van elke Code-node, gelijk aan wat in n8n staat
workflows/   export van "StudyPlanner" en "StudyPlanner - fouten"
test/        voorbeeld.ics met verzonnen deadlines
```

## Wat je nodig hebt

- n8n, getest met versie 2.42.7 in Docker
- een Canvas-account met een kalenderfeed
- een Google-account (liefst een apart bot-account) met een eigen OAuth-client in Google Cloud, waarin de Sheets, Drive en Calendar API aanstaan
- een Telegram-bot
- een API-key van Groq (gratis)

## Installatie

1. **Google Agenda:** maak een agenda `StudyPlanner` en deel ze met je eigen account.
2. **Google Sheet:** maak een Sheet `StudyPlanner` met een tabblad `deadlines`. Zet in rij 1: `uid`, `titel`, `deadline`, `status`, `event_ids`.
3. **Telegram:** maak een bot via `@BotFather`, klik in de chat met de bot op Start en zoek je chat-ID op (bijvoorbeeld met `@get_id_bot`).
4. **Data Table in n8n:** maak `studyplanner_instellingen` met de kolom `feed_url` en één rij met de URL van je Canvas-kalenderfeed. Die URL is geheim.
5. **Credentials in n8n:** `StudyPlanner Google Sheets`, `StudyPlanner Google Calendar`, `StudyPlanner Groq` en `StudyPlanner Telegram`.
6. **Importeren:** maak voor elk bestand in `workflows/` een lege workflow en kies in het menu Import from file.
7. **Invullen:** kies in de nodes je eigen credentials, Sheet en agenda. Vul je chat-ID in bij `Stuur Telegram` en `Stuur foutmelding`.
8. **Instellingen van StudyPlanner:** zet de tijdzone op `Europe/Brussels` en kies `StudyPlanner - fouten` als error workflow.
9. **Publiceren:** publiceer beide workflows. Een error workflow die niet gepubliceerd is, slaat n8n over.

Staat de pc om 07:00 uit? Met `N8N_SCHEDULER_ENABLED=true` (bijvoorbeeld in `compose.override.yml`) haalt n8n één gemiste run in zodra het weer start.

Staat de Google-app op "Testing", dan vervalt de toegang na 7 dagen en verbind je de Google-credentials opnieuw.

## Aanpassen

| Wat                                | Standaard            | Waar                             |
| ---------------------------------- | -------------------- | -------------------------------- |
| Starttijd van de workflow          | 07:00                | `Elke ochtend 07:00`             |
| Hoe ver vooruit plannen            | 14 dagen             | `Inplannen?`                     |
| Grens voor dringend                | 48 uur               | `Dringend?` én `Maak bericht`    |
| Begin van het eerste werkblok      | 17:00                | bovenaan `Maak werkblokken`      |
| Duur per deeltaak / standaardblok  | 1 uur / 2 uur        | bovenaan `Maak werkblokken`      |
| Taalmodel                          | `openai/gpt-oss-20b` | `Groq-model`                     |

## Testen

`test/voorbeeld.ics` bevat verzonnen deadlines. Pas eerst de datums aan als ze voorbij zijn, of zet er een binnen 48 uur om een dringende deadline te testen. Zet het bestand dan als testdata op het klembord:

```powershell
@{ data = Get-Content -Raw test\voorbeeld.ics } | ConvertTo-Json -AsArray | Set-Clipboard
```

Plak dat in n8n als uitvoer van `Haal Canvas-feed op` (bewerk de output en pin ze) en start de workflow handmatig.

Let op: ook zo'n test schrijft echt in de Sheet en de agenda. Ruim daarna de testrijen en testblokken op en haal de gepinde data weg. De error workflow start alleen bij automatische runs.

## Als er iets misgaat

| Wat gaat mis                                 | Wat de workflow doet                                   |
| -------------------------------------------- | ------------------------------------------------------ |
| Canvas, Google of Telegram antwoordt niet    | 3 pogingen, dan stoppen en de fout melden              |
| Feed leeg, onleesbaar of een ongeldige datum | `Lees ICS` stopt met een fout, die wordt gemeld        |
| Deadline staat al in de Sheet, zelfde datum  | Overslaan, geen tweede afspraak                        |
| Deadline staat al in de Sheet, andere datum  | Oude werkblokken vervangen                             |
| Model antwoordt niet of fout                 | Eén standaardblok van 2 uur                            |

## Bekende beperkingen

- Werkblokken kunnen overlappen met andere afspraken.
- Verdwijnt een deadline uit Canvas, of krijgt een groep een aparte datum (dan maakt Canvas een nieuwe UID), dan blijven de oude blokken staan.
- Bij een gewijzigde datum worden ook blokken vervangen die al voorbij zijn.
- Lukt het verwijderen van een oud werkblok niet, dan komt er geen melding en haal je het zelf weg.
- Herhaalpogingen gelden per node: mislukt pas het tweede of derde werkblok, dan kan het eerste dubbel in de agenda staan.
- Stopt de workflow tussen de agenda en de Sheet, dan kan een deadline dubbele blokken krijgen.
- Werkt het model niet meer, dan komt er geen melding. Alle nieuwe blokken heten dan "Werken aan".
- Is Telegram onbereikbaar, dan komt ook de foutmelding niet aan.

## Geheimen

De feed-URL, het bot-token en de Groq-key staan alleen in n8n (Data Table en credentials), nooit in een bestand. Controleer dat voor elke commit. Geen resultaat is goed:

```powershell
Select-String -Path workflows\*.json, code\*.js -Pattern 'feeds/calendars', 'user_\w{20,}', '\d{8,}:[\w-]{30,}', 'gsk_\w{20,}', '"pinData":\s*\{\s*("|$)'
```
