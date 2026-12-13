(function () {
  'use strict';

  document.querySelectorAll('.opshub-video-player[data-video-id]').forEach(function (player) {
    var play = player.querySelector('.opshub-video-play');
    var id = player.getAttribute('data-video-id') || '';
    if (!play || !/^[A-Za-z0-9_-]{11}$/.test(id)) return;

    play.addEventListener('click', function () {
      if (player.classList.contains('is-playing')) return;
      var frame = document.createElement('iframe');
      frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(id) + '?autoplay=1&rel=0';
      frame.title = player.getAttribute('data-video-title') || 'Video OpsHub';
      frame.setAttribute('allow', 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share');
      frame.setAttribute('allowfullscreen', '');
      frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
      player.replaceChildren(frame);
      player.classList.add('is-playing');
      frame.focus();
    });
  });
}());
