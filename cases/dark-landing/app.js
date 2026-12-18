(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const desktop = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 801px)');
  const motion = window.gsap && window.ScrollTrigger && !reduced;
  const tau = Math.PI * 2;
  if (motion) gsap.registerPlugin(ScrollTrigger);

  const menu = $('#menu');
  const toggle = $('.menu-toggle');
  function showMenu(open) {
    menu.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
  }
  toggle.onclick = () => showMenu(!menu.classList.contains('open'));
  document.addEventListener('click', event => {
    if (!toggle.contains(event.target)) showMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') showMenu(false);
  });

  // Wireframe changes the view only. Keep the last physical finish for the order.
  const dialog = $('dialog');
  const form = $('form');
  const contact = $('#contact');
  const success = $('.success');
  let model;
  let finish = 'obsidian';
  function selectMaterial(mode) {
    if (mode !== 'wireframe') finish = mode;
    form.elements.finish.value = finish;
    all('[data-material]').forEach(button => {
      button.setAttribute('aria-pressed', button.dataset.material === mode);
    });
    model?.setMaterial(mode);
  }
  all('[data-material]').forEach(button => {
    button.onclick = () => selectMaterial(button.dataset.material);
  });
  window.addEventListener('message', ({ source, origin, data }) => {
    if (parent === window || source !== parent || origin !== window.origin || data?.channel !== 'showreel') return;
    const { action, value } = data;
    if (action === 'scrollTo' && Number.isFinite(value)) {
      window.scrollTo({ top: value, behavior: 'smooth' });
    } else if (action === 'setMaterial' && ['obsidian', 'chrome', 'wireframe'].includes(value)) {
      selectMaterial(value);
    }
  });
  form.onchange = event => {
    if (event.target.name === 'finish') selectMaterial(event.target.value);
  };
  function clearError() {
    $('#error').textContent = '';
    contact.removeAttribute('aria-invalid');
  }
  all('[data-order]').forEach(button => {
    button.onclick = () => {
      $('#order-title').textContent = 'Предзаказ';
      success.hidden = true;
      form.hidden = false;
      clearError();
      dialog.showModal();
    };
  });
  $('.close').onclick = $('.success button').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  };
  contact.oninput = clearError;
  form.onsubmit = event => {
    event.preventDefault();
    if (!contact.checkValidity()) {
      $('#error').textContent = 'Укажите почту в формате name@example.com';
      contact.setAttribute('aria-invalid', 'true');
      contact.focus();
      return;
    }
    contact.value = '';
    form.hidden = true;
    $('#order-title').textContent = 'Предзаказ оформлен';
    $('.success .micro').textContent = 'OBJECT 01 // ' + finish;
    success.hidden = false;
    $('.success button').focus();
  };

  const marquee = $('.marquee');
  marquee.append(marquee.firstElementChild.cloneNode(true));
  function repeat(selector, count, style) {
    const parent = $(selector);
    for (let i = 0; i < count; i++) {
      const el = document.createElement('i');
      el.style.cssText = style(i);
      parent.append(el);
    }
  }
  repeat('.equalizer', 72, i => {
    const peak = 25 + 72 * Math.abs(Math.sin(i * .145) * Math.cos(i * .054));
    return '--height:' + peak + '%; --speed:' + (290 + Math.random() * 610) + 'ms; --delay:-' + i * 36 + 'ms';
  });
  repeat('.waves', 62, i => '--height:' + (22 + 70 * Math.abs(Math.sin(i * .24))) + '%');
  repeat('.meter', 24, i => '--delay:' + i * 45 + 'ms');
  repeat('.print', 40, i => 'transform: rotate(' + i * 2.2 + 'deg) scaleX(' + (1 - i * .017) + ')');
  const anc = $('.anc');
  anc.onclick = () => {
    const enabled = anc.getAttribute('aria-checked') !== 'true';
    anc.setAttribute('aria-checked', enabled);
    $('.anc span').textContent = enabled ? 'ANC ON' : 'ANC OFF';
  };
  all('.card').forEach(card => {
    card.addEventListener('pointermove', event => {
      if (!desktop.matches || event.pointerType !== 'mouse') return;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty('--x', event.clientX - bounds.left + 'px');
      card.style.setProperty('--y', event.clientY - bounds.top + 'px');
    });
  });
  if (motion) {
    gsap.from('.title-line > span', {
      yPercent: 22, opacity: 0, rotation: 2, duration: 1.05, stagger: .11, ease: 'power4.out'
    });
    all('[data-count]').forEach(number => {
      const card = number.closest('.card');
      const value = Number(number.dataset.count);
      gsap.fromTo(number, { textContent: value ? 0 : 32 }, {
        textContent: value, snap: { textContent: 1 }, ease: 'power2.out', duration: 1.35,
        onStart: () => card.classList.add('counted'),
        scrollTrigger: { trigger: card, start: 'top 88%', once: true }
      });
    });
  } else {
    $('.battery').classList.add('counted');
  }

  // Cylindrical studio panorama. Soft ramps give broad highlights next to hard strip reflections.
  function studio() {
    const map = document.createElement('canvas');
    map.width = 2048;
    map.height = 1024;
    const ctx = map.getContext('2d');
    ctx.fillStyle = '#040405';
    ctx.fillRect(0, 0, map.width, map.height);
    function panel(x, y, w, h, start, end, horizontal = false) {
      const gradient = ctx.createLinearGradient(x, y, x + (horizontal ? w : 0), y + (horizontal ? 0 : h));
      gradient.addColorStop(0, start);
      gradient.addColorStop(1, end);
      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, w, h);
    }
    panel(0, 0, 2048, 460, '#444449', '#060607');
    panel(0, 610, 2048, 414, '#030303', '#56565c');
    panel(0, 70, 2048, 155, '#141418', '#eeeeef');
    panel(125, 265, 290, 330, '#fff', '#27272a', true);
    panel(449, 251, 22, 380, '#fff', '#99999e');
    panel(660, 315, 310, 170, '#424248', '#fff');
    panel(1070, 165, 98, 545, '#fff', '#64646a', true);
    panel(1310, 256, 420, 207, '#151517', '#fff');
    panel(1310, 472, 420, 10, '#fff', '#aaa');
    panel(1830, 320, 86, 364, '#fff', '#141416');
    panel(80, 740, 670, 60, '#a7a7ac', '#121214');
    panel(1150, 710, 550, 108, '#818188', '#090909');
    const env = new THREE.CanvasTexture(map);
    env.mapping = THREE.EquirectangularReflectionMapping;
    env.encoding = THREE.sRGBEncoding;
    return env;
  }

  // Parameter t follows the centreline. The section twists around it as u increases.
  // One continuous indexed surface keeps every machined rib in the same draw call.
  function shellGeometry(wire) {
    const ribs = wire ? 76 : 152;
    const segments = wire ? 28 : 76;
    // Fraction of pitch, radial offset, reflectance at each point on the bevel.
    const profile = wire ? [[0, 0, 1]] : [
      [0, -.046, .09], [.09, -.041, .16], [.15, -.006, .68],
      [.23, 0, 1], [.72, 0, 1], [.81, -.004, .88], [.90, -.041, .14]
    ];
    const columns = ribs * profile.length;
    const points = [], colors = [], indices = [];
    for (let i = 0; i < columns; i++) {
      const [fraction, bevel, shade] = profile[i % profile.length];
      const t = tau * (Math.floor(i / profile.length) + fraction) / ribs;
      for (let j = 0; j < segments; j++) {
        const u = tau * j / segments;
        const a = t + .26 * Math.sin(u + .7) + .105 * Math.sin(2 * u + t);
        const wave = .105 * Math.cos(3 * a - 1.25);
        const radius = .677 + .095 * Math.sin(3 * a + .6) + .062 * Math.cos(2 * a) + bevel;
        const r = wave + radius * Math.cos(u);
        points.push(
          (1.51 + r) * Math.cos(a),
          (1.26 + r) * Math.sin(a),
          .48 * Math.sin(2 * a + .55) + 1.13 * radius * Math.sin(u)
        );
        colors.push(shade, shade, shade);
        const k = i * segments + j;
        const next = ((i + 1) % columns) * segments;
        const v = (j + 1) % segments;
        indices.push(k, next + j, next + v, k, next + v, i * segments + v);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    return geometry;
  }

  function createModel() {
    const canvas = $('#sculpture');
    THREE.ColorManagement.legacyMode = false;
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, .1, 40);
    camera.position.z = 10;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    scene.environment = studio();
    function light(color, strength, x, y, z) {
      const lamp = new THREE.DirectionalLight(color, strength);
      lamp.position.set(x, y, z);
      scene.add(lamp);
    }
    light(0xffffff, 2.25, -4, 6, 3);
    light(0xe4edff, 3.3, 4, 2, -3);
    light(0xf4f5ff, 1.05, -2, -5, .5);

    const rig = new THREE.Group();
    const body = new THREE.Group();
    rig.add(body);
    scene.add(rig);
    const graphite = new THREE.MeshStandardMaterial({
      color: 0x5b5b60, metalness: .83, roughness: .27, envMapIntensity: 2.4, vertexColors: true
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: 0xf2f2f4, metalness: 1, roughness: .115, envMapIntensity: 1.45, vertexColors: true
    });
    const silver = new THREE.MeshStandardMaterial({
      color: 0xffffff, metalness: 1, roughness: .095, envMapIntensity: 1.65
    });
    const shell = new THREE.Mesh(shellGeometry(false), graphite);
    const core = new THREE.Mesh(new THREE.SphereGeometry(.465, 64, 48), silver);
    body.add(shell, core);

    // A depth-writing backing keeps the rear polygons out of the technical view.
    const mesh = shellGeometry(true);
    const backing = new THREE.MeshBasicMaterial({
      color: 0x0d0d10, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1
    });
    const wire = new THREE.Mesh(mesh, backing);
    wire.add(new THREE.LineSegments(new THREE.WireframeGeometry(mesh),
      new THREE.LineBasicMaterial({ color: 0xf5f5f7, transparent: true, opacity: .76 })));
    wire.visible = false;
    body.add(wire);

    const filament = new THREE.MeshStandardMaterial({
      color: 0xbfbfc4, metalness: .93, roughness: .18, emissive: 0x626267, envMapIntensity: 1.9
    });
    function orbit(radius, tilt, roll, phase) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, .006, 8, 256), filament);
      ring.rotation.set(tilt, 0, roll, 'ZXY');
      const bead = new THREE.Mesh(new THREE.SphereGeometry(.058, 24, 16), silver);
      bead.position.set(radius * Math.cos(phase), radius * Math.sin(phase), 0);
      ring.add(bead);
      rig.add(ring);
      return ring;
    }
    const outer = orbit(2.93, 1.18, .46, .52);
    const inner = orbit(2.49, -.77, .97, 3.46);
    function setMaterial(mode) {
      wire.visible = mode === 'wireframe';
      shell.visible = !wire.visible;
      shell.material = mode === 'chrome' ? chrome : graphite;
    }
    function resize() {
      const width = canvas.clientWidth, height = canvas.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      const half = Math.max(2.72, 3.35 * height / width);
      camera.top = half;
      camera.bottom = -half;
      camera.right = half * width / height;
      camera.left = -camera.right;
      camera.updateProjectionMatrix();
    }
    resize();
    new ResizeObserver(resize).observe(canvas);

    const pointer = { x: 0, y: 0 };
    const turn = { x: 0, y: 0 };
    let drag;
    window.addEventListener('pointermove', event => {
      if (drag || !desktop.matches || reduced || event.pointerType !== 'mouse') return;
      pointer.x = (event.clientX / innerWidth - .5) * .52;
      pointer.y = (event.clientY / innerHeight - .5) * .42;
    });
    document.documentElement.addEventListener('pointerleave', () => { pointer.x = pointer.y = 0; });
    canvas.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0) return;
      canvas.setPointerCapture(event.pointerId);
      drag = { x: event.clientX, y: event.clientY, pitch: turn.x, yaw: turn.y };
    };
    canvas.onpointermove = event => {
      if (!drag || !event.isPrimary) return;
      turn.y = drag.yaw + (event.clientX - drag.x) * .009;
      turn.x = drag.pitch + (event.clientY - drag.y) * .009;
    };
    canvas.onlostpointercapture = () => { drag = null; };
    let time = 0;
    function reset() {
      time = turn.x = turn.y = pointer.x = pointer.y = 0;
    }
    $('.reset').onclick = reset;
    canvas.onkeydown = event => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Home'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'Home') reset();
      if (event.key === 'ArrowLeft') turn.y -= .2;
      if (event.key === 'ArrowRight') turn.y += .2;
      if (event.key === 'ArrowUp') turn.x -= .2;
      if (event.key === 'ArrowDown') turn.x += .2;
    };
    const scroll = { progress: 0 };
    if (motion) {
      gsap.to(scroll, {
        progress: 1, ease: 'none',
        scrollTrigger: { trigger: '.hero', start: () => 'top top+=' + $('.header').offsetHeight, end: 'bottom top', scrub: .65 }
      });
    }
    let last = 0, since = 0, frames = 0, frame, next = 0;
    const status = $('#status');
    function animate(now) {
      // Pace high-refresh displays without slowing the animation on slower devices.
      frame = requestAnimationFrame(animate);
      if (now < next - 1) return;
      next = Math.max(next + 1000 / 60, now);
      const dt = Math.min((now - last) / 1000, .05);
      last = now;
      if (!reduced && !drag) time += dt;
      const mix = reduced ? 1 : 1 - Math.exp(-dt * 6);
      const p = scroll.progress;
      const pitch = turn.x + pointer.y + .12 * Math.sin(time * .39) + p * .55;
      const yaw = turn.y + pointer.x + .17 * Math.sin(time * .32) + p * 1.4;
      rig.rotation.x += (pitch - rig.rotation.x) * mix;
      rig.rotation.y += (yaw - rig.rotation.y) * mix;
      rig.scale.setScalar(1 - p * .26);
      rig.position.y = .048 * Math.sin(time * .83) + p * .4;
      body.rotation.set(.16, -.26, .48 + time * .056 + p, 'ZXY');
      outer.rotation.z = .46 + .12 * Math.sin(time * .24);
      inner.rotation.z = .97 + .18 * Math.sin(time * .31);
      renderer.render(scene, camera);
      frames++;
      if (now - since >= 1000) {
        status.textContent = 'LIVE 3D // ' + Math.round(1000 * frames / (now - since)) + ' FPS';
        frames = 0;
        since = now;
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) {
        next = last = since = performance.now();
        frames = 0;
        frame = requestAnimationFrame(animate);
      } else {
        status.textContent = '3D // STANDBY';
      }
    });
    observer.observe(canvas);
    return { setMaterial };
  }

  try {
    model = createModel();
  } catch (error) {
    console.error('Ошибка инициализации 3D-сцены', error);
    $('.scene-error').hidden = false;
    $('.live').classList.add('offline');
    $('#status').textContent = '3D // OFFLINE';
    $('[data-material="wireframe"]').disabled = true;
    $('.reset').hidden = true;
  }
})();
