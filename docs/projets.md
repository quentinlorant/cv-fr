---
hide:
  - navigation
---

# Projets

<div class="cv-chantier">
  <div class="cv-chantier__icone">⚒</div>
  <div class="cv-chantier__titre">Section en construction</div>
  <div class="cv-chantier__rail" style="--avancement: 60%"><span></span></div>
  <div class="cv-chantier__texte">3 projets en cours de rédaction, d'autres sont en cours de réalisation.</div>
</div>

Quelques projets que j'ai menés pour automatiser et fiabiliser le travail des équipes.

## Veille de sécurité automatisée

Mise en place d'une **veille de sécurité automatisée** qui collecte les alertes publiées par le **CERT-FR** et
**IT-Connect**, puis les compare à l'**état de l'infrastructure interne** et à son niveau de mise à jour.

L'objectif : repérer rapidement les vulnérabilités qui concernent réellement l'entreprise, sans devoir tout lire à la
main.

**Technologies :** :simple-n8n: n8n, analyse par IA

## Génération automatique de documentation

Automatisation de la **génération de la documentation** technique, pour gagner en **précision** et en
**productivité**.

Les collaborateurs n'ont plus à se soucier de la mise à jour d'un volume important de documents : elle se fait
automatiquement.

## Second cerveau : base de connaissances alimentée par IA

Une base de connaissances technique personnelle sous **:simple-obsidian: Obsidian** : des notes courtes, reliées entre
elles, qui gardent les configurations, les choix techniques et les pièges rencontrés.

* L'**IA (Claude)** propose un plan, je le valide, puis elle rédige et relie les notes
* Un **script Python** contrôle les en-têtes, les liens et les secrets oubliés
* Les notes sont **synchronisées** avec mon serveur Linux et affichées sous forme de **graphe 3D**

**L'intérêt :** l'IA lit d'abord les résumés et les liens, puis ouvre seulement les notes utiles. Sur une même question
de dépannage, elle est passée de **10 notes ouvertes à 3**.

**Technologies :** Obsidian, IA (Claude), :simple-python: Python, Syncthing, :simple-github: GitHub Actions

[Voir la méthode sur GitHub](https://github.com/quentinlorant/second-cerveau){ .md-button }
