/* Turning an iPod over is pure CSS. This script only adds: the video or picture on the screen, the "unveil them all" button, and the phone counter. */
(function () {
  var items = Array.prototype.slice.call(document.querySelectorAll('.gi'));
  var button = document.getElementById('gi-all');

  function videoId(value) {
    if (!value) return '';
    var m = value.match(/(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/)([\w-]{11})/);
    return m ? m[1] : (/^[\w-]{11}$/.test(value.trim()) ? value.trim() : '');
  }
  function screenOf(li) { return li.querySelector('.gi-screen'); }
  function clearMedia(li) {
    var old = screenOf(li).querySelectorAll('iframe, .gi-pic, .gi-play');
    for (var i = 0; i < old.length; i++) old[i].remove();
  }
  function showStill(li) {            /* picture, or video thumbnail waiting for a click */
    clearMedia(li);
    var id = videoId(li.dataset.video), src = li.dataset.img || (id ? 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' : '');
    if (!src) return;                 /* nothing set: the Now Playing screen stays */
    var img = document.createElement('img');
    img.className = 'gi-pic'; img.src = src; img.alt = '';
    screenOf(li).appendChild(img);
    if (id) {
      var play = document.createElement('span');
      play.className = 'gi-play'; play.textContent = '▶';
      screenOf(li).appendChild(play);
    }
  }
  function playVideo(li) {
    var id = videoId(li.dataset.video);
    if (!id) { showStill(li); return; }
    items.forEach(function (other) {  /* one video at a time */
      if (other !== li && screenOf(other).querySelector('iframe')) showStill(other);
    });
    clearMedia(li);
    var frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0&modestbranding=1';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.title = li.querySelector('.gi-title').textContent;
    screenOf(li).appendChild(frame);
  }

  items.forEach(function (li) {
    var toggle = li.querySelector('.gi-toggle');
    toggle.addEventListener('change', function () {
      if (!toggle.checked) { clearMedia(li); }
      else if (toggle.dataset.quiet) { showStill(li); }
      else { setTimeout(function () { if (toggle.checked) playVideo(li); }, 450); }
      delete toggle.dataset.quiet;
      refreshButton();
    });
    screenOf(li).addEventListener('click', function (e) {   /* thumbnail click plays instead of turning back */
      if (toggle.checked && videoId(li.dataset.video) && !screenOf(li).querySelector('iframe')) {
        e.preventDefault(); playVideo(li);
      }
    });
  });

  /* phone view: "3 / 11" counter under the swipe row */
  var shelf = document.querySelector('.gi-shelf'), count = document.getElementById('gi-count');
  function refreshCount() {
    if (!shelf || !count || !items.length) return;
    var mid = shelf.scrollLeft + shelf.clientWidth / 2, best = 0, gap = Infinity;
    items.forEach(function (li, i) {
      var d = Math.abs(li.offsetLeft + li.offsetWidth / 2 - mid);
      if (d < gap) { gap = d; best = i; }
    });
    count.textContent = (best + 1) + ' / ' + items.length;
  }
  if (shelf) { shelf.addEventListener('scroll', refreshCount, { passive: true }); refreshCount(); }

  function allUp() { return items.every(function (li) { return li.querySelector('.gi-toggle').checked; }); }
  function refreshButton() { if (!button) return; button.textContent = allUp() ? 'turn them all back' : 'unveil them all'; }
  if (!button) return;
  button.hidden = false;
  button.addEventListener('click', function () {
    var target = !allUp(), n = 0;
    items.forEach(function (li) {
      var toggle = li.querySelector('.gi-toggle');
      if (toggle.checked === target) return;
      setTimeout(function () {
        toggle.checked = target; toggle.dataset.quiet = '1';
        toggle.dispatchEvent(new Event('change'));
      }, 90 * n++);
    });
  });
})();
