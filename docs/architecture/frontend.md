# フロントエンドの構成

以下のパスは `src/` からの相対パス。

React（Inertia.js）。Laravel の React スターターキットの構成を土台にする。データはサーバーからページの props として受け取るので、データを取得する container は持たず、ページコンポーネントがその役割を担う。ページは props とフォームの操作（`useForm`・`router`）を presentational に渡すだけにし、presentational をディレクトリごと仕様として保護する。stories が描画するのは presentational だけにする。

```
resources/
├── css/                                 # [仕様: 画面] グローバル CSS（Tailwind）
└── js/
    ├── app.tsx                          # 実装。Inertia のエントリーポイント
    ├── pages/                           # 実装。Inertia のページ（Inertia::render の名前と対応）
    │   └── <FeatureName>/               # 例: Story/Index.tsx, Character/Show.tsx
    ├── layouts/                         # 実装。ページ共通のレイアウト
    ├── components/
    │   ├── ui/                          # [仕様: 画面] shadcn/ui の基本コンポーネント
    │   └── presentational/              # [仕様: 画面] 共有の presentational（カテゴリ別）
    │       └── <category>/
    │           └── ComponentName/
    │               ├── index.tsx
    │               ├── ComponentName.stories.tsx
    │               └── ComponentName.unit.test.tsx
    ├── features/
    │   └── <featureName>/
    │       ├── presentational/          # [仕様: 画面] props を受け取って描画するだけ
    │       ├── hooks/                   # 実装
    │       ├── browser/                 # 実装。ブラウザ API を呼ぶ副作用関数
    │       └── utils/                   # 実装。純粋関数だけ
    ├── hooks/  lib/  utils/             # 実装。feature をまたいで共有するもの
    ├── types/                           # 実装。手で書く型（props の型は generated/ を使う）
    ├── generated/
    │   └── generated.d.ts               # app/Data から生成した props の型（編集しない）
    ├── stories/                         # [仕様: 画面] デザイントークン
    └── test/
        ├── setup.ts                     # [仕様: テストの設定]
        ├── helpers/                     # [仕様: テストデータ] ページに渡す props の用意、Inertia の router のモックなど
        └── pages/                       # [仕様: 受け入れテスト] ページの結合テスト（<FeatureName>/<Page>.int.test.tsx）
```

- ページの結合テストは `pages/` に置かない。`app.tsx` は `pages/**/*.tsx` をまとめて読み込むので、テストファイルもビルドに入ってしまう
- サーバーが正しい props を返すかは、バックエンドの受け入れテスト（`tests/Feature/` の `assertInertia`）で確かめる。フロントのページの結合テストは、props を渡したときの描画と操作を確かめる

## 仕様の役割の置き場所

| 役割 | 置き場所 |
|---|---|
| 画面 | `**/presentational/`、`resources/js/components/ui/`、`resources/css/`、`resources/js/stories/` |
| API 契約 | `app/Data/`（backend.md を参照）。`resources/js/generated/generated.d.ts` はここから生成するので、仕様として保護しない |
| 受け入れテスト | `**/*.int.test.tsx`（ページの結合テストは `resources/js/test/pages/`） |
| テストデータ | `resources/js/test/helpers/` |
| オラクル | なし |
| テストの設定 | `vite.config.ts`（`test` のブロック。Vite+ は `vitest.config.ts` を勧めていない）、`resources/js/test/setup.ts`、`.storybook/` |

- 作品内ナビの全項目や並び順を、ページの stories と結合テストに書かない。ページを足す issue がすべて同じ仕様のファイルを変えることになり、並行して進められなくなるため。stories には自分のページとダミーの項目を渡し、結合テストは自分のページの項目があり、それだけが今いるページになることを確かめる
- 単体テスト（`*.unit.test.ts(x)`）は純粋関数だけに書く。ファクトリ・DB・API のモックを使うテストは受け入れテストにする
