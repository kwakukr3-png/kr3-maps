#!/bin/sh
# Build Kr3 Maps and publish it to GitHub Pages (the gh-pages branch).
# Run from the project folder: sh scripts/deploy-pages.sh
set -e

REPO_URL=$(git remote get-url origin)
REPO_PATH=$(printf '%s' "$REPO_URL" | sed -E 's#^.*github\.com[:/]##; s#\.git$##')
REPO_NAME=$(basename "$REPO_PATH")

BASE_PATH="/$REPO_NAME/" \
VITE_APP_CREDIT_URL="Kr3 Maps" \
VITE_UPDATES_URL="updates.json" \
VITE_VIDEO_GUIDE_URL="" \
VITE_ADS_SIDEBAR_ENABLED="false" \
VITE_REPO_URL="https://github.com/$REPO_PATH" \
VITE_REPO_API_URL="https://api.github.com/repos/$REPO_PATH" \
  npx vite build

# GitHub Pages: serve files as they are, no Jekyll processing.
touch dist/.nojekyll

cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "🚀 deploy: publish kr3 maps"
git push -q -f "$REPO_URL" gh-pages
rm -rf .git
echo "Published: https://$(dirname "$REPO_PATH").github.io/$REPO_NAME/"
