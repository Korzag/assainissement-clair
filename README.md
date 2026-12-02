# La Marge civique

Blog politique statique. Cloudflare Pages peut continuer à servir le dossier `public/` avec la configuration existante.

## Publier une chronique

Dupliquer un fichier JSON dans `chroniques/`. Son nom détermine l’adresse de l’article. Renseigner le titre, la date (AAAA-MM-JJ), la rubrique, le chapeau, un extrait du texte et les paragraphes. La chronique la plus récente passe à la une.

Lancer `python3 construire.py` puis enregistrer les changements de `chroniques/` et `public/` dans Git. Pour retirer ou renommer un article, supprimer aussi son ancien dossier dans `public/chroniques/`.

Pour lire la version locale, lancer `python3 -m http.server --directory public`. Le domaine du sitemap se règle dans `construire.py` et dans `public/robots.txt`.
