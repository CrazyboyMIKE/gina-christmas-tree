/* The artist's official full-length recording, through the YouTube player. */
(() => {
  'use strict';
  const VIDEO_ID = 'N-6ZE_1avDo';
  const listeners = new Set();
  let player;
  let ready = false;
  let wanted = true;
  let playing = false;
  let statusTimer;
  const status = message => {
    document.getElementById('music-status').textContent = message;
  };
  const publish = value => {playing = value;listeners.forEach(fn => fn(value));};
  window.GinaSoundtrack = {
    subscribe(fn) {listeners.add(fn);},
    get playing() {return playing;},
    get wanted() {return wanted;},
    play() {
      wanted = true;
      if (ready) {player.unMute();player.playVideo();}
    },
    pause() {
      wanted = false;
      if (ready) player.pauseVideo();
      publish(false);
      status('音乐已暂停。愿你也享受这一刻的安静。');
    },
    resume() {if(wanted && !playing && ready) {player.unMute();player.playVideo();}}
  };
  window.onYouTubeIframeAPIReady = () => {
    player = new YT.Player('music-player', {
      width: 320, height: 200, videoId: VIDEO_ID,
      playerVars: {autoplay:1,playsinline:1,loop:1,playlist:VIDEO_ID,rel:0,origin:location.origin},
      events: {
        onReady() {
          ready = true;
          player.setVolume(55);
          if(wanted) {player.unMute();player.playVideo();}
          statusTimer = setTimeout(() => {
            if(!playing && wanted) status('轻触页面，或按播放器上的播放键，让音乐响起。');
          },2500);
        },
        onStateChange(event) {
          const state = event.data;
          if(state === YT.PlayerState.PLAYING) {
            wanted = true;
            clearTimeout(statusTimer);publish(true);status('正在播放 · 完整歌曲 2:56');
          } else if(state === YT.PlayerState.PAUSED) {
            // Respect a pause made using the embedded player's own controls too.
            if(playing) wanted = false;
            publish(false);
            if(!wanted) status('音乐已暂停。愿你也享受这一刻的安静。');
          } else if(state === YT.PlayerState.ENDED && wanted) {
            player.seekTo(0);player.playVideo();
          }
        },
        onAutoplayBlocked() {publish(false);status('轻触页面，或按播放器上的播放键，让音乐响起。');},
        onError() {clearTimeout(statusTimer);publish(false);status('播放器暂时无法连接，可以用下方链接收听。');}
      }
    });
  };
  const script = document.createElement('script');
  script.src = 'https://www.youtube.com/iframe_api';
  script.async = true;
  script.onerror = () => status('播放器暂时无法连接，可以用下方链接收听。');
  document.head.appendChild(script);
})();
