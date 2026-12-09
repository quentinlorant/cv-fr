// =============================================================================
// Easter egg « swarm rebuild »
//
// Code Konami (↑ ↑ ↓ ↓ ← → ← → B A) :
//   1. toute la page se désagrège en particules ;
//   2. il ne reste qu'un bouton « REBUILD » qui pulse au centre ;
//   3. au clic, une nuée de souris reconstruit toute la page, à la main :
//      des équipes de 3 souris par bloc tracent le cadre, tapent chaque texte,
//      apportent chaque image et icône, tirent les barres, tracent les lignes ;
//      la page descend au fur et à mesure, puis remonte en haut à la fin.
// Échap annule à tout moment et rétablit la page.
// =============================================================================

(function () {
  "use strict";

  const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
                "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  const NB_EQUIPES = 8;          // équipes de souris travaillant en parallèle
  const TAILLE_EQUIPE = 3;       // souris par équipe
  const FRAPPE = 240;            // caractères tapés par seconde et par souris

  let position = 0;
  let session = null;
  let defilementInitial = 0;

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
        session = { terminer() {} };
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
  const image = () => new Promise((r) => requestAnimationFrame(r));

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

  async function tween(duree, chaqueImage) {
    const debut = performance.now();
    for (;;) {
      const k = Math.min(1, (performance.now() - debut) / duree);
      if (chaqueImage(doux(k), k) === false) return;
      if (k >= 1) return;
      await image();
    }
  }

  function defiler(cible, duree) {
    const depart = window.scrollY;
    if (Math.abs(cible - depart) < 2) return Promise.resolve();
    return tween(duree, (k) => { window.scrollTo(0, depart + (cible - depart) * k); });
  }

  const SELECTEUR = [
    ".md-header", ".md-tabs",
    ".cv-hero", "article > h1", ".cv-chantier", "article > h2", "article > p", "article > ul > li",
    ".grid.cards > ul > li", ".cv-badge", ".cv-timeline > *", ".progress",
    ".md-sidebar--secondary .md-nav__title",
    ".md-sidebar--secondary .md-nav--secondary > .md-nav__list > .md-nav__item",
    ".md-footer",
  ].join(",");

  function etiquette(el) {
    if (el.id) return el.tagName.toLowerCase() + "#" + el.id;
    const titre = el.querySelector("h1, h2, h3, strong");
    if (titre) return el.tagName.toLowerCase() + " « " + titre.textContent.trim().slice(0, 22) + " »";
    const classe = [...el.classList][0];
    return el.tagName.toLowerCase() + (classe ? "." + classe : "");
  }

  // --- Styles injectés ----------------------------------------------------------

  function injecterStyles(c) {
    const style = creer("style", {}, document.head);
    style.textContent = `
      html.swarm-actif { overflow: hidden !important; }
      html.swarm-actif .cv-timeline { border-left-color: transparent !important; }
      .swarm-cache { opacity: 0 !important; }
      .swarm-reste { color: transparent !important; -webkit-text-fill-color: transparent !important;
                     text-shadow: none !important; text-decoration-color: transparent !important; }
      .swarm-invisible { visibility: hidden !important; }
      @keyframes swarm-aura {
        0%   { box-shadow: 0 0 0 0 rgba(${c.rgb}, .55), 0 0 30px 6px rgba(${c.rgb}, .35); }
        70%  { box-shadow: 0 0 0 28px rgba(${c.rgb}, 0), 0 0 60px 16px rgba(${c.rgb}, .15); }
        100% { box-shadow: 0 0 0 0 rgba(${c.rgb}, 0), 0 0 30px 6px rgba(${c.rgb}, .35); }
      }
      @keyframes swarm-respire { 0%,100% { transform: translate(-50%,-50%) scale(1); } 50% { transform: translate(-50%,-50%) scale(1.06); } }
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
    `;
    return style;
  }

  // --- Particules (désagrégation) ------------------------------------------------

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
    return tween(duree, function (_, k) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      liste.forEach(function (p) {
        p.vy += 0.03; p.vx *= 0.995;
        p.x += p.vx + Math.sin((performance.now() + p.y) / 300) * 0.6;
        p.y += p.vy;
        ctx.globalAlpha = Math.max(0, p.vie - k);
        ctx.fillStyle = p.couleur;
        ctx.fillRect(p.x, p.y, p.taille, p.taille);
      });
    }).then(() => canvas.remove());
  }

  // --- Souris ---------------------------------------------------------------------

  const FORMES = {
    fleche: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M5 2l14 11.5-6.2.6 3.7 7.4-2.9 1.4-3.6-7.5L5 20z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>',
    texte: '<svg viewBox="0 0 24 24" width="22" height="22" style="margin:-11px 0 0 -11px"><path d="M8 3h3v18H8M16 3h-3v18h3M11 3c0 0 .5 1 1 1s1-1 1-1M11 21c0 0 .5-1 1-1s1 1 1 1M10 12h4" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M8 3h3v18H8M16 3h-3v18h3M10 12h4" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></svg>',
    main: '<svg viewBox="0 0 24 24" width="24" height="24" style="margin:-6px 0 0 -8px"><path d="M8 11V5.5a1.5 1.5 0 0 1 3 0V10m0-1V4a1.5 1.5 0 0 1 3 0v6m0-5.5a1.5 1.5 0 0 1 3 0V11m0-3.5a1.5 1.5 0 0 1 3 0V15a7 7 0 0 1-7 7h-1.5a6 6 0 0 1-4.9-2.6L4 15.5a1.6 1.6 0 0 1 2.5-2L8 15" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  };

  class Souris {
    constructor(couche) {
      const bord = Math.floor(Math.random() * 4);
      this.x = bord === 1 ? innerWidth + 30 : bord === 3 ? -30 : hasard(0, innerWidth);
      this.y = bord === 0 ? -30 : bord === 2 ? innerHeight + 30 : hasard(0, innerHeight);
      this.el = creer("div", { position: "fixed", left: 0, top: 0, zIndex: 1003, pointerEvents: "none",
        filter: "drop-shadow(0 2px 3px rgba(0,0,0,.35))" }, couche);
      this.jeton = 0;
      this.forme("fleche");
      this.placer(this.x, this.y);
    }
    forme(nom) {
      if (this.nomForme !== nom) { this.el.innerHTML = FORMES[nom]; this.nomForme = nom; }
    }
    placer(x, y) {
      this.x = x; this.y = y;
      this.el.style.transform = `translate(${x}px, ${y}px)`;
    }
    aller(x, y, duree) {
      const jeton = ++this.jeton;
      const dx = this.x, dy = this.y;
      // Petite courbe pour un mouvement plus naturel
      const cx = (dx + x) / 2 + hasard(-60, 60), cy = (dy + y) / 2 + hasard(-60, 60);
      return tween(duree || Math.min(420, 140 + Math.hypot(x - dx, y - dy) / 3), (k) => {
        if (jeton !== this.jeton) return false;
        const u = 1 - k;
        this.placer(u * u * dx + 2 * u * k * cx + k * k * x, u * u * dy + 2 * u * k * cy + k * k * y);
      });
    }
    async clic(c, couche) {
      const onde = creer("div", { position: "fixed", left: this.x - 10 + "px", top: this.y - 10 + "px",
        width: "20px", height: "20px", borderRadius: "50%", border: `2px solid ${c.accent}`, zIndex: 1002, pointerEvents: "none" }, couche);
      onde.animate([{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(1.8)", opacity: 0 }], { duration: 420 })
        .finished.then(() => onde.remove());
      this.el.firstChild.animate([{ transform: "scale(1)" }, { transform: "scale(.8)" }, { transform: "scale(1)" }], { duration: 140 });
      await attendre(70);
    }
    partir() {
      this.forme("fleche");
      return this.aller(this.x < innerWidth / 2 ? -40 : innerWidth + 40, this.y + hasard(-120, 120), 600)
        .then(() => this.el.remove());
    }
  }

  // --- Journal de build ----------------------------------------------------------

  function journal(c, couche) {
    const panneau = creer("div", { position: "fixed", right: "1.2rem", bottom: "1.2rem", width: "min(430px, 80vw)",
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

  // --- Préparation d'un bloc : on vide son contenu sans changer sa mise en page --------

  function preparer(el, annulations) {
    const taches = [];

    // Textes : chaque morceau devient « partie tapée » + « reste invisible »
    const marcheur = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => n.nodeValue.trim() && !n.parentElement.closest("script, style, svg")
        ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT,
    });
    const noeuds = [];
    while (marcheur.nextNode()) noeuds.push(marcheur.currentNode);
    noeuds.forEach(function (noeud) {
      const enveloppe = document.createElement("span");
      const fait = document.createElement("span");
      const reste = document.createElement("span");
      reste.className = "swarm-reste";
      reste.textContent = noeud.nodeValue;
      enveloppe.append(fait, reste);
      noeud.replaceWith(enveloppe);
      const annuler = () => { if (enveloppe.parentNode) enveloppe.replaceWith(noeud); };
      annulations.push(annuler);
      taches.push({ type: "texte", texte: noeud.nodeValue, fait: fait, reste: reste, annuler: annuler });
    });

    // Images et icônes : invisibles en attendant d'être apportées
    el.querySelectorAll("img, .twemoji, .md-header__button.md-logo").forEach(function (img) {
      if (img.closest(".twemoji") && img.closest(".twemoji") !== img) return;
      img.classList.add("swarm-invisible");
      const annuler = () => img.classList.remove("swarm-invisible");
      annulations.push(annuler);
      taches.push({ type: "image", el: img, annuler: annuler });
    });

    // Barres de compétences : à tirer
    el.querySelectorAll(".progress-bar").forEach(function (barre) {
      barre.style.clipPath = "inset(0 100% 0 0)";
      const annuler = () => { barre.style.clipPath = ""; };
      annulations.push(annuler);
      taches.unshift({ type: "barre", el: barre, annuler: annuler });
    });

    // Lignes de séparation : à tracer
    el.querySelectorAll("hr").forEach(function (hr) {
      hr.style.transform = "scaleX(0)";
      hr.style.transformOrigin = "left";
      const annuler = () => { hr.style.transform = ""; hr.style.transformOrigin = ""; };
      annulations.push(annuler);
      taches.push({ type: "ligne", el: hr, annuler: annuler });
    });

    return taches;
  }

  // --- Les gestes ------------------------------------------------------------------

  function positionFrappe(tache) {
    const rects = tache.reste.getClientRects();
    if (rects.length) return { x: rects[0].left, y: rects[0].top + rects[0].height * 0.55 };
    const r = tache.fait.getBoundingClientRect();
    return { x: r.right, y: r.top + r.height * 0.55 };
  }

  async function taper(souris, tache, ctx) {
    const depart = positionFrappe(tache);
    souris.forme("fleche");
    await souris.aller(depart.x, depart.y);
    await souris.clic(ctx.c, ctx.couche);
    souris.forme("texte");
    const total = tache.texte.length;
    const duree = Math.max(100, (total / FRAPPE) * 1000);
    await tween(duree, function (_, k) {
      if (ctx.fini()) return false;
      const n = Math.round(total * k);
      tache.fait.textContent = tache.texte.slice(0, n);
      tache.reste.textContent = tache.texte.slice(n);
      const p = positionFrappe(tache);
      souris.placer(p.x, p.y + hasard(-0.6, 0.6));
    });
    tache.annuler();
    souris.forme("fleche");
  }

  async function apporter(souris, tache, ctx) {
    const r = tache.el.getBoundingClientRect();
    if (!r.width || !r.height) { tache.annuler(); return; }
    // La souris va chercher l'image au bord de l'écran le plus proche
    const gauche = r.left + r.width / 2 < innerWidth / 2;
    const sx = gauche ? -10 : innerWidth + 10, sy = Math.min(innerHeight - 40, Math.max(40, r.top + hasard(-150, 150)));
    souris.forme("fleche");
    await souris.aller(sx, sy);
    souris.forme("main");
    const fantome = tache.el.cloneNode(true);
    fantome.classList.remove("swarm-invisible");
    Object.assign(fantome.style, { position: "fixed", left: 0, top: 0, margin: 0, width: r.width + "px", height: r.height + "px",
      zIndex: 1002, pointerEvents: "none", color: getComputedStyle(tache.el).color,
      boxShadow: "0 8px 20px rgba(0,0,0,.3)", opacity: 0.92, transformOrigin: "0 0" });
    if (tache.el.tagName === "IMG") fantome.style.objectFit = getComputedStyle(tache.el).objectFit;
    ctx.couche.appendChild(fantome);
    const suivre = () => { fantome.style.transform = `translate(${souris.x - r.width * 0.3}px, ${souris.y - r.height * 0.3}px) scale(.9)`; };
    suivre();
    await souris.clic(ctx.c, ctx.couche);
    const jeton = souris.jeton + 1;
    const trajet = souris.aller(r.left + r.width * 0.3, r.top + r.height * 0.3, hasard(320, 480));
    while (souris.jeton === jeton && !ctx.fini()) { suivre(); await image(); if (Math.hypot(souris.x - (r.left + r.width * 0.3), souris.y - (r.top + r.height * 0.3)) < 1) break; }
    await trajet;
    // Dépôt
    fantome.animate([{ transform: `translate(${r.left}px, ${r.top}px) scale(1.12)` }, { transform: `translate(${r.left}px, ${r.top}px) scale(1)` }],
      { duration: 220, easing: "cubic-bezier(.2,1.6,.4,1)", fill: "forwards" });
    await souris.clic(ctx.c, ctx.couche);
    await attendre(60);
    tache.annuler();
    fantome.remove();
    souris.forme("fleche");
  }

  async function tirer(souris, tache, ctx) {
    const r = tache.el.parentElement.getBoundingClientRect();
    const fin = tache.el.getBoundingClientRect();
    await souris.aller(r.left + 2, r.top + r.height / 2);
    souris.forme("main");
    await souris.clic(ctx.c, ctx.couche);
    const largeur = fin.width;
    await tween(Math.max(300, largeur * 0.6), function (k) {
      if (ctx.fini()) return false;
      souris.placer(r.left + largeur * k, r.top + r.height / 2);
      tache.el.style.clipPath = `inset(0 ${100 - k * 100}% 0 0)`;
    });
    tache.annuler();
    souris.forme("fleche");
    ctx.log.ecrire("  fill progress " + Math.round((largeur / r.width) * 100) + "% … ok");
  }

  async function tracer(souris, tache, ctx) {
    const r = tache.el.getBoundingClientRect();
    await souris.aller(r.left, r.top);
    await souris.clic(ctx.c, ctx.couche);
    await tween(Math.max(200, r.width * 0.5), function (k) {
      if (ctx.fini()) return false;
      souris.placer(r.left + r.width * k, r.top);
      tache.el.style.transform = `scaleX(${k})`;
    });
    tache.annuler();
  }

  // Lignes de fuite : chaque cadre prolonge ses bords sur toute la page, et elles restent
  // affichées jusqu'à la fin du rebuild (dans le repère de la page, elles défilent avec elle).
  function ligneDeFuite(ctx, sens, valeur, origine) {
    const cle = sens + Math.round(valeur / 3);
    if (ctx.lignes.has(cle)) {
      const existante = ctx.lignes.get(cle);
      existante.animate([{ opacity: 1 }, { opacity: 0.45 }], { duration: 500 });   // rappel de l'alignement
      return;
    }
    const c = ctx.c;
    const horizontale = sens === "h";
    const ligne = creer("div", Object.assign({ position: "absolute", pointerEvents: "none", opacity: 0.45,
      background: `linear-gradient(${horizontale ? "90deg" : "180deg"}, transparent, rgba(${c.rgb}, .9) 15%, rgba(${c.rgb}, .9) 85%, transparent)` },
      horizontale ? { left: 0, width: "100%", height: "1px", top: valeur + "px", transformOrigin: origine + "px 0" }
                  : { top: 0, height: "100%", width: "1px", left: valeur + "px", transformOrigin: "0 " + origine + "px" }), ctx.calque);
    ligne.animate([{ transform: horizontale ? "scaleX(0)" : "scaleY(0)", opacity: 1 }, { transform: "none", opacity: 0.45 }],
      { duration: 450, easing: "cubic-bezier(.2,.8,.2,1)" });
    ctx.lignes.set(cle, ligne);
  }

  async function cadre(souris, el, ctx) {
    const r = el.getBoundingClientRect();
    const c = ctx.c, couche = ctx.couche;
    const y = window.scrollY;
    await souris.aller(r.left, r.top);
    await souris.clic(c, couche);
    ligneDeFuite(ctx, "h", r.top + y, r.left);
    ligneDeFuite(ctx, "v", r.left, r.top + y);
    const boite = creer("div", { position: "fixed", left: r.left + "px", top: r.top + "px", width: "0px", height: "0px",
      border: `1.5px dashed ${c.accent}`, background: `rgba(${c.rgb}, .07)`, borderRadius: "6px",
      zIndex: 1001, pointerEvents: "none", boxSizing: "border-box" }, couche);
    const cote = creer("div", { position: "fixed", left: r.left + "px", top: r.top - 18 + "px", padding: "0 4px",
      color: "#0d1411", background: c.accent, borderRadius: "3px", zIndex: 1002, pointerEvents: "none" }, couche);
    cote.className = "swarm-mono";
    await tween(Math.min(380, 150 + (r.width + r.height) / 7), function (k) {
      if (ctx.fini()) return false;
      souris.placer(r.left + r.width * k, r.top + r.height * k);
      boite.style.width = r.width * k + "px";
      boite.style.height = r.height * k + "px";
      cote.textContent = Math.round(r.width * k) + " × " + Math.round(r.height * k);
    });
    ligneDeFuite(ctx, "h", r.bottom + y, r.right);
    ligneDeFuite(ctx, "v", r.right, r.bottom + y);
    return function retirer() {
      [boite, cote].forEach((x) => x.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }));
      setTimeout(() => { boite.remove(); cote.remove(); }, 320);
    };
  }

  // --- Une équipe construit un bloc ----------------------------------------------------

  async function construireBloc(bloc, equipe, ctx) {
    const el = bloc.el;
    const taches = preparer(el, ctx.annulations);
    const r = el.getBoundingClientRect();
    const [chef, ...aides] = equipe;

    // Les aides se rassemblent autour du bloc pendant que le chef trace le cadre
    aides.forEach((s, i) => s.aller(r.left + r.width * (i ? 0.85 : 0.5), r.top + r.height + hasard(8, 30)));
    const retirer = await cadre(chef, el, ctx);
    el.classList.remove("swarm-cache");
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250 });

    // Toute l'équipe se partage les gestes
    const file = taches.slice();
    await Promise.all(equipe.map(async function (souris) {
      let t;
      while (!ctx.fini() && (t = file.shift())) {
        if (t.type === "texte") await taper(souris, t, ctx);
        else if (t.type === "image") await apporter(souris, t, ctx);
        else if (t.type === "barre") await tirer(souris, t, ctx);
        else if (t.type === "ligne") await tracer(souris, t, ctx);
      }
    }));
    retirer();
  }

  // --- Session complète ----------------------------------------------------------

  function nouvelleSession() {
    const c = couleurs();
    const style = injecterStyles(c);
    const couche = creer("div", { position: "fixed", inset: 0, zIndex: 1000, pointerEvents: "none" });
    const calque = creer("div", { position: "absolute", left: 0, top: 0, width: "100%", zIndex: 999, pointerEvents: "none",
      height: document.documentElement.scrollHeight + "px", overflow: "hidden" });
    const tous = [...document.querySelectorAll(SELECTEUR)];
    const visibles = tous.filter(function (el) {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
    });
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const annulations = [];
    let fini = false;

    const s = {
      terminer() {
        if (fini) return;
        fini = true;
        annulations.forEach((a) => { try { a(); } catch (e) { /* rien */ } });
        tous.forEach((el) => { el.classList.remove("swarm-cache"); el.getAnimations().forEach((a) => a.cancel()); });
        document.documentElement.classList.remove("swarm-actif");
        couche.remove();
        calque.remove();
        style.remove();
        document.querySelectorAll(".swarm-bouton").forEach((b) => b.remove());
        session = null;
      },
    };

    document.documentElement.classList.add("swarm-actif");

    (async function () {
      // 1. Désagrégation de toute la page
      if (!reduit) {
        visibles.forEach(function (el, i) {
          el.animate([{ opacity: 1, filter: "blur(0)", transform: "none" },
                      { opacity: 0, filter: "blur(8px)", transform: `translate(${hasard(-40, 40)}px, ${hasard(-60, -10)}px) scale(.96)` }],
            { duration: 700, delay: i * 12, easing: "ease-in", fill: "forwards" });
        });
        await particules(visibles, c, 1300);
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

      // 3. La nuée reconstruit toute la page, en descendant au fur et à mesure
      await defiler(0, 500);
      const log = journal(c, couche);
      const ctx = { c: c, couche: couche, calque: calque, lignes: new Map(), log: log, annulations: annulations, fini: () => fini };
      const t0 = performance.now();
      const estFixe = (el) => !!el.closest(".md-header, .md-tabs, .md-sidebar");
      const blocs = tous
        .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { el: el, haut: r.top + window.scrollY, bas: r.bottom + window.scrollY, gauche: r.left, fixe: estFixe(el) };
        });
      const enAttente = blocs.filter((b) => !b.fixe).sort((a, b) => a.haut - b.haut || a.gauche - b.gauche);
      const premierLot = blocs.filter((b) => b.fixe).sort((a, b) =>
        (a.el.matches(".md-header, .md-tabs") ? -1 : 0) - (b.el.matches(".md-header, .md-tabs") ? -1 : 0) || a.haut - b.haut);

      const equipes = Array.from({ length: NB_EQUIPES }, () =>
        Array.from({ length: TAILLE_EQUIPE }, () => new Souris(couche)));
      log.ecrire("$ docker swarm rebuild --cv", c.accentClair);
      log.ecrire("→ " + NB_EQUIPES * TAILLE_EQUIPE + " réplicas en " + NB_EQUIPES + " équipes, " + blocs.length + " blocs");
      const enTete = (document.querySelector(".md-header") || { offsetHeight: 0 }).offsetHeight +
                     (document.querySelector(".md-tabs") || { offsetHeight: 0 }).offsetHeight;
      const maxDefilement = document.documentElement.scrollHeight - innerHeight;
      let faits = 0;

      async function construireLot(lot) {
        const file = lot.slice();
        await Promise.all(equipes.map(async function (equipe, k) {
          await attendre(k * 60);
          let b;
          while (!fini && (b = file.shift())) {
            await construireBloc(b, equipe, ctx);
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
          await defiler(cible, 450);
        }
        const basVisible = window.scrollY + innerHeight - 30;
        let lot = enAttente.filter((b) => b.haut >= window.scrollY + enTete - 5 && b.bas <= basVisible);
        if (!lot.length) lot = [suivant];
        lot.forEach((b) => enAttente.splice(enAttente.indexOf(b), 1));
        await construireLot(lot);
      }
      if (fini) return;

      // Les souris repartent, la page remonte tout en haut
      await Promise.all(equipes.flat().map((souris) => souris.partir()));
      tous.forEach((el) => el.classList.remove("swarm-cache"));
      log.ecrire("✓ swarm rebuilt en " + ((performance.now() - t0) / 1000).toFixed(1) + " s", c.vert);
      log.ecrire("↑ retour en haut de page", c.accentClair);
      calque.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1500, delay: 400, fill: "forwards" });
      await defiler(0, Math.min(1800, 500 + window.scrollY / 4));
      await attendre(1200);
      await log.element.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" }).finished;
      s.terminer();
    })().catch(function (e) { console.error(e); s.terminer(); });

    return s;
  }
})();
