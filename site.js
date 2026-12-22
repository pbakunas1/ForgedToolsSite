/* Forged Tools, Turf Fiction edition. */
(function () {
  'use strict';

  const holes = [
    { course: 'Saltcairn', number: 17, name: 'Triangle', yards: [182, 133], par: 3 },
    { course: 'Saltcairn', number: 14, name: 'Pebble', yards: [166, 140], par: 3 },
    { course: 'Saltcairn', number: 15, name: 'The Bay', yards: [330, 311], par: 4 },
    { course: 'Vermont', number: 10, name: 'Covered Bridge', yards: [424, 389], par: 4 },
    { course: 'Vermont', number: 18, name: 'Meetinghouse', yards: [428, 399], par: 4 },
    { course: 'Vermont', number: 13, name: 'Sugarhouse', yards: [418, 381], par: 4 }
  ];
  const styles = { sketch: "Architect's sketch", model: 'Tabletop model', navy: 'Modern navy' };
  const $ = (sel, root = document) => root.querySelector(sel);
  const $all = (sel, root = document) => root.querySelectorAll(sel);
  const label = hole => hole.course + ' No. ' + hole.number;
  const src = (hole, style, size) => 'assets/collection/' + (hole.course === 'Vermont' ? 'v004/vermont-' : '') + hole.number + '-' + style + '-' + size + '.jpg';
  const clubPage = !!$('.club-examples');
  const inquiry = style => clubPage ? 'order.html#club' : 'order.html?style=' + style;

  function button(text, attrs = {}) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    for (const [key, value] of Object.entries(attrs)) b.setAttribute(key, value);
    return b;
  }

  function plate(hole, style, size) {
    const image = new Image();
    image.alt = styles[style] + ' of ' + label(hole) + ', ' + hole.name;
    if (size === 's') image.loading = 'lazy';
    image.src = src(hole, style, size);
    return image;
  }

  const grid = $('.collection');
  const strip = $('.strip');
  const hang = $('.hang');
  let dialog, current, selectedStyle;
  function buildBox() {
    dialog = document.createElement('dialog');
    dialog.className = 'plate-box';
    dialog.setAttribute('aria-label', 'Print detail');
    dialog.innerHTML =
      '<div class="plate-box-content">' +
      '<div class="plate-box-art"></div>' +
      '<div class="plate-box-side">' +
      '<button type="button" class="plate-box-close">Close</button>' +
      '<p class="plate-box-course"></p>' +
      '<h2 aria-live="polite"></h2>' +
      '<div class="seg" role="group" aria-label="Print style"></div>' +
      '<div class="plate-box-nav"><button type="button" data-step="-1">Previous golf hole</button><button type="button" data-step="1">Next golf hole</button></div>' +
      '<p class="soft plate-box-note"></p>' +
      '<a class="btn" href="order.html">Ask about this style</a></div></div>';
    if (clubPage) $('a.btn', dialog).textContent = 'Start a club inquiry';
    document.body.append(dialog);
    for (const [key, name] of Object.entries(styles)) {
      const b = button(name, { 'data-style': key });
      b.onclick = () => show(current, key);
      $('.seg', dialog).append(b);
    }
    $all('[data-step]', dialog).forEach(b => b.onclick = () => step(Number(b.dataset.step)));
    const close = $('.plate-box-close', dialog);
    const side = $('.plate-box-side', dialog);
    const phone = matchMedia('(max-width: 480px)');
    function placeClose() {
      const focused = document.activeElement === close;
      (phone.matches ? dialog : side).prepend(close);
      if (focused) close.focus({ preventScroll: true });
    }
    phone.addEventListener('change', placeClose);
    placeClose();
    close.onclick = () => dialog.close();
    dialog.onclick = event => { if (event.target === dialog) dialog.close(); };
    dialog.onkeydown = event => {
      if (event.key === 'ArrowLeft') step(-1);
      if (event.key === 'ArrowRight') step(1);
    };
    dialog.onclose = () => {
      if (location.hash.startsWith('#plate-')) history.replaceState(null, '', location.href.split('#')[0]);
    };
  }

  function step(offset) {
    const index = (holes.indexOf(current) + offset + holes.length) % holes.length;
    show(holes[index], selectedStyle);
  }

  function show(hole, style) {
    if (!dialog) buildBox();
    current = hole;
    selectedStyle = style;
    $('.plate-box-art', dialog).replaceChildren(plate(hole, style, 'l'));
    $('.plate-box-course', dialog).textContent = 'Fictional course · ' + (holes.indexOf(hole) + 1) + ' of ' + holes.length;
    $('h2', dialog).textContent = label(hole);
    const [back, forward] = hole.yards;
    $('.plate-box-note', dialog).textContent = hole.name + ' · Par ' + hole.par +
      ' · Back ' + back + ' yd · Forward ' + forward + ' yd. These samples come from our fictional courses. Your print shows your own golf hole.';
    $all('.seg button', dialog).forEach(b => {
      b.setAttribute('aria-pressed', b.dataset.style === style);
    });
    $('a.btn', dialog).href = inquiry(style);
    if (!dialog.open) {
      dialog.showModal();
      $('.plate-box-content', dialog).scrollTop = 0;
    }
    history.replaceState(null, '', '#plate-' + hole.course.toLowerCase() + '-' + hole.number + '-' + style);
  }

  function fromHash() {
    if (clubPage && location.hash === '#inquiry') {
      location.replace('order.html#club');
      return;
    }
    const match = /^#plate-(?:(saltcairn|vermont)-)?(\d+)-(sketch|model|navy)$/.exec(location.hash);
    const hole = match && holes.find(h => h.course.toLowerCase() === (match[1] || 'saltcairn') && h.number === Number(match[2]));
    if (hole) show(hole, match[3]);
    else if (dialog?.open) dialog.close();
  }
  window.addEventListener('hashchange', fromHash);

  if (hang) {
    const pick = $('.hole-pick');
    function setHole(hole) {
      hang.dataset.hole = hole.number;
      hang.dataset.course = hole.course;
      $('#hang-name').textContent = label(hole) + ' · ' + hole.name;
      $all('.framed', hang).forEach(frame => {
        const style = frame.dataset.style;
        const b = $('button', frame);
        b.replaceChildren(plate(hole, style, 'l'));
        b.setAttribute('aria-label', label(hole) + ', ' + styles[style] + ', ' + hole.name);
        b.onclick = () => show(hole, style);
      });
      $all('button', pick).forEach(b => b.setAttribute('aria-pressed', b.dataset.hole === String(hole.number) && b.dataset.course === hole.course));
    }
    for (const hole of holes) {
      const b = button(hole.course + ' ' + hole.number, { 'data-hole': hole.number, 'data-course': hole.course });
      b.onclick = () => setHole(hole);
      pick.append(b);
    }
    setHole(holes[0]);
  }

  function tile(hole, style) {
    const b = button('', { 'aria-label': label(hole) + ', ' + styles[style] + ', ' + hole.name });
    const caption = document.createElement('span');
    caption.className = 'tile-cap';
    caption.textContent = label(hole);
    caption.append(document.createElement('br'), hole.name);
    b.append(plate(hole, style, 's'), caption);
    b.onclick = () => show(hole, style);
    return b;
  }

  if (strip) holes.forEach(hole => strip.append(tile(hole, 'model')));
  if (grid) {
    const tabs = $all('.collection-tabs button');
    function draw(style) {
      tabs.forEach(t => t.setAttribute('aria-pressed', t.dataset.style === style));
      grid.replaceChildren(...holes.map(hole => {
        const b = tile(hole, style);
        b.className = 'tile';
        return b;
      }));
    }
    tabs.forEach(t => t.onclick = () => draw(t.dataset.style));
    const style = new URLSearchParams(location.search).get('style');
    draw(Object.keys(styles).includes(style) ? style : 'model');
  }

  /* ---------- Prints: see it at size ---------- */
  var wall = $('#wall');
  if (wall) {
    var NS = 'http://www.w3.org/2000/svg', XL = 'http://www.w3.org/1999/xlink';
    var art = $('#wall-art'), state = { w: 18, h: 24, set: false, style: 'model' };
    var paint = function () {
      while (art.firstChild) art.removeChild(art.firstChild);
      var styles = state.set ? ['sketch', 'model', 'navy'] : [state.style];
      var frame = Math.max(0.7, state.w * 0.045), gap = 3;
      var total = styles.length * (state.w + 2 * frame) + (styles.length - 1) * gap;
      var cy = 96 - 60, x = 72 - total / 2;           /* centre of the art hangs 60 in. above the floor */
      var bottom = cy + state.h / 2 + frame;
      if (bottom > 58) cy -= bottom - 58;              /* keep it clear of the sofa back */
      styles.forEach(function (s) {
        var g = document.createElementNS(NS, 'g');
        var r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x); r.setAttribute('y', cy - state.h / 2 - frame);
        r.setAttribute('width', state.w + 2 * frame); r.setAttribute('height', state.h + 2 * frame);
        r.setAttribute('fill', '#2b2019');
        var sh = r.cloneNode(); sh.setAttribute('fill', 'rgba(0,0,0,.28)'); sh.setAttribute('transform', 'translate(.6 1.1)');
        var im = document.createElementNS(NS, 'image');
        im.setAttribute('x', x + frame); im.setAttribute('y', cy - state.h / 2);
        im.setAttribute('width', state.w); im.setAttribute('height', state.h);
        im.setAttribute('preserveAspectRatio', 'xMidYMid slice');
        im.setAttribute('href', src(holes[0], s, 's')); im.setAttributeNS(XL, 'xlink:href', src(holes[0], s, 's'));
        g.appendChild(sh); g.appendChild(r); g.appendChild(im); art.appendChild(g);
        x += state.w + 2 * frame + gap;
      });
      $('#wall-inquire').href = state.set ? 'order.html#personal' : inquiry(state.style);
      $('#wall-inquire').textContent = state.set ? 'Start an inquiry' : 'Ask about this style';
      $('#wall-read').textContent = (state.set ? 'Set of three, each ' : 'One print, ') + state.w + ' × ' + state.h +
        ' inches, above a 90-inch sofa. The wall shown is 12 feet wide and 8 feet high.';
      $all('[data-size]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-size') === state.w + 'x' + state.h ? 'true' : 'false'); });
      $all('[data-count]').forEach(function (b) { b.setAttribute('aria-pressed', (b.getAttribute('data-count') === '3') === state.set ? 'true' : 'false'); });
      $all('[data-wall-style]').forEach(function (b) {
        b.setAttribute('aria-pressed', b.getAttribute('data-wall-style') === state.style ? 'true' : 'false');
        b.disabled = state.set;
      });
    };
    $all('[data-size]').forEach(function (b) { b.addEventListener('click', function () { var p = b.getAttribute('data-size').split('x'); state.w = +p[0]; state.h = +p[1]; paint(); }); });
    $all('[data-count]').forEach(function (b) { b.addEventListener('click', function () { state.set = b.getAttribute('data-count') === '3'; paint(); }); });
    $all('[data-wall-style]').forEach(function (b) { b.addEventListener('click', function () { state.style = b.getAttribute('data-wall-style'); paint(); }); });
    paint();
  }

  fromHash();
})();
