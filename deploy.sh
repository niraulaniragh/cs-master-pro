#!/bin/bash
# deploy.sh - Checks the site, makes the public notes pages, updates the cache version,
# commits and pushes to GitHub.
set -euo pipefail
cd "$(dirname "$0")"

# 1. Refuse to deploy JavaScript with syntax errors.
#    One stray line can stop a whole section of the site from loading.
if command -v node >/dev/null 2>&1; then
    failed=0
    while IFS= read -r -d '' f; do
        if ! out=$(node --check "$f" 2>&1); then
            echo "❌ Syntax error in $f:"
            echo "$out" | head -6
            failed=1
        fi
    done < <(find . -name '*.js' -not -path './.git/*' -print0)
    if [ "$failed" -ne 0 ]; then
        echo "Fix the errors above, then run ./deploy.sh again. Nothing was committed or pushed."
        exit 1
    fi
    echo "✔ JavaScript syntax check passed"
    # The public pages of the notes (/notes/...) and the sitemap, from the notes as they are now
    node scripts/build-notes.js
else
    echo "⚠️  node not found - skipping the JavaScript syntax check, and the public notes pages stay as they are"
fi

# 2. Generate timestamp version (YYYYMMDDHHmmss)
VERSION=$(date +%Y%m%d%H%M%S)
echo "📦 Deploying with version: $VERSION"

# Update ?v=<digits> cache-busting versions. "[?]" is a literal "?" and at least
# one digit is required, so nothing else in the page can be rewritten.
# arena/ is Byte Arena's own page; its sw.js keeps a copy of the game for playing offline.
# (sed -i works differently on Mac and Linux; with a suffix it works on both)
for page in index.html arena/index.html; do
    sed -i.old -e "s/[?]v=[0-9][0-9]*/?v=$VERSION/g" -e "s/APP_VERSION = '[0-9]*'/APP_VERSION = '$VERSION'/g" "$page"
done
sed -i.old "s/^const VERSION = '[0-9]*'/const VERSION = '$VERSION'/" arena/sw.js
rm -f index.html.old arena/index.html.old arena/sw.js.old

# 3. Make sure the page header survived before committing
for page in index.html arena/index.html; do
    if grep -q 'http-equiv=[0-9]' "$page" || ! grep -q "APP_VERSION = '$VERSION'" "$page"; then
        echo "❌ $page looks damaged - aborting before commit."
        exit 1
    fi
done

# Stage and commit. An optional argument is added as the commit description:
#   ./deploy.sh "What changed in this deploy"
git add .
commit_args=(-m "Deploy: $VERSION")
if [ "$#" -gt 0 ] && [ -n "$1" ]; then
    commit_args+=(-m "$1")
fi
git commit "${commit_args[@]}"

# Push
git push origin main

echo "✅ Deployed! Version $VERSION is now live."
echo "🌐 Site: https://csmasterpro.lol/"
