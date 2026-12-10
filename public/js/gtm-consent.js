/* gtm-consent.js — Racines & Rituels
   Google Tag Manager GTM-TZXTJQJ2 (Google Analytics), chargé SEULEMENT si le visiteur accepte
   la mesure d'audience dans le bandeau (cookie-consent.js : clé localStorage rr_cookie_consent,
   événement rr:consent). Exigence RGPD / CNIL : rien de Google avant l'accord.
   Inclus tout en haut du <head> des pages publiques ; pas sur les pages de compte
   (connexion, inscription, mot de passe, profil) ni sur les pages admin-*.
*/
(function () {
  'use strict';
  var ID = 'GTM-TZXTJQJ2';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  });

  var loaded = false;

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

  function apply(c) {
    var analytics = !!(c && c.analytics), ads = c && c.marketing ? 'granted' : 'denied';
    gtag('consent', 'update', {
      analytics_storage: analytics ? 'granted' : 'denied', ad_storage: ads, ad_user_data: ads, ad_personalization: ads,
    });
    if (!analytics) { clearGaCookies(); return; }
    if (loaded) return;
    loaded = true;
    // GTM-TZXTJQJ2 est une « balise Google » (flux GA4 G-8H9MP7C33C) servie par gtm.js : elle démarre sur
    // gtag('js') (extrait fourni par Google). L'événement gtm.js sert si des balises GTM classiques y sont ajoutées.
    gtag('js', new Date());
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + ID;
    (document.head || document.documentElement).appendChild(s);
  }

  try {
    var saved = JSON.parse(localStorage.getItem('rr_cookie_consent') || 'null');
    if (saved) apply(saved);
  } catch (e) {}
  window.addEventListener('rr:consent', function (e) { apply(e.detail); });
}());
