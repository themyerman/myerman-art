/* Related art on print pages.
   Pieces that share one of these tags in search.json show up under each other.
   Add a tag to this list to start a new group. */
(function () {
  var GROUP_TAGS = ['panama'];
  var LIMIT = 3;
  var slug = document.body.getAttribute('data-slug');
  var host = document.querySelector('main .container');
  if (!slug || !host) return;

  fetch('/search.json')
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var me = data.filter(function (p) { return p.slug === slug; })[0];
      if (!me) return;
      var groups = GROUP_TAGS.filter(function (t) { return me.tags.indexOf(t) !== -1; });
      var related = data.filter(function (p) {
        return p.slug !== slug && p.status !== 'inactive' &&
               groups.some(function (t) { return p.tags.indexOf(t) !== -1; });
      });
      if (!related.length) return;

      // shuffle, so groups bigger than the limit take turns
      for (var i = related.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = related[i]; related[i] = related[j]; related[j] = tmp;
      }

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
