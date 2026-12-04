"""Génère les deux CV PDF à partir du site construit par MkDocs.

Le contenu est lu directement dans les pages du site (dossier « site/ ») :
il suffit de modifier les fichiers Markdown, les PDF suivent automatiquement.
Chaque PDF est ajusté pour tenir sur une seule page A4.

Utilisation, depuis la racine du projet :

    mkdocs build
    python pdf/generer.py site

Les PDF sont écrits dans site/_assets/pdf/.
Ce script est lancé automatiquement par GitHub Actions à chaque publication.
"""

import copy
import re
import sys
from pathlib import Path

import jinja2
from bs4 import BeautifulSoup, NavigableString
from playwright.sync_api import sync_playwright

DOSSIER = Path(__file__).resolve().parent

# Réglages de mise en page
NB_COMPETENCES = 12            # barres affichées dans le CV complet
ZOOM_MINI = 0.8                 # on ne réduit jamais le texte en dessous de 80 %
PUCES_PAR_POSTE = [3, 2, 1]     # on réduit si ça ne tient pas sur une page


# ---------------------------------------------------------------------------
# Lecture du site
# ---------------------------------------------------------------------------

def lire(site: Path, chemin: str) -> BeautifulSoup:
    return BeautifulSoup((site / chemin).read_text(encoding="utf-8"), "html.parser")


def texte(el) -> str:
    """Texte d'un élément, sans les ancres ¶ ni les espaces superflus."""
    el = copy.copy(el)
    for a in el.select(".headerlink"):
        a.decompose()
    return re.sub(r"\s+", " ", el.get_text(" ")).strip().replace(" ,", ",").replace(" .", ".")


def html_interne(el) -> str:
    """Contenu HTML d'un élément (gras, italique…), sans icônes ni liens ¶."""
    el = copy.copy(el)
    for x in el.select(".headerlink, .twemoji"):
        x.decompose()
    for a in el.find_all("a"):
        a.unwrap()
    for abbr in el.find_all("abbr"):
        abbr.unwrap()
    return el.decode_contents().strip()


def icone(el) -> str:
    svg = el.select_one(".twemoji svg") if el else None
    return f'<span class="icone">{svg}</span>' if svg else ""


def section(article, ident: str):
    """Éléments qui suivent le titre h2 « ident » jusqu'au titre h2 suivant."""
    h2 = article.find("h2", id=ident)
    elements = []
    if not h2:
        return elements
    for frere in h2.next_siblings:
        if isinstance(frere, NavigableString):
            continue
        if frere.name == "h2":
            break
        elements.append(frere)
    return elements


def items_cartes(elements):
    for el in elements:
        for li in el.select(".grid.cards > ul > li"):
            yield li


def court(phrase: str) -> str:
    """Début d'une phrase, coupé à la première virgule, deux-points ou point."""
    return re.split(r"[,:.]\s", phrase + " ", maxsplit=1)[0].strip()


def date_courte(date: str) -> str:
    date = re.sub(r"^De\s+", "", date.strip())
    date = date.replace(" à ", " – ")
    return date[:1].upper() + date[1:]


def contact(span) -> dict:
    lien = span.find("a")
    affichage = texte(span)
    if lien and lien.get("href", "").startswith("http"):
        url = re.sub(r"^https?://(www\.)?", "", lien["href"]).rstrip("/")
        affichage = url.replace("linkedin.com/", "")
    return {"icone": icone(span), "texte": affichage, "lien": lien.get("href", "") if lien else ""}


def extraire(site: Path) -> dict:
    accueil = lire(site, "index.html")
    article = accueil.select_one("article")
    hero = article.select_one(".cv-hero")

    canonique = accueil.find("link", rel="canonical")
    url_complete = canonique["href"] if canonique else ""
    url = re.sub(r"^https?://", "", url_complete).rstrip("/")

    donnees = {
        "url": url,
        "url_complete": url_complete,
        "photo": (site / hero.select_one(".cv-hero__photo img")["src"]).resolve().as_uri(),
        "nom": texte(hero.find("h1")),
        "titre": texte(hero.select_one(".cv-hero__title")),
        "contacts": [contact(s) for s in hero.select(".cv-hero__contacts span[markdown], .cv-hero__contacts p > span")
                     if s.select_one(".twemoji")],
    }

    donnees["profil"] = [html_interne(p) for p in section(article, "profil") if p.name == "p"]

    donnees["langues"] = [{"icone": icone(li), "texte": texte(li)}
                          for li in items_cartes(section(article, "langues-permis"))]

    donnees["domaines"] = []
    for li in items_cartes(section(article, "domaines-dexpertise")):
        titre = li.find("strong")
        paragraphes = [p for p in li.find_all("p") if not p.find("strong")]
        donnees["domaines"].append({
            "icone": icone(li),
            "titre": texte(titre) if titre else "",
            "texte": texte(paragraphes[-1]) if paragraphes else "",
        })

    donnees["certifications"] = []
    for badge in article.select(".cv-badge"):
        nom = badge.find("strong")
        derniere = copy.copy(badge.find_all("span")[-1]) if badge.find_all("span") else None
        if derniere:
            for br in derniere.find_all("br"):
                br.replace_with(" – ")
        complet = texte(derniere) if derniere else texte(nom)
        donnees["certifications"].append({"nom": texte(nom), "complet": complet})

    donnees["postes"] = []
    for h3 in article.select(".cv-timeline h3"):
        entreprise, _, poste = texte(h3).partition(" – ")
        info = {"entreprise": entreprise, "poste": poste, "date": "", "puces": [], "actuel": False}
        for frere in h3.next_siblings:
            if isinstance(frere, NavigableString):
                continue
            if frere.name == "h3":
                break
            date = frere.select_one(".cv-date") if frere.name == "p" else None
            if date:
                info["date"] = date_courte(texte(date))
                info["actuel"] = "cv-date--current" in date.get("class", [])
            elif frere.name == "ul" and not info["puces"]:
                info["puces"] = [html_interne(li) for li in frere.find_all("li", recursive=False)]
        donnees["postes"].append(info)

    donnees["formation"] = []
    for li in items_cartes(section(article, "formation")):
        titre = texte(li.find("strong"))
        periode, _, diplome = titre.partition(" : ")
        paragraphes = li.find_all("p")
        ecole = texte(li.find("em")) if li.find("em") else ""
        description = court(texte(paragraphes[-1])) if paragraphes else ""
        donnees["formation"].append({
            "diplome": diplome or titre, "periode": periode.replace("–", " – "),
            "description": description, "ecole": ecole,
        })

    donnees["interets"] = []
    for el in section(article, "centres-dinteret"):
        for li in el.find_all("li"):
            donnees["interets"].append({"icone": icone(li), "texte": texte(li)})

    # Page Compétences
    competences = lire(site, "competences/index.html").select_one("article")
    barres = []
    for bloc in competences.select(".progress"):
        largeur = re.search(r"width:\s*([\d.]+)%", bloc.select_one(".progress-bar").get("style", ""))
        barres.append({"nom": texte(bloc.select_one(".progress-label")),
                       "niveau": float(largeur.group(1)) if largeur else 0})
    barres.sort(key=lambda b: -b["niveau"])
    donnees["competences"] = barres[:NB_COMPETENCES]

    donnees["etiquettes"] = []
    for h2 in competences.find_all("h2"):
        liste = None
        for frere in h2.next_siblings:
            if isinstance(frere, NavigableString):
                continue
            if frere.name == "h2":
                break
            if frere.name == "ul":
                liste = frere
                break
        if liste and h2.get("id") != "methodes":
            donnees["etiquettes"].append({
                "titre": texte(h2),
                "elements": [court(texte(li)) for li in liste.find_all("li", recursive=False)],
            })

    # Page Projets
    projets = lire(site, "projets/index.html").select_one("article")
    donnees["projets"] = []
    for h2 in projets.find_all("h2"):
        paragraphe = h2.find_next_sibling("p")
        resume = texte(paragraphe) if paragraphe else ""
        resume = re.split(r"(?<=[.!?])\s", resume, maxsplit=1)[0]
        donnees["projets"].append({"titre": texte(h2), "resume": resume})

    return donnees


# ---------------------------------------------------------------------------
# Rendu PDF
# ---------------------------------------------------------------------------

def ajuster(page) -> bool:
    """Réduit le zoom de chaque zone jusqu'à ce que son contenu tienne. Renvoie True si tout tient."""
    return page.evaluate("""(mini) => {
        let ok = true;
        for (const zone of document.querySelectorAll('.ajuste')) {
            const contenu = zone.querySelector('.zoom');
            let zoom = 1;
            contenu.style.zoom = zoom;
            while (zone.scrollHeight > zone.clientHeight + 1 && zoom > mini) {
                zoom = Math.round((zoom - 0.01) * 100) / 100;
                contenu.style.zoom = zoom;
            }
            if (zone.scrollHeight > zone.clientHeight + 1) ok = false;
        }
        return ok;
    }""", ZOOM_MINI)


def generer(site: Path) -> None:
    donnees = extraire(site)
    style = (DOSSIER / "style.css").read_text(encoding="utf-8")
    env = jinja2.Environment(loader=jinja2.FileSystemLoader(DOSSIER), autoescape=False)
    sortie = site / "_assets" / "pdf"
    sortie.mkdir(parents=True, exist_ok=True)

    modeles = {
        "cv-complet.html": "CV-Quentin-Lorant.pdf",
        "cv-profil.html": "Profil-Quentin-Lorant.pdf",
    }

    with sync_playwright() as p:
        navigateur = p.chromium.launch()
        page = navigateur.new_page()
        for modele, nom_pdf in modeles.items():
            temporaire = site / f"_{modele}"
            ajuste = False
            try:
                for puces in PUCES_PAR_POSTE:
                    html = env.get_template(modele).render(style=style, puces=puces, **donnees)
                    temporaire.write_text(html, encoding="utf-8")
                    page.goto(temporaire.as_uri())
                    page.wait_for_load_state("networkidle")
                    if ajuster(page):
                        ajuste = True
                        break
                if not ajuste:
                    print(f"⚠ {nom_pdf} : le contenu dépasse une page, la fin sera coupée.")
                page.pdf(path=str(sortie / nom_pdf), format="A4", print_background=True,
                         margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
                zooms = page.evaluate("[...document.querySelectorAll('.zoom')].map(z => z.style.zoom).join(' / ')")
                print(f"✓ {sortie / nom_pdf} (zoom {zooms}, {puces} puces par poste)")
            finally:
                temporaire.unlink(missing_ok=True)
        navigateur.close()


if __name__ == "__main__":
    generer(Path(sys.argv[1] if len(sys.argv) > 1 else "site").resolve())
