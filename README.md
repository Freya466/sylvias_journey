# Sylvia’s Journey

A 3D paper pop-up travel book that runs in your browser. A closed book lies on a pale blue desk. Open it, and each page
turn raises a new city out of the paper, tall pieces first. Sylvia, the traveller, walks along each city's sidewalk
from sunrise in Tainan to the blue hour in Shanghai. A passport in the corner collects a stamp for every city she
reaches.

![The closed book on the desk](screenshots/cover.jpg)

**Want to put it online?** See [DEPLOY.md](DEPLOY.md) for step-by-step instructions (GitHub Pages or Cloudflare Pages,
both free).

- This build is live at: https://freya466.github.io/sylvias_journey/

## What you can do

- **Open the book.** Click (or tap) the cover. It opens onto a route map of all nine cities.
- **Travel.** Click a city's pop-up flag on the map, use the ‹ › tabs at the sides, or simply walk Sylvia off the edge
  of a page to turn to the next city.
- **Walk.** Use ← → or A / D, or click the sidewalk to send her there.
- **Play with the city.** Most pieces respond to a click: bridges lift, clocks chime, rain starts and stops, windows
  light up.
- **Collect stamps.** Each city stamps the passport when she arrives. Click the passport to enlarge it, and click a
  collected stamp to travel straight back to that city.
- **Meet the family.** In Shanghai, her husband, daughter, son and their grey cat join her. From then on they follow
  her to any city she revisits and carry the same things she does (except the cat).
- **Move the camera.** Drag to turn the view, use the mouse wheel or pinch to zoom, or use the + / − / ⟲ buttons
  (⟲ or R resets). Zoomed in on a city, the view follows Sylvia.
- **Listen.** A soft felt-piano tune plays throughout and changes with every city: a waltz in Budapest and Vienna,
  harp in Tokyo and Dubrovnik, a slow minor key in the London rain. Each city has its own sounds (birds, the river or
  the sea, trams, church bells, horse hooves, rain, a ferry horn), and the pages, footsteps, stamps and things you
  click make paper sounds of their own. Once the family joins, the music grows fuller. The speaker button (above the
  zoom buttons) switches between all sound, music off, and silent.
- **Hunt for treasures.** One small paper treasure hides in every city (a bubble tea in Tainan, a lucky cat in Tokyo, a
  lost umbrella in London…). The **Treasures** card (top right) counts what you've found and gives a hint for the
  city you're in; tap its title to fold it away. Tap a treasure to collect it into the passport's **Treasures** page.
  With **Sparkle hints** on (a switch on the card), an unfound treasure wiggles and sparkles every 20 seconds.
- **Send a postcard.** The camera button turns the view as it is into a postcard with the city's stamp and the date.
  Save it, or share it straight from a phone.
- **Take the guided tour.** **Guided tour** (bottom left) lets Sylvia walk through every city on her own, a little faster
  than by hand, from wherever she is to her family in Shanghai. Any walk, turn or key press hands control back to you.
- **Pick up where you left off.** The passport, the treasures, the city she's in and whether her family has joined are
  saved in the browser, so a reload or a closed tab carries on from there. **Start Again!** (bottom left) clears all of
  it and starts from the beginning (the sound and picture choices stay).
- **Keep it offline.** After one full visit, the book works without internet. On a phone or tablet, use *Add to Home
  Screen* (Safari's share menu, or Chrome's menu) to keep it as an app that opens full screen.

The nine cities, in order: Tainan, Tokyo, Budapest, Vienna, Dubrovnik, Milan, Paris, London, Shanghai.

![London, with Big Ben, the London Eye and Tower Bridge](screenshots/london-spread.jpg)

![Sylvia and her family under red umbrellas in the London rain](screenshots/family-in-the-rain.jpg)

## Devices and browsers

| Device | Browser | Notes |
|---|---|---|
| PC / Mac | Chrome, Edge, Safari 16.4+ | Mouse and keyboard. Firefox should work but hasn't been tested. |
| iPad | Safari (iPadOS 16.4+) | Touch: tap, drag, pinch. Full-size textures. |
| iPhone | Safari (iOS 16.4+) | Touch. Half-size textures to save memory. Best held sideways: upright, a city shows about one page and pans with Sylvia. |
| Android phones and tablets | Chrome | Expected to work like iPhone and iPad, but untested. |

The browser needs WebGL 2, JavaScript modules and import maps. Every current browser has them.

The page fits any window size, screen scaling or browser zoom: the 3D view fills the window, and the controls scale
with it.

## Good to know

- **It must be served from a web address.** Opening `index.html` straight from your disk (a `file://` address) shows
  nothing, because browsers block JavaScript modules there. Use the hosted site, or a local web server.
- **First visit downloads about 10 MB.** The pre-drawn textures load city by city in the background, so the cover
  appears after a few seconds, and later visits come from the browser cache.
- **Resolution adapts to the device.** If the frame rate drops, the page draws at a lower resolution until it's smooth
  again, and climbs back when there's room. On a laptop with built-in graphics, the cities can look softer than on an
  iPad or a PC with a dedicated graphics card. That's expected.
- **Progress is saved in that browser only.** It isn't shared between devices or browsers, and private browsing
  windows forget it when they close. Clearing the browser's site data clears it too.
- **Offline needs one full visit first.** The book saves itself while it loads every city in the background. After an
  update, the next visit with internet picks up the new version.
- **Sound starts with your first tap or click.** Browsers don't allow sound before that. Every sound is generated in
  the browser, so there are no audio files to download. On an iPhone, web pages are silent while the ring/silent
  switch is set to silent. The sound choice (all, music off, silent) is remembered in that browser.
- **The textures are pre-drawn.** The paper art for every piece lives in `baked/` as image files. If you change any city,
  prop or piece in the code, the textures must be re-drawn with the bake tool (`tools/bake.py` in the project folder)
  before uploading. If you forget, the page still shows the right pieces, but draws the changed ones itself, which is
  slow.
- **A public repository shows everything.** Free GitHub Pages requires a public repository, so the files, including the
  name in the passport, can be seen by anyone. [DEPLOY.md](DEPLOY.md) describes a free alternative that keeps the files
  private.

## Built with

- [three.js](https://threejs.org) r187 (MIT licence), included in `lib/three/`.
- The papercraft kit (`lib/paperkit-*.js`, `lib/paper-*.js`) for the cut-paper look.

## Updates

**Sound** (added)

- Generated felt-piano music with a variation for every city, a fuller arrangement once the family joins, ambience
  for each city, sounds for every page turn, footstep and clickable thing, and a speaker button.

**Quality switch and smoother pages** (added)

- An **HD** button beside the sound button: on, the page always draws at full resolution (sharper, but slower on weaker
  graphics); off, it adapts as before (smoother). The choice is remembered.
- Pictures drawn below full resolution are sharpened a little more, so edges stay crisp.
- Shadows use cheaper stand-ins and the hidden backs of cards are skipped (about a third fewer draw calls); when a device
  is slow, shadow detail drops first, before resolution.
- Fixed flickering where people, cars and buildings overlapped, and folded cities showing through during a page turn.

**Saved progress, offline app, postcards, guided tour and scavenger hunt** (added)

- Progress (passport, treasures, current city, the family) survives a reload or a closed tab; **Start Again!** clears it.
- Works offline after one visit, and installs to a phone's or tablet's home screen as an app.
- A camera button makes a postcard of the current view with the city's stamp, to save or share.
- **Guided tour:** Sylvia walks all nine cities on her own, about 30 % faster than by hand.
- **Scavenger hunt:** nine hidden treasures, a hint card with a count, a Treasures page in the passport and optional
  sparkle hints.
- Fixed: people waiting at Tokyo's crossing no longer overlap; in Shanghai the family waves for 5 seconds, or runs to
  Sylvia as soon as she walks toward them and stops.
