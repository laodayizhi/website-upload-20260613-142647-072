(function () {
  window.setupMoviePlayer = function (url) {
    var stage = document.querySelector("[data-video-stage]");
    var video = document.querySelector("#movie-player");
    var playButton = document.querySelector("#movie-play-button");
    var ready = false;
    var hls = null;

    if (!stage || !video || !url) {
      return;
    }

    function attachVideo() {
      if (ready) {
        return;
      }
      if (video.canPlayType("application/vnd.apple.mpegurl")) {
        video.src = url;
        ready = true;
        return;
      }
      if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({ enableWorker: true });
        hls.loadSource(url);
        hls.attachMedia(video);
        ready = true;
        return;
      }
      video.src = url;
      ready = true;
    }

    function playVideo() {
      attachVideo();
      stage.classList.add("is-playing");
      var promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(function () {
          stage.classList.remove("is-playing");
        });
      }
    }

    if (playButton) {
      playButton.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        playVideo();
      });
    }

    stage.addEventListener("click", function (event) {
      if (event.target === video && !video.paused) {
        return;
      }
      playVideo();
    });

    video.addEventListener("play", function () {
      stage.classList.add("is-playing");
    });

    video.addEventListener("pause", function () {
      if (!video.ended) {
        stage.classList.remove("is-playing");
      }
    });

    video.addEventListener("ended", function () {
      stage.classList.remove("is-playing");
    });

    window.addEventListener("beforeunload", function () {
      if (hls && typeof hls.destroy === "function") {
        hls.destroy();
      }
    });
  };
})();
