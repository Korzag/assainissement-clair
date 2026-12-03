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

## Publication unifiée

Le site inclut les sept baronnies, 57 fiches géographiques, le manuel de jeu et un atlas interactif grand format avec frontières politiques, noms des mers et zoom jusqu'à 8x. Les 80 fichiers WebP originaux préparés pour le site restent à importer dans public/assets/illustrations/. Les cartes et galeries affichent des visuels vectoriels temporaires générés localement ; lorsqu'un WebP correspondant existe, il est affiché automatiquement. Pour importer les illustrations, décompresser l'archive ARTHESYA_illustrations_site.zip et copier le dossier public/assets/illustrations dans le dépôt en conservant ses chemins. Le générateur préserve ce dossier.
