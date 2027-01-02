/* Related art on print pages.
   Shows up to three pieces that share tags with this one, closest match first.
   The kind of animal (and panama) counts most; after that, rarer tags
   count for more than common ones.
   Size, year, featured and best-seller tags are ignored. */
(function () {
  var IGNORE = /^(\d+×\d+|year-\d+|featured|best-seller)$/;
  var LIMIT = 3;
  // These outrank everything else: a turtle should show other turtles.
  var WEIGHT = {
    panama: 2,
    turtle: 1, bird: 1, horse: 1, buffalo: 1, bear: 1, dragon: 1, frog: 1,
    rabbit: 1, chicken: 1, sloth: 1, iguana: 1, squid: 1, bigfoot: 1
  };
  var slug = document.body.getAttribute('data-slug');
  var host = document.querySelector('main .container');
  if (!slug || !host) return;

  fetch('/search.json')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var me = data.filter(function (p) { return p.slug === slug; })[0];
      if (!me) return;
      var active = data.filter(function (p) { return p.status !== 'inactive'; });
      var count = {};
      active.forEach(function (p) {
        p.tags.forEach(function (t) { count[t] = (count[t] || 0) + 1; });
      });
      function score(p) {
        return p.tags.reduce(function (sum, t) {
          return me.tags.indexOf(t) !== -1 && !IGNORE.test(t) ? sum + (WEIGHT[t] || 0) + 1 / (count[t] * count[t]) : sum;
        }, 0);
      }
      var related = active
        .filter(function (p) { return p.slug !== slug && score(p) > 0; })
        // random tiebreak, so equal matches take turns
        .map(function (p) { return { p: p, s: score(p), r: Math.random() }; })
        .sort(function (a, b) { return b.s - a.s || a.r - b.r; })
        .map(function (x) { return x.p; });
      if (!related.length) return;

      var section = document.createElement('section');
      section.className = 'related-art';
      section.innerHTML = '<h2>Related art</h2><div class="related-grid"></div>';
      related.slice(0, LIMIT).forEach(function (p) {
        var card = document.createElement('a');
        card.className = 'showcase-card';
        card.href = '/prints/' + p.slug + '/';
        card.innerHTML =
          '<img src="/prints/' + p.slug + '/' + p.slug + '-thumb.jpg" alt="' + p.title +
          '" width="480" height="480" loading="lazy">' +
          '<div class="showcase-card-title">' + p.title + '</div>';
        section.lastChild.appendChild(card);
      });
      host.appendChild(section);
    });
})();
