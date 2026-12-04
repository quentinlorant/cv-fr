// =============================================================================
// Easter egg « swarm rebuild »
//
// Code Konami (↑ ↑ ↓ ↓ ← → ← → B A) :
//   1. toute la page se désagrège en particules ;
//   2. il ne reste qu'un bouton « REBUILD » qui pulse au centre ;
//   3. au clic, une nuée de curseurs reconstruit la page bloc par bloc
//      (cadres tracés, guides d'alignement, zones de texte qui s'ouvrent,
//      insertion des images, journal de build).
// Échap annule à tout moment et rétablit la page.
// =============================================================================

(function () {
  "use strict";

  const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
                "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let position = 0;
  let session = null;
  let defilementInitial = 0;   // les flèches du code font défiler la page : on mémorise la position de départ

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && session) { session.terminer(); return; }
    const touche = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (position === 0 && touche === CODE[0]) defilementInitial = window.scrollY;
    // Une fois « ↑ ↑ » tapé, les flèches suivantes ne font plus défiler la page
    if (position >= 2 && touche === CODE[position]) e.preventDefault();
    position = touche === CODE[position] ? position + 1 : (touche === CODE[0] ? 1 : 0);
    if (position === CODE.length) {
      position = 0;
      if (!session) {
        session = { terminer() {} };   // réserve la place pendant le recalage
        setTimeout(function () {
          window.scrollTo({ top: defilementInitial, behavior: "instant" });
          requestAnimationFrame(() => requestAnimationFrame(() => { session = nouvelleSession(); }));
        }, 350);
      }
    }
  });

  // --- Outils -----------------------------------------------------------------

  const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
  const hasard = (min, max) => min + Math.random() * (max - min);
  const doux = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function defiler(cible, duree) {
    const depart = window.scrollY;
    const distance = cible - depart;
    if (Math.abs(distance) < 2) return Promise.resolve();
    const debut = performance.now();
    return new Promise(function (fin) {
      (function image(t) {
        const k = Math.min(1, (t - debut) / duree);
        window.scrollTo(0, depart + distance * doux(k));
        if (k < 1) requestAnimationFrame(image); else fin();
      })(debut);
    });
  }

  function couleurs() {
    const s = getComputedStyle(document.body);
    return {
      accent: s.getPropertyValue("--cv-gold").trim() || "#b8975a",
      accentClair: s.getPropertyValue("--cv-gold-light").trim() || "#dcc497",
      vert: s.getPropertyValue("--cv-green").trim() || "#3f8a62",
      rgb: s.getPropertyValue("--cv-accent-rgb").trim() || "184, 151, 90",
    };
  }

  function creer(tag, style, parent) {
    const el = document.createElement(tag);
    Object.assign(el.style, style || {});
    (parent || document.body).appendChild(el);
    return el;
  }

  const SELECTEUR = [
    ".md-header", ".md-tabs",
    ".cv-hero", "article > h1", "article > h2", "article > p", "article > ul > li",
    ".grid.cards > ul > li", ".cv-badge", ".cv-timeline > *", ".progress",
    ".md-sidebar--secondary .md-nav__title",
    ".md-sidebar--secondary .md-nav--secondary > .md-nav__list > .md-nav__item",
    ".md-footer",
  ].join(",");

  function typeDe(el) {
    if (el.matches(".md-header, .md-tabs")) return "barre";
    if (el.matches(".progress")) return "jauge";
    if (el.matches(".cv-badge, .cv-hero")) return "image";
    if (el.matches(".grid.cards > ul > li, .md-footer")) return "cadre";
    return "texte";
  }

  function nomImage(el) {
    const img = el.querySelector("img");
    if (img) return decodeURIComponent((img.getAttribute("src") || "").split("/").pop()).slice(0, 28);
    return el.matches(".cv-badge") ? "badge.svg" : "image.png";
  }

  function etiquette(el) {
    if (el.id) return el.tagName.toLowerCase() + "#" + el.id;
    const titre = el.querySelector("h1, h2, h3, strong");
    if (titre) return el.tagName.toLowerCase() + " « " + titre.textContent.trim().slice(0, 22) + " »";
    const classe = [...el.classList][0];
    return el.tagName.toLowerCase() + (classe ? "." + classe : "");
  }

  // --- Styles injectés ----------------------------------------------------------

  function injecterStyles(c) {
    return creer("style", {}, document.head).appendChild(document.createTextNode(`
      html.swarm-actif { overflow: hidden !important; }
      html.swarm-actif .cv-timeline { border-left-color: transparent !important; }
      html.swarm-actif .cv-timeline h3::before { opacity: 0; }
      .swarm-cache { opacity: 0 !important; }
      @keyframes swarm-aura {
        0%   { box-shadow: 0 0 0 0 rgba(${c.rgb}, .55), 0 0 30px 6px rgba(${c.rgb}, .35); }
        70%  { box-shadow: 0 0 0 28px rgba(${c.rgb}, 0), 0 0 60px 16px rgba(${c.rgb}, .15); }
        100% { box-shadow: 0 0 0 0 rgba(${c.rgb}, 0), 0 0 30px 6px rgba(${c.rgb}, .35); }
      }
      @keyframes swarm-respire { 0%,100% { transform: translate(-50%,-50%) scale(1); } 50% { transform: translate(-50%,-50%) scale(1.06); } }
      @keyframes swarm-curseur { 0%,100% { opacity: 1; } 50% { opacity: 0; } }
      .swarm-bouton {
        position: fixed; left: 50%; top: 50%; z-index: 1002;
        transform: translate(-50%, -50%);
        padding: 1.1rem 2.8rem; border-radius: 999px; cursor: pointer;
        font: 800 1.1rem/1 "JetBrains Mono", monospace; letter-spacing: .35em; text-indent: .35em;
        color: #0d1411; background: ${c.accent}; border: 2px solid ${c.accentClair};
        animation: swarm-aura 1.8s ease-out infinite, swarm-respire 1.8s ease-in-out infinite;
      }
      .swarm-bouton:hover { background: ${c.accentClair}; }
      .swarm-mono { font: 600 11px/1.5 "JetBrains Mono", monospace; }
    `)).parentNode;
  }

  // --- Particules -------------------------------------------------------------

  function particules(blocs, c, duree) {
    const canvas = creer("canvas", { position: "fixed", inset: 0, width: "100%", height: "100%", zIndex: 1000, pointerEvents: "none" });
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);
    const palette = [c.accent, c.accentClair, c.vert];
    const liste = [];
    blocs.forEach(function (el) {
      const r = el.getBoundingClientRect();
      const n = Math.min(45, Math.max(4, Math.round((r.width * r.height) / 3000)));
      for (let i = 0; i < n && liste.length < 1400; i++) {
        liste.push({
          x: r.left + Math.random() * r.width, y: r.top + Math.random() * r.height,
          vx: hasard(-2.5, 2.5), vy: hasard(-4, 0.5), vie: hasard(0.6, 1),
          taille: hasard(1, 3.2), couleur: palette[Math.floor(Math.random() * 3)],
        });
      }
    });
    const debut = performance.now();
    return new Promise(function (fin) {
      (function image(t) {
        const k = (t - debut) / duree;
        ctx.clearRect(0, 0, innerWidth, innerHeight);
        liste.forEach(function (p) {
          p.vy += 0.03; p.vx *= 0.995;
          p.x += p.vx + Math.sin((t + p.y) / 300) * 0.6;
          p.y += p.vy;
          ctx.globalAlpha = Math.max(0, p.vie - k);
          ctx.fillStyle = p.couleur;
          ctx.fillRect(p.x, p.y, p.taille, p.taille);
        });
        if (k < 1) requestAnimationFrame(image); else { canvas.remove(); fin(); }
      })(debut);
    });
  }

  // --- Curseurs --------------------------------------------------------------

  const FLECHE = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 2l14 11.5-6.2.6 3.7 7.4-2.9 1.4-3.6-7.5L5 20z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>';

  function nouveauCurseur(couche) {
    const bord = Math.floor(Math.random() * 4);
    const x = bord === 1 ? innerWidth + 30 : bord === 3 ? -30 : hasard(0, innerWidth);
    const y = bord === 0 ? -30 : bord === 2 ? innerHeight + 30 : hasard(0, innerHeight);
    const el = creer("div", { position: "fixed", left: 0, top: 0, zIndex: 1003, pointerEvents: "none",
      filter: "drop-shadow(0 2px 3px rgba(0,0,0,.35))", transform: `translate(${x}px, ${y}px)` }, couche);
    el.innerHTML = FLECHE;
    return { el: el, x: x, y: y };
  }

  function deplacer(curseur, x, y, duree) {
    const anim = curseur.el.animate(
      [{ transform: `translate(${curseur.x}px, ${curseur.y}px)` }, { transform: `translate(${x}px, ${y}px)` }],
      { duration: duree, easing: "cubic-bezier(.45,.05,.25,1)", fill: "forwards" });
    curseur.x = x; curseur.y = y;
    return anim.finished;
  }

  function clic(curseur, c, couche) {
    const onde = creer("div", { position: "fixed", left: curseur.x - 10 + "px", top: curseur.y - 10 + "px",
      width: "20px", height: "20px", borderRadius: "50%", border: `2px solid ${c.accent}`, zIndex: 1002, pointerEvents: "none" }, couche);
    onde.animate([{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(1.8)", opacity: 0 }], { duration: 420 })
      .finished.then(() => onde.remove());
    curseur.el.firstChild.animate([{ transform: "scale(1)" }, { transform: "scale(.82)" }, { transform: "scale(1)" }], { duration: 180 });
    return attendre(120);
  }

  // --- Journal de build ----------------------------------------------------------

  function journal(c, couche) {
    const panneau = creer("div", { position: "fixed", left: "1.2rem", bottom: "1.2rem", width: "min(420px, 80vw)",
      padding: ".7rem .9rem", borderRadius: "10px", zIndex: 1004, pointerEvents: "none",
      color: "#d9e2dc", background: "rgba(7, 16, 12, .92)", border: `1px solid rgba(${c.rgb}, .45)`,
      boxShadow: "0 10px 30px rgba(0,0,0,.4)" }, couche);
    panneau.className = "swarm-mono";
    const lignes = creer("div", { height: "7.5em", overflow: "hidden", display: "flex", flexDirection: "column", justifyContent: "flex-end" }, panneau);
    const rail = creer("div", { height: "4px", marginTop: ".5rem", borderRadius: "2px", background: "rgba(255,255,255,.1)" }, panneau);
    const jauge = creer("div", { height: "100%", width: "0%", borderRadius: "2px", background: c.vert, transition: "width .25s" }, rail);
    return {
      ecrire(texte, couleur) {
        const l = creer("div", { whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", color: couleur || "inherit" }, lignes);
        l.textContent = texte;
        while (lignes.children.length > 7) lignes.firstChild.remove();
      },
      avancer(k) { jauge.style.width = Math.round(k * 100) + "%"; },
      element: panneau,
    };
  }

  // --- Construction d'un bloc ----------------------------------------------------------

  async function construire(el, r, curseur, c, couche) {
    const type = typeDe(el);

    if (type === "barre") {
      await deplacer(curseur, r.left + 20, r.top + r.height / 2, 450);
      await clic(curseur, c, couche);
      el.classList.remove("swarm-cache");
      await el.animate([{ transform: "translateY(-100%)", opacity: 0 }, { transform: "none", opacity: 1 }],
        { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" }).finished;
      return;
    }

    // 1. Le curseur se place au coin haut-gauche, puis tire le cadre jusqu'au coin opposé
    await deplacer(curseur, r.left, r.top, hasard(300, 480));
    await clic(curseur, c, couche);

    const guideH = creer("div", { position: "fixed", left: 0, right: 0, top: r.top + "px", height: "1px",
      background: `rgba(${c.rgb}, .55)`, zIndex: 1001, pointerEvents: "none" }, couche);
    const guideV = creer("div", { position: "fixed", top: 0, bottom: 0, left: r.left + "px", width: "1px",
      background: `rgba(${c.rgb}, .55)`, zIndex: 1001, pointerEvents: "none" }, couche);
    const cadre = creer("div", { position: "fixed", left: r.left + "px", top: r.top + "px", width: "0px", height: "0px",
      border: `1.5px dashed ${c.accent}`, background: `rgba(${c.rgb}, .07)`, borderRadius: "6px",
      zIndex: 1001, pointerEvents: "none", boxSizing: "border-box" }, couche);
    const cote = creer("div", { position: "fixed", left: r.left + "px", top: r.top - 18 + "px", padding: "0 4px",
      color: "#0d1411", background: c.accent, borderRadius: "3px", zIndex: 1002, pointerEvents: "none" }, couche);
    cote.className = "swarm-mono";

    const duree = Math.min(520, 200 + (r.width + r.height) / 5);
    const tirage = deplacer(curseur, r.right, r.bottom, duree);
    const debut = performance.now();
    await new Promise(function (fin) {
      (function image(t) {
        const k = doux(Math.min(1, (t - debut) / duree));
        cadre.style.width = r.width * k + "px";
        cadre.style.height = r.height * k + "px";
        cote.textContent = Math.round(r.width * k) + " × " + Math.round(r.height * k);
        if (k < 1) requestAnimationFrame(image); else fin();
      })(debut);
    });
    await tirage;
    guideH.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });
    guideV.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" });

    // 2. Remplissage selon le type de bloc
    if (type === "image") {
      const cmd = creer("div", { position: "fixed", left: curseur.x + 16 + "px", top: curseur.y + 6 + "px", padding: "3px 7px",
        color: "#d9e2dc", background: "rgba(7,16,12,.92)", border: `1px solid ${c.accent}`, borderRadius: "4px",
        zIndex: 1004, pointerEvents: "none" }, couche);
      cmd.className = "swarm-mono";
      cmd.textContent = "⌘ insert <img src=\"" + nomImage(el) + "\">";
      await attendre(280);
      await clic(curseur, c, couche);
      el.classList.remove("swarm-cache");
      el.animate([{ transform: "scale(.6)", opacity: 0, filter: "blur(6px)" }, { transform: "none", opacity: 1, filter: "blur(0)" }],
        { duration: 520, easing: "cubic-bezier(.2,1.4,.4,1)" });
      cmd.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 300, fill: "forwards" }).finished.then(() => cmd.remove());
      await attendre(420);
    } else if (type === "texte") {
      const caret = creer("div", { position: "fixed", left: r.left + "px", top: r.top + 2 + "px", width: "2px",
        height: Math.min(r.height - 4, 26) + "px", background: c.accent, zIndex: 1002, pointerEvents: "none",
        animation: "swarm-curseur .5s steps(1) infinite" }, couche);
      el.classList.remove("swarm-cache");
      const duree = Math.min(650, 200 + r.width / 3);
      el.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: duree, easing: "linear" });
      caret.animate([{ left: r.left + "px" }, { left: r.right + "px" }], { duration: duree, easing: "linear", fill: "forwards" });
      await attendre(duree);
      caret.remove();
    } else if (type === "jauge") {
      el.classList.remove("swarm-cache");
      const barre = el.querySelector(".progress-bar");
      if (barre) barre.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }],
        { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
      await attendre(450);
    } else {
      el.classList.remove("swarm-cache");
      await el.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 400 }).finished;
    }

    // 3. On range les outils
    [cadre, cote].forEach((x) => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: "forwards" }));
    setTimeout(() => { cadre.remove(); cote.remove(); guideH.remove(); guideV.remove(); }, 300);
  }

  // --- Session complète ----------------------------------------------------------

  function nouvelleSession() {
    const c = couleurs();
    const style = injecterStyles(c);
    const couche = creer("div", { position: "fixed", inset: 0, zIndex: 1000, pointerEvents: "none" });
    const tous = [...document.querySelectorAll(SELECTEUR)];
    const visibles = tous.filter(function (el) {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
    });
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let fini = false;

    const s = {
      terminer() {
        if (fini) return;
        fini = true;
        tous.forEach((el) => { el.classList.remove("swarm-cache"); el.getAnimations().forEach((a) => a.cancel()); });
        document.documentElement.classList.remove("swarm-actif");
        couche.remove();
        style.remove();
        document.querySelectorAll(".swarm-bouton").forEach((b) => b.remove());
        session = null;
      },
    };

    document.documentElement.classList.add("swarm-actif");

    (async function () {
      // 1. Désagrégation de toute la page
      const rects = new Map(visibles.map((el) => [el, el.getBoundingClientRect()]));
      if (!reduit) {
        visibles.forEach(function (el, i) {
          el.animate([{ opacity: 1, filter: "blur(0)", transform: "none" },
                      { opacity: 0, filter: "blur(8px)", transform: `translate(${hasard(-40, 40)}px, ${hasard(-60, -10)}px) scale(.96)` }],
            { duration: 700, delay: i * 12, easing: "ease-in", fill: "forwards" });
        });
        await particules(visibles, c, 1600);
      }
      if (fini) return;
      tous.forEach((el) => { el.classList.add("swarm-cache"); el.getAnimations().forEach((a) => a.cancel()); });

      // 2. Le bouton REBUILD
      const bouton = creer("button", {});
      bouton.className = "swarm-bouton";
      bouton.textContent = "REBUILD";
      bouton.animate([{ opacity: 0, filter: "blur(10px)" }, { opacity: 1, filter: "blur(0)" }], { duration: 600 });
      await new Promise((r) => bouton.addEventListener("click", r, { once: true }));
      if (fini) return;
      await bouton.animate([{ opacity: 1, transform: "translate(-50%,-50%) scale(1)" },
                            { opacity: 0, transform: "translate(-50%,-50%) scale(.2)" }], { duration: 300, fill: "forwards" }).finished;
      bouton.remove();

      if (reduit) { s.terminer(); return; }

      // 3. La nuée de curseurs reconstruit toute la page, en descendant au fur et à mesure
      await defiler(0, 500);
      const log = journal(c, couche);
      const t0 = performance.now();
      const fixes = (el) => !!el.closest(".md-header, .md-tabs, .md-sidebar");
      const blocs = tous
        .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { el: el, haut: r.top + window.scrollY, bas: r.bottom + window.scrollY, gauche: r.left, fixe: fixes(el) };
        });
      const enAttente = blocs.filter((b) => !b.fixe).sort((a, b) => a.haut - b.haut || a.gauche - b.gauche);
      const premierLot = blocs.filter((b) => b.fixe).sort((a, b) =>
        (a.el.matches(".md-header, .md-tabs") ? -1 : 0) - (b.el.matches(".md-header, .md-tabs") ? -1 : 0) || a.haut - b.haut);

      const nbCurseurs = 14;
      log.ecrire("$ docker swarm rebuild --cv", c.accentClair);
      log.ecrire("→ déploiement de " + nbCurseurs + " réplicas, " + blocs.length + " blocs à construire");
      const curseurs = Array.from({ length: nbCurseurs }, () => nouveauCurseur(couche));
      const enTete = (document.querySelector(".md-header") || { offsetHeight: 0 }).offsetHeight +
                     (document.querySelector(".md-tabs") || { offsetHeight: 0 }).offsetHeight;
      const maxDefilement = document.documentElement.scrollHeight - innerHeight;
      let faits = 0;

      async function construireLot(lot) {
        const file = lot.slice();
        await Promise.all(curseurs.map(async function (curseur, k) {
          await attendre(k * 60);
          let b;
          while (!fini && (b = file.shift())) {
            await construire(b.el, b.el.getBoundingClientRect(), curseur, c, couche);
            faits++;
            log.avancer(faits / blocs.length);
            log.ecrire("[" + String(Math.round((faits / blocs.length) * 100)).padStart(3) + "%] build " + etiquette(b.el) + " … ok");
          }
        }));
      }

      // Barre du haut, onglets et menu de droite d'abord
      await construireLot(premierLot);

      // Puis la page, écran par écran
      while (enAttente.length && !fini) {
        const suivant = enAttente[0];
        const cible = Math.max(0, Math.min(maxDefilement, suivant.haut - enTete - 30));
        if (Math.abs(cible - window.scrollY) > 2) {
          log.ecrire("↓ scroll " + Math.round(cible) + "px", c.accentClair);
          await defiler(cible, 650);
        }
        const basVisible = window.scrollY + innerHeight - 30;
        let lot = enAttente.filter((b) => b.haut >= window.scrollY + enTete - 5 && b.bas <= basVisible);
        if (!lot.length) lot = [suivant];
        lot.forEach((b) => enAttente.splice(enAttente.indexOf(b), 1));
        await construireLot(lot);
      }
      if (fini) return;

      // Les curseurs repartent, la page remonte tout en haut
      await Promise.all(curseurs.map((curseur) =>
        deplacer(curseur, curseur.x < innerWidth / 2 ? -40 : innerWidth + 40, curseur.y + hasard(-120, 120), 600)
          .then(() => curseur.el.remove())));
      tous.forEach((el) => el.classList.remove("swarm-cache"));
      log.ecrire("✓ swarm rebuilt en " + ((performance.now() - t0) / 1000).toFixed(1) + " s", c.vert);
      log.ecrire("↑ retour en haut de page", c.accentClair);
      await defiler(0, Math.min(2200, 600 + window.scrollY / 3));
      await attendre(1200);
      await log.element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }).finished;
      s.terminer();
    })().catch(function () { s.terminer(); });

    return s;
  }
})();
