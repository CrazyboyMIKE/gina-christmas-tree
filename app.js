(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const scene = new window.ChristmasScene($('christmas-tree'), $('snow'));
  const music = $('music');
  const musicButton = $('music-toggle');
  const snowButton = $('snow-toggle');
  let musicWanted = true;
  let toastTimer;

  function toast(message) {
    clearTimeout(toastTimer);
    $('toast').textContent = message;
    $('toast').classList.add('visible');
    toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 5200);
  }

  function musicState(playing) {
    musicButton.setAttribute('aria-pressed', String(playing));
    musicButton.setAttribute('aria-label', `${playing ? '暂停' : '播放'} Amtrak — Los Retros`);
    $('now-playing').hidden = !playing;
  }

  async function playMusic(showError = false) {
    if (!musicWanted || !music.getAttribute('src')) return;
    try {
      music.volume = .55;
      await music.play();
    } catch (error) {
      musicState(false);
      if (showError && error.name !== 'NotAllowedError') toast('音乐暂时没有加载好，请稍后再试一次。');
    }
  }

  music.addEventListener('playing', () => musicState(true));
  music.addEventListener('pause', () => musicState(false));
  music.addEventListener('error', () => musicState(false));
  musicButton.addEventListener('click', () => {
    if (!music.paused) { musicWanted = false; music.pause(); }
    else { musicWanted = true; playMusic(true); }
  });
  // Autoplay with sound is browser-controlled. A first gesture resumes playback
  // when needed; explicitly pausing the track is always respected afterward.
  const resumeOnGesture = e => {
    if (musicWanted && music.paused && !musicButton.contains(e.target)) playMusic();
  };
  document.addEventListener('pointerdown', resumeOnGesture, {passive: true});
  document.addEventListener('keydown', e => {if(e.key === 'Enter' || e.key === ' ') resumeOnGesture(e);});

  function syncSnow() {
    snowButton.setAttribute('aria-pressed',String(scene.snowEnabled));
    snowButton.setAttribute('aria-label',`${scene.snowEnabled ? '关闭' : '开启'}飘雪`);
  }
  syncSnow();
  snowButton.addEventListener('click', () => {scene.setSnow(!scene.snowEnabled);syncSnow();});

  $('light-tree').addEventListener('click', () => {
    const first = !scene.lit;
    scene.illuminate();
    $('light-tree').textContent = '再看一次星光';
    if (first) toast('Gina，今晚的每一束星光，都为你亮起。');
  });

  function openDialog(dialog) {
    dialog.showModal();
    document.body.style.overflow='hidden';
  }
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => dialog.close()));
    dialog.addEventListener('close', () => {document.body.style.overflow='';});
    dialog.addEventListener('click', e => {
      if(e.target!==dialog)return;
      const rect=dialog.getBoundingClientRect();
      if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)dialog.close();
    });
  }
  $('open-letter').addEventListener('click', () => openDialog($('letter-dialog')));
  const openWish = () => openDialog($('wish-dialog'));
  $('make-wish').addEventListener('click',openWish);
  $('wish-caption').addEventListener('click',openWish);
  $('send-wish').addEventListener('click', () => {
    $('wish-dialog').close();
    scene.illuminate(); scene.wish();
    $('light-tree').textContent='再看一次星光';
    toast('愿望已藏进星光里。愿它在某一天，轻轻实现。');
  });

  // The local track is assigned when the audio asset is ready.
  playMusic();
})();
