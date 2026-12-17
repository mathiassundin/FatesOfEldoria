/**
 * storyIntro.js – Inledningen som spelas när ett nytt äventyr startar
 * (designbeslut fråga 16): några helskärmssidor med scenbild, rubrik och
 * text som ger bakgrunden innan prologens första strid.
 *
 * Sidorna ligger i locales (story.intro: [{ scene, title, text }]); scene är
 * en bild ur assets/scenes/ och visas med SceneStage (kodritad reserv när
 * bilden saknas). Sista sidan visar spelledarens porträtt.
 *
 * Tangentbord: Enter/mellanslag på knappen = Nästa, pil vänster/höger bläddrar,
 * Esc hoppar över. Texten läses upp via audio.speak om uppläsning är på.
 *
 * Samma dialog spelar epilogen (story.epilogue) när storyn är klar och
 * eftertexterna (story.credits), som också går att öppna från huvudmenyn (0.13).
 */
(function (FOE) {
  'use strict';

  const { t, tRaw } = FOE.i18n;
  const $ = (sel) => document.querySelector(sel);

  let stage = null;

  /**
   * Spela sidorna under key (inledningen som standard). Löftet blir klart när
   * spelaren läst klart eller hoppat över.
   *   finish  texten på sista sidans knapp, skip texten på Hoppa över
   */
  function play({ key = 'story.intro', finish = 'storyIntro.begin', skip: skipKey = 'storyIntro.skip' } = {}) {
    const pages = tRaw(key);
    const dialog = $('#intro-dialog');
    if (!dialog || !Array.isArray(pages) || !pages.length) return Promise.resolve();
    const audio = FOE.audio;
    if (!stage) stage = new FOE.renderer.SceneStage($('#intro-stage'), { fit: 'contain' });

    let i = 0;
    const show = () => {
      const page = tRaw(key)[i];
      const last = i === pages.length - 1;
      dialog.classList.remove('is-shown');
      void dialog.offsetWidth; // starta om intoningen
      dialog.classList.add('is-shown');
      stage.setScene(page.scene, { fit: 'contain' });
      $('#intro-title').textContent = page.title;
      FOE.narrative.set($('#intro-text'), page.text);
      $('.intro__card').scrollTop = 0; // ny sida börjar överst om kortet scrollar (låga fönster)
      $('#intro-progress').textContent = t('storyIntro.progress', { n: i + 1, total: pages.length });
      $('#intro-back').hidden = i === 0;
      $('#intro-skip').hidden = last;
      $('#intro-next-label').textContent = t(last ? finish : 'storyIntro.next');
      $('#intro-skip').textContent = t(skipKey);
      const gm = $('#intro-gm');
      gm.hidden = !last;
      if (last) FOE.renderer.drawGameMaster(gm);
      audio?.speak?.(page.text, { pitch: 0.8 });
    };

    return new Promise((resolve) => {
      const go = (step) => {
        const n = i + step;
        if (n < 0) return;
        if (n >= pages.length) { close(); return; }
        i = n;
        audio?.play?.('click');
        show();
        $('#intro-next').focus({ preventScroll: true });
      };
      const next = () => go(1);
      const back = () => go(-1);
      const skip = () => { audio?.play?.('cancel'); close(); };
      const onCancel = (e) => { e.preventDefault(); skip(); };
      const onKey = (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); next(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
      };
      const close = () => {
        $('#intro-next').removeEventListener('click', next);
        $('#intro-back').removeEventListener('click', back);
        $('#intro-skip').removeEventListener('click', skip);
        dialog.removeEventListener('cancel', onCancel);
        dialog.removeEventListener('keydown', onKey);
        if (dialog.open) dialog.close();
        resolve();
      };
      $('#intro-next').addEventListener('click', next);
      $('#intro-back').addEventListener('click', back);
      $('#intro-skip').addEventListener('click', skip);
      dialog.addEventListener('cancel', onCancel);
      dialog.addEventListener('keydown', onKey);
      show();
      dialog.showModal();
      // Nästa står i den fasta knappraden om kortet scrollar: fokus utan att scrolla bort rubriken
      $('#intro-next').focus({ preventScroll: true });
      $('.intro__card').scrollTop = 0;
    });
  }

  /** Epilogen och sedan eftertexterna (när den sista storystriden är vunnen). */
  async function epilogue() {
    await play({ key: 'story.epilogue', finish: 'storyIntro.toCredits', skip: 'storyIntro.skipEpilogue' });
    await credits();
  }

  /** Eftertexterna (även från huvudmenyn). */
  const credits = () => play({ key: 'story.credits', finish: 'storyIntro.close', skip: 'storyIntro.close' });

  FOE.storyIntro = { play, epilogue, credits };
})(window.FOE = window.FOE || {});
