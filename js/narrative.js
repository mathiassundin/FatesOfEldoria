/**
 * narrative.js – hjältenamn framhävs i berättartext.
 *
 * FOE.narrative.set(el, text) skriver text i el som vanlig text, men namnen på
 * spelets hjältar (D.ROSTER) läggs i <strong class="hero-name">: fet stil i varmt
 * guld (css/main.css). Det är framhävd text, ingen länk. Bara hela ord räknas;
 * genitiv-s hör till namnet ("Aldrics", "Aldric's"). Ingen innerHTML används,
 * så ingen text tolkas som HTML.
 */
(function (FOE) {
  'use strict';

  let cached = null;
  function pattern() {
    const names = (FOE.data?.ROSTER || []).map((h) => h.name).filter(Boolean);
    const key = names.join('|');
    if (cached?.key === key) return cached.re;
    const alts = [...names].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const re = alts.length ? new RegExp(`(?<![\\p{L}\\p{N}])(?:${alts.join('|')})(?:s|['’]s)?(?![\\p{L}\\p{N}])`, 'gu') : null;
    cached = { key, re };
    return re;
  }

  /** Dela texten i textnoder och framhävda namn. */
  function nodes(text) {
    const s = String(text ?? '');
    const re = pattern();
    if (!re) return [document.createTextNode(s)];
    const out = [];
    let last = 0;
    for (const m of s.matchAll(re)) {
      if (m.index > last) out.push(document.createTextNode(s.slice(last, m.index)));
      const strong = document.createElement('strong');
      strong.className = 'hero-name';
      strong.textContent = m[0];
      out.push(strong);
      last = m.index + m[0].length;
    }
    if (last < s.length) out.push(document.createTextNode(s.slice(last)));
    return out;
  }

  /** Skriv text i el med framhävda hjältenamn. Returnerar texten (som textContent gör). */
  function set(el, text) {
    if (!el) return String(text ?? '');
    el.replaceChildren(...nodes(text));
    return el.textContent;
  }

  FOE.narrative = { set, nodes };
})(window.FOE = window.FOE || {});
