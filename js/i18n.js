/**
 * i18n.js – Språkhantering (sv/en) med automatisk detektering.
 *
 * Ordning för språkval: sparad inställning → webbläsarens språk (sv*) →
 * tidszon Europe/Stockholm → engelska.
 * Texterna ligger i locales/<lang>.js (vanliga skriptfiler, så att spelet
 * fungerar direkt från index.html utan webbserver) och appliceras på DOM via
 * data-i18n, data-i18n-aria-label och data-i18n-title.
 * Spelets titel "Fates of Eldoria" översätts aldrig.
 */
(function (FOE) {
  'use strict';

  const SUPPORTED_LANGUAGES = ['sv', 'en'];
  const FALLBACK = 'en';

  let currentLang = FALLBACK;
  const listeners = new Set();

  const dictionary = (lang) => (FOE.locales && FOE.locales[lang]) || {};

  function detectLanguage() {
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''];
    if (langs.some((l) => l && l.toLowerCase().startsWith('sv'))) return 'sv';
    try {
      if (Intl.DateTimeFormat().resolvedOptions().timeZone === 'Europe/Stockholm') return 'sv';
    } catch (e) { /* Intl saknas – ignorera */ }
    return FALLBACK;
  }

  function setLanguage(lang) {
    if (!SUPPORTED_LANGUAGES.includes(lang)) lang = FALLBACK;
    currentLang = lang;
    document.documentElement.lang = lang;
    applyTranslations(document);
    listeners.forEach((fn) => fn(lang));
    return lang;
  }

  function getLanguage() {
    return currentLang;
  }

  function onLanguageChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function lookup(dict, key) {
    return key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), dict);
  }

  /** Returnerar rå värdet (sträng, array eller objekt) för en nyckel. */
  function tRaw(key) {
    const value = lookup(dictionary(currentLang), key);
    return value !== undefined ? value : lookup(dictionary(FALLBACK), key);
  }

  /** Översätt en nyckel och ersätt {platshållare} med params. */
  function t(key, params = {}) {
    const value = tRaw(key);
    if (typeof value !== 'string') {
      if (value === undefined) console.warn(`[i18n] Saknad nyckel: ${key}`);
      return value === undefined ? key : String(value);
    }
    return value.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
  }

  /** Slumpa en rad ur en array-nyckel (t.ex. spelledarens repliker). */
  function tPick(key, rng = Math.random) {
    const list = tRaw(key);
    if (!Array.isArray(list) || list.length === 0) return t(key);
    return list[Math.floor(rng() * list.length)];
  }

  function applyTranslations(root = document) {
    root.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    root.querySelectorAll('[data-i18n-aria-label]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
    });
    root.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.setAttribute('title', t(el.dataset.i18nTitle));
    });
  }

  FOE.i18n = {
    SUPPORTED_LANGUAGES, detectLanguage, setLanguage, getLanguage, onLanguageChange,
    t, tRaw, tPick, applyTranslations,
  };
})(window.FOE = window.FOE || {});
