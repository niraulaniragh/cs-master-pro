#!/bin/bash
# deploy.sh - Checks the site, updates the cache version, commits and pushes to GitHub.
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
else
    echo "⚠️  node not found - skipping the JavaScript syntax check"
fi

# 2. Generate timestamp version (YYYYMMDDHHmmss)
VERSION=$(date +%Y%m%d%H%M%S)
echo "📦 Deploying with version: $VERSION"

# Update ?v=<digits> cache-busting versions. "[?]" is a literal "?" and at least
# one digit is required, so nothing else in the page can be rewritten.
sed -i '' "s/[?]v=[0-9][0-9]*/?v=$VERSION/g" index.html

# Update the APP_VERSION variable
sed -i '' "s/APP_VERSION = '[0-9]*'/APP_VERSION = '$VERSION'/g" index.html

# 3. Make sure the page header survived before committing
if grep -q 'http-equiv=[0-9]' index.html; then
    echo "❌ index.html meta tags look damaged - aborting before commit."
    exit 1
fi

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
echo "🌐 Site: https://niraulaniragh.github.io/cs-master-pro/"
