// Interrupteur clair / sombre : remplace le bouton du thème par une pilule
// dont la bille glisse à gauche (jour) ou à droite (nuit), avec les icônes d'origine du thème.
// Le changement de thème reste géré par Material : on clique simplement sur son bouton d'origine.

(function () {
  "use strict";

  const SOLEIL = '<svg viewBox="0 0 24 24"><path d="M12 8a4 4 0 0 0-4 4 4 4 0 0 0 4 4 4 4 0 0 0 4-4 4 4 0 0 0-4-4m0 10a6 6 0 0 1-6-6 6 6 0 0 1 6-6 6 6 0 0 1 6 6 6 6 0 0 1-6 6m8-9.31V4h-4.69L12 .69 8.69 4H4v4.69L.69 12 4 15.31V20h4.69L12 23.31 15.31 20H20v-4.69L23.31 12z"/></svg>';
  const LUNE = '<svg viewBox="0 0 24 24"><path d="M12 18c-.89 0-1.74-.2-2.5-.55C11.56 16.5 13 14.42 13 12s-1.44-4.5-3.5-5.45C10.26 6.2 11.11 6 12 6a6 6 0 0 1 6 6 6 6 0 0 1-6 6m8-9.31V4h-4.69L12 .69 8.69 4H4v4.69L.69 12 4 15.31V20h4.69L12 23.31 15.31 20H20v-4.69L23.31 12z"/></svg>';

  function sombre() {
    return document.body.getAttribute("data-md-color-scheme") === "slate";
  }

  function installer() {
    const formulaire = document.querySelector('form[data-md-component="palette"]');
    if (!formulaire || formulaire.querySelector(".cv-interrupteur")) return;

    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.className = "cv-interrupteur";
    bouton.setAttribute("role", "switch");
    bouton.innerHTML =
      '<span class="cv-interrupteur__fond cv-interrupteur__fond--jour"></span>' +
      '<span class="cv-interrupteur__fond cv-interrupteur__fond--nuit"></span>' +
      '<span class="cv-interrupteur__ciel">' +
        '<span class="cv-etoile" style="left:14%;top:28%"></span>' +
        '<span class="cv-etoile" style="left:30%;top:62%;animation-delay:.6s"></span>' +
        '<span class="cv-etoile" style="left:44%;top:22%;animation-delay:1.1s"></span>' +
        '<span class="cv-etoile cv-etoile--petite" style="left:22%;top:44%;animation-delay:.3s"></span>' +
        '<span class="cv-etoile cv-etoile--petite" style="left:38%;top:78%;animation-delay:1.4s"></span>' +
        '<span class="cv-nuage" style="left:52%;top:52%"></span>' +
        '<span class="cv-nuage cv-nuage--petit" style="left:70%;top:24%"></span>' +
      "</span>" +
      '<span class="cv-interrupteur__bille">' +
        '<span class="cv-interrupteur__icone cv-interrupteur__icone--soleil">' + SOLEIL + "</span>" +
        '<span class="cv-interrupteur__icone cv-interrupteur__icone--lune">' + LUNE + "</span>" +
      "</span>";

    function maj() {
      const nuit = sombre();
      bouton.setAttribute("aria-checked", nuit ? "true" : "false");
      bouton.setAttribute("aria-label", nuit ? "Mode sombre activé : passer en mode clair" : "Mode clair activé : passer en mode sombre");
    }

    bouton.addEventListener("click", function () {
      const label = formulaire.querySelector("label:not([hidden])");
      if (label) label.click();
    });

    new MutationObserver(maj).observe(document.body, { attributes: true, attributeFilter: ["data-md-color-scheme"] });
    formulaire.appendChild(bouton);
    maj();
  }

  if (typeof document$ !== "undefined") document$.subscribe(installer);
  else document.addEventListener("DOMContentLoaded", installer);
})();
