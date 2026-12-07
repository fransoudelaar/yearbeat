# 🎄 Hitster Jaar

Practicing for [Hitster](https://hitstergame.com)? Hitster Jaar shows the **original release year** of the song you're playing on Spotify, so you pick up release years while you work.

Spotify often shows the year of a remaster or compilation (*Hotel California – 2013 Remaster*), but Hitster uses the original release year (1976). That's why Hitster Jaar looks up the earliest release year on [MusicBrainz](https://musicbrainz.org).

There are two versions:

| Mac menu bar | Web app |
|---|---|
| ![Menu bar](docs/swiftbar.png) | ![Web app](docs/web.png) |

## 1. Mac menu bar (recommended)

Shows `🎵 1976` in your menu bar. You don't need a Spotify developer account, but you do need the Spotify desktop app.

1. Install [SwiftBar](https://github.com/swiftbar/SwiftBar): `brew install --cask swiftbar`
2. Download the plugin into your SwiftBar plugin folder and make it executable:
   ```bash
   mkdir -p ~/SwiftBar
   curl -o ~/SwiftBar/hitster-jaar.5s.js https://raw.githubusercontent.com/fransoudelaar/hitster-jaar/main/swiftbar/hitster-jaar.5s.js
   chmod +x ~/SwiftBar/hitster-jaar.5s.js
   ```
3. Start SwiftBar and choose `~/SwiftBar` as the plugin folder. The first time, macOS asks whether SwiftBar may control Spotify. Click **OK**.

**Quiz mode:** choose *🙈 Quizmodus aanzetten* in the menu. The menu bar then shows `🎵 ?`, and the year is tucked away under *Onthul jaartal* (reveal year).

## 2. Web app (Mac, Windows, iPhone, Android)

👉 **https://fransoudelaar.github.io/hitster-jaar/** ([try the demo](https://fransoudelaar.github.io/hitster-jaar/?demo))

Shows the year in big digits, with the album cover. On iPhone, use *Share → Add to Home Screen* to use it like an app.

**Quiz mode:** the 🙈 button switches between three modes:
- **off**
- **guess the year**: the year is hidden, just like in Hitster
- **guess the song**: title, artist and cover are hidden

Tap a hidden part to reveal it. It hides again when the next song starts.

![Quiz mode](docs/web-quiz.png)

### Setup

Spotify lets at most 5 people use a developer app, so everyone creates their own (free) Spotify app once. It takes about 2 minutes and requires Spotify Premium:

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) and click **Create app**.
2. Enter a name, tick **Web API**, and set the Redirect URI to `https://fransoudelaar.github.io/hitster-jaar/`
3. Copy the **Client ID**, paste it into the web app and log in.

Your data stays in your own browser. There's no server, and the app only talks to Spotify and MusicBrainz.

### Run locally

```bash
./start.command   # opens http://127.0.0.1:8888/
```
Then add `http://127.0.0.1:8888/` as a Redirect URI in your Spotify app.

## How accurate is the year?

Usually it's right, but not always. MusicBrainz sometimes knows a demo or early release that came out before the official single. If you're unsure, check *Bekijk op MusicBrainz* (view on MusicBrainz) in the menu.

> The app interface is in Dutch; the years are universal. 🇳🇱

---

Made with ❤️ and GitHub Copilot. Release data from [MusicBrainz](https://musicbrainz.org) (CC0).
