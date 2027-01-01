// F后期制作：交互与动效配置
const SITE_CONFIG = {
  wechat: "Fzzztq333",
  videos: {
    "CHARACTER MONTAGE / 01": "assets/media/角色混剪1.mp4",
    "CHARACTER MONTAGE / 02": "assets/media/角色混剪2.mp4",
    "CHARACTER MONTAGE / 03": "assets/media/角色混剪3.mp4",
    "CHARACTER MONTAGE / 04": "assets/media/角色混剪4.mp4",
    "GAME EDITING / 01": "assets/media/瓦3.mp4",
    "GAME EDITING / 02": "assets/media/王者1.mp4",
    "GAME EDITING / 03": "assets/media/王者2.mp4",
    "GAME EDITING / 04": "assets/media/瓦1.mp4",
    "GAME EDITING / 05": "assets/media/瓦2.mp4"
  }
};

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];

window.addEventListener("load", () => {
  setTimeout(() => $(".loader")?.classList.add("hide"), 360);
});

const header = $(".header");
const progress = document.createElement("div");
progress.id = "scroll-progress";
document.body.appendChild(progress);

let scrollFrame=0, lastHeaderState=false;
function updateScroll(){
  if(scrollFrame)return;
  scrollFrame=requestAnimationFrame(()=>{
    scrollFrame=0;
    const max=document.documentElement.scrollHeight-innerHeight;
    const ratio=max>0?Math.min(1,Math.max(0,scrollY/max)):0;
    progress.style.transform=`scaleX(${ratio})`;
    const scrolled=scrollY>24;
    if(scrolled!==lastHeaderState){header.classList.toggle("scrolled",scrolled);lastHeaderState=scrolled;}
  });
}
addEventListener("scroll",updateScroll,{passive:true});
updateScroll();


if($("#year")) $("#year").textContent = new Date().getFullYear();


const menu = $(".menu"), nav = $(".header nav");
menu?.addEventListener("click", () => {
  const opened = nav.classList.toggle("open");
  menu.setAttribute("aria-expanded", String(opened));
});
$$(".header nav a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

$$(".filters button").forEach(btn => btn.addEventListener("click", () => {
  $$(".filters button").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  $$(".work-card").forEach(card => {
    const category = card.dataset.cat;
    card.hidden = btn.dataset.filter !== "all" && category !== btn.dataset.filter;
  });
}));


// Do not load or decode full clips on hover. Cards stay lightweight and use their own extracted poster.

const modal = $(".modal"), video = $("video", modal), placeholder = $(".placeholder", modal);
let playRequest = 0;
function closeModal(){
  playRequest++;
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden","true");
  video.pause();
  video.removeAttribute("src");
  video.removeAttribute("poster");
  video.classList.remove("ready");
  video.preload = "none";
  video.load();
  placeholder.style.display = "flex";
}

// iPhone Safari: start playback directly inside the card's trusted tap gesture.
// Avoid a second load() before assigning src, and do not move focus away from
// the native video controls when the modal opens.
document.querySelectorAll(".video-thumb").forEach(btn => {
  btn.addEventListener("click", () => {
    const title = btn.dataset.title;
    const src = btn.dataset.src || SITE_CONFIG.videos[title];
    const poster = $(".poster", btn)?.getAttribute("src") || "";
    const request = ++playRequest;

    video.pause();
    video.removeAttribute("src");
    video.removeAttribute("poster");
    video.controls = true;
    video.playsInline = true;
    video.muted = false;
    video.preload = "auto";
    video.setAttribute("controls", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");
    video.setAttribute("preload", "auto");

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    $(".modal-title", modal).textContent = title;

    if (!src) {
      video.classList.remove("ready");
      placeholder.style.display = "flex";
      placeholder.querySelector("p").textContent = "暂时没有找到该作品的视频文件。";
      return;
    }

    placeholder.style.display = "none";
    video.classList.add("ready");
    video.poster = poster;
    video.src = src;
    video.load();

    video.onerror = () => {
      if (request !== playRequest) return;
      placeholder.style.display = "flex";
      placeholder.querySelector("p").textContent = "视频加载失败，请检查视频文件路径及服务器访问权限。";
    };

    // play() is invoked synchronously during the user's card tap. iOS Safari
    // allows this trusted gesture; native controls remain available as fallback.
    try {
      const playAttempt = video.play();
      if (playAttempt && typeof playAttempt.catch === "function") {
        playAttempt.catch(() => {
          if (request === playRequest) video.controls = true;
        });
      }
    } catch (_) {
      video.controls = true;
    }
  });
});
$(".close", modal).addEventListener("click", closeModal);
modal.addEventListener("click", e => { if(e.target === modal) closeModal(); });
addEventListener("keydown", e => { if(e.key === "Escape" && modal.classList.contains("open")) closeModal(); });

// Scroll reveal with staggered card entrances.
const revealTargets = $$(".intro-row,.heading,.work-card,.craft-title,.cap,.academy-intro,.step,.academy-foot,.about-row,.contact h2,.contact-link");
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if(entry.isIntersecting){
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
},{threshold:.12, rootMargin:"0px 0px -35px 0px"});
revealTargets.forEach((el,i) => {
  el.classList.add("show");
  if(el.classList.contains("work-card")) el.style.setProperty("--delay", `${(i%4)*110}ms`);
  observer.observe(el);
});

// Contact dialog: open from all contact entry points, copy the WeChat ID inside the dialog.
(() => {
  const dialog = document.querySelector('#contact-dialog');
  if (!dialog) return;
  const triggers = [...document.querySelectorAll('.contact-trigger')];
  const closeButton = dialog.querySelector('.contact-dialog-close');
  const copyButton = dialog.querySelector('#copy-wechat');
  const tip = dialog.querySelector('#contact-dialog-tip');
  let lastFocus = null;
  const open = () => {
    lastFocus = document.activeElement;
    dialog.classList.add('open');
    dialog.setAttribute('aria-hidden', 'false');
    document.body.classList.add('contact-dialog-open');
    setTimeout(() => closeButton?.focus({ preventScroll: true }), 30);
  };
  const close = () => {
    dialog.classList.remove('open');
    dialog.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('contact-dialog-open');
    lastFocus?.focus?.({ preventScroll: true });
  };
  triggers.forEach(button => button.addEventListener('click', open));
  closeButton?.addEventListener('click', close);
  dialog.addEventListener('click', event => { if (event.target === dialog) close(); });
  document.addEventListener('keydown', event => {
    if (!dialog.classList.contains('open')) return;
    if (event.key === 'Escape') { event.preventDefault(); close(); return; }
    if (event.key === 'Tab') {
      const items = [...dialog.querySelectorAll('button,[href],input,[tabindex]:not([tabindex="-1"])')].filter(el => !el.disabled);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  copyButton?.addEventListener('click', async () => {
    const value = 'Fzzztq333';
    let copied = false;
    try { await navigator.clipboard.writeText(value); copied = true; }
    catch (_) {
      const field = document.createElement('textarea');
      field.value = value; field.style.position = 'fixed'; field.style.opacity = '0';
      document.body.appendChild(field); field.select();
      try { copied = document.execCommand('copy'); } catch (_) {}
      field.remove();
    }
    if (tip) tip.textContent = copied ? '已复制微信号。打开微信，在添加朋友中搜索 Fzzztq333 即可。' : '复制未成功，请手动选择上方微信号：Fzzztq333';
    copyButton.classList.toggle('copied', copied);
    copyButton.innerHTML = copied ? '已复制 ✓' : '复制微信号 <b>↗</b>';
    setTimeout(() => { copyButton.classList.remove('copied'); copyButton.innerHTML = '复制微信号 <b>↗</b>'; }, 2600);
  });
})();

// Chapter rail and restrained full-screen light handoff.
const chapters=[...$("main").querySelectorAll("section")];
const chapterCurrent=$(".chapter-current"), chapterWipe=$(".chapter-wipe");
let lastChapter=-1, wipeTimer;
const chapterObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(!entry.isIntersecting)return;
    const index=chapters.indexOf(entry.target);
    if(index<0)return;
    if(chapterCurrent) chapterCurrent.textContent=String(index+1).padStart(2,"0");
    if(lastChapter!==-1 && index!==lastChapter && !matchMedia("(prefers-reduced-motion: reduce)").matches){
      chapterWipe?.classList.remove("play"); void chapterWipe?.offsetWidth; chapterWipe?.classList.add("play");
      clearTimeout(wipeTimer); wipeTimer=setTimeout(()=>chapterWipe?.classList.remove("play"),900);
    }
    lastChapter=index;
  });
},{threshold:.35});
chapters.forEach(section=>chapterObserver.observe(section));

// Lightweight hero reel: decode only while visible; pause when off-screen.
const heroReel = document.querySelector('.hero-reel-video');
if (heroReel) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection?.saveData === true;
  if (reduced || saveData) {
    heroReel.removeAttribute('autoplay');
    heroReel.pause();
  } else {
    const reelObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          heroReel.play().catch(() => {});
        } else {
          heroReel.pause();
        }
      });
    }, { threshold: 0.15 });
    reelObserver.observe(heroReel);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) heroReel.pause();
      else if (heroReel.getBoundingClientRect().bottom > 0 && heroReel.getBoundingClientRect().top < innerHeight) heroReel.play().catch(() => {});
    });
  }
}

// Editorial interaction layer: active chapter navigation + responsive pointer ring.
(() => {
  const navLinks = [...document.querySelectorAll('.header nav a')];
  const sections = navLinks.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const activeObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          link.classList.toggle('is-current', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-28% 0px -58% 0px', threshold: 0 });
    sections.forEach(section => activeObserver.observe(section));
  }

})();

// Modal accessibility: return focus to the exact card that opened the player.
(() => {
  const modal = document.querySelector('.modal');
  if (!modal) return;
  let opener = null;
  document.querySelectorAll('.video-thumb').forEach(button => button.addEventListener('click', () => {
    opener = button;
  }));
  const close = modal.querySelector('.close');
  close?.addEventListener('click', () => requestAnimationFrame(() => opener?.focus({ preventScroll: true })));
  modal.addEventListener('keydown', event => {
    if (event.key !== 'Tab' || !modal.classList.contains('open')) return;
    const focusable = [...modal.querySelectorAll('button,video,[href],input,[tabindex]:not([tabindex="-1"])')]
      .filter(el => !el.disabled && el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
})();






// V7: layered, expressive interface sound design. Enabled by default.
// Web Audio starts after the first real interaction (browser autoplay policy).
(() => {
  const toggle = document.querySelector('#sound-toggle');
  let enabled = true;
  let audioContext = null;
  let noiseBuffer = null;
  let masterGain = null;
  let compressor = null;
  const getContext = () => {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioContext ||= new AudioContextClass();
    if (!masterGain) {
      masterGain = audioContext.createGain();
      compressor = audioContext.createDynamicsCompressor();
      masterGain.gain.value = 1.34;
      compressor.threshold.value = -20;
      compressor.knee.value = 16;
      compressor.ratio.value = 3.8;
      compressor.attack.value = .004;
      compressor.release.value = .16;
      masterGain.connect(compressor);
      compressor.connect(audioContext.destination);
    }
    if (!noiseBuffer) {
      const length = Math.floor(audioContext.sampleRate * .12);
      noiseBuffer = audioContext.createBuffer(1, length, audioContext.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    if (audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  };
  const updateToggle = () => {
    if (!toggle) return;
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.setAttribute('aria-label', enabled ? '点击音效已开启，点击关闭' : '点击音效已关闭，点击开启');
    const label = toggle.querySelector('.sound-label');
    if (label) label.textContent = enabled ? 'SOUND ON' : 'SOUND OFF';
  };
  const tone = (ctx, type, from, to, start, duration, gain, pan = 0) => {
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    if (to !== from) osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + duration);
    amp.gain.setValueAtTime(.0001, start);
    amp.gain.exponentialRampToValueAtTime(gain, start + Math.min(.012, duration * .22));
    amp.gain.exponentialRampToValueAtTime(.0001, start + duration);
    if (panner) { panner.pan.value = pan; osc.connect(amp); amp.connect(panner); panner.connect(masterGain || ctx.destination); }
    else { osc.connect(amp); amp.connect(masterGain || ctx.destination); }
    osc.start(start); osc.stop(start + duration + .015);
  };
  const transient = (ctx, start, gain = .11, cutoff = 2600) => {
    const src = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    src.buffer = noiseBuffer;
    filter.type = 'highpass'; filter.frequency.value = cutoff;
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(.0001, start + .045);
    src.connect(filter); filter.connect(amp); amp.connect(masterGain || ctx.destination);
    src.start(start); src.stop(start + .055);
  };
  const playSound = kind => {
    if (!enabled) return;
    try {
      const ctx = getContext(); if (!ctx) return;
      const now = ctx.currentTime + .004;
      // Distinct signatures: tactile UI tap, navigation tick, cinematic play, warm contact chime.
      if (kind === 'contact') {
        transient(ctx, now, .18, 1800);
        tone(ctx, 'sine', 520, 760, now + .012, .19, .20, -.12);
        tone(ctx, 'sine', 780, 1040, now + .075, .24, .14, .12);
        tone(ctx, 'triangle', 1560, 1320, now + .08, .12, .025);
      } else if (kind === 'play') {
        transient(ctx, now, .21, 950);
        tone(ctx, 'triangle', 190, 105, now, .22, .22);
        tone(ctx, 'sine', 440, 660, now + .035, .2, .15, .08);
        tone(ctx, 'sine', 660, 880, now + .105, .22, .10, -.08);
      } else if (kind === 'nav') {
        transient(ctx, now, .13, 3000);
        tone(ctx, 'sine', 980, 720, now, .085, .15);
        tone(ctx, 'triangle', 1470, 1120, now + .018, .075, .05);
      } else if (kind === 'toggle') {
        tone(ctx, 'sine', 620, 920, now, .14, .16);
        tone(ctx, 'sine', 930, 1240, now + .055, .17, .12);
      } else if (kind === 'copy') {
        tone(ctx, 'sine', 740, 740, now, .12, .15);
        tone(ctx, 'sine', 990, 990, now + .085, .16, .15);
      } else {
        transient(ctx, now, .19, 2100);
        tone(ctx, 'triangle', 680, 430, now, .105, .20);
        tone(ctx, 'sine', 1360, 980, now + .006, .075, .045);
        tone(ctx, 'sine', 430, 350, now + .025, .12, .055);
      }
    } catch (_) { /* Audio remains optional on unsupported browsers. */ }
  };
  toggle?.addEventListener('click', () => {
    enabled = !enabled;
    updateToggle();
    if (enabled) playSound('toggle');
  });
  document.addEventListener('click', event => {
    const target = event.target.closest('button,a,[role="button"]');
    if (!target || target === toggle || target.disabled || target.getAttribute('aria-disabled') === 'true') return;
    if (target.id === 'copy-wechat') playSound('copy');
    else if (target.closest('.video-thumb')) playSound('play');
    else if (target.closest('.contact-trigger') || target.closest('#contact-dialog')) playSound('contact');
    else if (target.closest('.header nav') || target.closest('.filters')) playSound('nav');
    else playSound('tap');
  });
  updateToggle();
})();
