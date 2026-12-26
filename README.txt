COMBINÉ ATHLÉTIQUE 3e — VERSION DE TRAVAIL 0.4

Application web progressive (PWA) pour le suivi du cycle de combiné athlétique.

PARCOURS ÉLÈVE
- Une tablette par élève ; identité par prénom et initiale du nom.
- Parcours guidés pour le test VMA, les courses de 1000 m et les prises de performance au vortex.
- Test VMA : piste de 200 m, 8 plots espacés de 25 m, passages de 3 minutes.
- Trois passages par défaut ; quatrième passage sur décision de l'enseignant.
- 1000 m : deux temps et ressenti.
- Vortex : 10 lancers saisis individuellement, distance et validité.
- Séance 4 : prise de performance sur 10 lancers sans élan.
- Séance 5 : prise de performance sur 10 lancers avec élan.
- Séance 6 : enchaînement du combiné et formalisation du projet ; aucune prise de performance supplémentaire au vortex.

ESPACE PROFESSEUR
- Choix de la séance de lancer (séance 4 sans élan ou séance 5 avec élan).
- Export/import du réglage professeur en JSON pour le transmettre aux tablettes élèves.
- Import et export des résultats élèves.
- Programmation des séances, barèmes et sauvegarde des données.

DONNÉES ET LIMITES
- Les données sont stockées localement dans le navigateur de chaque tablette.
- Il n'y a pas de synchronisation automatique entre tablettes.
- Pour récupérer les résultats, exporter le fichier JSON depuis chaque tablette élève puis l'importer sur la tablette professeur.
- Les barèmes détaillés restent à compléter à partir du document de référence ; aucun pointage non confirmé n'est inventé.

PUBLICATION
- Dépôt : https://github.com/maxence786-png/Combin-1000m
- Déploiement via GitHub Actions / GitHub Pages.
