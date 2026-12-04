// Easter egg « swarm rebuild »
// Code Konami (↑ ↑ ↓ ↓ ← → ← → B A) : la page se désagrège en un essaim de particules,
// tourbillonne, puis se reconstruit bloc par bloc.

(function () {
  const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
                "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let position = 0;
  let enCours = false;

  document.addEventListener("keydown", function (e) {
    const touche = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    position = touche === CODE[position] ? position + 1 : (touche === CODE[0] ? 1 : 0);
    if (position === CODE.length) {
      position = 0;
      if (!enCours) lancer();
    }
  });

  const BLOCS = [
    ".cv-hero", "article > h1", "article > h2", "article > p", "article > ul > li",
    ".grid.cards > ul > li", ".cv-badge", ".cv-timeline > *", ".progress",
    "article > .md-button", ".md-sidebar--secondary .md-nav__item"
  ].join(",");

  function couleurs() {
    const style = getComputedStyle(document.body);
    return [
      style.getPropertyValue("--cv-gold").trim() || "#b8975a",
      style.getPropertyValue("--cv-gold-light").trim() || "#dcc497",
      style.getPropertyValue("--cv-green").trim() || "#3f8a62",
    ];
  }

  function visibles() {
    const hauteur = window.innerHeight;
    return [...document.querySelectorAll(BLOCS)].filter(function (el) {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && r.bottom > -50 && r.top < hauteur + 50;
    });
  }

  function message(texte) {
    const bulle = document.createElement("div");
    bulle.textContent = texte;
    Object.assign(bulle.style, {
      position: "fixed", left: "50%", bottom: "2.5rem", transform: "translateX(-50%)",
      padding: "0.6rem 1.2rem", borderRadius: "999px", zIndex: 1001,
      font: "600 0.8rem 'JetBrains Mono', monospace", letterSpacing: "0.05em",
      color: "#e9ece9", background: "rgba(10, 22, 16, 0.92)",
      border: "1px solid rgba(205, 184, 138, 0.5)", pointerEvents: "none",
    });
    document.body.appendChild(bulle);
    return bulle;
  }

  function lancer() {
    enCours = true;
    const blocs = visibles();
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const bulle = message("$ docker swarm rebuild --cv");

    if (reduit) {
      blocs.forEach(function (el) {
        el.animate([{ opacity: 1 }, { opacity: 0 }, { opacity: 1 }], { duration: 1200 });
      });
      setTimeout(function () { bulle.remove(); enCours = false; }, 1300);
      return;
    }

    // --- Particules -------------------------------------------------------
    const canvas = document.createElement("canvas");
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    Object.assign(canvas.style, {
      position: "fixed", inset: 0, width: "100%", height: "100%",
      zIndex: 1000, pointerEvents: "none",
    });
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    ctx.scale(dpr, dpr);

    const palette = couleurs();
    const centre = { x: innerWidth / 2, y: innerHeight / 2 };
    const particules = [];
    blocs.forEach(function (el) {
      const r = el.getBoundingClientRect();
      const nombre = Math.min(40, Math.max(4, Math.round((r.width * r.height) / 3500)));
      for (let i = 0; i < nombre && particules.length < 900; i++) {
        const x = r.left + Math.random() * r.width;
        const y = r.top + Math.random() * r.height;
        particules.push({
          x: x, y: y, cibleX: x, cibleY: y, departX: x, departY: y,
          angle: Math.atan2(y - centre.y, x - centre.x),
          rayon: 60 + Math.random() * Math.min(innerWidth, innerHeight) * 0.38,
          vitesse: (0.9 + Math.random() * 1.6) * (Math.random() < 0.5 ? 1 : -1),
          taille: 1.2 + Math.random() * 2.4,
          couleur: palette[Math.floor(Math.random() * palette.length)],
        });
      }
    });

    const T_DISPERSION = 900, T_ESSAIM = 1400, T_RECONSTRUCTION = 1800;
    const total = T_DISPERSION + T_ESSAIM + T_RECONSTRUCTION;
    const debut = performance.now();
    const doux = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

    function image(maintenant) {
      const t = maintenant - debut;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      const tours = t / 1000;
      particules.forEach(function (p) {
        const orbiteX = centre.x + Math.cos(p.angle + tours * p.vitesse) * p.rayon;
        const orbiteY = centre.y + Math.sin(p.angle + tours * p.vitesse) * p.rayon * 0.62;
        let opacite = 1;
        if (t < T_DISPERSION) {
          const k = doux(t / T_DISPERSION);
          p.x = p.departX + (orbiteX - p.departX) * k;
          p.y = p.departY + (orbiteY - p.departY) * k;
        } else if (t < T_DISPERSION + T_ESSAIM) {
          p.x = orbiteX;
          p.y = orbiteY;
        } else {
          const k = doux(Math.min(1, (t - T_DISPERSION - T_ESSAIM) / T_RECONSTRUCTION));
          p.x = orbiteX + (p.cibleX - orbiteX) * k;
          p.y = orbiteY + (p.cibleY - orbiteY) * k;
          opacite = 1 - k * k;
        }
        ctx.globalAlpha = opacite;
        ctx.fillStyle = p.couleur;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.taille, 0, Math.PI * 2);
        ctx.fill();
      });
      if (t < total) {
        requestAnimationFrame(image);
      } else {
        canvas.remove();
      }
    }
    requestAnimationFrame(image);

    // --- Blocs de la page -------------------------------------------------
    const tries = blocs.slice().sort(function (a, b) {
      return a.getBoundingClientRect().top - b.getBoundingClientRect().top;
    });
    tries.forEach(function (el, i) {
      const r = el.getBoundingClientRect();
      const dx = (centre.x - (r.left + r.width / 2)) * (0.6 + Math.random() * 0.6) + (Math.random() - 0.5) * 300;
      const dy = (centre.y - (r.top + r.height / 2)) * (0.6 + Math.random() * 0.6) + (Math.random() - 0.5) * 300;
      const rot = (Math.random() - 0.5) * 220;
      const disperse = "translate(" + dx + "px, " + dy + "px) rotate(" + rot + "deg) scale(0.15)";
      const retard = (i / tries.length) * 250;

      el.animate(
        [{ transform: "none", opacity: 1, filter: "blur(0)" },
         { transform: disperse, opacity: 0, filter: "blur(4px)" }],
        { duration: T_DISPERSION - 250, delay: retard, easing: "cubic-bezier(.6,0,.9,.4)", fill: "forwards" }
      ).finished.then(function () {
        el.animate(
          [{ transform: disperse, opacity: 0, filter: "blur(4px)" },
           { transform: "none", opacity: 1, filter: "blur(0)" }],
          {
            duration: T_RECONSTRUCTION - 900,
            delay: T_DISPERSION + T_ESSAIM - (T_DISPERSION - 250 + retard) + (i / tries.length) * 900,
            easing: "cubic-bezier(.2,.8,.2,1)", fill: "both",
          }
        ).finished.then(function () { el.getAnimations().forEach(function (a) { a.cancel(); }); });
      });
    });

    setTimeout(function () { bulle.textContent = "✓ swarm rebuilt"; }, T_DISPERSION + T_ESSAIM + T_RECONSTRUCTION - 300);
    setTimeout(function () { bulle.remove(); enCours = false; }, total + 1200);
  }
})();
