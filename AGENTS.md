# AGENTS.md: StudyPlanner

Instructies voor de coding agent (Claude Code in VS Code). Lees dit bestand volledig voor je iets bouwt of wijzigt. "De student" is de eigenaar van dit project.

## 1. Vaste regels

Deze regels gaan voor op al de rest.

1. **StudyPlanner is niet StudiePlanner.** Dit project heet StudyPlanner, met een y. StudiePlanner, met ie, is een ander, bestaand project in `../StudiePlanner`. Open, lees, kopieer of wijzig daar niets, en gebruik geen workflow, Sheet, agenda, bot of credential van dat project. Weet je niet zeker bij welk project iets hoort, stop dan en vraag het.
2. **De student doet alle commits.** Voer geen git-commando uit dat iets wijzigt (`init`, `add`, `commit`, `push`, `branch`, `stash`, ...). `git status` en `git diff` mogen wel. Stel na elke stap één commitbericht voor, zonder `Co-Authored-By` of een andere vermelding van Claude of contributors.
3. **Zo eenvoudig mogelijk.** Kies de eenvoudigste oplossing die werkt. Geen npm-packages, extra diensten of functies die hier niet staan. Bestaat er een gewone n8n-node voor, schrijf dan geen code.
4. **Werken gaat voor.** Een stap is pas klaar als hij in n8n gedraaid heeft met de echte diensten. Zeg erbij wat je niet getest hebt.
5. **Eén stap tegelijk.** Volg de bouwstappen in deel 10. Stop na elke stap, laat de student testen en wacht op akkoord.
6. **Elke regel uitlegbaar.** De docent kan naar elke regel van een Code-node vragen. Schrijf korte code met gewone `for`- en `if`-regels, Nederlandse namen en commentaar dat zegt waarom. Leg na elke Code-node in de chat, in het Nederlands, uit wat elk stuk doet.
7. **Geheimen blijven geheim.** De Canvas-feed-URL, tokens en keys komen nooit in een node, code, bestand, chat of commitbericht. Vraag er niet naar: de student vult ze zelf in n8n in.
8. **Alleen de n8n-MCP.** Gebruik geen andere gekoppelde tools, zoals Google Agenda, Sheets, Gmail of Slack. Die kunnen aan een ander account hangen, en de workflow zelf moet het werk doen.

## 2. Het project

StudyPlanner is een n8n-workflow voor het vak Code Automation, voor eigen gebruik. Elke ochtend om 07:00 haalt hij deadlines uit de Canvas-kalenderfeed. Nieuwe deadlines binnen 14 dagen komen in een Google Sheet en krijgen 1 tot 3 werkblokken in Google Agenda. Daarna volgt één Telegram-bericht met wat vandaag en deze week telt. De tijdzone is overal `Europe/Brussels`.

De agent bouwt de workflow en schrijft de code. De student regelt accounts en geheimen, test, commit en verdedigt het project. Het voorstel is goedgekeurd; de feedback van de docent zit in deel 3, 10 en 12.

## 3. Beslissingen

**Een docent wijzigt een deadline die al in de Sheet staat.** In Canvas blijft de UID gelijk en verandert alleen de datum. De workflow:

1. ziet dat de datum in de feed verschilt van de datum in de Sheet;
2. verwijdert de oude werkblokken via de `event_ids` in die rij;
3. plant nieuwe werkblokken, ook als de nieuwe datum verder dan 14 dagen ligt;
4. werkt de rij bij en meldt de oude en de nieuwe datum in Telegram.

**Andere keuzes**

- **Kanaal:** alleen Telegram, geen WhatsApp.
- **Geheugen:** de Google Sheet, met één rij per UID. `Remove Duplicates` haalt alleen dubbels binnen dezelfde feed weg. Gebruik nooit "Remove Items Processed in Previous Executions" op de UID: die houdt gewijzigde deadlines tegen.
- **Deadline:** alleen UID's die beginnen met `event-assignment`. Lessen en andere agenda-items tellen niet mee.
- **Dringend:** minder dan 48 uur. Dan geen model, maar meteen één standaardblok, en 🔴 in het bericht.
- **Overlap met andere afspraken:** een extra voor stap 9. In de basisversie mogen blokken overlappen.
- **Aanpasbare getallen:** 14 dagen (`Inplannen?`), 48 uur (`Dringend?` en `Maak bericht`), start om 17:00, 1 uur per deeltaak en 2 uur per standaardblok (bovenaan in `Maak werkblokken`).

## 4. Bestanden

```
AGENTS.md                           dit bestand, Claude Code laadt het automatisch
code/<naam-van-de-node>.js          één bestand per Code-node, exact dezelfde code als in n8n
workflows/studyplanner.json         export van de workflow "StudyPlanner"
workflows/studyplanner-fouten.json  export van de workflow "StudyPlanner - fouten"
test/voorbeeld.ics                  verzonnen deadlines om mee te testen, geen echte gegevens
```

Maak geen `CLAUDE.md` aan: zolang dat bestand bestaat, leest Claude Code `AGENTS.md` niet.

VS Code maakt bestanden op bij het opslaan (Prettier). Gebruik die opmaak ook in de Code-nodes, dan blijven code en n8n gelijk.

## 5. n8n en de MCP-tool

Omgeving:

- n8n: Docker op de pc van de student, `http://localhost:5678`, versie 2.42.7. Op diezelfde n8n kunnen andere projecten staan: blijf daar af (regel 1).
- Model: `openai/gpt-oss-20b` van Groq, met een gratis key in de koppeling `StudyPlanner Groq`. Stopt Groq met dit model, kies dan een ander in de node `Groq-model`.

**Verbinden (student, eenmalig).** n8n heeft een eigen MCP-server; workflows bouwen kan vanaf n8n 2.13.

1. n8n: Instance settings > Instance-level MCP > Enable MCP access.
2. VS Code: typ `/mcp` in de Claude-chat > Add server. Naam `n8n`, transport HTTP, scope local, URL `http://localhost:5678/mcp-server/http`.
3. Start een nieuwe chat, typ opnieuw `/mcp` en meld je aan tot er "Connected" staat.
4. Zet per workflow "Available in MCP" aan (workflowmenu > Settings).

**Werken met de MCP (agent)**

- Zoek nodes en parameters op met `search_nodes` en `get_node_types`. Raad ze niet.
- Controleer met `validate_workflow` voor je iets opslaat.
- `test_workflow` vervangt HTTP, Google en Telegram door nepdata. Dat test de logica, maar telt niet als echte test (regel 4).
- Lees de Data Table `studyplanner_instellingen` niet en vraag geen uitvoeringsdata op van `Haal feed-URL`: daar staat de geheime URL.
- Publiceer pas na akkoord van de student.

**Geen MCP?** Schrijf de workflow als JSON in `workflows/` en laat de student hem importeren (workflowmenu > Import > From file). Een import voegt nodes toe, dus laat eerst alle nodes op het canvas verwijderen. Bouw altijd verder op de laatste export van de student: daarin zijn de credentials en de Sheet al gekozen.

## 6. Voorbereiding door de student

- [ ] Google-bot-account: een aparte agenda `StudyPlanner`, gedeeld met het eigen account. De workflow raakt geen andere agenda aan.
- [x] Google Sheet `StudyPlanner`, tabblad `deadlines`, met in rij 1: `uid`, `titel`, `deadline`, `status`, `event_ids`.
- [x] n8n Data Table `studyplanner_instellingen` met kolom `feed_url` en één rij: de geheime Canvas-URL. Zo staat de URL niet in de export.
- [x] Credentials in n8n: Google Sheets en Google Calendar (bot-account), Telegram (token van BotFather) en de gratis modelkey. Voor Google is een eigen OAuth-client in Google Cloud nodig, met de Sheets, Drive en Calendar API aan (zonder Drive kan je de Sheet niet kiezen). Ze heten `StudyPlanner Google Sheets`, `StudyPlanner Google Calendar`, `StudyPlanner Groq` en `StudyPlanner Telegram`. Controleer na elke import dat de nodes die vier gebruiken, want n8n vult soms vanzelf een koppeling van een ander project in.
- [x] Telegram: klik in de chat met de bot eerst op Start, anders mag hij niets sturen. De chat-ID (een getal, op te vragen bij `@get_id_bot`) staat in de node `Stuur Telegram`. Die is geen geheim, het token wel.
- [x] Pc uit om 07:00: de omgevingsvariabele `N8N_SCHEDULER_ENABLED=true` staat aan, in `compose.override.yml` naast de `compose.yml` van n8n (geldt voor heel deze n8n). Zo haalt n8n één gemiste run in zodra het weer start. Zonder die variabele vervalt de run. Docker en n8n starten niet vanzelf met de pc: dat doet de student.
- [ ] Staat de Google-app op "Testing", dan vervalt de toegang na 7 dagen. Verbind de credential dan opnieuw, zeker voor de demo.

## 7. De workflow

```
Elke ochtend 07:00 > Haal feed-URL > Haal Canvas-feed op > Lees ICS > Verwijder dubbels > Lees Sheet

Lees Sheet    boven:  Vergelijk met Sheet > Inplannen? > Per deadline
              onder:  Maak bericht > Stuur Telegram

Per deadline  boven:  Splits oude werkblokken > Verwijder oud werkblok
(loop)        onder:  Dringend?  dringend > Maak werkblokken
                                 normaal  > Splits in deeltaken > Maak werkblokken
                      Maak werkblokken > Zet in agenda > Bewaar in Sheet > terug naar Per deadline
```

n8n werkt takken af van boven naar onder op het canvas, elke tak eerst volledig. Daarom staat het bericht onderaan en het verwijderen boven het plannen. Het bericht hangt aan `Lees Sheet` en niet aan de loop: zonder nieuwe deadlines draait de loop niet, en het bericht moet elke dag komen.

| Node                    | Type                                             | Instelling                                                                                                                                               |
| ----------------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Elke ochtend 07:00      | Schedule Trigger                                 | Elke dag 07:00. "If Execution Is Missed": Run the Most Recent Missed Execution. Zet de tijdzone in de workflow settings en controleer die na een import. |
| Haal feed-URL           | Data Table, Get                                  | Always Output Data aan: een lege tabel geeft dan een fout in plaats van stilte.                                                                          |
| Haal Canvas-feed op     | HTTP Request, GET                                | URL `{{ $json.feed_url }}`, Response Format **Text** (komt in veld `data`).                                                                              |
| Verwijder dubbels       | Remove Duplicates                                | "Remove Items Repeated Within Current Input", op `uid`.                                                                                                  |
| Lees Sheet              | Google Sheets, Get Row(s)                        | **Execute Once** aan (leest anders één keer per deadline) en **Always Output Data** aan (anders stopt alles bij een lege Sheet).                         |
| Inplannen?              | Filter                                           | Zie de voorwaarde onder deze tabel.                                                                                                                      |
| Per deadline            | Loop Over Items                                  | Batch Size 1. In JSON is uitgang 0 `done` en uitgang 1 `loop`.                                                                                           |
| Splits oude werkblokken | Split Out                                        | Veld `oude_events`. Leeg bij een nieuwe deadline, dan gebeurt er niets.                                                                                  |
| Verwijder oud werkblok  | Google Calendar, Delete                          | On Error: Continue, want het blok kan al met de hand verwijderd zijn.                                                                                    |
| Dringend?               | Switch                                           | `uren_tot_deadline` kleiner dan 48: dringend. Anders: normaal.                                                                                           |
| Splits in deeltaken     | Basic LLM Chain + `Groq-model` (Groq Chat Model) | On Error: Continue. Geen output parser of JSON-modus, dan staat het antwoord in `text`.                                                                  |
| Zet in agenda           | Google Calendar, Create                          | `start`, `eind`, `naam` en `omschrijving` uit `Maak werkblokken`.                                                                                        |
| Bewaar in Sheet         | Google Sheets, Append or Update Row              | Match op `uid`, **Execute Once** aan, Cell Format "Let n8n format" (anders kan Google de datum omzetten).                                                |
| Stuur Telegram          | Telegram, Send Message                           | Chat ID: de eigen chat van de student. Parse Mode **HTML** (de standaard Markdown struikelt over `_` en `[` in titels), n8n-attribution uit.             |

Zet **Retry On Fail** (3 pogingen, 5000 ms) op elke node die een externe dienst gebruikt.

```
Inplannen?       {{ $json.uren_tot_deadline > 0 && ($json.actie === 'gewijzigd' || ($json.actie === 'nieuw' && $json.uren_tot_deadline <= 14 * 24)) }}
Bewaar in Sheet  uid, titel, deadline   uit {{ $('Per deadline').first().json }}
                 status                 gepland (bij nieuw) of gewijzigd
                 event_ids              {{ $('Zet in agenda').all().map(e => e.json.id).join(',') }}
```

Prompt voor `Splits in deeltaken`. Het model krijgt alleen de titel, geen andere gegevens:

```
Splits deze schooltaak in 2 of 3 korte deeltaken van ongeveer 1 uur.
Schrijf de deeltaken in het Nederlands.
Antwoord alleen met JSON, zonder uitleg: {"taken": ["...", "..."]}
Taak: {{ $json.titel }}
```

## 8. Regels per Code-node

Alle Code-nodes draaien in "Run Once for All Items". `DateTime` (Luxon) zit al in n8n.

**Lees ICS** maakt van de feed één item per deadline: `uid`, `titel`, `deadline`, `uren_tot_deadline`.

- Een regel die met een spatie of tab begint, hoort bij de vorige regel. Plak die eerst aan elkaar.
- Splits op `BEGIN:VEVENT`. Lees alleen `UID`, `SUMMARY` en `DTSTART`, nooit `DESCRIPTION`.
- Eindigt de datum op `Z`, dan is het een datum met uur in UTC. Anders telt alleen de datum (eerste 8 cijfers) en is het uur 23:59 in Brussel: zo schrijft Canvas een deadline van 23:59.
- Zet `\,` en `\;` in titels om naar gewone tekens.
- Geen enkele deadline (ook bij een leeg antwoord zonder veld `data`) of een ongeldige datum: `throw new Error(...)` met een duidelijke Nederlandse tekst.

| In de feed                    | Wordt `deadline`                           |
| ----------------------------- | ------------------------------------------ |
| `DTSTART;VALUE=DATE:20261224` | `2026-12-24T23:59:00.000+01:00`            |
| `DTSTART:20261228T110000Z`    | `2026-12-28T12:00:00.000+01:00`            |
| `DTSTART:20270615T160000Z`    | `2027-06-15T18:00:00.000+02:00` (zomeruur) |

**Vergelijk met Sheet** geeft elke deadline uit `$('Verwijder dubbels').all()` een `actie`. De input zijn de rijen uit de Sheet; sla rijen zonder `uid` over.

- Geen rij met deze `uid`: `nieuw`. Een rij met een andere `deadline`: `gewijzigd`. Anders: `bekend`.
- Alleen bij `gewijzigd`: vul `oude_deadline` en `oude_events` (lijst uit `event_ids`). Bij de andere is `oude_events` een lege lijst, anders verdwijnen er goede werkblokken.

**Maak werkblokken** maakt 1 tot 3 blokken voor `$('Per deadline').first().json`.

- Controle van het model: neem in `text` het stuk van de eerste `{` tot de laatste `}`, lees het als JSON en eis een lijst `taken` met 2 of 3 niet-lege teksten. Klopt dat niet, of is er geen `text` (dringend of modelfout): één standaardblok van 2 uur.
- Dag: blok `i` van `n` (tellen vanaf 0) valt `n - i` dagen voor de deadline, maar nooit voor vandaag, of voor morgen als het al 17:00 is.
- Uur: 17:00 plus `i` keer de blokduur. Zo overlappen blokken van dezelfde deadline nooit.
- Eindigt een blok na de deadline (kan alleen bij dringend), begin dan op het volgende hele uur.

**Maak bericht** maakt één tekst, ook als er niets te melden is ("Geen deadlines deze week").

- Vandaag en Deze week (de 7 dagen erna) uit `$('Verwijder dubbels').all()`, op datum gesorteerd, met 🔴 bij minder dan 48 uur.
- Nieuw ingepland en Gewijzigd (oude en nieuwe datum) uit `$('Inplannen?').all(0)`.
- Vervang `&`, `<` en `>` in titels door `&amp;`, `&lt;` en `&gt;`, anders weigert Telegram het bericht.

## 9. Foutafhandeling

| Wat gaat mis                                | Wat doet de workflow                                                         |
| ------------------------------------------- | ---------------------------------------------------------------------------- |
| Canvas, Google of Telegram antwoordt niet   | 3 pogingen, dan stopt hij en meldt de error workflow het.                    |
| Feed leeg, onleesbaar of ongeldige datum    | `Lees ICS` gooit een fout, de workflow stopt en de error workflow meldt het. |
| Deadline staat al in de Sheet, zelfde datum | `bekend`: overslaan, geen tweede afspraak.                                   |
| Deadline staat al in de Sheet, andere datum | `gewijzigd`: zie deel 3.                                                     |
| Model antwoordt niet of fout                | 3 pogingen, dan één standaardblok van 2 uur.                                 |

Error workflow `StudyPlanner - fouten`: `Bij een fout` (Error Trigger) > `Stuur foutmelding` (Telegram), met de naam van de node en de foutmelding. Elk woord met een `/` erin wordt `[url]`: zo lekt de feed-URL ook niet als `https://` ervoor ontbreekt. Gebruik daarna dezelfde HTML-vervanging als hierboven. Kies deze workflow bij "Error workflow" in de settings van StudyPlanner en publiceer ze allebei, want een error workflow die niet gepubliceerd is, slaat n8n over. Een error workflow start alleen bij automatische runs, niet bij handmatige.

## 10. Bouwstappen

Sluit elke stap zo af: vertel wat er gebouwd is en hoe de student het test, leg nieuwe code uit, laat de student de workflow exporteren naar `workflows/`, voer de controle uit deel 12 uit en stel één commitbericht voor. Vink de stap pas af na akkoord.

- [ ] **0. Voorbereiding.** Overloop deel 5 en 6 met de student. Vraag of alles klaar is, niet naar de geheimen zelf.
- [x] **1. Feed lezen.** Trigger tot en met `Verwijder dubbels`. Klaar als titels en lokale tijden kloppen met Canvas, ook bij 23:59.
- [x] **2. Vergelijken.** `Lees Sheet`, `Vergelijk met Sheet`, `Inplannen?`. Klaar als bij een lege Sheet alleen deadlines binnen 14 dagen overblijven.
- [x] **3. Plannen.** `Per deadline`, `Maak werkblokken` (nog zonder model), `Zet in agenda`, `Bewaar in Sheet`. Klaar als een tweede run niets nieuws toevoegt.
- [x] **4. Gewijzigde deadline.** `Splits oude werkblokken`, `Verwijder oud werkblok`. Klaar als test 3 slaagt; het Telegram-deel volgt in stap 6.
- [x] **5. Dringend en model.** `Dringend?`, `Splits in deeltaken` en de controle. Klaar als test 4 en 5 slagen; het Telegram-deel volgt in stap 6.
- [x] **6. Dagelijks bericht.** `Maak bericht`, `Stuur Telegram`. Klaar als test 6 slaagt en het bericht ook 🔴 en gewijzigde deadlines toont (test 3 en 4).
- [x] **7. Fouten.** Retry On Fail en de error workflow. Klaar als test 7 slaagt.
- [x] **8. Afronden.** Alle tests uit deel 11, publiceren, exporteren en de controle uit deel 12.
- [ ] **9. Extra, alleen als stap 8 klaar is en de student het vraagt.** Werkblokken zonder overlap met andere afspraken. Stel eerst een eenvoudige aanpak voor.

## 11. Eindtest

Gepinde testdata werkt alleen in handmatige runs. Ruim testrijen en testblokken daarna op.

1. Lege Sheet: deadlines binnen 14 dagen staan in Sheet en agenda, met de juiste tijd.
2. Meteen opnieuw draaien: niets komt dubbel.
3. Wijzig in de Sheet de `deadline` van één rij (in Canvas kan de student dat niet) en draai opnieuw: oude blokken weg, nieuwe blokken erin, rij bijgewerkt, wijziging in Telegram.
4. Deadline binnen 48 uur (pin `test/voorbeeld.ics` met datums van nu): model overgeslagen, één blok van 2 uur, 🔴 in het bericht.
5. Pin onzin als antwoord van het model: één standaardblok van 2 uur.
6. Geen deadlines deze week: het bericht komt toch.
7. Tijdelijk een foute URL en een automatische run (zet de starttijd even op enkele minuten later en publiceer): Telegram meldt de fout, zonder URL. In stap 7 getest met een foute URL in de node `Haal Canvas-feed op`. Met een foute URL in `studyplanner_instellingen` is het niet getest: dat sloeg de student in stap 8 over.

## 12. Controle voor elke commit en voor het indienen

Een geheim dat ooit gecommit is, blijft in de git-geschiedenis staan. Controleer dus ook voor elke commit, niet alleen op het einde.

1. Unpin alle data in n8n: gepinde data gaat mee in de export.
2. Exporteer de workflows naar `workflows/` (workflowmenu > Export JSON).
3. Voer dit uit in de projectmap. Geen resultaat betekent dat er geen feed-URL, bot-token, Groq-key of gepinde data gevonden is:

```powershell
Select-String -Path workflows\*.json, code\*.js -Pattern 'feeds/calendars', 'user_\w{20,}', '\d{8,}:[\w-]{30,}', 'gsk_\w{20,}', '"pinData":\s*\{\s*("|$)'
```

4. Voor het indienen: kijk ook screenshots na, want de feed-URL is zichtbaar in de output van `Haal feed-URL`. En de student kan elke regel van elke Code-node uitleggen.

## 13. Bekende beperkingen

- Geeft een docent een groep of sectie een aparte datum, dan maakt Canvas een nieuwe UID. De workflow plant die als nieuwe deadline en de oude blokken blijven staan. Ook van een deadline die uit Canvas verdwijnt, blijven de blokken staan.
- Bij een gewijzigde deadline worden alle blokken vervangen, ook blokken die al voorbij zijn.
- n8n probeert altijd een hele node opnieuw. Mislukt pas het tweede of derde werkblok van een deadline, dan maakt `Zet in agenda` het eerste blok nog eens. Dat blok staat dan dubbel in de agenda.
- Lukt het verwijderen van een oud werkblok niet, dan komt het nieuwe blok er toch bij. Het oude blok moet je dan zelf uit de agenda halen. n8n probeert dit alleen opnieuw als het eerste oude blok van de deadline mislukt.
- Werkt het model niet meer (limiet bereikt, key ingetrokken of model gestopt), dan komt er geen melding. Je ziet het aan de werkblokken: die heten dan ook bij niet-dringende deadlines "Werken aan".
- Is Telegram zelf onbereikbaar, dan komt het bericht van die dag niet aan, en de foutmelding ook niet. De planning is dan wel gebeurd. Wat nieuw of gewijzigd was, zie je dan alleen in de kolom `status` van de Sheet.
- Stopt de workflow precies tussen agenda en Sheet, dan kan één deadline dubbele blokken krijgen. De foutmelding in Telegram waarschuwt daarvoor.
