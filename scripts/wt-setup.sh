#!/usr/bin/env bash
# scripts/start-issue.sh が worktree を新しく作ったときだけ、worktree の中で次の形で呼ぶ:
#   scripts/wt-setup.sh <issue番号> <worktreeのパス>
# worktree ごとに Compose のプロジェクト名を変え、コンテナ・ネットワーク・MySQL のボリュームを丸ごと分ける。
set -euo pipefail

ISSUE_NUM="$1"
WORKTREE_PATH="$(cd "$2" && pwd)"

PHP_COMPOSER_IMAGE="laravelsail/php83-composer:latest"
PROJECT_PREFIX="oristory-gen5-wt"

die() { echo "エラー: $*" >&2; exit 1; }
info() { echo "==> $*"; }

COMMON_DIR="$(git -C "$WORKTREE_PATH" rev-parse --path-format=absolute --git-common-dir)"
MAIN_ROOT="$(dirname "$COMMON_DIR")"
MAIN_ENV="$MAIN_ROOT/src/.env"
WT_SRC="$WORKTREE_PATH/src"
WT_ENV="$WT_SRC/.env"

[[ -f "$MAIN_ENV" ]] || die "$MAIN_ENV がありません。先に本体で .env を作ってください"
[[ -e "$WT_ENV" ]] && die "$WT_ENV がもうあります"
for cmd in docker pnpm; do
  command -v "$cmd" >/dev/null || die "$cmd が見つかりません"
done

# オフセットは他の worktree の .env にある COMPOSE_PROJECT_NAME から空き番号を探して決める。
# issue 番号から計算すると #5 と #105 のように衝突しうるため。
used_offsets() {
  git -C "$MAIN_ROOT" worktree list --porcelain | sed -n 's/^worktree //p' | while read -r wt; do
    [[ "$wt" == "$WORKTREE_PATH" ]] && continue
    [[ -f "$wt/src/.env" ]] || continue
    sed -n "s/^COMPOSE_PROJECT_NAME=${PROJECT_PREFIX}\([0-9][0-9]*\)\$/\1/p" "$wt/src/.env"
  done
}

USED="$(used_offsets)"
OFFSET=1
while grep -qx "$OFFSET" <<<"$USED"; do
  OFFSET=$((OFFSET + 1))
done

COMPOSE_PROJECT_NAME="${PROJECT_PREFIX}${OFFSET}"
APP_PORT=$((8000 + OFFSET))
VITE_PORT=$((5173 + OFFSET))
FORWARD_DB_PORT=$((3306 + OFFSET))

set_env() {
  local key="$1" value="$2"
  if grep -q "^${key}=" "$WT_ENV"; then
    sed -i "s|^${key}=.*|${key}=${value}|" "$WT_ENV"
  else
    printf '%s=%s\n' "$key" "$value" >>"$WT_ENV"
  fi
}

info "#${ISSUE_NUM}: .env を作る（オフセット ${OFFSET}）"
cp "$MAIN_ENV" "$WT_ENV"
set_env COMPOSE_PROJECT_NAME "$COMPOSE_PROJECT_NAME"
set_env APP_PORT "$APP_PORT"
set_env APP_URL "http://localhost:${APP_PORT}"
set_env VITE_PORT "$VITE_PORT"
set_env FORWARD_DB_PORT "$FORWARD_DB_PORT"

# vendor/bin/sail は composer install の後でないと存在しないので、使い捨てのコンテナで入れる
info "composer install"
docker run --rm \
  -u "$(id -u):$(id -g)" \
  -v "$WT_SRC:/var/www/html" \
  -w /var/www/html \
  "$PHP_COMPOSER_IMAGE" \
  composer install --ignore-platform-reqs --no-interaction

info "pnpm install"
(cd "$WT_SRC" && pnpm install --frozen-lockfile)

cat <<EOF

#${ISSUE_NUM} の worktree を用意した: ${WORKTREE_PATH}
  Compose プロジェクト: ${COMPOSE_PROJECT_NAME}
  アプリ:   http://localhost:${APP_PORT}
  Vite:     ${VITE_PORT}
  MySQL:    127.0.0.1:${FORWARD_DB_PORT}

起動:
  scripts/sail up -d
  scripts/sail artisan migrate
  scripts/sail pnpm dev

片付け（worktree を消す前に）:
  scripts/sail down -v
EOF
