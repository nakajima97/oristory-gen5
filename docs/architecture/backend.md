# バックエンドの構成

以下のパスは `src/` からの相対パス。

```
.
├── app/
│   ├── Console/
│   │   └── Commands/           # Artisan コマンド
│   ├── Data/                   # ページの props・フォーム入力の形（laravel-data）。TS の型の生成元
│   │   └── FeatureName/        # 例: Post/, User/
│   ├── Exceptions/             # ドメイン固有の例外
│   │   └── FeatureName/        # 例: Post/, User/ など機能ごとに分類
│   ├── Http/
│   │   ├── Controllers/        # HTTP オーケストレーションのみ担当（Inertia::render を返す）
│   │   ├── Middleware/         # ミドルウェア
│   │   └── Requests/           # フォームバリデーション・認可（FormRequest）
│   │       └── FeatureName/    # 例: Post/, User/
│   ├── Models/                 # Eloquent モデル（DBテーブルの操作を定義）
│   ├── Policies/               # 認可（作品の持ち主かどうかの確認を集約。FormRequest の authorize や Controller から呼ぶ）
│   ├── Providers/              # サービスプロバイダ
│   ├── Services/               # 複数 UseCase で再利用するロジック（パーサ・外部入力解析等）
│   └── UseCases/               # ビジネスロジック（1アクション1クラス）
│       └── FeatureName/        # 例: Post/, User/
│           ├── StoreAction.php
│           ├── UpdateAction.php
│           └── DestroyAction.php
├── routes/
│   └── web.php                 # ルート定義（Inertia.js のページコンポーネントと対応）
├── resources/
│   ├── js/                     # フロントエンド（React + Inertia.js）
│   │   └── generated/
│   │       └── generated.d.ts  # [仕様: API 契約] app/Data から生成した TS の型（php artisan typescript:transform で生成。編集しない）
│   └── views/
│       └── app.blade.php       # Inertia.js エントリーポイント
├── database/
│   ├── migrations/             # [仕様: DB] マイグレーション（make:migration で作り手で書く。本番に出したものは書き換えず、新しい migration を足す）
│   ├── seeders/                # シーダー
│   └── factories/              # ファクトリ
└── tests/
    ├── Feature/                # [仕様: 受け入れテスト] HTTP リクエストから通しで確かめる。DB を使う
    │   └── FeatureName/        # 例: Post/, User/（UseCases と同じ分け方）
    ├── Unit/                   # 単体テスト（純粋関数だけ）。アプリを起動しないので DB は使えない
    └── TestCase.php
```
