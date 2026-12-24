#!/usr/bin/env bash
# @fileoverview Stops a deploy whose code is not on GitHub. The code viewer
# links to the commit the site was built from, so that commit has to be there,
# and the build has to match it.
#
# Usage: check-deployable.sh [COMMIT]   (from inside the repository)
# With COMMIT, it also stops if that is no longer the commit checked out.

set -euo pipefail

if [ $# -gt 0 ] && [ "$(git rev-parse HEAD)" != "$1" ]; then
  echo "check-deployable: the code changed during the deploy; start again" >&2
  exit 1
fi

changes=$(git status --porcelain --untracked-files=normal)
if [ -n "$changes" ]; then
  echo "check-deployable: commit or remove these files first:" >&2
  echo "$changes" >&2
  exit 1
fi

# --prune, or a branch deleted on GitHub would still seem to hold the commit
git fetch --quiet --prune origin

if [ -z "$(git branch --remotes --contains HEAD --list 'origin/*')" ]; then
  echo "check-deployable: this commit is not on GitHub; push it first" >&2
  exit 1
fi
