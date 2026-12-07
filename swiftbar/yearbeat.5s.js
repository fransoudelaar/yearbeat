#!/usr/bin/osascript -l JavaScript
// <xbar.title>Yearbeat</xbar.title>
// <xbar.desc>Shows the original release year of the song currently playing on Spotify (via MusicBrainz).</xbar.desc>
// <xbar.author>Frans Oudelaar</xbar.author>
// <xbar.abouturl>https://github.com/fransoudelaar/yearbeat</xbar.abouturl>
// <swiftbar.hideRunInTerminal>true</swiftbar.hideRunInTerminal>
// <swiftbar.hideDisablePlugin>true</swiftbar.hideDisablePlugin>
ObjC.import('Foundation');

const UA = 'yearbeat/1.0 ( https://github.com/fransoudelaar/yearbeat )';
const CACHE = $.NSHomeDirectory().js + '/Library/Caches/yearbeat.json';
const QUIZ_FLAG = $.NSHomeDirectory().js + '/Library/Caches/yearbeat.quiz';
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

// Spotify's album year from its public embed page (no login needed), or null.
function spotifyAlbumYear(id) {
  try {
    const html = sh(`curl -s -m 5 -A 'Mozilla/5.0' ${q('https://open.spotify.com/embed/track/' + id.split(':').pop())}`);
    const m = html.match(/"releaseDate":\{"isoString":"(\d{4})/);
    return m ? parseInt(m[1], 10) : null;
  } catch (e) { return null; }
}

// Dutch when macOS prefers Dutch over English, English otherwise.
const LANG = (ObjC.deepUnwrap($.NSLocale.preferredLanguages) || []).map(String).find(l => /^(nl|en)\b/i.test(l)) || 'en';
const T = /^nl/i.test(LANG) ? {
  off: 'Uit', all: 'Raad alles (titel, artiest en jaar)', year: 'Raad alleen het jaar', quiz: '🙈 Quizmodus',
  notRunning: 'Spotify is niet geopend', nothing: 'Er speelt niets', notMusic: 'Geen muzieknummer',
  revealSong: 'Onthul nummer', revealYear: 'Onthul jaartal', notFound: 'Niet gevonden in MusicBrainz', view: 'Bekijk op MusicBrainz',
} : {
  off: 'Off', all: 'Guess everything (title, artist and year)', year: 'Guess the year only', quiz: '🙈 Quiz mode',
  notRunning: 'Spotify is not open', nothing: 'Nothing is playing', notMusic: 'Not a music track',
  revealSong: 'Reveal song', revealYear: 'Reveal year', notFound: 'Not found on MusicBrainz', view: 'View on MusicBrainz',
};

const QUIZ_MODES = [['off', T.off], ['all', T.all], ['year', T.year]];

function getQuiz() {
  const s = $.NSString.stringWithContentsOfFileEncodingError(QUIZ_FLAG, $.NSUTF8StringEncoding, null);
  const mode = s.isNil() ? 'off' : s.js.trim();
  return QUIZ_MODES.some(m => m[0] === mode) ? mode : 'off';
}

function setQuiz(mode) {
  if (mode === 'off') $.NSFileManager.defaultManager.removeItemAtPathError(QUIZ_FLAG, null);
  else $(mode).writeToFileAtomicallyEncodingError(QUIZ_FLAG, true, $.NSUTF8StringEncoding, null);
}

function quizMenu(current) {
  const self = $.NSProcessInfo.processInfo.environment.objectForKey('SWIFTBAR_PLUGIN_PATH');
  const script = self.isNil() ? null : self.js;
  return ['---', T.quiz].concat(QUIZ_MODES.map(([id, title]) =>
    `--${title} | checked=${id === current}` +
    (script ? ` bash=${script} param1=quiz param2=${id} terminal=false refresh=true` : ''))).join('\n');
}

function run(argv) {
  if (argv[0] === 'quiz') { setQuiz(argv[1]); return ''; }
  const quiz = getQuiz();
  const spotify = Application('Spotify');
  if (!spotify.running()) return '🎵\n---\n' + T.notRunning + '\n' + quizMenu(quiz);
  const state = spotify.playerState();
  if (state === 'stopped') return '🎵\n---\n' + T.nothing + '\n' + quizMenu(quiz);

  const track = spotify.currentTrack;
  const id = track.id();
  if (!id.startsWith('spotify:track:')) return '🎵\n---\n' + T.notMusic + '\n' + quizMenu(quiz);
  const name = track.name(), artist = track.artist();

  const cache = readCache();
  const key = 'v2:' + id;
  let year = cache[key];
  if (year === undefined) {
    // Like the web app: the earliest of MusicBrainz and Spotify's album year.
    const mbYear = lookupYear(cleanTitle(name), artist);
    const albumYear = spotifyAlbumYear(id);
    year = mbYear && albumYear ? Math.min(mbYear, albumYear) : (mbYear || albumYear || mbYear);
    if (mbYear !== undefined) { cache[key] = year; writeCache(cache); }
  }

  const label = year ? String(year) : (year === null ? '????' : '…');
  const clean = s => s.replace(/\|/g, '/');
  const mbUrl = 'https://musicbrainz.org/search?type=recording&query=' +
    encodeURIComponent(`"${cleanTitle(name)}" AND artist:"${artist}"`);
  const song = [clean(name), `${clean(artist)} | color=gray`];
  return [
    `🎵 ${quiz === 'off' ? label : '?'}${state === 'paused' ? ' ⏸' : ''}`,
    '---',
    ...(quiz === 'all' ? [T.revealSong, ...song.map(l => '--' + l)] : song),
    quiz !== 'off' ? `${T.revealYear}\n--${label}` : '',
    year === null ? T.notFound + ' | color=gray' : '',
    `${T.view} | href=${mbUrl}`,
    quizMenu(quiz),
  ].filter(Boolean).join('\n');
}
