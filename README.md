# 🎧 Yearbeat

Practicing for [Hitster](https://hitstergame.com)? Yearbeat shows the **original release year** of the song you're playing on Spotify, so you pick up release years while you work.

Spotify often plays a song from a compilation, like *Piano Man* from *The Essential Billy Joel* (2001), but Hitster uses the original release year (1973). That's why Yearbeat looks up the earliest release year on [MusicBrainz](https://musicbrainz.org), and shows whichever is earlier: that year or Spotify's album year.

![Yearbeat in the Mac menu bar](docs/menubar.png)

![Yearbeat web app with quiz modes](docs/web.png)

There are two ways to use it. You **don't need to download or clone this repository** for either of them:

| | 🖥️ Mac menu bar | 🌐 Web app |
|---|---|---|
| Works on | macOS | Any browser: Mac, Windows, iPhone, Android |
| You need | The Spotify desktop app | Spotify Premium + a free Spotify developer app |
| Setup time | 1 minute | About 5 minutes |

## 🖥️ Mac menu bar

### Install

1. Open **Terminal**: press `⌘ Space`, type `Terminal` and press `Enter`.
2. Copy the line below, paste it into Terminal and press `Enter`:
   ```bash
   curl -fsSL https://raw.githubusercontent.com/fransoudelaar/yearbeat/main/install.sh | bash
   ```
   This installs [SwiftBar](https://github.com/swiftbar/SwiftBar) (a free, open-source menu bar tool) together with the Yearbeat plugin. Curious what it does? [Read the script](install.sh).
3. If SwiftBar asks you to choose a plugin folder, pick the `SwiftBar` folder in your home folder.
4. Play a song in the Spotify app. After a few seconds, `🎵 1973` appears in your menu bar.
5. If macOS asks whether *SwiftBar* may control *Spotify*, click **OK**.

**Don't see `🎵`?** On a MacBook with a notch, macOS hides menu bar icons that don't fit, without telling you. New icons are placed on the left, so they're the first to disappear. Hold `⌘` and drag other icons out of the menu bar to make room, or use a tool like [Ice](https://github.com/jordanbaird/Ice) to manage a crowded menu bar.

### Quiz mode

Click `🎵` → **🙈 Quiz mode** and choose a level, based on the Hitster rules:

| Level | Menu bar shows | How to reveal |
|---|---|---|
| **Guess everything** | `🎵 ?` | Title and artist under *Reveal song*, year under *Reveal year* |
| **Guess the year only** | `🎵 ?` | Year under *Reveal year* |
| **Off** | `🎵 1973` | |

### Uninstall

Delete `~/SwiftBar/yearbeat.5s.js`. If you don't use SwiftBar for anything else, also move SwiftBar from your Applications folder to the Bin.

## 🌐 Web app

👉 **https://fransoudelaar.github.io/yearbeat/** ([try the demo first](https://fransoudelaar.github.io/yearbeat/?demo), no login needed)

On iPhone, tap *Share → Add to Home Screen* to use it like an app.

### Setup (one-time)

Spotify only lets 5 people use each developer app, so everyone creates their own. It's free, but you need Spotify Premium.

1. Go to [developer.spotify.com/dashboard](https://developer.spotify.com/dashboard) and log in with your Spotify account.
2. Click **Create app** and fill in:
   - **App name:** `Yearbeat`
   - **App description:** anything, for example `Hitster practice`
   - **Redirect URI:** `https://fransoudelaar.github.io/yearbeat/` (click **Add**)
   - **Which API/SDKs are you planning to use?** tick **Web API**
3. Accept the terms and click **Save**.
4. Copy the **Client ID** shown on your app's page.
5. Open [the web app](https://fransoudelaar.github.io/yearbeat/), paste the Client ID and click **Inloggen met Spotify** (log in with Spotify).

Your data stays in your own browser. There's no server, and the app only talks to Spotify and MusicBrainz.

### Quiz mode

The 🙈 button at the bottom switches between:
- **Quiz: guess everything**: title, artist, cover and year are hidden.
- **Quiz: guess the year**: only the year is hidden.
- **Quiz mode: off**

Tap a hidden part to reveal it. Everything is hidden again when the next song starts.

## How accurate is the year?

Usually it's right, but not always. MusicBrainz sometimes knows a demo or early release that came out before the official single. In the web app, the small text under the year shows both Spotify's album year and the MusicBrainz year. In the menu bar, click *View on MusicBrainz*.

> The interface is in Dutch if your Mac or browser is set to Dutch, English otherwise. In the web app you can force a language with `?lang=en` or `?lang=nl`.

## For developers

```bash
git clone https://github.com/fransoudelaar/yearbeat.git
cd yearbeat
./start.command   # serves the web app on http://127.0.0.1:8888/
```

Add `http://127.0.0.1:8888/` as an extra Redirect URI in your Spotify app. The menu bar plugin is [`swiftbar/yearbeat.5s.js`](swiftbar/yearbeat.5s.js). The screenshots are rendered from [`docs/mockups`](docs/mockups).

---

Made with ❤️ and GitHub Copilot by [Frans Oudelaar](https://fransoudelaar.nl). Release data from [MusicBrainz](https://musicbrainz.org) (CC0). Not affiliated with Hitster or Spotify.
