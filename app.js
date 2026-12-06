(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const scene = new window.ChristmasScene($('christmas-tree'), $('snow'));
  const soundtrack = window.GinaSoundtrack;
  const musicButton = $('music-toggle');
  const snowButton = $('snow-toggle');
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

  soundtrack.subscribe(musicState);
  musicButton.addEventListener('click', () => {
    if (soundtrack.playing) soundtrack.pause();
    else soundtrack.play();
  });
  // Autoplay with sound is browser-controlled. A first gesture resumes playback
  // when needed; explicitly pausing the track is always respected afterward.
  const resumeOnGesture = e => {
    if (!musicButton.contains(e.target)) soundtrack.resume();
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

})();
