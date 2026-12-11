// Knotaway's pages: sections rise in as they arrive, the privacy policy's
// contents list follows the reader, and the support page has a small knot
// to untangle. Nothing here talks to any server.
(function () {
  window.siteReady = true;
  var hasObserver = 'IntersectionObserver' in window;

  // Arrival: each part of a section rises in turn, once.
  var groups = document.querySelectorAll('[data-reveal]');
  function reveal(group) {
    var parts = group.querySelectorAll('.rise');
    for (var i = 0; i < parts.length; i++) {
      parts[i].style.setProperty('--d', Math.min(i, 6) * 80 + 'ms');
    }
    group.classList.add('in');
  }
  if (hasObserver) {
    var arrivals = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        arrivals.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    groups.forEach(function (group) { arrivals.observe(group); });
  } else {
    groups.forEach(reveal);
  }

  // Contents list: mark the section being read.
  var toc = document.querySelector('.toc');
  if (toc && hasObserver) {
    var links = {};
    toc.querySelectorAll('a[href^="#"]').forEach(function (link) {
      links[link.getAttribute('href').slice(1)] = link;
    });
    var reading = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        Object.keys(links).forEach(function (id) {
          links[id].removeAttribute('aria-current');
        });
        var link = links[entry.target.id];
        if (link) link.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(links).forEach(function (id) {
      var section = document.getElementById(id);
      if (section) reading.observe(section);
    });
  }

  // The knot: ropes later in the drawing lie on top. A rope comes out only
  // when nothing above it is left, as in the game.
  var knot = document.querySelector('[data-knot]');
  if (!knot) return;
  var ropes = Array.prototype.slice.call(knot.querySelectorAll('.rope'));
  var status = knot.querySelector('.knot-status');
  var again = knot.querySelector('.knot-again');
  var hint = status.textContent;

  function left() {
    return ropes.filter(function (rope) { return !rope.classList.contains('out'); });
  }
  function replay(rope, name) {
    rope.classList.remove(name);
    void rope.getBoundingClientRect();
    rope.classList.add(name);
  }
  function pull(rope) {
    if (rope.classList.contains('out')) return;
    var above = left().filter(function (other) {
      return ropes.indexOf(other) > ropes.indexOf(rope);
    });
    var name = rope.getAttribute('data-name');
    if (above.length) {
      replay(rope, 'blocked');
      above.forEach(function (other) { replay(other, 'flash'); });
      status.textContent = 'Blocked: the ' + above[above.length - 1].getAttribute('data-name') +
        ' rope lies on top of the ' + name + ' one.';
      return;
    }
    rope.classList.add('out');
    rope.setAttribute('aria-disabled', 'true');
    rope.setAttribute('tabindex', '-1');
    if (left().length) {
      status.textContent = 'The ' + name + ' rope is out. Which one is on top now?';
    } else {
      status.textContent = 'Untangled! The game adds fog, locks and knots of up to 11 ropes.';
      again.focus({ preventScroll: true });
    }
  }
  ropes.forEach(function (rope) {
    rope.addEventListener('click', function () { pull(rope); });
    rope.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        pull(rope);
      }
    });
    rope.addEventListener('animationend', function () {
      rope.classList.remove('blocked', 'flash');
    });
  });
  again.addEventListener('click', function () {
    ropes.forEach(function (rope) {
      rope.classList.remove('out', 'blocked', 'flash');
      rope.removeAttribute('aria-disabled');
      rope.setAttribute('tabindex', '0');
    });
    status.textContent = hint;
  });
})();
