# cv-fr
Mon CV en ligne

## CV en PDF

Les deux CV téléchargeables (complet et profil) sont générés **automatiquement** à chaque publication,
à partir du contenu du site : il suffit de modifier les pages Markdown, les PDF suivent.
Chaque PDF est ajusté pour tenir sur une page.

- Mise en page des PDF : `pdf/cv-complet.html`, `pdf/cv-profil.html` et `pdf/style.css`
- Lecture du site et génération : `pdf/generer.py`

Pour les générer sur ton ordinateur (facultatif) :

```bash
pip install playwright beautifulsoup4
playwright install chromium
mkdocs build
python pdf/generer.py site
```

Les fichiers sont écrits dans `site/_assets/pdf/`.
