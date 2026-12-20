# 技術スタック
## バックエンド
- PHP 8.3
- Laravel 13
- 認証: Laravel 組み込みの認証（Fortify。React スターターキットのもの）
- テスト: Pest
- 静的解析・整形: Larastan（PHPStan）、Pint、deptrac（層の依存の検査）

## フロント
- Inertia.js（SSR は使わない）
- React
- TypeScript
- Tailwind CSS、shadcn/ui
- ビルド・ツールチェーン: Vite+（`vp`。React スターターキットのもの）
- テスト: Vitest（`vp test`）、Storybook
- lint: Oxlint（`vp check`）
- 整形: Oxfmt（`vp check`）
- Node.js 26（mise で指定。`mise.toml`）
- パッケージマネージャー: pnpm（mise で指定。`mise.toml`）

## その他
- MySQL 8.0
- ローカルの開発環境: Laravel Sail（Docker）
- アプリのコードは `src/` に置く
