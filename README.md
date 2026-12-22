# The Midway Manifesto 3.1

[Desktop](docs/screens/tunnel1440.webp) · [iPhone emulation](docs/screens/iphone.webp) · [All nine destinations](docs/screens) · [Plan](docs/development.md)

Static GitHub Pages release candidate on monsters-unleashed. Native modules, Web Audio, Canvas, original editorial artwork and a local H.264 fireworks simulation. No build step. The root zip is the archived first edition. The original cover and all six pages are unchanged.

## Refresh every other day

1. On the development branch run `python -m pip install beautifulsoup4` and `python tools/refresh.py`. The tool writes candidate.json using public Chicago Bears pages. Review changes with `git diff --no-index data/club.json candidate.json`. Check season, game dates, all roster groups, table headings, moves and headline links. Check the correct week and both team labels on injury tables. Empty rows mean no report captured. If official reports appear only via JavaScript, transcribe the dated official table with headings and team after verification.
2. Replace data/club.json with the reviewed candidate. Update data/week.json from its linked sources. Recheck kickoff offset, forecast issue date, broadcast, conversion denominators, rankings, conference order and clinches. Use club numbers for player tables and Football Database for league yardage ranks. Their offense totals differed by two yards on December 21. No probability model. Confirm portrait names against the updated leaders.
3. Copy the dated edition file to a new date for division records and attributed media reports. Verify against the playoff article and replace both references in app.js and sw.js. Keep old editions archived. Treat JSON as trusted reviewed publication content. Update the cache version in sw.js on every release.
4. Run the checks below. Review screenshots, commit data and cache changes together and request release approval. Never switch the Pages source for a preview.

## Verification

Serve a parent directory containing this checkout under the name -midway-manifesto with `python -m http.server 4200 --bind 127.0.0.1`. From the repo install Playwright for Python, WebKit with dependencies, Chromium at /usr/bin/chromium and `npm install --no-save axe-core@4.14.1`. Run `python tools/test.py`, `python tools/mobile.py` and `python tools/install.py` separately. Inspect printed violations, failed requests and screenshots in /tmp/shots.

December 22 test pass covered 1440×900 and 390×844, all nine routes, reader, roster search, tabs, offline reload, offline video, touchdown, saved score and three misses. No axe violations on initial mobile route states. All 22 source URLs responded HTTP 200. Chromium cached 33 resources and averaged 16.9 ms between animation frames over 60 frames locally. WebKit iPhone 13 emulation passed navigation, search and snap. These figures do not establish physical device performance.

## Release gates

Chromium reported no installability errors in a persistent profile but rejected installation with kWebAppDisabled. Verify Safari Add to Home Screen, standalone restart in airplane mode, audio, gestures and update from v2 on a physical iPhone. GitHub Pages subpath tested locally only. No production changes.

The 55 illustrated portraits interpret the active roster on December 22. They are not verified photographic likenesses. See the club roster for official headshots. Arcade characters are fictional. The sound button cycles between three original tracks and silence. The fireworks loop is rendered by tools/fireworks.py with NumPy, Pillow and FFmpeg. The stadium loop uses a Runway master and tools/stadium-loop.py. The bracket is a conditional wild-card round. The reader retains image pages without text transcripts. Check likeness, media rights and accessibility before publishing.

## December 22 experience update

The 55 entries in data/portraits.json are in fixed asset order. The first three use player0–2, the others use face0–51. Match on full name, never on roster position. When a new illustration is approved, append it and update the cache inventory. The five Vault scenes are artistic reconstructions. The campus diagram is schematic. Apple Maps resolves destination names and handles routing. Check pass restrictions against Soldier Field before each event.

The original issue lives below the interactive atlas. The reader uses StPageFlip (MIT, vendor/LICENSE). The three 30-second tracks and five-second stadium master used 90 Runway credits. Retain the master outside the public app. Preview uses a 4.5-second crossfaded H.264 version. The original fireworks simulation remains in art for future use.

Run python tools/edition-test.py against the nested local server to exercise the new audio, map, race, gallery, reader and video offline. Close older app windows to let updated service workers activate. Re-add the preview to the Home Screen to refresh its cached icon.
