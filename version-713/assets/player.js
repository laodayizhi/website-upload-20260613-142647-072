(function () {
  function setupPlayer(player) {
    var video = player.querySelector('.js-video');
    var button = player.querySelector('.js-play');
    var message = player.querySelector('.player-message');
    var url = player.getAttribute('data-url');
    var hls = null;
    var attached = false;

    function setMessage(text) {
      if (message) {
        message.textContent = text || '';
      }
      player.classList.toggle('has-error', Boolean(text));
    }

    function attach() {
      if (attached || !video || !url) {
        return;
      }
      attached = true;
      setMessage('');
      if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true,
          backBufferLength: 90
        });
        hls.loadSource(url);
        hls.attachMedia(video);
        hls.on(window.Hls.Events.ERROR, function (event, data) {
          if (data && data.fatal) {
            setMessage('播放暂时无法加载，请稍后重试');
          }
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = url;
      } else {
        setMessage('当前设备暂不支持播放');
      }
    }

    function play() {
      attach();
      if (!video) {
        return;
      }
      var result = video.play();
      player.classList.add('is-started');
      if (result && typeof result.catch === 'function') {
        result.catch(function () {
          player.classList.remove('is-started');
        });
      }
    }

    if (button) {
      button.addEventListener('click', play);
    }

    if (video) {
      video.addEventListener('click', function () {
        if (video.paused) {
          play();
        }
      });
      video.addEventListener('play', function () {
        player.classList.add('is-started');
      });
      video.addEventListener('ended', function () {
        player.classList.remove('is-started');
      });
      video.addEventListener('error', function () {
        setMessage('播放暂时无法加载，请稍后重试');
      });
    }

    window.addEventListener('pagehide', function () {
      if (hls) {
        hls.destroy();
        hls = null;
      }
    });
  }

  document.querySelectorAll('.js-player').forEach(setupPlayer);
})();
