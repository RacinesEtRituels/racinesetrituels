/* gtm-consent.js — Racines & Rituels
   Google Tag Manager GTM-TZXTJQJ2 (balise Google, flux GA4 G-8H9MP7C33C), chargé SEULEMENT si le visiteur
   accepte la mesure d'audience dans le bandeau (cookie-consent.js : clé localStorage rr_cookie_consent,
   version 2, valable 6 mois ; événement rr:consent). Exigence RGPD / CNIL : rien de Google avant l'accord.
   Inclus tout en haut du <head> des pages publiques ; pas sur les pages de compte (connexion, inscription,
   mot de passe, profil, déconnexion), ni sur success.html (l'URL porte l'identifiant Stripe) ni 404.html,
   ni sur les pages admin-*.
*/
(function () {
  'use strict';
  var ID = 'GTM-TZXTJQJ2', GA = 'G-8H9MP7C33C', KEY = 'rr_cookie_consent';
  var VERSION = 2, MAX_AGE_MS = 183 * 24 * 3600 * 1000;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  // Rien de publicitaire : le site ne propose que la mesure d'audience.
  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  });

  function valid(c) {
    if (!c || (c.version || 1) < VERSION) return null;
    var t = Date.parse(c.date || '');
    return t && Date.now() - t <= MAX_AGE_MS ? c : null;
  }
  function read() { try { return valid(JSON.parse(localStorage.getItem(KEY) || 'null')); } catch (e) { return null; } }

  // Adresses envoyées à Google sans paramètres (jetons, identifiants…), sauf ceux de campagne.
  function cleanUrl(u) {
    try {
      var url = new URL(u), keep = new URLSearchParams();
      url.searchParams.forEach(function (v, k) { if (/^(utm_[a-z]+|gclid)$/.test(k)) keep.set(k, v); });
      var q = keep.toString();
      return url.origin + url.pathname + (q ? '?' + q : '');
    } catch (e) { return ''; }
  }
  function cleanReferrer(r) {
    if (!r) return '';
    try { var u = new URL(r); return u.origin === location.origin ? u.origin + u.pathname : u.origin + '/'; } catch (e) { return ''; }
  }

  // Retrait de l'accord : efface les cookies Google Analytics déjà déposés (_ga, _ga_*).
  function clearGaCookies() {
    var host = location.hostname, domains = ['', host, '.' + host];
    var parts = host.split('.');
    if (parts.length > 2) domains.push('.' + parts.slice(-2).join('.'));
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (!/^_ga(_|$)/.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      });
    });
  }

  var loaded = false;
  function apply(c) {
    var analytics = !!(c && c.analytics);
    gtag('consent', 'update', { analytics_storage: analytics ? 'granted' : 'denied' });
    // Coupe aussi les envois sans cookie de la balise déjà chargée (désactivation officielle GA4).
    window['ga-disable-' + GA] = !analytics;
    if (!analytics) { clearGaCookies(); return; }
    if (loaded) return;
    loaded = true;
    gtag('set', {
      page_location: cleanUrl(location.href),
      page_referrer: cleanReferrer(document.referrer),
      cookie_expires: 13 * 30 * 24 * 3600, // 13 mois au plus (CNIL)
    });
    // Balise Google servie par gtm.js : elle démarre sur gtag('js') (extrait fourni par Google).
    // L'événement gtm.js sert si des balises GTM classiques sont ajoutées au conteneur.
    gtag('js', new Date());
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + ID;
    (document.head || document.documentElement).appendChild(s);
  }

  window['ga-disable-' + GA] = true;
  var saved = read();
  if (saved) apply(saved);
  window.addEventListener('rr:consent', function (e) { apply(e.detail); });
  // Choix fait ou retiré dans un autre onglet.
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY && e.key !== null) return;
    apply(read() || { analytics: false });
  });
}());
