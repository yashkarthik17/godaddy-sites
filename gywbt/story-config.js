/* Shared kids-story config for the tap engine. Used by story.html (the
   standalone page) AND by index.html, which mounts the story in-page when the
   kids letter button is tapped — same page means the envelope tap's audio
   unlock carries into the story, so the music never drops.
   Asset paths are root-relative so the config works from any page.

   i18n: every user-facing string forks EN/ES via GYWBT_KIDS_STRINGS below;
   asset paths, rates, and ids stay single-sourced — only strings fork.
   GYWBT_KIDS_CONFIG(lang) takes an optional explicit lang ('en'|'es'); the
   envelope's in-page launch passes the letter toggle's current choice. With
   no argument, it falls back to gywbtLang() — the stored localStorage pick,
   or a ?lang= URL override — for the standalone story.html mount. */
function gywbtLang() {
  var m = /[?&]lang=(en|es)/.exec(location.search);
  if (m) return m[1];
  return 'en';   // no stored preference (user direction): explicit ?lang= only
}

var GYWBT_KIDS_STRINGS = {
  en: {
    chrome: { startLabel: 'Tap to play the story', skipLabel: 'Skip to end »', nextLabel: 'Next scene', resumeLabel: 'Tap to continue the story' },
    beige: {
      eyebrow: 'Right now, somewhere',
      title: 'A birthday nobody noticed.',
      body: 'The candles are lit. The cake is ready. The room is much too quiet.',
      tags: ['Droopy balloons', 'Polite clapping'],
    },
    crashpad: {
      eyebrow: 'High above the clouds',
      title: 'Somebody noticed.',
      body: 'The party radar lights up the Crash Pad, and Starry calls it: LET’S GO.',
      tags: ['Party radar', 'Confetti cannons'],
    },
    crash: {
      eyebrow: '3… 2… 1…',
      title: 'Here comes the party.',
      body: 'Doors fly open. Color pours in. The quiet never stood a chance.',
      tags: ['Confetti storm', 'Streamer trails'],
    },
    glowup: {
      eyebrow: 'Minutes later',
      title: 'A real birthday.',
      body: 'A cake tower, balloon arches — and one kid who can’t stop grinning.',
      tags: ['Cake tower', 'Balloon arch', 'Dance floor'],
    },
    finale: {
      eyebrow: 'From Starry & the Birthday Crasherz',
      title: 'Glad you were born today.',
      body: 'Not the cake. Not the presents. You. That’s the whole party.',
      hear: 'Hear the song', send: 'Send it to someone', party: 'Have us at your party', crew: 'Meet the crew', series: 'Watch the series', again: 'Watch again',
      swipeTouch: 'or swipe up to explore', swipeMouse: 'or scroll to explore',
    },
  },
  es: {
    chrome: { startLabel: 'Toca para reproducir la historia', skipLabel: 'Saltar al final »', nextLabel: 'Siguiente escena', resumeLabel: 'Toca para continuar la historia' },
    beige: {
      eyebrow: 'Ahora mismo, en algún lugar',
      title: 'Un cumpleaños que nadie notó.',
      body: 'Las velas están encendidas. El pastel está listo. Y el salón está demasiado callado.',
      tags: ['Globos desinflados', 'Aplausos de cortesía'],
    },
    crashpad: {
      eyebrow: 'Muy por encima de las nubes',
      title: 'Alguien sí lo notó.',
      body: 'El radar de fiestas ilumina el Crash Pad, y Starry lo anuncia: ¡VAMOS!',
      tags: ['Radar de fiestas', 'Cañones de confeti'],
    },
    crash: {
      eyebrow: '3… 2… 1…',
      title: 'Llegó la fiesta.',
      body: 'Las puertas se abren de golpe. El color lo llena todo. El silencio nunca tuvo oportunidad.',
      tags: ['Tormenta de confeti', 'Estelas de serpentinas'],
    },
    glowup: {
      eyebrow: 'Minutos después',
      title: 'Un cumpleaños de verdad.',
      body: 'Torre de pastel, arcos de globos — y un niño que no puede dejar de sonreír.',
      tags: ['Torre de pastel', 'Arco de globos', 'Pista de baile'],
    },
    finale: {
      eyebrow: 'De parte de Starry y los Birthday Crasherz',
      title: 'Feliz que naciste hoy.',
      body: 'No es el pastel. No son los regalos. Eres tú. Esa es toda la fiesta.',
      hear: 'Escucha la canción', send: 'Envíasela a alguien', party: 'Invítanos a tu fiesta', crew: 'Conoce a la tripulación', series: 'Mira la serie', again: 'Verla de nuevo',
      swipeTouch: 'o desliza hacia arriba para explorar', swipeMouse: 'o desplázate para explorar',
    },
  },
};

function GYWBT_KIDS_CONFIG(lang) {
  lang = (lang === 'es' || lang === 'en') ? lang : gywbtLang();
  var T = GYWBT_KIDS_STRINGS[lang], ES = lang === 'es' ? '?lang=es' : '';
  var phone = /[?&]swphone/.test(location.search) || Math.min(screen.width, screen.height) <= 600;
  function still(name) { return phone ? '/assets/' + name + '-p.webp?v=4' : '/assets/' + name + '.webp?v=4'; }
  // Music enters at scene 2 (user direction): the beige party stays quiet, the
  // theme starts when Starry's world appears. swap() covers every entry path —
  // story.html direct (sets the same src and starts it) and the envelope's
  // in-page launch (replaces the hushed strings on the gesture-unlocked
  // element). A gesture-less direct visit can reach scene 2 with audio still
  // locked (muted video autoplay needs no tap; audio does) — retry on the
  // first tap, respecting the ♪ button's mute.
  var themeSrc = lang === 'es' ? '/assets/audio/theme-es.m4a?v=1' : '/assets/audio/theme.m4a?v=1';
  var themeStart = lang === 'es' ? 20 : 11;
  // EN enters at 7.0 (user report: 6.0 felt one second early); ES stays at
  // 6.0. The baked duck in the journey audio ramps 6->7s, so the EN song
  // now lands on a fully-lowered bed; ES enters as the ramp begins.
  var themeEnter = lang === 'es' ? 6.0 : 7.0;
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
  // Music enters at themeEnter seconds on every journey (user direction):
  // time-driven in video mode; the scene hook remains the stills-mode
  // fallback and the replay reset (scene 1 re-entry hushes + re-arms).
  function themeAtSix(t) {
    if (t >= themeEnter) themeAtSceneTwo(1);
    // Once the song is confirmed playing, the autoplay-recovery tap
    // listener has done its job — disarm it, or a stray click at the END
    // screen (the nav button — user report) resurrects the ended song.
    if (retryArm && document.querySelector('#sw-music.is-on')) {
      window.removeEventListener('pointerdown', retryArm);
      window.removeEventListener('touchend', retryArm);
      retryArm = null;
    }
  }
  // "Skip to end" (user direction): land the song where a full playthrough
  // would have left it — the theme enters at the journey's themeEnter mark
  // holding themeStart, so the end-state is themeStart + (tEnd - themeEnter).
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
    window.swMusic.skipTo(themeStart + Math.max(0, tEnd - themeEnter));
  }

  return {
    side: 'kids',
    playbackRate: 1.15,
    startLabel: T.chrome.startLabel,
    skipLabel: T.chrome.skipLabel,
    nextLabel: T.chrome.nextLabel,
    resumeLabel: T.chrome.resumeLabel,
    onScene: themeAtSceneTwo,
    onTime: themeAtSix,
    onSkip: themeSkipToEnd,
    // Kids mix is BAKED INTO THE MEDIA (user direction: no JS volume
    // tricks). The journey masters carry a duck ENVELOPE rendered into
    // the audio: full original clip level while there's no music, then a
    // 1s dB-linear ease starting at t=6.0 (ES theme entry; EN enters at
    // 7.0, right as the ramp bottoms out)
    // down to -21 dB landscape / -25 dB portrait (~-46 dB mean), so the
    // beds sit ~25 dB under the theme whenever it plays. Themes stay
    // boosted +2.5 dB (mean -21.0). clipVolume 1 makes the engine's duck
    // a no-op — re-tune with ffmpeg volume='pow(10,(-21*min(max(t-6,0),1))/20)'
    // on the pre-bake masters + work/hls_package.py, not here.
    clipVolume: 1,
    // Continuous journey: ONE stitched file per tier (crossfades + the tuned
    // per-scene pacing baked in — the file plays at rate 1). spans mirror the
    // 9-item chain below (scene,conn,…scene) in stitched-timeline seconds.
    // Regenerate with work/stitch_tap_journeys.py (prints these values).
    journey: {
      // Adaptive delivery: the HLS ladder starts low and shifts up with the
      // connection (Safari native / hls.js elsewhere); the MP4s below remain
      // the no-MSE fallback. Regenerate with work/hls_package.py.
      hls: '/assets/vid/hls/journey-tap/journey.m3u8?v=12',
      hlsMobile: '/assets/vid/hls/journey-tap-m/journey.m3u8?v=12',
      clip: '/assets/vid/journey-tap.mp4?v=11',
      clipMobile: '/assets/vid/journey-tap-m.mp4?v=15',
      poster: '/assets/journey-tap-poster.webp?v=1',
      posterMobile: '/assets/journey-tap-m-poster.webp?v=2',
      spans: [[0.0,6.734],[6.734,10.601],[10.601,16.559],[16.559,20.208],[20.208,26.166],[26.166,29.308],[29.308,34.806],[34.806,37.368],[37.368,42.4]],
      // Crash slot regenerated 2026-08-17 (full 15s calm->burst->settle take,
      // played whole); conn2 then cut at the doorway threshold (user
      // direction: end right before entering, the calm interior belongs to
      // clip 5) — conn2 span tightens ~0.6s, everything after shifts.
      spansMobile: [[0.0,6.734],[6.734,9.949],[9.949,15.907],[15.907,18.94],[18.94,30.531],[30.531,34.071],[34.071,39.568],[39.568,43.0],[43.0,48.733]],
    },
    sections: [
      {
        id: 'beige', label: 'The Beige Party',
        still: still('beige'),
        poster: '/assets/beige-poster.webp?v=4',
        clip: '/assets/vid/beige.mp4?v=4',
        clipMobile: '/assets/vid/beige-m.mp4?v=3',
        posterMobile: '/assets/beige-poster-m.webp?v=3',
        accent: '#8B95A6',
        eyebrow: T.beige.eyebrow,
        title: T.beige.title,
        body: T.beige.body,
        tags: T.beige.tags,
      },
      {
        id: 'crashpad', label: 'The Crash Pad',
        still: still('crashpad'),
        poster: '/assets/crashpad-poster.webp?v=4',
        clip: '/assets/vid/crashpad.mp4?v=4',
        clipMobile: '/assets/vid/crashpad-m.mp4?v=3',
        posterMobile: '/assets/crashpad-poster-m.webp?v=3',
        rate: 1.10,
        accent: '#FFC93C',
        eyebrow: T.crashpad.eyebrow,
        title: T.crashpad.title,
        body: T.crashpad.body,
        tags: T.crashpad.tags,
      },
      {
        id: 'crash', label: 'The Crash',
        still: still('crash'),
        poster: '/assets/crash-poster.webp?v=4',
        clip: '/assets/vid/crash.mp4?v=4',
        clipMobile: '/assets/vid/crash-m.mp4?v=4',
        posterMobile: '/assets/crash-poster-m.webp?v=4',
        rate: 1.10,
        accent: '#E84A9B',
        eyebrow: T.crash.eyebrow,
        title: T.crash.title,
        body: T.crash.body,
        tags: T.crash.tags,
      },
      {
        id: 'glowup', label: 'The Glow-Up',
        still: still('glowup'),
        poster: '/assets/glowup-poster.webp?v=4',
        clip: '/assets/vid/glowup.mp4?v=4',
        clipMobile: '/assets/vid/glowup-m.mp4?v=3',
        posterMobile: '/assets/glowup-poster-m.webp?v=3',
        rate: 1.15,
        accent: '#8B5CF6',
        eyebrow: T.glowup.eyebrow,
        title: T.glowup.title,
        body: T.glowup.body,
        tags: T.glowup.tags,
      },
      {
        id: 'finale', label: 'Starry’s Send-Off',
        still: still('finale'),
        poster: '/assets/finale-poster.webp?v=4',
        clip: '/assets/vid/finale.mp4?v=4',
        clipMobile: '/assets/vid/finale-m.mp4?v=3',
        posterMobile: '/assets/finale-poster-m.webp?v=3',
        rate: 1.15,
        accent: '#FFC93C',
        eyebrow: T.finale.eyebrow,
        title: T.finale.title,
        body: T.finale.body,
        tags: [],
        explore: {
          img: '/assets/ending.webp?v=1', imgMobile: '/assets/ending-m.webp?v=1',   // a frame of this film
          eyebrow: T.finale.eyebrow, title: T.finale.title,
          hear: T.finale.hear, hearHref: '/song.html' + ES, send: T.finale.send, again: T.finale.again,
          links: [{ label: T.finale.series, href: '/series.html' + ES }, { label: T.finale.party, href: '/hire.html' + ES }, { label: T.finale.crew, href: '/crashers.html' + ES }],
          swipe: { href: '/world.html' + ES, touch: T.finale.swipeTouch, mouse: T.finale.swipeMouse } },
      },
    ],
    connectors: [
      '/assets/vid/conn1.mp4?v=4',
      '/assets/vid/conn2.mp4?v=5',
      '/assets/vid/conn3.mp4?v=4',
      '/assets/vid/conn4.mp4?v=4',
    ],
    connectorsMobile: [
      '/assets/vid/conn1-m.mp4?v=3',
      '/assets/vid/conn2-m.mp4?v=6',
      '/assets/vid/conn3-m.mp4?v=4',
      '/assets/vid/conn4-m.mp4?v=3',
    ],
  };
}
