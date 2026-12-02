#!/usr/bin/env bash
# Sube el progreso a GitHub y despliega en Cloudflare Pages. Requiere variables de entorno (ver README).
set -euo pipefail
REPO="${REPO_NAME:-aurelion-trece-estrellas}"
: "${GITHUB_TOKEN:?Falta GITHUB_TOKEN}"
USER_LOGIN=$(curl -s -H "Authorization: Bearer $GITHUB_TOKEN" https://api.github.com/user | python3 -c "import sys,json;print(json.load(sys.stdin)['login'])")
curl -s -o /dev/null -H "Authorization: Bearer $GITHUB_TOKEN" -H "Accept: application/vnd.github+json" \
  -d "{\"name\":\"$REPO\",\"description\":\"AURELION - RPG isekai chibi anime\",\"private\":false}" https://api.github.com/user/repos || true
git add -A && (git commit -m "${1:-Progreso del juego}" || true)
git branch -M main
git remote remove origin 2>/dev/null || true
git remote add origin "https://x-access-token:${GITHUB_TOKEN}@github.com/${USER_LOGIN}/${REPO}.git"
git push -u origin main
npm ci && npm run build
if [ -n "${CLOUDFLARE_API_TOKEN:-}" ]; then npx wrangler pages deploy dist --project-name "$REPO" --branch main; else echo "Sin CLOUDFLARE_API_TOKEN: omito despliegue."; fi
