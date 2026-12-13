(() => {
  'use strict';
  const root = document.documentElement;
  const hero = document.getElementById('basla');
  const hasDepth = Boolean(hero.querySelector('[data-depth]'));
  const masthead = document.getElementById('masthead');
  const intro = document.getElementById('intro');
  const dialog = document.getElementById('menuDialog');
  const trigger = document.getElementById('menuTrigger');
  const menuPhoto = document.getElementById('menuPhoto');
  const menuScenes = {
    '/': 'velvet-city', '/about': 'about-team', '/features': 'finance-laptop',
    '/how-it-works': 'bike', '/calculator': 'finance-desk', '/privacy': 'privacy-phone',
    '/faq': 'cafe', '/contact': 'studio'
  };
  const cursor = document.getElementById('cursor');
  const photo = document.getElementById('hero-photo');
  const canvas = document.getElementById('hero-fx');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const fine = matchMedia('(pointer: fine) and (hover: hover)');
  const activeWindow = 8000;
  let frame = 0;
  let pointer = null;
  let tracked = null;
  let magnetic = null;
  let pulse;
  let sceneEffect;
  let introTimer;
  let sceneStarted = performance.now();
  let width = 0;
  let height = 0;

  function buildHeadline() {
    let index = 0;
    hero.querySelectorAll('.headline-line').forEach(line => {
      const parts = line.textContent.trim().split(/\s+/);
      const count = Array.from(parts.join('')).length;
      let letterIndex = 0;
      line.replaceChildren();
      line.setAttribute('aria-hidden', 'true');
      parts.forEach((part, wordIndex) => {
        if (wordIndex) line.append(document.createTextNode(' '));
        const word = document.createElement('span');
        word.className = 'glyph-word';
        for (const letter of part) {
          const glyph = document.createElement('span');
          glyph.className = 'glyph';
          glyph.style.setProperty('--letter', index++);
          glyph.style.setProperty('--letter-progress', (100 * letterIndex++ / Math.max(1, count - 1)).toFixed(2) + '%');
          glyph.textContent = letter;
          word.append(glyph);
        }
        line.append(word);
      });
    });
  }

  function stopIntro() {
    clearTimeout(introTimer);
    intro.hidden = true;
    intro.classList.remove('is-playing', 'is-switching');
    root.classList.remove('cinema-intro');
  }

  const fromThisSite = document.referrer && new URL(document.referrer).origin === location.origin;
  const navigationType = performance.getEntriesByType('navigation')[0]?.type;
  function prepareRouteTitle() {
    if (!motion.matches || navigationType === 'back_forward' || root.dataset.page === 'home') return;
    buildHeadline();
    root.classList.add('route-enter');
  }
  prepareRouteTitle();
  if (root.dataset.page === 'home' && !fromThisSite && navigationType !== 'back_forward' && motion.matches && scrollY < 100) {
    buildHeadline();
    root.classList.add('cinema-intro');
    intro.hidden = false;
    intro.classList.add('is-playing');
    introTimer = setTimeout(stopIntro, 1920);
  }

  function closeMenu(animated = false) {
    if (!dialog.open || dialog.classList.contains('closing-menu')) return;
    if (!animated || !motion.matches) {
      dialog.close();
      return;
    }
    dialog.classList.add('closing-menu');
    setTimeout(() => {
      if (dialog.open) dialog.close();
    }, 255);
  }

  trigger.addEventListener('click', () => {
    if (dialog.open) return;
    dialog.showModal();
    trigger.setAttribute('aria-expanded', 'true');
    document.getElementById('menuClose').focus();
  });
  function previewMenuLink(event) {
    const link = event.target.closest('#landingNav a');
    if (!link || !matchMedia('(min-width: 711px)').matches) return;
    const url = '/assets/' + menuScenes[link.pathname] + '.webp';
    menuPhoto.dataset.preview = url;
    if (menuPhoto.getAttribute('src') === url) return;
    const preview = new Image();
    preview.src = url;
    preview.decode().then(() => {
      if (!dialog.open || menuPhoto.dataset.preview !== url) return;
      menuPhoto.src = url;
      if (motion.matches) {
        menuPhoto.getAnimations().forEach(animation => animation.cancel());
        menuPhoto.animate([
          {clipPath: 'inset(8% 9% 12% 9%)', opacity: .45, scale: 1.1},
          {clipPath: 'inset(0)', opacity: 1, scale: 1}
        ], {duration: 420, easing: 'cubic-bezier(.18,.71,.21,1)'});
      }
    }).catch(() => {});
  }
  dialog.addEventListener('pointerover', previewMenuLink);
  dialog.addEventListener('focusin', previewMenuLink);
  document.getElementById('menuClose').addEventListener('click', () => closeMenu(true));
  dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeMenu(true);
  });
  dialog.addEventListener('close', () => {
    dialog.classList.remove('closing-menu');
    trigger.setAttribute('aria-expanded', 'false');
  });
  // The links navigate normally. Close the overlay for cache/history restores.
  window.addEventListener('pagehide', () => {
    if (dialog.open) dialog.close();
    stopIntro();
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    if (dialog.open) dialog.close();
    resetPointer();
  });

  const reveals = [...document.querySelectorAll('.reveal')];
  let revealObserver;
  function watchReveals() {
    if (revealObserver || !motion.matches || !('IntersectionObserver' in window)) return;
    revealObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.replace('is-pending', 'is-revealed');
        revealObserver.unobserve(entry.target);
      }
    }, { threshold: .13 });
    reveals.filter(element => !element.classList.contains('is-revealed')).forEach(element => {
      element.classList.add('is-pending');
      revealObserver.observe(element);
    });
  }
  watchReveals();

  function queue() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
  }

  function resetPointer() {
    pointer = tracked = null;
    cursor.classList.remove('is-visible', 'on-control');
    magnetic?.style.removeProperty('translate');
    magnetic = null;
    pulse?.cancel();
    queue();
  }

  function paint(now) {
    frame = 0;
    const heroBox = hero.getBoundingClientRect();
    const heroVisible = heroBox && heroBox.bottom > 0 && heroBox.top < innerHeight;
    masthead.classList.toggle('is-scrolled', scrollY > 42);
    let moving = false;
    if (pointer && motion.matches) {
      if (!tracked) tracked = { ...pointer };
      tracked.x += (pointer.x - tracked.x) * .25;
      tracked.y += (pointer.y - tracked.y) * .25;
      cursor.style.transform = 'translate3d(' + tracked.x + 'px,' + tracked.y + 'px,0)';
      moving = Math.abs(tracked.x - pointer.x) + Math.abs(tracked.y - pointer.y) > .5;
    }
    if (heroVisible && motion.matches) {
      hero.style.setProperty('--hero-scroll', Math.max(0, -heroBox.top * .17).toFixed(1) + 'px');
      const inside = tracked && tracked.y >= 0 && tracked.y < heroBox.bottom - 1;
      const x = inside ? Math.max(0, Math.min(1, tracked.x / heroBox.width)) : .56;
      const y = inside ? Math.max(0, Math.min(1, (tracked.y - heroBox.top) / heroBox.height)) : .6;
      if (hasDepth) {
        const dx = inside ? x - .5 : 0;
        const dy = inside ? y - .5 : 0;
        hero.style.setProperty('--depth-x', (dx * 23).toFixed(2) + 'px');
        hero.style.setProperty('--depth-y', (dy * 15).toFixed(2) + 'px');
        hero.style.setProperty('--tilt-y', (dx * 14).toFixed(2) + 'deg');
        hero.style.setProperty('--tilt-x', (-dy * 12).toFixed(2) + 'deg');
      }
      sceneEffect?.draw(x, y, Math.min((now - sceneStarted) / 1000, activeWindow / 1000), Boolean(inside));
      if (sceneEffect && now - sceneStarted < activeWindow) moving = true;
    }
    if (moving) queue();
  }

  document.addEventListener('pointermove', event => {
    if (!motion.matches || !fine.matches || event.pointerType !== 'mouse') return;
    if (event.target.closest('input,select,textarea,[contenteditable]') || dialog.open) {
      if (pointer) resetPointer();
      return;
    }
    pointer = { x: event.clientX, y: event.clientY };
    const control = event.target.closest('a,button:not(:disabled),summary');
    cursor.classList.add('is-visible');
    cursor.classList.toggle('on-control', Boolean(control));
    const magnet = control?.matches('[data-magnetic]') ? control : null;
    if (magnetic && magnet !== magnetic) magnetic.style.removeProperty('translate');
    magnetic = magnet;
    if (magnet) {
      const bounds = magnet.getBoundingClientRect();
      const factor = .19;
      const x = Math.max(-8, Math.min(8, (pointer.x - bounds.left - bounds.width / 2) * factor));
      const y = Math.max(-8, Math.min(8, (pointer.y - bounds.top - bounds.height / 2) * factor));
      magnet.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
    }
    queue();
  }, { passive: true });
  document.addEventListener('pointerout', event => {
    if (!event.relatedTarget) resetPointer();
  });
  document.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || !pointer || !motion.matches) return;
    pulse?.cancel();
    pulse = cursor.querySelector('i').animate([{scale:.65, opacity:.9},{scale:2.1, opacity:0}], {duration:450, easing:'ease-out'});
  }, { passive: true });

  window.addEventListener('blur', resetPointer);
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue, { passive: true });
  document.addEventListener('visibilitychange', queue);
  fine.addEventListener('change', resetPointer);
  motion.addEventListener('change', () => {
    if (!motion.matches) {
      stopIntro();
      root.classList.remove('route-enter');
      resetPointer();
      revealObserver?.disconnect();
      revealObserver = null;
      reveals.forEach(element => element.classList.remove('is-pending'));
      hero.style.removeProperty('--hero-scroll');
      canvas?.classList.remove('is-ready');
    } else {
      watchReveals();
      refreshTexture();
    }
    queue();
  });
  const vertex = `
    attribute vec2 position;
    varying vec2 uv;
    void main() {
      uv = position * .5 + .5;
      gl_Position = vec4(position,0.,1.);
    }`;
  const fragment = `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D photo;
    uniform vec2 mouse;
    uniform vec2 crop;
    uniform float aspect;
    uniform float time;
    uniform float hover;
    void main() {
      vec2 difference = uv - mouse;
      vec2 measure = vec2(difference.x * aspect, difference.y);
      float distance = length(measure);
      float lens = exp(-distance * distance * 15.) * hover;
      float sweep = sin((distance - time * .18) * 35.) * .004;
      vec2 refract = difference * lens * (.058 + sweep);
      vec2 center = (uv - .5) * crop + .5;
      vec2 displaced = clamp(center - refract * crop, .002, .998);
      vec3 color = texture2D(photo, displaced).rgb;
      float tint = dot(color,vec3(.2126,.7152,.0722));
      color = mix(vec3(tint), color, .77);
      color += vec3(.13,.042,.127) * lens * .58;
      gl_FragColor = vec4(color, 1.);
    }`;

  function createEffect() {
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
    if (!gl) return null;
    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error('WebGL shader unavailable');
      return shader;
    }
    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
    gl.useProgram(program);
    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const locations = Object.fromEntries(['photo','mouse','crop','aspect','time','hover'].map(name => [name, gl.getUniformLocation(program, name)]));
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    // The static image is kept visible underneath the shader for unsupported or lost contexts.
    function load() {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
      canvas.classList.add('is-ready');
    }
    function draw(x, y, time, hover) {
      const ratio = Math.min(devicePixelRatio || 1, 1.35);
      const w = Math.round(canvas.clientWidth * ratio);
      const h = Math.round(canvas.clientHeight * ratio);
      if (!w || !h || !photo.naturalWidth) return;
      if (w !== width || h !== height) {
        width = canvas.width = w;
        height = canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      const scale = Math.max(w / photo.naturalWidth, h / photo.naturalHeight) * 1.035;
      gl.uniform2f(locations.crop, w / (photo.naturalWidth * scale), h / (photo.naturalHeight * scale));
      gl.uniform1f(locations.aspect, w / h);
      gl.uniform2f(locations.mouse, x, 1 - y);
      gl.uniform1f(locations.time, time);
      gl.uniform1f(locations.hover, hover ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    return { load, draw };
  }

  function refreshTexture() {
    if (!motion.matches || !canvas || !photo?.complete || !photo.naturalWidth) return;
    try {
      sceneEffect ||= createEffect();
      sceneEffect?.load();
      sceneStarted = performance.now();
      queue();
    } catch {
      sceneEffect = null;
      canvas?.classList.remove('is-ready');
    }
  }
  canvas?.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    canvas.classList.remove('is-ready');
    sceneEffect = null;
  });
  canvas?.addEventListener('webglcontextrestored', () => {
    width = height = 0;
    refreshTexture();
  });
  photo?.addEventListener('load', refreshTexture);
  refreshTexture();
  queue();
})();
