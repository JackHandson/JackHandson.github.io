'use strict';

// All essential text, navigation and project details also work without JavaScript.
const player = document.getElementById('featured-video');
const demos = {
  dance: {src:'assets/generation-n04.mp4', poster:'assets/generation-n04.jpg', title:'多镜头动作生成', caption:'左：全局视角与相机运动　右：生成镜头中的角色', alt:'MotionMontage 三镜头舞蹈生成，左侧为全局视角，右侧为相机视角'},
  jump: {src:'assets/generation-m03.mp4', poster:'assets/generation-m03.jpg', title:'动作与切镜控制', caption:'跳跃与转身：全身镜头切换至头颈特写。左：全局视角；右：相机视角。', alt:'MotionMontage 双镜头跳跃转身生成，左侧为全局视角，右侧为相机视角'},
  video: {src:'assets/downstream-2-1-video-1939799087.mp4', poster:'assets/downstream-2-1-video-1939799087.jpg', title:'下游视频生成', caption:'使用三维动作与相机生成结果作为引导的下游视频示例。', alt:'MotionMontage 项目提供的下游视频生成示例'}
};
if (player) {
  for (const button of document.querySelectorAll('[data-demo]')) {
    button.addEventListener('click', () => {
      const demo = demos[button.dataset.demo];
      if (!demo || button.getAttribute('aria-pressed') === 'true') return;
      player.pause();
      player.poster = demo.poster;
      player.src = demo.src;
      player.setAttribute('aria-label', demo.alt);
      document.getElementById('demo-label').textContent = demo.title;
      document.getElementById('demo-caption').textContent = demo.caption;
      const error = player.parentElement.querySelector('.video-error');
      if (error) error.hidden = true;
      for (const item of document.querySelectorAll('[data-demo]')) {
        const selected = item === button;
        item.classList.toggle('selected', selected);
        item.setAttribute('aria-pressed', String(selected));
      }
      player.load();
    });
  }
}
for (const video of document.querySelectorAll('video')) {
  video.addEventListener('error', () => {
    const error = video.parentElement.querySelector('.video-error');
    if (error) error.hidden = false;
  });
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) document.querySelectorAll('video').forEach(video => video.pause());
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (!entry.isIntersecting) entry.target.pause(); });
  });
  document.querySelectorAll('video').forEach(video => observer.observe(video));
}
const copyButton = document.getElementById('copy-email');
if (copyButton && navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    const status = document.getElementById('copy-status');
    try {
      await navigator.clipboard.writeText('xrz20040325@163.com');
      status.textContent = '邮箱已复制。';
    } catch {
      status.textContent = '复制未成功，请选择上方邮箱手动复制，或点击邮箱发送邮件。';
    }
  });
}

// Progressive-enhancement tabs: all project content remains visible without JS.
function projectTabs(listSelector, buttonSelector, panelSelector, key) {
  const list = document.querySelector(listSelector);
  if (!list) return;
  const buttons = [...list.querySelectorAll(buttonSelector)];
  const panels = [...document.querySelectorAll(panelSelector)];
  if (!buttons.length || !panels.length) return;
  function select(button, focus = false) {
    for (const item of buttons) {
      const active = item === button;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
    }
    for (const panel of panels) {
      const active = panel.dataset[key + 'Panel'] === button.dataset[key];
      panel.hidden = !active;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', buttons.find(item => item.dataset[key] === panel.dataset[key + 'Panel']).id);
      panel.tabIndex = 0;
      if (!active) panel.querySelectorAll('video').forEach(video => video.pause());
    }
    if (focus) button.focus();
  }
  list.hidden = false;
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => select(button));
    button.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % buttons.length;
      if (event.key === 'ArrowLeft') next = (index - 1 + buttons.length) % buttons.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = buttons.length - 1;
      if (next !== undefined) { event.preventDefault(); select(buttons[next], true); }
    });
  });
  select(buttons[0]);
}
projectTabs('.robot-demo-switch', '[data-robot-demo]', '[data-robot-demo-panel]', 'robotDemo');
projectTabs('.terrain-tabs', '[data-terrain]', '[data-terrain-panel]', 'terrain');
projectTabs('.illumination-tabs', '[data-illumination]', '[data-illumination-panel]', 'illumination');
projectTabs('.clothview-tabs', '[data-clothview]', '[data-clothview-panel]', 'clothview');
projectTabs('.rasterview-tabs', '[data-rasterview]', '[data-rasterview-panel]', 'rasterview');

const fluidVideo = document.getElementById('fluid-video');
const fluidSpeeds = document.querySelector('.fluid-speeds');
if (fluidVideo && fluidSpeeds) {
  const buttons = [...fluidSpeeds.querySelectorAll('[data-fluid-speed]')];
  fluidSpeeds.hidden = false;
  buttons.forEach(button => button.addEventListener('click', () => {
    fluidVideo.playbackRate = Number(button.dataset.fluidSpeed);
  }));
  fluidVideo.addEventListener('ratechange', () => buttons.forEach(button => {
    button.setAttribute('aria-pressed', String(Number(button.dataset.fluidSpeed) === fluidVideo.playbackRate));
  }));
}

projectTabs('.clothdemo-tabs', '[data-clothdemo]', '[data-clothdemo-panel]', 'clothdemo');

// Homepage thumbnails: hover on desktop; a real button also supports touch/keyboard.
const previewStops = [];
for (const box of document.querySelectorAll('[data-hover-preview]')) {
  const video = box.querySelector('video');
  const button = box.querySelector('button');
  const article = box.closest('.paper');
  const title = video.getAttribute('aria-label');
  let wanted = false;
  let ticket = 0;
  function stop() {
    wanted = false;
    ticket++;
    video.pause();
    if (video.readyState > 0) video.currentTime = 0;
    box.classList.remove('is-playing');
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', `播放预览：${title}`);
  }
  async function start() {
    previewStops.forEach(other => { if (other !== stop) other(); });
    wanted = true;
    const attempt = ++ticket;
    try {
      await video.play();
      if (attempt !== ticket) return;
      if (!wanted) { stop(); return; }
      box.classList.add('is-playing');
      button.setAttribute('aria-pressed', 'true');
      button.setAttribute('aria-label', `暂停预览：${title}`);
    } catch {
      if (attempt === ticket) stop();
    }
  }
  previewStops.push(stop);
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.controls = false;
  video.preload = 'metadata';
  video.tabIndex = -1;
  button.hidden = false;
  box.classList.add('preview-ready');
  article.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') start();
  });
  article.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') stop();
  });
  button.addEventListener('click', () => { if (wanted) stop(); else start(); });
  button.addEventListener('blur', stop);
  video.addEventListener('pause', () => {
    if (wanted) stop();
  });
  video.addEventListener('error', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
}
