COMBINÉ ATHLÉTIQUE 3e — VERSION DE TRAVAIL 0.3

Application web progressive (PWA) pour le suivi du cycle de combiné athlétique.

PARCOURS ÉLÈVE
- Une tablette par élève.
- Identité simple : prénom + première lettre du nom.
- Prénom de l'observateur saisi directement.
- Parcours guidés étape par étape pour le test de VMA, les courses de 1000 m et les lancers de vortex.
- Test VMA : piste de 200 m, 8 plots espacés de 25 m, passages de 3 minutes.
- Trois passages par défaut ; le quatrième passage est décidé par l'enseignant dans l'espace professeur.
- Chronomètre de 3 minutes intégré.
- 1000 m : deux temps et ressenti.
- Vortex : deux séries de trois essais, distance et validité.

ESPACE PROFESSEUR
- Réglage du quatrième passage.
- Export du réglage professeur en JSON pour l'importer sur les tablettes élèves.
- Import des fichiers de résultats élèves.
- Export des résultats d'une tablette élève en JSON.
- Paramètres de cycle, barèmes et sauvegarde des données.

DONNÉES ET LIMITES
- Les données sont stockées localement dans le navigateur de chaque tablette.
- Il n'y a pas de synchronisation automatique entre tablettes.
- Pour récupérer les résultats, exporter le fichier JSON depuis chaque tablette élève puis l'importer sur la tablette professeur.
- Le réglage du quatrième passage doit être transmis aux tablettes élèves via le fichier de configuration professeur.
- Le contenu détaillé des séances et les barèmes issus du fichier Numbers restent à compléter : le document Numbers fourni précédemment n'a pas pu être extrait de manière lisible.
- Les consignes et barèmes non confirmés ne sont pas inventés.

PUBLICATION
- Dépôt : https://github.com/maxence786-png/Combin-1000m
- GitHub Pages doit être activé et le workflow de déploiement doit réussir pour obtenir l'adresse publique.
