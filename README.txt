COMBINÉ ATHLÉTIQUE 3e — VERSION DE TRAVAIL 1.0

Application web progressive (PWA) pour le suivi du cycle de combiné athlétique.

PARCOURS ÉLÈVE SÉQUENTIEL
- Une seule séance accessible à la fois, dans l’ordre des 8 séances.
- L’élève valide lui-même chaque séance ; la suivante se débloque automatiquement.
- Bouton « Absent au dernier cours » pour passer une séance sans saisir de résultat.
- Progression enregistrée localement sur la tablette et associée à l’identité de l’élève.
- Séance 1 : test VMA de 3 minutes sur 200 m avec 8 plots espacés de 25 m ; 3 passages, 4e sur décision du professeur.
- Séances 2 et 3 : course de 1000 m, saisie des deux temps et ressentis.
- Séance 4 : prise de performance de 10 lancers de vortex sans élan.
- Séance 5 : prise de performance de 10 lancers de vortex avec élan.
- Séance 6 : enchaînement du combiné et formalisation du projet.
- Séance 7 : évaluation du combiné.
- Séance 8 : bilan et finalisation.

ESPACE PROFESSEUR
- Réglage de la décision pour le test VMA.
- Import et export des résultats élèves.
- Programmation des séances, barèmes et sauvegarde des données.

DONNÉES ET LIMITES
- Les données sont stockées localement dans le navigateur de chaque tablette.
- Il n’y a pas de synchronisation automatique entre tablettes.
- Pour récupérer les résultats, exporter le fichier JSON depuis chaque tablette élève puis l’importer sur la tablette professeur.
- Fiche d’évaluation V0.6 : saisie des deux contrats de 1000 m, VMA et temps réalisés ; calcul du %VMA réalisé et des points de performance /3 et de respect du contrat /3 selon les seuils du Numbers.
- Saisie de 10 lancers sans élan et de 10 avec élan ; conversion automatique des distances en zones de 5 m ; essais mordus / hors couloir exclus.
- Barèmes de lancer différenciés filles / garçons repris du Numbers : sans élan /2, avec élan /4 ; zone la plus fréquente et zone cible utilisées pour afficher le critère de projet /3.
- Les points sont affichés par critère. Aucun total global ni note sur 20 n’est calculé, car le document source ne précise pas de coefficient ni de formule finale.
- Les séances 6 à 8 sont actuellement validées par l’élève après réalisation ; leurs grilles détaillées seront intégrées dans une prochaine version.

PUBLICATION
- Dépôt : https://github.com/maxence786-png/Combin-1000m
- Déploiement via GitHub Actions / GitHub Pages.


NOUVEAUTÉS V0.7
- Barèmes d'évaluation modifiables dans l'espace professeur via une configuration structurée.
- Seuils de performance de course, tolérances de respect du contrat, taille / nombre de zones et barèmes de lancer filles / garçons modifiables.
- Valeurs de référence du document Numbers préchargées et restaurables à tout moment.
- Correction du respect du contrat : l'écart absolu à la cible est désormais évalué symétriquement, au-dessus comme en dessous.
- La configuration personnalisée est enregistrée dans les données locales et incluse dans l'export JSON.
- Aucun total général n'est calculé tant que les coefficients et la formule finale ne sont pas définis.


NOUVEAUTÉS V0.8
- Ajout d’un tableau de bord de classe dans l’espace professeur.
- Les résultats de parcours élève importés sont aussi intégrés à la sauvegarde générale JSON.
- Détection des correspondances à partir du prénom et de l’initiale du nom ; les homonymes / correspondances incertaines sont isolés pour vérification.
- Décompte par élève des résultats de carnet et des évaluations professeur, avec date de dernière activité.
- Import de résultats dédoublonné à partir de l’identifiant du résultat.
- Les données restent locales à chaque appareil ; le transfert entre tablettes se fait toujours par export / import JSON.


NOUVEAUTÉS V1.1
- Ajout d'un bilan individuel directement à l'écran dans le tableau de bord de classe.
- Repères de VMA, temps sur 1000 m et meilleures performances au vortex sans / avec élan lorsque les données sont disponibles.
- Comparaison du premier et du dernier temps saisi pour chaque course, uniquement lorsque plusieurs relevés comparables existent.
- Ajout de deux champs d'observations pédagogiques enregistrés localement : points d'appui / réussites et axes de travail / prochain objectif.
- Aucun bilan imprimable : le suivi est consultable dans l'application.
