(function () {
  'use strict';
  var book = $('.book');
  var images = book.find('.page img');
  var pages = book.children('.page');
  var total = Math.floor(images.length / 2) + 1;
  var slider = document.getElementById('page_slider');
  var zoomView = document.getElementById('zoom_view');
  var zoomButton = document.getElementById('zoom');
  var zoomScroll = document.querySelector('.zoom_scroll');
  var frame = document.getElementById('book_frame');
  var ratio = (1692 / 1196) * 2;
  var resizeTimer;

  function size() {
    var mobile = window.innerWidth <= 600;
    var availableWidth = window.innerWidth - (mobile ? 32 : 80);
    var availableHeight = Math.max(100, window.innerHeight - (mobile ? 140 : 250));
    // 좌우 페이지 폭을 정수로 맞춰 중앙의 반 픽셀 틈을 방지합니다.
    var width = Math.max(100, Math.floor(Math.min(650 * ratio, availableWidth, availableHeight * ratio) / 2) * 2);
    return { width: width, height: Math.round(width / ratio) };
  }
  function update(page) {
    var spread = page === 1 ? 1 : Math.floor(page / 2) + 1;
    slider.value = spread;
    slider.setAttribute('aria-valuetext', spread + ' / ' + total + ' 펼침면');
  }
  function resize() {
    var dimensions = size();
    frame.style.width = dimensions.width + 'px';
    frame.style.height = dimensions.height + 'px';
    book.turn('size', dimensions.width, dimensions.height);
  }
  slider.max = total;
  var dimensions = size();
  book.turn({
    width: dimensions.width,
    height: dimensions.height,
    display: 'double',
    page: 1,
    autoCenter: true,
    duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 800,
    gradients: true,
    elevation: 50,
    when: {
      turned: function (event, page) { update(page); }
    }
  });
  resize();
  update(1);
  slider.addEventListener('input', function () {
    var spread = Number(this.value);
    book.turn('page', spread === 1 ? 1 : (spread - 1) * 2);
  });
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { book.turn('stop'); resize(); }, 100);
  });
  function closeZoom() {
    zoomView.hidden = true;
    zoomButton.setAttribute('aria-pressed', 'false');
    document.body.style.overflow = '';
    zoomButton.inert = false;
    document.getElementById('book_section').inert = false;
    zoomButton.focus();
  }
  zoomButton.addEventListener('click', function () {
    zoomScroll.innerHTML = '';
    var spread = document.createElement('div');
    spread.className = 'zoom_spread';
    book.turn('view').forEach(function (page) {
      var currentImage = page > 0 ? $(pages[page - 1]).find('img')[0] : null;
      if (currentImage) spread.appendChild(currentImage.cloneNode(true));
    });
    if (spread.children.length === 1) spread.className += ' single';
    zoomScroll.appendChild(spread);
    zoomView.hidden = false;
    zoomButton.setAttribute('aria-pressed', 'true');
    document.body.style.overflow = 'hidden';
    zoomButton.inert = true;
    document.getElementById('book_section').inert = true;
    document.querySelector('.zoom_scroll').scrollTo(0, 0);
    document.getElementById('close_zoom').focus();
  });
  document.getElementById('close_zoom').addEventListener('click', closeZoom);
  document.addEventListener('keydown', function (event) {
    if (!zoomView.hidden) {
      if (event.key === 'Escape') closeZoom();
      if (event.key === 'Tab') {
        var close = document.getElementById('close_zoom');
        var scroll = document.querySelector('.zoom_scroll');
        event.preventDefault();
        (document.activeElement === close ? scroll : close).focus();
      }
      return;
    }
    if (/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      book.turn(event.key === 'ArrowLeft' ? 'previous' : 'next');
    }
  });
}());

