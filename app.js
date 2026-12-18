const SITE_CONFIG = Object.freeze({
  brandName: 'WEB // MOTION STUDIO',
  telegramHandle: '@weblab_3d',
  telegramUrl: 'https://t.me/weblab_3d',
  statusText: 'СВОБОДЕН ДЛЯ НОВЫХ ПРОЕКТОВ'
});

(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const { brandName: name, telegramUrl: telegram, telegramHandle, statusText: status } = SITE_CONFIG;

  all('[data-name]').forEach(node => node.textContent = name);
  all('[data-status]').forEach(node => node.textContent = status);
  all('[data-telegram]').forEach(link => link.href = telegram);
  all('[data-handle]').forEach(node => node.textContent = telegramHandle);
  if (!document.body.hasAttribute('data-portfolio')) return;
  document.title = name + ' — ' + document.title;

  gsap.registerPlugin(ScrollTrigger);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    gsap.from('.copy > *, .art', { y: 16, opacity: 0, duration: .7, stagger: .07, ease: 'power3.out', clearProps: 'transform,opacity' });
    all('.heading, .case, .services article, .cta').forEach(item => {
      gsap.from(item, {
        scrollTrigger: { trigger: item, start: 'top 96%', once: true },
        y: 24, duration: .7, ease: 'power3.out', clearProps: 'transform'
      });
    });
  }

  const player = $('.player');
  const video = $('video');
  const seek = $('.controls input');
  const expand = $('#expand');
  function timeLabel(seconds) {
    return [Math.floor(seconds / 60), Math.floor(seconds % 60)].map(n => String(n).padStart(2, '0')).join(':');
  }
  function showReel(available) {
    all('[data-reel]').forEach(node => node.hidden = !available);
    if (available) {
      seek.max = video.duration;
      $('#duration').textContent = timeLabel(video.duration);
    }
    ScrollTrigger.refresh();
  }
  video.addEventListener('loadeddata', () => showReel(true));
  video.addEventListener('error', () => {
    console.warn('Шоурил недоступен', video.error?.message);
    showReel(false);
  });
  if (video.readyState >= 2) showReel(true);
  function syncControls() {
    const silent = video.muted || !video.volume;
    $('#audio use').setAttribute('href', silent ? '#mute' : '#sound');
    $('#audio').setAttribute('aria-label', silent ? 'Включить звук' : 'Выключить звук');
    $('#playback use').setAttribute('href', video.paused ? '#resume' : '#pause');
    $('#playback').setAttribute('aria-label', video.paused ? 'Воспроизвести' : 'Пауза');
  }
  ['play', 'pause', 'volumechange'].forEach(type => video.addEventListener(type, syncControls));
  syncControls();
  video.ontimeupdate = () => {
    seek.value = video.currentTime;
    $('#elapsed').textContent = timeLabel(video.currentTime);
  };
  seek.oninput = () => video.currentTime = seek.valueAsNumber;
  video.onclick = $('#playback').onclick = () => {
    if (video.paused) video.play().catch(error => console.warn('Воспроизведение недоступно', error));
    else video.pause();
  };
  $('#audio').onclick = () => {
    if (!video.volume) {
      video.volume = 1;
      video.muted = false;
    } else video.muted = !video.muted;
  };
  expand.hidden = !document.fullscreenEnabled && !video.webkitEnterFullscreen;
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (document.fullscreenEnabled) await player.requestFullscreen();
      else video.webkitEnterFullscreen();
    } catch (error) {
      console.warn('Полноэкранный режим недоступен', error);
    }
  };
  document.onfullscreenchange = () => {
    expand.setAttribute('aria-label', document.fullscreenElement ? 'Выйти из полноэкранного режима' : 'На весь экран');
  };

  const contact = $('#contact');
  const brief = $('#brief');
  const feedback = $('#feedback');
  function updateDraft() {
    const url = new URL(telegram);
    if (brief.value.trim()) url.searchParams.set('text', brief.value.trim());
    $('#draft').href = url.href;
  }
  brief.oninput = updateDraft;
  let previousTemplate;
  all('[data-discuss]').forEach(button => {
    const service = button.closest('article');
    const subject = service ? service.querySelector('h3').textContent : 'Сайт под ключ';
    if (service) button.setAttribute('aria-label', 'Обсудить проект — ' + subject + ', ' + button.textContent);
    button.onclick = () => {
      if (!brief.value || brief.value === previousTemplate) {
        previousTemplate = ['Здравствуйте! Интересует проект «' + subject + '».', 'О бизнесе: ', 'Задача сайта: ', 'Срок запуска: ', 'Бюджет: '].join('\n');
        brief.value = previousTemplate;
      }
      updateDraft();
      feedback.textContent = '';
      contact.showModal();
    };
  });
  let toastTimer;
  async function copyText(value, output) {
    try {
      await navigator.clipboard.writeText(value);
      output.textContent = 'Скопировано';
    } catch (error) {
      console.warn('Буфер обмена недоступен', error);
      output.textContent = value;
      getSelection().selectAllChildren(output);
      if (document.execCommand('copy')) output.textContent = 'Скопировано';
    }
  }
  $('#copy-link').onclick = () => copyText(telegram, feedback);
  $('#copy').onclick = async () => {
    const toast = $('#toast');
    clearTimeout(toastTimer);
    await copyText(telegramHandle, toast);
    toastTimer = setTimeout(() => toast.textContent = '', 2400);
  };

  all('dialog').forEach(dialog => {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.onclick = event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right ||
          event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    };
  });
  const covers = new ResizeObserver(entries => {
    for (const { target, contentRect } of entries) {
      target.querySelector('iframe').style.transform = 'scale(' + contentRect.width / 1440 + ')';
    }
  });
  all('.cover iframe').forEach(frame => covers.observe(frame.parentElement));

  const preview = $('#preview');
  const viewport = $('.viewport');
  const modes = all('.modes button');
  function fitPreview() {
    const frame = viewport.firstElementChild;
    if (!frame) return;
    const mobile = viewport.classList.contains('mobile');
    const width = mobile ? 390 : 1440;
    const height = mobile ? 844 : 900;
    const margin = mobile ? 24 : 0;
    const scale = Math.min((viewport.clientWidth - margin) / width, (viewport.clientHeight - margin) / height, 1.25);
    frame.width = width;
    frame.height = height;
    frame.style.transform = 'scale(' + scale + ')';
  }
  new ResizeObserver(fitPreview).observe(viewport);
  function setDevice(index) {
    viewport.classList.toggle('mobile', index === 1);
    modes.forEach((mode, i) => mode.setAttribute('aria-pressed', index === i));
    fitPreview();
  }
  modes.forEach((mode, i) => mode.onclick = () => setDevice(i));
  all('[data-preview]').forEach(button => {
    button.onclick = () => {
      const card = button.closest('article');
      const frame = document.createElement('iframe');
      frame.title = card.querySelector('h3').textContent;
      frame.src = card.querySelector('a').href;
      $('#preview-title').textContent = frame.title;
      viewport.replaceChildren(frame);
      preview.showModal();
      setDevice(innerWidth <= 760 ? 1 : 0);
    };
  });
  preview.onclose = () => viewport.replaceChildren();
  all('.services article').forEach(card => {
    card.onpointermove = event => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--x', event.clientX - box.left + 'px');
      card.style.setProperty('--y', event.clientY - box.top + 'px');
    };
  });

  try {
    sculpture($('.art canvas'));
  } catch (error) {
    console.error('Ошибка инициализации обложки шоурила', error);
    $('.art').classList.add('fallback');
  }

  function sculpture(canvas) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, .1, 30);
    camera.position.z = 10;
    const rig = new THREE.Group();
    scene.add(rig);

    // One bevelled profile, repeated in a single draw call.
    const shape = new THREE.Shape();
    const w = 1.62, h = 1.08, r = .32;
    shape.moveTo(-w + r, -h);
    shape.lineTo(w - r, -h);
    shape.quadraticCurveTo(w, -h, w, -h + r);
    shape.lineTo(w, h - r);
    shape.quadraticCurveTo(w, h, w - r, h);
    shape.lineTo(-w + r, h);
    shape.quadraticCurveTo(-w, h, -w, h - r);
    shape.lineTo(-w, -h + r);
    shape.quadraticCurveTo(-w, -h, -w + r, -h);
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: .042, bevelThickness: .018, bevelSize: .018, bevelSegments: 3, curveSegments: 14
    });
    geometry.center();
    geometry.rotateX(-Math.PI / 2);
    const count = 29;
    const material = new THREE.ShaderMaterial({
      vertexShader: `
        varying vec3 n, pos, local;
        varying float layer;
        void main(){
          vec4 p = modelViewMatrix * instanceMatrix * vec4(position,1.);
          n = normalMatrix * mat3(instanceMatrix) * normal;
          layer = instanceMatrix[3].y;
          local = position;
          pos = p.xyz;
          gl_Position = projectionMatrix * p;
        }`,
      fragmentShader: `
        varying vec3 n, pos, local;
        varying float layer;
        float strip(float x,float width){return exp(-abs(x)/width);}
        void main(){
          vec3 N = normalize(n);
          vec3 R = reflect(normalize(vec3(pos.xy*.13,-1.)),N);
          float u = R.x + .33*R.y + .13*pos.y;
          float v = R.z + .35*pos.x;
          float edge = max(abs(local.x)/1.62,abs(local.z)/1.08);
          float light = .08 + .52*strip(u+.4,.28) + .75*strip(u-.57,.09)
                      + .85*strip(v-.64,.16) + .32*strip(u+.84,.045);
          float face = .19 + .56*strip(pos.x+pos.y*.72-.6,.85) + .38*strip(pos.x+1.6,.6);
          float top = smoothstep(1.48,1.58,layer);
          float side = smoothstep(.019,.024,abs(local.y));
          float occlusion = mix(.16,1.,max(top,smoothstep(.72,1.,edge)));
          vec3 metal = vec3(.96,.97,1.) * mix(light,face*occlusion,side);
          metal += vec3(.48,.39,.29) * strip(u+.1,.17) * (1.-side);
          metal += vec3(.42,.4,.37) * pow(1.-abs(N.z),3.);
          gl_FragColor = vec4(metal,1.);
        }`
    });
    const stack = new THREE.InstancedMesh(geometry, material, count);
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1) - .5;
      matrix.makeRotationY(t * 3.25);
      matrix.setPosition(0, t * 3.22, 0);
      stack.setMatrixAt(i, matrix);
    }
    rig.add(stack);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let hover = 0, lean = 0, visible = false, frame;
    canvas.parentElement.onpointermove = event => {
      const box = canvas.getBoundingClientRect();
      hover = ((event.clientX - box.left) / box.width - .5) * .8;
    };
    canvas.parentElement.onpointerleave = () => hover = 0;
    function draw(now) {
      const t = reduced.matches ? 0 : now * .00035;
      lean += (hover - lean) * .055;
      rig.rotation.set(.48 + Math.sin(t) * .08, .35 + Math.sin(t * .75) * .52 + lean, -.54, 'ZXY');
      renderer.render(scene, camera);
      if (visible && !reduced.matches) frame = requestAnimationFrame(draw);
    }
    function refresh() {
      cancelAnimationFrame(frame);
      if (visible) draw(performance.now());
    }
    new ResizeObserver(() => {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
      renderer.setSize(width, height, false);
      const unit = 2.85 / Math.min(width, height);
      camera.right = unit * width;
      camera.left = -camera.right;
      camera.top = unit * height;
      camera.bottom = -camera.top;
      camera.updateProjectionMatrix();
      refresh();
    }).observe(canvas);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      refresh();
    }).observe(canvas);
    reduced.addEventListener('change', refresh);
  }
})();
