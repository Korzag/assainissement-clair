# ARTHESYA

Site statique et encyclopédie d’un univers original de jeu de rôle. Les pages sont préconstruites dans `public/` : Cloudflare Pages peut continuer à servir ce dossier sans changer la configuration de publication. L’ancien blog demeure accessible dans l’historique Git, mais ses fichiers ne sont plus présents dans cette version.

## Développement

- `donnees/univers.json` : faits établis, lieux, tracés provisoires, relations, quatre classes principales, niveaux 1 à 5 et classes complémentaires et collections futures. Les identifiants sont stables ; les intitulés numérotés ne sont pas des noms canoniques.
- `construire.mjs` : génération des pages, des fiches, du sitemap et de la carte SVG. Node.js, sans dépendance externe.
- `sources/` : styles et interactions. Les copies dans public sont générées.
- `public/` : résultat statique prêt à déployer.

Pour reconstruire : `node construire.mjs` ou `python3 construire.py` (compatibilité avec l’ancien point d’entrée ; Node.js doit être disponible). Le dossier public est réservé au résultat généré : ne pas y stocker de fichiers sources personnels. Les futures illustrations devront être intégrées aux sources et copiées par le générateur.

Pour tester : `python3 -m http.server 8000 --directory public`, puis ouvrir http://localhost:8000. La carte fonctionne sans service externe : zoom, déplacement, navigation au clavier et liens vers les fiches. Le zoom tactile utilise les boutons ; le déplacement est activé une fois agrandi. Les pages restent consultables sans JavaScript.

## Ajouter du contenu

Compléter les entrées dans le JSON, conserver les identifiants et renseigner les relations. Les champs non connus restent nuls ou explicitement à définir. Les classes et les lieux ont des pages propres. Les villes du royaume sont ajoutées par des entrées géographiques avec coordonnées et parent `royaume`. Les classes complémentaires sont définies dans `classSystem.complementaryClasses`, chacune avec un identifiant, un nom et `baseClassIds` pour les rattacher aux classes principales. Les collections futures sont préparées mais leur rendu spécifique devra être ajouté lorsqu’elles seront documentées. Ne pas inventer de lore. Le domaine actuel est conservé dans le sitemap.

Le site public sera remplacé uniquement après fusion de la branche et déploiement par Cloudflare Pages. Les proportions, formes des côtes, emplacements des villes et tracés de l’atlas sont des choix graphiques provisoires.

## Atlas — édition III

La carte est générée en SVG à partir des entrées géographiques : côtes (`path`), villes et sites (`point`, `label`), forêts (`groves`), collines (`hills`), fleuves (`path`), et routes/affluents (`atlas`). Les noms et localisations inventés pour cette édition peuvent être ajustés. La capitale a deux sources proches, de part et d’autre des hauteurs. Les symboles sont vectoriels, sans image externe.

## Manuel de jeu — version 0.1

Les règles, compétences, sorts et tableaux de référence sont dans `donnees/regles.json`. Les caractéristiques et capacités de classe sont dans `donnees/univers.json`. Le générateur produit la page `/regles/` et les fiches de classe à partir de ces données. Les valeurs sont une première proposition à éprouver en campagne.

## Publication unifiée — illustrations originales

Le site contient les 57 fiches, les sept baronnies et le manuel. Les 80 images WebP sont fournies par `public/assets/ARTHESYA_illustrations_site.zip` (archive ajoutée par le propriétaire). `python3 importer-illustrations.py` extrait uniquement les 80 chemins attendus dans `public/assets/illustrations/`. Le script du navigateur sait également lire directement les images de l’archive lorsque les fichiers individuels ne sont pas encore présents ; les SVG restent le dernier secours. L’atlas affiche la carte illustrée par défaut, permet de basculer vers la planche politique et conserve le zoom, le déplacement, le plein écran et les liens cliquables. Les planches illustrées sont artistiques ; les rattachements et les lieux non représentés sur une planche sont documentés dans les fiches et l’atlas vectoriel.

## Classes complémentaires — version 0.2

Les quatre classes principales conservent les niveaux 1 à 5. Seize spécialisations sont définies dans `classSystem.complementaryClasses`, chacune avec sept capacités (niveaux 6 à 12), un rattachement unique, des ressources et une fiche. Les tables de progression et les règles sont mises à jour dans `donnees/regles.json`. L'équilibrage des capacités reste à tester en campagne.

## Spécialisations supérieures — version 0.3

Le personnage choisit sa classe principale aux niveaux 1 à 5, une des quatre spécialisations complémentaires aux niveaux 6 à 12 et une des deux spécialisations supérieures aux niveaux 13 à 15. Les 32 voies finales et leurs 96 capacités figurent dans `classSystem.advancedClasses` ; le rattachement est `parentClassId`. Le générateur produit les 52 fiches et l'arborescence interactive. Le manuel et la fiche imprimable couvrent les 15 niveaux. Les chiffres restent à éprouver en campagne.

## Édition V5 — illustrations et archipel

Les 52 classes disposent de portraits individuels, issus de planches recadrées. Les 61 fiches géographiques utilisent des galeries sans fichier partagé entre lieux, mêlant vues d’ambiance, détails et repères géographiques. Quatre villes et quatre personnages proposés sont ajoutés à Azar Phu Den, avec marqueurs superposés aux deux cartes illustrées. Les nouveaux fichiers sont conservés dans les douze archives `public/assets/illustrations-v5/`. `python3 importer-illustrations.py` vérifie puis installe les images attendues ; le navigateur peut lire directement les archives de secours.

## Atelier des personnages — version 0.4

Les outils `/utilitaires/personnage/` et `/utilitaires/niveau/` utilisent `sources/personnage-moteur.js`, le catalogue `donnees/choix-capacites.json` et les données de l'assistant `donnees/personnage-donnees.json`. Le moteur valide l'historique, les paliers, les prérequis, les paramètres, les sorts et les budgets de compétence. Stockage local, import/export JSON et impression sont prévus. Les effets conditionnels restent à appliquer en jeu. Les capacités alternatives utilisent des familles de mécaniques thématiques ; équilibrage à tester.

## Personnages illustres

La nouvelle encyclopédie `/personnages/` est générée depuis `donnees/personnages-illustres.json` : identité, 20 paragraphes, lieux associés, rumeurs et accroches de campagne. Une planche d'aperçus WebP est incluse ; les originaux individuels `pnj/<id>.webp` peuvent être importés depuis `zz-02-personnages-illustres.zip` dans `public/assets/illustrations-v5/` sans modifier le site. Les portraits définitifs sont optionnels pour le script d'importation.
