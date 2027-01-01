# Sonoff Shutter Card

[![Release](https://img.shields.io/github/v/release/airox2001/sonoff-shutter-card)](https://github.com/airox2001/sonoff-shutter-card/releases)
[![License: MIT](https://img.shields.io/github/license/airox2001/sonoff-shutter-card)](LICENSE)

An animated Home Assistant card for **roller shutters driven by Sonoff / eWeLink relays** that only know
**open, close and stop** (for example a Sonoff Dual R3 in motor mode, a MINI R4M or a ZBCurtain, through the
[Sonoff integration by AlexxIT](https://github.com/AlexxIT/SonoffLAN) and the eWeLink app).
These relays often have no position sensor and a state that does not change while the shutter runs, so the card
**estimates the position from the travel time** you measured, **animates every run** (started from the card,
from the eWeLink app or from the wall switch) and can **stop at any percentage**. Five styles:
futuristic, industrial, sport, glass and cyber. Since 0.2.0 it can also draw a **motorised tilt window**
(`window_type: tilt`).

![Sonoff Shutter Card in its five styles](images/styles.png)

*Italiano più sotto ⬇️*

## What it shows

- A **window with the shutter** (or, with `window_type: tilt`, a **tilt window** whose sash leans in) drawn in the card's style, day or night sky (from `sun.sun`), an arrow while it moves
- The **position in %**, moving continuously during a run (CSS animation, no fast timers), with an *estimate* tag
  when it comes from the travel time
- The state: open, closed, open at X %, opening, closing (with the target, e.g. *Closing → 30%*), unavailable
- **▲ Open, ■ Stop, ▼ Close** (inverted with `window_type: tilt`) and a **slider** to go to a percentage
- **Stop at a percentage**: the card sends open or close, then `stop_cover` after the right number of seconds
- The animation starts **as soon as the card sends a command**: it does not wait for an `opening` / `closing` state
- Runs started **from outside** are followed too: an `opening` / `closing` state, a change from `closed` to `open`
  (or from `open` to `closed`) reported by the relay, or a new `current_position` if the integration reports one
  (the card then uses it to correct itself)
- **Double tap to confirm** on Open, Close and the slider ("Tap again to confirm", 3 s). The first tap stores the exact command;
  if the shutter changes state in the meantime the confirmation is cancelled and nothing is sent. **Stop is always immediate**
- Tap the window or the name for the usual Home Assistant details
- Unavailable relays and service errors are shown on the card, they never break it; a wrong or renamed `entity`
  shows **Entity not found: `<id>`** and the card recovers by itself when the entity appears

![The estimated position during a 22-second run](images/sequence.png)

## The five styles

| `style` | Look |
|---|---|
| `futuristic` | Dark navy grid, cyan neon with violet, a scanning light, glowing slats |
| `industrial` | Brushed metal with rivets, brass buttons, grey steel slats and yellow-black hazard stripes while it moves |
| `sport` | Carbon fibre, red to orange slanted buttons, racing stripes, italic numbers |
| `glass` | Frosted glass with white slats, for colourful backgrounds |
| `cyber` | Purple and magenta synthwave with a horizon grid |

## Tilt windows (`window_type: tilt`)

For a motorised **tilt window** (hopper / bottom-hinged window, *vasistas* in Italian) driven by the same kind of relay,
add `window_type: tilt`. The card then draws the sash hinged at the bottom: its top edge leans into the room **in
proportion to the percentage** (0 % closed, 100 % fully tilted open), with the same timed animation, estimate and stop at a
percentage as the shutter. The arrows are inverted, because opening moves the sash down: **▼ opens, ▲ closes**
(the buttons still call `cover.open_cover` and `cover.close_cover`, and the slider works as before).

![window_type: tilt in the five styles](images/tilt.png)

```yaml
type: custom:sonoff-shutter-card
entity: cover.sonoff_garage_window
window_type: tilt
travel_time: 20
style: futuristic
```

Without `window_type` (or with any value other than `tilt`) the card draws the roller shutter exactly as in 0.1.x.
Thanks to [@ciro80](https://github.com/ciro80) for the idea ([issue #1](https://github.com/airox2001/sonoff-shutter-card/issues/1)).

## Installation

Search for **Sonoff Shutter Card** in HACS / Marketplace and install it:

- **Home Assistant Marketplace (2026.11 and newer):** Settings → Marketplace, search for *Sonoff Shutter Card* and install it.
- **HACS (2026.10 and older):** open HACS, search for *Sonoff Shutter Card* and download it.

**Manual:** copy `sonoff-shutter-card.js` to `/config/www/`, then in Settings → Dashboards → ⋮ → Resources add
`/local/sonoff-shutter-card.js` with type **JavaScript module**. Reload the browser.

## Configuration

The card is set up in YAML. In a dashboard: Add card → Manual, then paste:

```yaml
type: custom:sonoff-shutter-card
entity: cover.sonoff_1000abcdef
travel_time_up: 25      # seconds from fully closed to fully open
travel_time_down: 23    # seconds from fully open to fully closed
style: futuristic       # futuristic, industrial, sport, glass, cyber
lang: en                # it (default) or en
```

| Option | Default | Meaning |
|---|---|---|
| `entity` | required | The `cover.*` entity of the Sonoff / eWeLink shutter relay |
| `window_type` | `shutter` | `shutter` (roller shutter) or `tilt` (tilt window: the sash leans in proportion to the percentage, ▼ opens and ▲ closes). Any other value is treated as `shutter` |
| `travel_time_up` | `travel_time`, else `travel_time_down`, else `30` | Seconds for a full opening run (0 → 100 %) |
| `travel_time_down` | `travel_time`, else `travel_time_up` | Seconds for a full closing run (100 → 0 %) |
| `travel_time` | `30` | One time for both directions, used when the two keys above are missing |
| `position_by_time` | `true` | Go to a percentage with open/close + stop. Set `false` if the entity really supports `set_cover_position`: the card then sends the position and only animates (covers without `set_cover_position` always use open/close + stop) |
| `confirm` | `true` | Double tap for Open, Close and the slider. Stop never asks |
| `style` | `futuristic` | `futuristic`, `industrial`, `sport`, `glass` or `cyber` |
| `lang` | `it` | Language of the labels: `it` or `en` |
| `name` | the entity's name | Name shown on the card |

**Measure the travel times** with a stopwatch, from one end to the other, in both directions:
the estimate is only as good as these numbers.

### Several shutters

```yaml
type: grid
columns: 2
square: false
cards:
  - type: custom:sonoff-shutter-card
    entity: cover.sonoff_living_room
    name: Living room
    travel_time_up: 26
    travel_time_down: 24
    style: sport
    lang: en
  - type: custom:sonoff-shutter-card
    entity: cover.sonoff_kitchen
    name: Kitchen
    travel_time: 22
    confirm: false
    style: glass
    lang: en
```

### A time-based cover made on the Home Assistant side

```yaml
type: custom:sonoff-shutter-card
entity: cover.living_room_time_based
position_by_time: false
style: industrial
lang: en
```

## Good to know

**The position is an estimate made by the browser.**

- The estimated position is computed and saved **in each browser** (localStorage). Two phones can show different values,
  and a run the card cannot see (the relay never reports it) is not followed.
- The stop at a percentage is sent **by the browser that started the run**. If the page is closed or the phone suspends
  it during the run, the stop can arrive late or never: the relay then runs to the end and the card shows 100 % / 0 %
  marked *estimate*. If the page is reopened before the time is over, the stop is scheduled again for the time left.
- An `opening` / `closing` state is always followed. A plain change between `open` and `closed` is taken as a run
  started from outside only when it comes more than 4 seconds after the card's own last command.

**For serious use, make the shutter time-based on the Home Assistant side**, for example with the
*Cover Time Based* integration from HACS or a template cover: the position is then computed by the server, the same
on every device, and automations can use it. Point this card at the new cover with `position_by_time: false`.

**Sonoff / eWeLink relays**

- Set the relay to **motor / shutter mode** (interlock) in the eWeLink app, so open and close can never be on together.
- Many of these relays report only `open` or `closed` and keep that state while the motor runs: this is normal,
  and it is why the card relies on the travel time.
- If the relay itself has a calibrated position (`current_position`), the card uses it and drops the *estimate* tag.
- The buttons call `cover.open_cover`, `cover.stop_cover` and `cover.close_cover`.

The fonts (Orbitron and Rajdhani) are built into the card: it works offline, see [Fonts](#fonts).

---

## Italiano

Scheda animata per Home Assistant per le **tapparelle comandate da relè Sonoff / eWeLink** che sanno solo
**aprire, chiudere e fermarsi** (per esempio Dual R3 in modalità motore, MINI R4M, ZBCurtain, con l'integrazione Sonoff
di AlexxIT). Questi relè spesso non hanno la posizione e non cambiano stato mentre la tapparella si muove: la scheda
**stima la posizione dai tempi di corsa** misurati, **anima ogni corsa** (dalla scheda, dall'app eWeLink o dal pulsante a muro)
e può **fermarsi a qualsiasi percentuale**. Cinque stili: futuristico, industriale, sport, vetro e cyber.

**Finestra a vasistas (dalla 0.2.0):** con `window_type: tilt` la scheda disegna una finestra a vasistas motorizzata al posto
della tapparella: l'anta, incernierata in basso, si inclina **in proporzione alla percentuale** (0 % chiusa, 100 % tutta aperta),
con la stessa animazione a tempo. Le frecce sono invertite perché aprire porta l'anta in giù: **▼ apre, ▲ chiude**.
Senza la chiave (o con un valore diverso da `tilt`) resta la tapparella di sempre. Grazie a @ciro80 per l'idea (issue #1).

**Installazione:** cerca **Sonoff Shutter Card** in HACS / Marketplace e installala
(Impostazioni → Marketplace da Home Assistant 2026.11; con HACS, nelle versioni precedenti, apri HACS e cercala).

**Configurazione:** nella dashboard Aggiungi scheda → Manuale, poi incolla:

```yaml
type: custom:sonoff-shutter-card
entity: cover.sonoff_1000abcdef
travel_time_up: 25      # secondi da tutta chiusa a tutta aperta
travel_time_down: 23    # secondi da tutta aperta a tutta chiusa
style: futuristic
# window_type: tilt     # per una finestra a vasistas
```

Le scritte sono in italiano; con `lang: en` diventano in inglese.
Misura i tempi con un cronometro, in tutte e due le direzioni. Il tasto Stop è sempre immediato; Apri, Chiudi e il cursore
chiedono un secondo tocco entro 3 secondi (`confirm: false` per toglierlo); se nel frattempo la tapparella cambia stato
la conferma si annulla e non parte nulla. Se l'entità non esiste la scheda scrive «Entità non trovata: `<id>`».

**Attenzione:** la posizione è una stima fatta dal browser, salvata in ogni dispositivo, e lo stop a percentuale lo manda
il browser che ha avviato la corsa: se la pagina si chiude, la tapparella va fino in fondo. Per un uso serio crea in Home Assistant
una cover a tempo (per esempio l'integrazione *Cover Time Based* da HACS) e usala con `position_by_time: false`.

## Fonts

The card works fully offline: it makes no request to Google Fonts or any other server.
The Orbitron, Rajdhani and Righteous fonts (latin subset) are embedded in `sonoff-shutter-card.js` (Righteous is not used by this card: the font block is shared, byte for byte, with the other cards of the same family, so it is loaded only once). They are licensed under the SIL Open Font License 1.1, see [OFL.txt](OFL.txt).

## License

MIT (code), see [LICENSE](LICENSE). The embedded fonts: SIL Open Font License 1.1, see [OFL.txt](OFL.txt).
