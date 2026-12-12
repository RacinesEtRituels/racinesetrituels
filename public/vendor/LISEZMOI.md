# Bibliothèques servies par le site

`supabase-js-2.120.0.js` : @supabase/supabase-js 2.120.0 en un seul fichier (ES module, navigateur).
Avant, la page chargeait `https://esm.sh/@supabase/supabase-js@2` : site tiers, version non figée.

Pour changer de version, dans un dossier temporaire hors du dépôt (pour ne pas toucher package.json) :

    mkdir /tmp/sb && cd /tmp/sb && npm init -y && npm i @supabase/supabase-js@X.Y.Z esbuild
    echo "export { createClient } from '@supabase/supabase-js';" > entry.mjs
    npx esbuild entry.mjs --bundle --format=esm --platform=browser --target=es2020 --minify --legal-comments=eof --outfile=supabase-js-X.Y.Z.js

puis copier le fichier dans `public/vendor/`, changer le nom importé dans `public/js/supabase.js` (nouveau nom = cache navigateur à jour).
