# cv-fr
Mon CV en ligne

## CV en PDF

Les deux CV téléchargeables (complet et profil) sont générés à partir des modèles du dossier `pdf/` :

```bash
pip install playwright
playwright install chromium
python pdf/generer.py
```

Les fichiers sont écrits dans `docs/_assets/pdf/`. Pense à les régénérer après chaque changement de contenu.
