# 🎄 Hitster Jaar

Oefenen voor [Hitster](https://hitstergame.com)? Deze tool laat het **originele releasejaar** zien van het nummer dat je op Spotify luistert. Zo leer je ongemerkt jaartallen terwijl je werkt.

Spotify toont vaak het jaar van een remaster of verzamelalbum (*Hotel California – 2013 Remaster*), terwijl Hitster het originele jaar gebruikt (1976). Daarom zoekt Hitster Jaar het vroegste releasejaar op in [MusicBrainz](https://musicbrainz.org).

Er zijn twee varianten:

## 1. Mac-menubalk (aanrader)

Toont `🎵 1976` in je menubalk. Je hebt geen Spotify-ontwikkelaarsaccount nodig, wel de Spotify-desktopapp.

1. Installeer [SwiftBar](https://github.com/swiftbar/SwiftBar): `brew install --cask swiftbar`
2. Download [`hitster-jaar.5s.js`](swiftbar/hitster-jaar.5s.js) naar je SwiftBar-pluginmap en maak het uitvoerbaar:
   ```bash
   curl -o ~/SwiftBar/hitster-jaar.5s.js https://raw.githubusercontent.com/fransoudelaar/hitster-jaar/main/swiftbar/hitster-jaar.5s.js
   chmod +x ~/SwiftBar/hitster-jaar.5s.js
   ```
3. Start SwiftBar en kies `~/SwiftBar` als pluginmap. Bij de eerste keer vraagt macOS of SwiftBar Spotify mag aansturen: klik op **OK**.

## 2. Webapp (Mac, Windows, iPhone, Android)

👉 **https://fransoudelaar.github.io/hitster-jaar/**

Toont het jaartal groot in beeld, met albumhoes en een 🙈 quizmodus die titel en artiest vervaagt. Op je iPhone kun je hem via *Deel → Zet op beginscherm* als app gebruiken.

Spotify laat elke ontwikkelaarsapp door maximaal 5 mensen gebruiken. Daarom maak je eenmalig je eigen (gratis) Spotify-app aan. Dat kost ongeveer 2 minuten en vereist Spotify Premium:

1. Ga naar [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) en klik **Create app**.
2. Vul een naam in, vink **Web API** aan en zet als Redirect URI: `https://fransoudelaar.github.io/hitster-jaar/`
3. Kopieer de **Client ID**, plak hem in de webapp en log in.

Je gegevens blijven in je eigen browser: er is geen server, en de app praat alleen met Spotify en MusicBrainz.

### Lokaal draaien

```bash
./start.command   # opent http://127.0.0.1:8888/
```
Voeg dan `http://127.0.0.1:8888/` toe als Redirect URI in je Spotify-app.

## Hoe betrouwbaar is het jaartal?

Meestal klopt het, maar niet altijd. MusicBrainz kent soms een demo of vroege release die eerder is dan de officiële single. Twijfel je, klik dan in het menu op *Bekijk op MusicBrainz*.

---

Gemaakt met ❤️ en GitHub Copilot. Releasedata van [MusicBrainz](https://musicbrainz.org) (CC0).
