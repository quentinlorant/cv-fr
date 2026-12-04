"""Génère les deux CV PDF (une page chacun) à partir des modèles HTML de ce dossier.

Utilisation, depuis la racine du projet :

    pip install playwright
    playwright install chromium
    python pdf/generer.py

Les PDF sont écrits dans docs/_assets/pdf/ : il suffit ensuite de les commiter.
"""

from pathlib import Path

import jinja2
import material
from playwright.sync_api import sync_playwright

DOSSIER = Path(__file__).resolve().parent
SORTIE = DOSSIER.parent / "docs" / "_assets" / "pdf"
ICONES = Path(material.__file__).parent / "templates" / ".icons" / "material"

URL_SITE = "quentinlorant.github.io/cv-fr"

# Compétences affichées dans le CV complet (nom, niveau en %)
COMPETENCES = [
    ("Office 365", 85),
    ("Fortinet", 80),
    ("Windows Server", 80),
    ("Supervision système", 80),
    ("Cloud privé", 80),
    ("Téléphonie 3CX", 80),
    ("VMware / vCenter", 75),
    ("Cisco", 70),
    ("Veeam Backup", 70),
    ("Datacenter", 70),
    ("AWS", 50),
]

CV = {
    "cv-complet.html": "CV-Quentin-Lorant.pdf",
    "cv-profil.html": "Profil-Quentin-Lorant.pdf",
}


def icone(nom: str) -> str:
    svg = (ICONES / f"{nom}.svg").read_text(encoding="utf-8")
    return f'<span class="icone">{svg}</span>'


def main() -> None:
    env = jinja2.Environment(loader=jinja2.FileSystemLoader(DOSSIER), autoescape=False)
    SORTIE.mkdir(parents=True, exist_ok=True)

    with sync_playwright() as p:
        navigateur = p.chromium.launch()
        page = navigateur.new_page()
        for modele, nom_pdf in CV.items():
            html = env.get_template(modele).render(
                icone=icone, competences=COMPETENCES, url=URL_SITE
            )
            temporaire = DOSSIER / f"_{modele}"
            temporaire.write_text(html, encoding="utf-8")
            try:
                page.goto(temporaire.as_uri())
                page.wait_for_load_state("networkidle")
                hauteur = page.evaluate("document.body.scrollHeight")
                if hauteur > 1123:  # 297 mm à 96 ppp
                    print(f"⚠ {nom_pdf} dépasse une page ({hauteur}px) : raccourcir le contenu.")
                page.pdf(path=str(SORTIE / nom_pdf), format="A4", print_background=True,
                         margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
                print(f"✓ {SORTIE / nom_pdf}")
            finally:
                temporaire.unlink()
        navigateur.close()


if __name__ == "__main__":
    main()
