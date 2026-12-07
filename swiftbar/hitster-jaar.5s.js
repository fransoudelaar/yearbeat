#!/usr/bin/osascript -l JavaScript
// <xbar.title>Hitster Jaar</xbar.title>
// <xbar.desc>Shows the original release year of the song currently playing on Spotify (via MusicBrainz).</xbar.desc>
// <xbar.author>Frans Oudelaar</xbar.author>
// <xbar.abouturl>https://github.com/fransoudelaar/hitster-jaar</xbar.abouturl>
// <swiftbar.hideRunInTerminal>true</swiftbar.hideRunInTerminal>
// <swiftbar.hideDisablePlugin>true</swiftbar.hideDisablePlugin>
ObjC.import('Foundation');

const UA = 'hitster-jaar/1.0 ( https://github.com/fransoudelaar/hitster-jaar )';
const CACHE = $.NSHomeDirectory().js + '/Library/Caches/hitster-jaar.json';
const QUIZ_FLAG = $.NSHomeDirectory().js + '/Library/Caches/hitster-jaar.quiz';
const app = Application.currentApplication();
app.includeStandardAdditions = true;

const q = s => "'" + String(s).replace(/'/g, "'\\''") + "'";
const sh = cmd => app.doShellScript(cmd);
const sleep = s => delay(s);

function readCache() {
  const s = $.NSString.stringWithContentsOfFileEncodingError(CACHE, $.NSUTF8StringEncoding, null);
  try { return s.isNil() ? {} : JSON.parse(s.js); } catch (e) { return {}; }
}
function writeCache(c) {
  $(JSON.stringify(c)).writeToFileAtomicallyEncodingError(CACHE, true, $.NSUTF8StringEncoding, null);
}

const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '');
const cleanTitle = t => t
  .replace(/\s+-\s+.*(remaster|version|mix|edit|live|mono|stereo|single|radio|anniversary|deluxe).*$/i, '')
  .replace(/\s*[\(\[][^\)\]]*(remaster|version|mix|edit|mono|stereo|single|radio|anniversary|deluxe|feat\.?)[^\)\]]*[\)\]]/gi, '')
  .trim();
const esc = s => s.replace(/["\\]/g, '\\$&');

// Returns a year, null when nothing matched, or undefined when MusicBrainz was unreachable.
function lookupYear(title, artist) {
  const query = `recording:"${esc(title)}" AND artist:"${esc(artist)}"`;
  for (let attempt = 0; attempt < 3; attempt++) {
    let out;
    try {
      out = sh(`curl -s -m 10 -w '\\n%{http_code}' -A ${q(UA)} -G 'https://musicbrainz.org/ws/2/recording' ` +
        `--data-urlencode ${q('query=' + query)} --data-urlencode fmt=json --data-urlencode limit=50`);
    } catch (e) { return undefined; }
    const lines = out.split(/\r|\n/);
    const status = lines.pop();
    if (status === '503') { sleep(1.5 * (attempt + 1)); continue; }
    if (status !== '200') return undefined;
    const years = JSON.parse(lines.join('\n')).recordings
      .filter(r => r.score >= 90 && !r.video && norm(r.title) === norm(title)
        && (r['artist-credit'] || []).some(c => norm(c.name) === norm(artist) || norm((c.artist || {}).name || '') === norm(artist)))
      .map(r => parseInt((r['first-release-date'] || '').slice(0, 4), 10))
      .filter(y => y > 1900);
    return years.length ? Math.min(...years) : null;
  }
  return undefined;
}

function run() {
  const spotify = Application('Spotify');
  if (!spotify.running()) return '🎵\n---\nSpotify is niet geopend';
  const state = spotify.playerState();
  if (state === 'stopped') return '🎵\n---\nEr speelt niets';

  const track = spotify.currentTrack;
  const id = track.id();
  if (!id.startsWith('spotify:track:')) return '🎵\n---\nGeen muzieknummer';
  const name = track.name(), artist = track.artist();

  const cache = readCache();
  let year = cache[id];
  if (year === undefined) {
    year = lookupYear(cleanTitle(name), artist);
    if (year !== undefined) { cache[id] = year; writeCache(cache); }
  }

  const label = year ? String(year) : (year === null ? '????' : '…');
  const quiz = $.NSFileManager.defaultManager.fileExistsAtPath(QUIZ_FLAG);
  const clean = s => s.replace(/\|/g, '/');
  const mbUrl = 'https://musicbrainz.org/search?type=recording&query=' +
    encodeURIComponent(`"${cleanTitle(name)}" AND artist:"${artist}"`);
  return [
    `🎵 ${quiz ? '?' : label}${state === 'paused' ? ' ⏸' : ''}`,
    '---',
    `${clean(name)}`,
    `${clean(artist)} | color=gray`,
    year === null ? 'Niet gevonden in MusicBrainz | color=gray' : '',
    quiz ? 'Onthul jaartal' : '',
    quiz ? `--${label}` : '',
    `Bekijk op MusicBrainz | href=${mbUrl}`,
    '---',
    quiz
      ? `🙈 Quizmodus uitzetten | bash=/bin/rm param1=-f param2=${QUIZ_FLAG} terminal=false refresh=true`
      : `🙈 Quizmodus aanzetten | bash=/usr/bin/touch param1=${QUIZ_FLAG} terminal=false refresh=true`,
  ].filter(Boolean).join('\n');
}
