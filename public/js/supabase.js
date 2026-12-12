// Bibliothèque servie par le site (version figée), plus par esm.sh : voir public/vendor/LISEZMOI.md
import { createClient } from "/public/vendor/supabase-js-2.120.0.js";

// config.js (script sync non-module) s'exécute avant tous les modules → window.__ENV__ est disponible
const env = window.__ENV__ || {};
export const supabase = createClient(
  env.SUPABASE_URL || "",
  env.SUPABASE_ANON_KEY || ""
);
