#!/usr/bin/env bash
# scripts/start-issue.sh と scripts/wt-setup.sh で作った worktree を、コンテナ・ボリュームごと消す。
#
# 使い方: scripts/wt-rm.sh <issue番号>...
#   ブランチは消さない。
#   未コミットの変更か、push していないコミットがある worktree は消さずに止まる。
set -euo pipefail

die() { echo "エラー: $*" >&2; exit 1; }
info() { echo "==> $*"; }

if [[ $# -eq 0 ]]; then
  echo "使い方: $0 <issue番号>..." >&2
  exit 1
fi
for n in "$@"; do
  [[ "$n" =~ ^[1-9][0-9]*$ ]] || die "issue 番号は正の整数で指定してください: $n"
done

COMMON_DIR="$(git rev-parse --path-format=absolute --git-common-dir)"
MAIN_ROOT="$(dirname "$COMMON_DIR")"
WT_BASE="$(dirname "$MAIN_ROOT")/$(basename "$MAIN_ROOT")-wt"

is_worktree() {
  git -C "$MAIN_ROOT" worktree list --porcelain | grep -qxF "worktree $1"
}

# 途中の issue で止まると一部だけ消えた状態になるため、先に全部を確かめる
for n in "$@"; do
  path="$WT_BASE/issue-$n"
  is_worktree "$path" || die "#$n の worktree がありません: $path"
  [[ "$path" == "$MAIN_ROOT" ]] && die "本体のリポジトリは消せません"

  if [[ -n "$(git -C "$path" status --porcelain)" ]]; then
    die "#$n に未コミットの変更があります: $path"
  fi
  branch="$(git -C "$path" symbolic-ref --quiet --short HEAD || true)"
  if [[ -n "$branch" ]]; then
    upstream="$(git -C "$path" rev-parse --abbrev-ref --symbolic-full-name '@{upstream}' 2>/dev/null || true)"
    if [[ -z "$upstream" ]]; then
      die "#$n のブランチ $branch に上流がありません。push してから実行してください"
    fi
    git -C "$path" fetch --quiet origin "${upstream#origin/}" || die "#$n: $upstream を取得できません"
    ahead="$(git -C "$path" rev-list --count "$upstream..HEAD")"
    [[ "$ahead" -eq 0 ]] || die "#$n のブランチ $branch に push していないコミットが ${ahead} 個あります"
  fi
done

for n in "$@"; do
  echo
  path="$WT_BASE/issue-$n"

  # .env が無いと Compose のプロジェクト名が本体と同じになり、本体のコンテナとボリュームを消してしまう
  if [[ -x "$path/src/vendor/bin/sail" ]] && grep -q '^COMPOSE_PROJECT_NAME=oristory-gen5-wt[0-9]' "$path/src/.env" 2>/dev/null; then
    info "#$n: コンテナとボリュームを消す"
    "$path/scripts/sail" down -v --remove-orphans
  else
    info "#$n: worktree 用の .env か sail が無いので、コンテナの削除は飛ばす"
  fi

  info "#$n: worktree を消す: $path"
  git -C "$MAIN_ROOT" worktree remove "$path"
done

git -C "$MAIN_ROOT" worktree prune
rmdir "$WT_BASE" 2>/dev/null || true

echo
info "完了。ブランチは残してある（消すなら git branch -d <ブランチ名>）"
