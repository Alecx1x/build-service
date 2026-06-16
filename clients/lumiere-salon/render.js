/* Renders the whole site from config.js. You won't normally touch this. */
(function () {
  var s = window.SITE;
  var root = document.documentElement.style;
  root.setProperty('--brand', s.brand);
  root.setProperty('--brand-dark', s.brandDark);

  function tel(p){ return 'tel:' + p.replace(/[^0-9+]/g, ''); }
  function set(id, txt){ var el = document.getElementById(id); if (el) el.textContent = txt; }

  document.getElementById('pageTitle').textContent = s.business + ' — ' + s.tagline;
  document.getElementById('metaDesc').setAttribute('content', s.tagline);

  set('navBrand', s.business);
  set('heroHeadline', s.hero.headline);
  set('heroSub', s.hero.sub);
  set('aboutText', s.about);
  set('ctaBand', s.ctaBand);
  set('footName', '© 2026 ' + s.business);
  set('footYear', s.address);

  // CTAs that dial the phone
  var callText = s.hero.ctaText + ' ' + s.phone;
  ['navCall', 'heroCta', 'bandCall'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) { el.textContent = (id === 'navCall' ? 'Call' : callText); el.href = tel(s.phone); }
  });

  // contact block
  var ph = document.getElementById('cPhone'); ph.textContent = s.phone; ph.href = tel(s.phone);
  var em = document.getElementById('cEmail'); em.textContent = s.email; em.href = 'mailto:' + s.email;
  set('cAddr', s.address);
  set('cHours', s.hours);

  // services
  document.getElementById('servicesGrid').innerHTML = s.services.map(function (x) {
    return '<div class="card"><div class="icon">' + x.icon + '</div><h3>' +
      x.title + '</h3><p>' + x.text + '</p></div>';
  }).join('');

  // testimonials
  document.getElementById('reviewsGrid').innerHTML = s.testimonials.map(function (t) {
    return '<blockquote class="card"><p>“' + t.text + '”</p><cite>— ' + t.name + '</cite></blockquote>';
  }).join('');
})();
