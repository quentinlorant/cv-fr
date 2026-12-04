// Retire les infobulles (attribut title) du logo, des icônes sociales et des icônes du contenu
document$.subscribe(function () {
  document
    .querySelectorAll(".md-logo, .md-social__link, .md-header__button.md-logo, .md-content [title]")
    .forEach(function (el) {
      el.removeAttribute("title");
    });
});
