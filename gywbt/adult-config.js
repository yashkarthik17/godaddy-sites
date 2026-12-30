/* Shared adult-journey config for the tap engine. Used by adult/index.html
   (the standalone page) AND by index.html, which mounts the journey in-page
   when the grown-ups letter button is tapped — same page means the envelope
   tap's audio unlock carries into the journey, so the music never drops.
   Asset paths are root-relative (/adult/...) so the config works from any page.

   i18n: every user-facing string forks EN/ES via GYWBT_ADULT_STRINGS below;
   asset paths, rates, and ids stay single-sourced — only strings fork.
   GYWBT_ADULT_CONFIG(lang) takes an optional explicit lang ('en'|'es'); the
   envelope's in-page launch passes the letter toggle's current choice. With
   no argument, it falls back to gywbtLang() — the stored localStorage pick,
   or a ?lang= URL override — for the standalone adult/index.html mount.

   Note: hint/diveScroll/crossfade/scrollMobileFactor/journeyMobile and each
   section's scroll/linger keys are leftovers from the retired scroll-scrub
   engine (scrub-engine.js, not loaded by any page anymore) — tap-engine.js
   ignores them today. `hint` still gets an ES string below for a complete
   table/future-proofing, even though nothing currently renders it. */
function gywbtLang() {
  var m = /[?&]lang=(en|es)/.exec(location.search);
  if (m) return m[1];
  return 'en';   // no stored preference (user direction): explicit ?lang= only
}

var GYWBT_ADULT_STRINGS = {
  en: {
    hint: 'scroll to crash the birthday',
    chrome: { startLabel: 'Tap to play the story', skipLabel: 'Skip to end »', nextLabel: 'Next scene', resumeLabel: 'Tap to continue the story' },
    quiet: {
      eyebrow: 'A quiet backyard',
      title: 'Some birthdays just pass by.',
      body: 'The cake is out. The friends are here. It still feels like an ordinary night.',
      tags: ['Good cake', 'Quiet night'],
    },
    glowup: {
      eyebrow: 'Not this one',
      title: 'Starry arrives.',
      body: 'One small cloud clears the fence with Starry at the front, the crew right behind, and a song the whole yard is about to learn.',
      tags: ['Confetti included'],
    },
    photo: {
      eyebrow: 'Caught forever',
      title: 'The pictures no one posed for.',
      body: 'Real laughter, in every frame.',
    },
    patio: {
      eyebrow: 'Any age. Any yard.',
      title: 'Grown-ups get birthdays too.',
      body: 'Twenty, thirty, fifty — the magic shows up all the same.',
    },
    sendoff: {
      eyebrow: 'From Starry & the Birthday Crasherz',
      title: 'Glad you were born today.',
      body: 'They wave until the lawn goes dark. They never forget a date.',
      hear: 'Hear the song', send: 'Send it to someone', party: 'Have us at your party', crew: 'Meet the crew', series: 'Watch the series', again: 'Watch again',
      swipeTouch: 'or swipe up to explore', swipeMouse: 'or scroll to explore',
    },
    flyhome: {
      eyebrow: 'The ride home',
      title: 'The cloud comes back for them.',
      body: 'They sail over the sleeping streets, trailing gold.',
    },
    goodnight: {
      eyebrow: 'Somewhere below',
      title: 'One kid watches them go.',
      body: 'A wave from the deck, a streak across the stars. Until the next birthday.',
    },
  },
  es: {
    hint: 'haz scroll para colarte en la fiesta',
    chrome: { startLabel: 'Toca para reproducir la historia', skipLabel: 'Saltar al final »', nextLabel: 'Siguiente escena', resumeLabel: 'Toca para continuar la historia' },
    quiet: {
      eyebrow: 'Un patio tranquilo',
      title: 'Hay cumpleaños que pasan de largo.',
      body: 'El pastel está servido. Los amigos llegaron. Y aun así, parece una noche cualquiera.',
      tags: ['Buen pastel', 'Noche tranquila'],
    },
    glowup: {
      eyebrow: 'Este no',
      title: 'Llega Starry.',
      body: 'Una pequeña nube salta la cerca con Starry al frente, la Tripulación justo detrás, y una canción que todo el patio está por aprender.',
      tags: ['Confeti incluido'],
    },
    photo: {
      eyebrow: 'Para siempre',
      title: 'Las fotos que nadie posó.',
      body: 'Risas de verdad, en cada toma.',
    },
    patio: {
      eyebrow: 'A cualquier edad',
      title: 'Los grandes también cumplen años.',
      body: 'Veinte, treinta, cincuenta — la magia llega igual.',
    },
    sendoff: {
      eyebrow: 'De parte de Starry y los Birthday Crasherz',
      title: 'Feliz que naciste hoy.',
      body: 'Se despiden con la mano hasta que el jardín queda a oscuras. Jamás olvidan una fecha.',
      hear: 'Escucha la canción', send: 'Envíasela a alguien', party: 'Invítanos a tu fiesta', crew: 'Conoce a la tripulación', series: 'Mira la serie', again: 'Verla de nuevo',
      swipeTouch: 'o desliza hacia arriba para explorar', swipeMouse: 'o desplázate para explorar',
    },
    flyhome: {
      eyebrow: 'De regreso',
      title: 'La nube vuelve por ellos.',
      body: 'Navegan sobre las calles dormidas, dejando una estela dorada.',
    },
    goodnight: {
      eyebrow: 'En algún lugar allá abajo',
      title: 'Un niño los ve partir.',
      body: 'Un saludo desde la cubierta, un destello entre las estrellas. Hasta el próximo cumpleaños.',
    },
  },
};

function GYWBT_ADULT_CONFIG(lang) {
  lang = (lang === 'es' || lang === 'en') ? lang : gywbtLang();
  var T = GYWBT_ADULT_STRINGS[lang], ES = lang === 'es' ? '?lang=es' : '';
  // Music enters at scene 2 (user direction) — same pattern as the kids
  // config, pointed at the adult tracks (its own files under /adult/, a
  // different song despite the shared filename). See story-config.js for the
  // full rationale on swap() + the first-tap retry.
  var themeSrc = lang === 'es' ? '/adult/assets/audio/theme-es.m4a?v=1' : '/adult/assets/audio/theme.m4a?v=1';
  var themeStart = lang === 'es' ? 20 : 11;
  // Full quiet-scene-1 cycle, replays included: entering scene 1 hushes
  // whatever is playing (pause WITHOUT recording a mute), entering scene 2
  // starts the theme - swap() on the first run, replay() (same track, same
  // start offset, mute respected) on every later run. "Watch again" no
  // longer touches the music itself; this hook owns the whole cycle.
  var themeArmed = false, themeThisRun = false, retryArm = null;
  function themeAtSceneTwo(si) {
    if (!window.swMusic) return;
    if (si === 0) {
      themeThisRun = false;
      if (window.swMusic.hush) window.swMusic.hush();
      return;
    }
    if (si < 1 || themeThisRun) return;
    themeThisRun = true;
    if (!themeArmed) {
      themeArmed = true;
      if (!window.swMusic.swap) return;
      window.swMusic.swap(themeSrc, themeStart);
      retryArm = function (e) {
        window.removeEventListener('pointerdown', retryArm);
        window.removeEventListener('touchend', retryArm);
        retryArm = null;
        if (e && e.target && e.target.closest && e.target.closest('#sw-music')) return;
        var s = null; try { s = sessionStorage.getItem('sw-music-on'); } catch (err) {}
        if (s === '0') return;
        if (!document.querySelector('#sw-music.is-on')) window.swMusic.on();
      };
      window.addEventListener('pointerdown', retryArm);
      window.addEventListener('touchend', retryArm, { passive: true });
      return;
    }
    var s = null; try { s = sessionStorage.getItem('sw-music-on'); } catch (err) {}
    if (s === '0') return;
    if (typeof window.swMusic.replay === 'function') window.swMusic.replay();
  }
  // Music enters at the SIX-SECOND mark on every journey (user direction):
  // time-driven in video mode; the scene hook remains the stills-mode
  // fallback and the replay reset (scene 1 re-entry hushes + re-arms).
  function themeAtSix(t) {
    if (t >= 6.0) themeAtSceneTwo(1);
    // Disarm the autoplay-recovery tap listener once the song is confirmed
    // playing — otherwise a stray click at the END screen (nav button)
    // resurrects the ended song (glitch reported on kids; same code here).
    if (retryArm && document.querySelector('#sw-music.is-on')) {
      window.removeEventListener('pointerdown', retryArm);
      window.removeEventListener('touchend', retryArm);
      retryArm = null;
    }
  }
  // "Skip to end" (user direction): land the song where a full playthrough
  // would have left it — the theme enters at the journey's 6s mark holding
  // themeStart, so the end-state position is themeStart + (tEnd - 6).
  // Latches themeThisRun FIRST so the skip's own onScene/onTime ticks don't
  // restart the track from the top; an explicit mute and an older cached
  // music.js (no skipTo) are respected.
  function themeSkipToEnd(tEnd) {
    themeThisRun = true;
    if (tEnd == null || !window.swMusic || typeof window.swMusic.skipTo !== 'function') return;
    var s = null; try { s = sessionStorage.getItem('sw-music-on'); } catch (err) {}
    if (s === '0') return;
    if (!themeArmed) {
      themeArmed = true;
      if (!window.swMusic.swap) return;
      window.swMusic.swap(themeSrc, themeStart);
    }
    window.swMusic.skipTo(themeStart + Math.max(0, tEnd - 6));
  }

  return {
    side: 'grown-ups',
    hint: T.hint,
    startLabel: T.chrome.startLabel,
    skipLabel: T.chrome.skipLabel,
    nextLabel: T.chrome.nextLabel,
    resumeLabel: T.chrome.resumeLabel,
    onScene: themeAtSceneTwo,
    onTime: themeAtSix,
    onSkip: themeSkipToEnd,
    // ES mix (user direction, deepened): the clip still read as competing at
    // 85%, so once the song enters it now ducks to 70% (~21 dB under the ES
    // theme — the loudest of the four tracks). EN keeps the reference
    // full-volume mix the other sites are tuned to match.
    clipVolume: lang === 'es' ? 0.70 : 1,
    diveScroll: 1.5,
    crossfade: 0.12,
    // longer mobile track: same scroll speed demands ~30% less playback rate,
    // so chase-play keeps up instead of racing/skipping (scroll-skip fix)
    scrollMobileFactor: 2.6,
    // Continuous journey: ONE stitched file per tier (crossfades + the tuned
    // per-scene pacing baked in — the file plays at rate 1). spans mirror the
    // 5-scene chain below (no connectors) in stitched-timeline seconds.
    // Regenerate with work/stitch_tap_journeys.py (prints these values).
    // (Replaces the retired scroll-engine journeyMobile block.)
    journey: {
      // Adaptive delivery: the HLS ladder starts low and shifts up with the
      // connection (Safari native / hls.js elsewhere); the MP4s below remain
      // the no-MSE fallback. Regenerate with work/hls_package.py.
      hls: '/adult/assets/vid/hls/journey-tap/journey.m3u8?v=14',
      hlsMobile: '/adult/assets/vid/hls/journey-tap-m/journey.m3u8?v=13',
      clip: '/adult/assets/vid/journey-tap.mp4?v=18',
      clipMobile: '/adult/assets/vid/journey-tap-m.mp4?v=23',
      poster: '/adult/assets/journey-tap-poster.webp?v=7',
      posterMobile: '/adult/assets/journey-tap-m-poster.webp?v=5',
      // Both tiers replaced 2026-08-19 (user direction) with the ONE-TAKE
      // 26s regenerations (start/end-frame conditioned Seedance rolls,
      // first 26s each, audio leveled ~-10/-11dB to the site's reference
      // mix). Beat map (both tiers): dinner, shimmer+arrival+jump (all
      // under the glowup card), photo, cake (patio card), waves+ribbon
      // (sendoff card), final Starry close-up (goodnight card = the end
      // screen). flyhome has NO footage in these takes — zero-width span,
      // never shown; jSegAt scans from the last span down, so the
      // shared-start goodnight span wins after it. Mobile boundaries
      // differ from desktop (independent roll) — read off the footage
      // frame strips, not assumed.
      // 2026-08-19 final: one-take front + take-C fly-off tail joined with a
      // SLOW 1.5s sky-to-sky dissolve (user direction: "transitions instead"
      // — the first rejoin faded AFTER the take's settle onto Starry, so the
      // camera dove down then jumped back up, a yo-yo). The take is now cut
      // at its ribbon-sky moment (26.2 desktop / 25.2 mobile, BEFORE the
      // settle) and dissolves ribbon-to-ribbon into the tail's matching sky
      // (old 29.6 / 29.5) — frame-verified: mid-fade is two gold ribbons
      // ghosting over identical star fields. Desktop 39.63s, mobile 38.46s.
      // flyhome = boarding+ascent, goodnight = kid+speed-off, as always.
      spans: [[0.0,4.5],[4.5,13.0],[13.0,16.0],[16.0,21.0],[21.0,26.6],[26.6,32.1],[32.1,39.63]],
      // Mobile front replaced 2026-08-19 (v7-style 30s roll with in-take
      // sparkle transition to night at ~22): front cut at its 27.2 ribbon-
      // sky moment, 1.5s dissolve into the same take-C tail (old 29.5).
      // 40.46s total; boundaries read off frame strips of this roll.
      spansMobile: [[0.0,4.5],[4.5,13.0],[13.0,17.0],[17.0,22.2],[22.2,27.39],[27.39,32.89],[32.89,40.46]],
    },
    sections: [
      { id:'quiet', label:'The Quiet Party',
        still:'/adult/assets/quiet.webp?v=12', poster:'/adult/assets/quiet-poster.webp?v=11', posterMobile:'/adult/assets/quiet-poster-m.webp?v=9',
        clip:'/adult/assets/vid/quiet.mp4?v=10', clipMobile:'/adult/assets/vid/quiet-m.mp4?v=10',
        scroll:1.4, rate:1.235,
        accent:'#b9a27a', eyebrow: T.quiet.eyebrow,
        title: T.quiet.title,
        body: T.quiet.body,
        tags: T.quiet.tags },
      { id:'glowup', label:'The Crash',
        still:'/adult/assets/glowup.webp?v=13', poster:'/adult/assets/glowup-poster.webp?v=10', posterMobile:'/adult/assets/glowup-poster-m.webp?v=11',
        clip:'/adult/assets/vid/glowup.mp4?v=9', clipMobile:'/adult/assets/vid/glowup-m.mp4?v=12',
        scroll:1.6, linger:0.35, rate:1.0,
        accent:'#E84A9B', eyebrow: T.glowup.eyebrow,
        title: T.glowup.title,
        body: T.glowup.body,
        tags: T.glowup.tags },
      { id:'photo', label:'Say Cheese',
        still:'/adult/assets/photo.webp?v=14', poster:'/adult/assets/photo-poster.webp?v=10', posterMobile:'/adult/assets/photo-poster-m.webp?v=12',
        clip:'/adult/assets/vid/photo.mp4?v=9', clipMobile:'/adult/assets/vid/photo-m.mp4?v=13',
        scroll:1.8, linger:0.5, rate:1.1,
        accent:'#8B5CF6', eyebrow: T.photo.eyebrow,
        title: T.photo.title,
        body: T.photo.body,
        tags: [] },
      { id:'patio', label:'The Patio Party',
        still:'/adult/assets/patio.webp?v=11', poster:'/adult/assets/patio-poster.webp?v=9', posterMobile:'/adult/assets/patio-poster-m.webp?v=9',
        clip:'/adult/assets/vid/patio.mp4?v=8', clipMobile:'/adult/assets/vid/patio-m.mp4?v=10',
        scroll:1.6, linger:0.35, rate:1.1,
        accent:'#FFC93C', eyebrow: T.patio.eyebrow,
        title: T.patio.title,
        body: T.patio.body,
        tags: [] },
      { id:'sendoff', label:'The Send-Off',
        still:'/adult/assets/sendoff.webp?v=10', poster:'/adult/assets/sendoff-poster.webp?v=9', posterMobile:'/adult/assets/sendoff-poster-m.webp?v=8',
        clip:'/adult/assets/vid/sendoff.mp4?v=8', clipMobile:'/adult/assets/vid/sendoff-m.mp4?v=9',
        scroll:2, linger:0.45, rate:1.1,
        accent:'#5BB8F0', eyebrow: T.sendoff.eyebrow,
        title: T.sendoff.title,
        body: T.sendoff.body },
      { id:'flyhome', label:'The Ride Home',
        still:'/adult/assets/flyhome.webp?v=4', poster:'/adult/assets/flyhome-poster.webp?v=4', posterMobile:'/adult/assets/flyhome-poster-m.webp?v=3',
        clip:'/adult/assets/vid/journey-tap.mp4?v=18', clipMobile:'/adult/assets/vid/journey-tap-m.mp4?v=23',
        scroll:1.6, rate:1.0,
        accent:'#e6c46a', eyebrow: T.flyhome.eyebrow,
        title: T.flyhome.title,
        body: T.flyhome.body },
      { id:'goodnight', label:'Good Night',
        still:'/adult/assets/goodnight.webp?v=4', poster:'/adult/assets/goodnight-poster.webp?v=4', posterMobile:'/adult/assets/goodnight-poster-m.webp?v=3',
        clip:'/adult/assets/vid/journey-tap.mp4?v=18', clipMobile:'/adult/assets/vid/journey-tap-m.mp4?v=23',
        scroll:2, linger:0.45, rate:1.0,
        accent:'#5BB8F0', eyebrow: T.goodnight.eyebrow,
        title: T.goodnight.title,
        body: T.goodnight.body,
        explore: {
          img: '/adult/assets/ending.webp?v=1', imgMobile: '/adult/assets/ending-m.webp?v=1',   // a frame of this film
          eyebrow: T.sendoff.eyebrow, title: T.sendoff.title,
          hear: T.sendoff.hear, hearHref: '/song.html' + ES, send: T.sendoff.send, again: T.sendoff.again,
          links: [{ label: T.sendoff.series, href: '/series.html' + ES }, { label: T.sendoff.party, href: '/hire.html' + ES }, { label: T.sendoff.crew, href: '/adult/crew.html' + ES }],
          swipe: { href: '/adult/about.html' + ES, touch: T.sendoff.swipeTouch, mouse: T.sendoff.swipeMouse,
                 under: 'linear-gradient(180deg,#1D2B50,#17224A)' } }, },
    ],
    connectors: [],
  };
}
