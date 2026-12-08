# CV en ligne – Quentin Lorant

[![Publication](https://github.com/quentinlorant/cv-fr/actions/workflows/deploy.yml/badge.svg)](https://github.com/quentinlorant/cv-fr/actions/workflows/deploy.yml)

**Ingénieur système & réseau** – mon CV sous forme de site web, avec deux versions PDF d'une page générées
automatiquement.

👉 **Site : [quentinlorant.github.io/cv-fr](https://quentinlorant.github.io/cv-fr/)**

| Mode clair | Mode sombre |
|---|---|
| ![Aperçu en mode clair](.github/assets/apercu-clair.jpg) | ![Aperçu en mode sombre](.github/assets/apercu-sombre.jpg) |

---

## Sommaire

- [La démarche](#la-démarche)
- [Fonctionnalités](#fonctionnalités)
- [Comment le site est construit](#comment-le-site-est-construit)
- [Structure du projet](#structure-du-projet)
- [Lancer le site en local](#lancer-le-site-en-local)
- [Modifier le contenu](#modifier-le-contenu)
- [Publier](#publier)
- [CV en PDF](#cv-en-pdf)
- [Thème et couleurs](#thème-et-couleurs)
- [Crédits](#crédits)

---

## La démarche

Ce CV prend la forme d'un **site web**, sur le modèle du [CV en ligne de Robin Lioret](https://robinlioret.github.io/cv-en/)
([dépôt](https://github.com/robinlioret/cv-en)) : un site construit avec MkDocs et le thème Material,
hébergé gratuitement sur GitHub Pages et versionné avec Git.

**Ce qui est repris de ce modèle :**

- le principe d'un CV en plusieurs pages plutôt qu'une seule feuille : un parcours détaillé, une page de
  compétences avec des barres de niveau, une page de projets ;
- la page d'accueil organisée en sections : profil avec photo, coordonnées, langues, domaines d'expertise
  présentés en cartes avec un court texte, certifications avec badges, expériences, formation, centres d'intérêt ;
- les outils : MkDocs, Material for MkDocs, GitHub Actions et GitHub Pages.

**Ce qui a été adapté ou ajouté :**

- un CV entièrement en français, avec mon propre contenu ;
- une identité visuelle personnelle : vert sapin et sable doré, en-tête avec photo, frise chronologique des
  expériences, mode sombre en dégradé de vert forêt, icône aux haches vikings ;
- deux CV PDF d'une page, générés automatiquement à partir du contenu du site à chaque publication ;
- une publication en deux temps (branche de travail puis fusion dans `main`), pour ne mettre en ligne que des
  versions terminées ;
- un easter egg caché, le « swarm rebuild », déclenché par le code Konami.

## Fonctionnalités

- **Trois pages** : Parcours (profil, expériences, formation…), Compétences (barres de niveau) et Projets.
- **Mode clair et mode sombre**, choisis automatiquement selon le système, avec un interrupteur jour / nuit
  (soleil et nuages, lune et étoiles) pour basculer.
- **Frise chronologique** des expériences, poste actuel mis en avant.
- **Badges de certification** et cartes des domaines d'expertise.
- **Deux CV PDF d'une page** (complet et profil), régénérés à chaque publication à partir du contenu du site.
- **Adapté à tous les écrans** : téléphone, ordinateur portable, grand écran.
- **Publication automatique** sur GitHub Pages à chaque fusion dans `main`.
- **Un easter egg « swarm rebuild »** : taper le **code Konami** (↑ ↑ ↓ ↓ ← → ← → B A) au clavier, sur
  n'importe quelle page. Le site se désagrège en particules, un bouton **REBUILD** apparaît, puis une nuée de
  souris reconstruit toute la page à la main (cadres tracés, lignes de fuite, texte tapé, images déposées,
  journal de build). `Échap` annule à tout moment.

## Comment le site est construit

### Le principe

Le site n'est pas écrit en HTML à la main : le contenu est rédigé en **Markdown** (un format texte simple,
`**gras**`, `## Titre`, `* liste`…) dans le dossier `docs/`, puis un **générateur de site statique** le
transforme en pages web. Le résultat est un ensemble de fichiers HTML, CSS et JavaScript, sans base de données
ni serveur applicatif : il suffit de les héberger.

```mermaid
flowchart LR
    A["Pages Markdown<br/>docs/*.md"] --> B["MkDocs<br/>+ thème Material"]
    C["mkdocs.yml<br/>configuration"] --> B
    D["CSS / JavaScript<br/>personnalisés"] --> B
    B --> E["Site HTML<br/>dossier site/"]
    E --> F["generer.py<br/>+ Playwright"]
    F --> G["CV en PDF"]
    E --> H["GitHub Pages<br/>quentinlorant.github.io/cv-fr"]
    G --> H
```

### Les outils

| Outil | Ce que c'est | Son rôle dans ce projet |
|---|---|---|
| [MkDocs](https://www.mkdocs.org/) | Générateur de site statique écrit en Python, conçu à l'origine pour la documentation | Transforme les pages Markdown de `docs/` en site web, selon la configuration de `mkdocs.yml` |
| [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/) | Thème pour MkDocs | Fournit la mise en page : barre du haut, onglets, menu « Sur cette page », recherche, modes clair et sombre, cartes, icônes |
| [PyMdown Extensions](https://facelessuser.github.io/pymdown-extensions/) | Extensions du langage Markdown, livrées avec Material | Ajoutent ce que le Markdown standard ne sait pas faire (voir le tableau ci-dessous) |
| CSS et JavaScript personnalisés | `docs/_stylesheets/` et `docs/_javascripts/` | Identité visuelle (couleurs, en-tête, frise, badges, barres) et petits comportements (infobulles retirées, surprise cachée) |
| [Playwright](https://playwright.dev/python/) + Chromium | Pilotage d'un navigateur par un programme | Ouvre les modèles de CV et les « imprime » en PDF |
| [Beautiful Soup](https://www.crummy.com/software/BeautifulSoup/) | Bibliothèque Python qui lit le HTML | Récupère le contenu des pages du site pour remplir les PDF |
| [Jinja](https://jinja.palletsprojects.com/) | Moteur de modèles (installé avec MkDocs) | Remplit les modèles HTML des PDF avec ce contenu |
| [GitHub Actions](https://docs.github.com/actions) | Automatisation intégrée à GitHub | À chaque fusion dans `main` : construit le site, génère les PDF et publie le tout |
| [GitHub Pages](https://pages.github.com/) | Hébergement gratuit de sites statiques par GitHub | Sert le site à l'adresse publique |

### Les extensions Markdown utilisées

Elles sont activées dans `mkdocs.yml`, rubrique `markdown_extensions` :

| Extension | Ce qu'elle permet | Exemple d'utilisation ici |
|---|---|---|
| `attr_list` | Ajouter des classes ou attributs à un élément Markdown | `[Voir les projets](projets.md){ .md-button }` pour en faire un bouton |
| `md_in_html` | Écrire du Markdown à l'intérieur de blocs HTML | L'en-tête, les cartes, la frise et les badges (`<div ... markdown>`) |
| `pymdownx.progressbar` | Barres de progression | Les compétences : `[=80% "Fortinet"]` |
| `pymdownx.emoji` | Icônes (Material Design, Font Awesome, Simple Icons) et emojis | `:material-shield-lock:`, `:simple-fortinet:`, `:flag_fr:` |
| `pymdownx.blocks.admonition`, `details`, `tab` | Encadrés, blocs repliables, onglets | Disponibles pour la page Projets |
| `pymdownx.superfences` | Blocs de code avancés | Disponible pour du code ou des schémas |
| `toc` | Table des matières générée à partir des titres | Le menu « Sur cette page » à droite |
| `footnotes`, `def_list`, `pymdownx.betterem`, `pymdownx.magiclink`, `pymdownx.smartsymbols` | Notes de bas de page, listes de définitions, typographie, liens automatiques | Confort d'écriture |

### La publication automatique

Le fichier `.github/workflows/deploy.yml` décrit ce que fait GitHub Actions à chaque mise à jour de `main` :

1. récupérer le dépôt et installer Python ;
2. installer MkDocs et Material (`requirements.txt`) ;
3. construire le site avec `mkdocs build` (dossier `site/`) ;
4. installer Playwright et Chromium (`requirements-pdf.txt`), puis générer les deux PDF dans `site/_assets/pdf/` ;
5. envoyer le dossier `site/` à GitHub Pages, qui le met en ligne.

> Le site de Robin Lioret, qui a servi de modèle, publie avec la commande `mkdocs gh-deploy`, qui pousse le site
> construit sur une branche `gh-pages`. Ici, le site est envoyé directement à GitHub Pages par GitHub Actions
> (`actions/deploy-pages`), la méthode recommandée aujourd'hui par GitHub : aucune branche supplémentaire à gérer.

## Structure du projet

```text
cv-fr/
├── .github/
│   ├── assets/                 # Captures d'écran utilisées dans ce README
│   └── workflows/deploy.yml    # Publication automatique (site + PDF)
├── docs/                       # Contenu du site
│   ├── index.md                # Page « Parcours »
│   ├── competences.md          # Page « Compétences »
│   ├── projets.md              # Page « Projets »
│   ├── _assets/images/         # Photo de profil et icône de l'onglet (favicon.svg)
│   ├── _stylesheets/
│   │   ├── extra.css           # Thème : couleurs, en-tête, frise, cartes, badges…
│   │   └── progress-bar.css    # Style de base des barres de compétences
│   └── _javascripts/
│       ├── sans-infobulles.js  # Retire les infobulles au survol des icônes
│       ├── interrupteur-theme.js # Interrupteur clair / sombre (jour / nuit)
│       └── swarm-rebuild.js    # Easter egg « swarm rebuild » (code Konami)
├── pdf/                        # Génération des CV PDF
│   ├── generer.py              # Lit le site construit et produit les PDF
│   ├── cv-complet.html         # Modèle du CV complet (deux colonnes)
│   ├── cv-profil.html          # Modèle du CV profil
│   └── style.css               # Mise en page A4 des deux PDF
├── mkdocs.yml                  # Configuration du site (menu, thème, extensions)
├── requirements.txt            # Dépendances du site
└── requirements-pdf.txt        # Dépendances de la génération des PDF
```

## Lancer le site en local

Prérequis : Python 3.10 ou plus récent.

```bash
# 1. Créer et activer un environnement virtuel (une seule fois)
python -m venv .venv
source .venv/bin/activate        # bash / zsh
source .venv/bin/activate.fish   # fish

# 2. Installer les dépendances
pip install -r requirements.txt

# 3. Lancer le site
mkdocs serve
```

Le site est alors visible sur <http://127.0.0.1:8000>. Chaque modification enregistrée met la page à jour
automatiquement. `Ctrl + C` pour arrêter.

> Les boutons PDF ne fonctionnent pas avec `mkdocs serve` : les PDF ne sont créés qu'à la publication
> (voir [CV en PDF](#cv-en-pdf) pour les générer en local).

## Modifier le contenu

Tout le contenu est dans le dossier `docs/`, en Markdown.

| Je veux modifier… | Fichier | Section |
|---|---|---|
| Nom, titre, coordonnées | `docs/index.md` | Bloc `cv-hero` en haut du fichier |
| Texte de présentation | `docs/index.md` | `## Profil` |
| Langues, permis | `docs/index.md` | `## Langues & permis` |
| Domaines d'expertise | `docs/index.md` | `## Domaines d'expertise` |
| Certifications | `docs/index.md` | `## Certifications` |
| Expériences | `docs/index.md` | `## Expérience professionnelle` |
| Formation, centres d'intérêt | `docs/index.md` | `## Formation`, `## Centres d'intérêt` |
| Compétences et niveaux | `docs/competences.md` | Une section par domaine |
| Projets | `docs/projets.md` | Une section `##` par projet |
| Menu, liens du pied de page | `mkdocs.yml` | `nav`, `extra.social` |

### Ajouter une expérience

Dans `docs/index.md`, à l'intérieur du bloc `<div class="cv-timeline" markdown>`, du plus récent au plus ancien :

```markdown
### Entreprise – Intitulé du poste

<span class="cv-date">De janvier 2027 à décembre 2028</span>

_Une phrase pour présenter l'entreprise._

Un court paragraphe sur le rôle.

* Mission la plus importante
* Deuxième mission
* Troisième mission
```

- Pour le poste actuel, utiliser `<span class="cv-date cv-date--current">` (pastille mise en avant).
- **Mettre les missions les plus importantes en premier** : le CV complet en PDF ne garde que les premières.

### Ajouter une compétence

Dans `docs/competences.md`, une ligne par compétence, avec un niveau de 0 à 100 % :

```markdown
[=80% "Nom de la compétence"]
```

Les barres à 80 % et plus sont mises en avant (vertes). Le CV complet en PDF reprend automatiquement les
20 compétences les plus élevées.

### Ajouter une certification

Dans `docs/index.md`, section `## Certifications`, à l'intérieur de `<div class="cv-badges" markdown>` :

```markdown
<div class="cv-badge" markdown>
![Badge Nom de la certification](https://adresse-de-l-image-du-badge.png)
<span>**Nom de la certification**</span>
</div>
```

La grille est prévue pour 3 badges sur la première ligne et 2 sur la seconde : au-delà de 5, ajuster
la règle `.cv-badges` dans `docs/_stylesheets/extra.css`.

### Ajouter un projet

Dans `docs/projets.md` :

```markdown
## Nom du projet

Une première phrase qui résume le projet (c'est elle qui apparaît dans le CV complet en PDF).

Détails, contexte, résultat…

**Technologies :** outil 1, outil 2
```

## Publier

Le site public est construit à partir de la branche **`main`**. Le travail se fait sur une branche à part
(`cv-complet`), puis est fusionné quand il est prêt :

1. Modifier les fichiers, vérifier avec `mkdocs serve`.
2. Enregistrer et envoyer les changements :
   ```bash
   git add .
   git commit -m "Description du changement"
   git push
   ```
3. Ouvrir une pull request de `cv-complet` vers `main` :
   [comparer et créer la pull request](https://github.com/quentinlorant/cv-fr/compare/main...cv-complet),
   puis **Merge pull request**.
4. GitHub Actions construit le site, génère les PDF et publie le tout (onglet **Actions**, 2 à 3 minutes).

> Après une publication, le navigateur peut afficher l'ancienne version pendant une dizaine de minutes
> (cache de GitHub Pages) : `Ctrl + Maj + R` pour forcer le rechargement.

## CV en PDF

Deux CV d'une page sont proposés au téléchargement sur le site :

| PDF | Contenu |
|---|---|
| `CV-Quentin-Lorant.pdf` | CV complet sur deux colonnes : contact, compétences, langues, certifications, expériences, projets, formation |
| `Profil-Quentin-Lorant.pdf` | Présentation : profil, domaines d'expertise, certifications, langues, centres d'intérêt |

**Ils ne se modifient pas à la main** : à chaque publication, `pdf/generer.py` lit les pages du site construit,
remplit les modèles `pdf/cv-complet.html` et `pdf/cv-profil.html`, puis ajuste chaque PDF pour qu'il tienne
sur une page (réduction du texte jusqu'à 80 %, puis moins de missions par poste si nécessaire). Les liens
(site, email, LinkedIn, GitHub) sont cliquables.

Pour les générer en local :

```bash
pip install -r requirements-pdf.txt
playwright install chromium
mkdocs build
python pdf/generer.py site
```

Les fichiers sont écrits dans `site/_assets/pdf/`.

## Thème et couleurs

Les couleurs sont définies par des variables au début de `docs/_stylesheets/extra.css` :

| Variable | Rôle | Mode clair | Mode sombre |
|---|---|---|---|
| `--cv-navy` | Fond de l'en-tête (vert sapin) | `#0f1c16` | `#0f1814` |
| `--cv-gold` | Accents : titres, boutons, icônes (sable doré) | `#b8975a` | `#cdb88a` |
| `--cv-green` | Mise en avant : poste actuel, barres ≥ 80 % | `#3f8a62` | `#6fb58c` |

Le fond est blanc avec une touche de vert en mode clair, et en dégradé de vert forêt très sombre en mode sombre.
Les couleurs des PDF sont dans `pdf/style.css`.

## Crédits

- Structure inspirée du CV en ligne de [Robin Lioret](https://github.com/robinlioret/cv-en)
  (voir [La démarche](#la-démarche)).
- Thème [Material for MkDocs](https://squidfunk.github.io/mkdocs-material/), icônes Material Design et
  Simple Icons.

Le contenu (textes, photo) est personnel : merci de ne pas le réutiliser tel quel.
