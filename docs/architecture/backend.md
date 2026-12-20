# バックエンドの構成

以下のパスは `src/` からの相対パス。

Presentation / Application / Domain / Infrastructure の 4 層に分ける。層どうしの依存は [deptrac](#依存のルールdeptrac) で検査し、違反があると CI が落ちる。

## ディレクトリ

```
.
├── app/
│   ├── Http/                       # Presentation
│   │   ├── Controllers/            # FormRequest から Input を作り、UseCase を呼び、Inertia::render かリダイレクトを返す
│   │   ├── Middleware/
│   │   └── Requests/               # バリデーションと、Input への変換（toInput()）
│   │       └── FeatureName/        # 例: Settings/, Story/
│   ├── Data/                       # Presentation。ページの props の形（laravel-data）。TS の型の生成元
│   │   └── FeatureName/
│   ├── Concerns/                   # Presentation。FormRequest と Fortify の Actions が共有するバリデーションルール
│   ├── Console/                    # Presentation。Artisan コマンド
│   ├── Application/                # Application
│   │   ├── Shared/                 # 層をまたぐポート（TransactionExecutor など）
│   │   └── FeatureName/            # 例: User/, Story/
│   │       ├── UpdateProfileUseCase.php      # interface。Controller はこれに依存する
│   │       ├── UpdateProfileInteractor.php   # UseCase の実装
│   │       ├── UpdateProfileInput.php        # 入力（readonly class）
│   │       └── UpdateProfileOutput.php       # 出力が要るときだけ作る（readonly class）
│   ├── Domain/                     # Domain。フレームワークに依存しない素の PHP
│   │   └── FeatureName/
│   │       ├── User.php            # Entity（readonly class）
│   │       ├── UserId.php          # ID などの Value Object
│   │       ├── UserRepository.php  # Repository の interface
│   │       ├── *Policy.php         # 認可などのルール（例: 作品の持ち主かどうか）
│   │       └── *Exception.php      # ドメインの例外
│   ├── Infrastructure/             # Infrastructure
│   │   ├── Shared/                 # Application/Shared のポートの実装
│   │   └── FeatureName/
│   │       ├── EloquentUserRepository.php    # Repository の実装。Eloquent Model と Entity を変換する
│   │       └── *QueryService.php             # 一覧など読み取り専用の取得。Entity を経由せず Output を返す
│   ├── Models/                     # Infrastructure。Eloquent モデル
│   ├── Providers/                  # 層の外（組み立て）。interface と実装の結びつけは AppServiceProvider の $bindings に書く
│   └── Actions/Fortify/            # 層の外（組み立て）。スターターキットの Fortify の Actions
├── bootstrap/
│   └── app.php                     # ドメインの例外から HTTP ステータスへの対応づけ（withExceptions）
├── deptrac.yaml                    # 層の依存ルール
├── routes/
│   └── web.php                     # ルート定義（Inertia.js のページコンポーネントと対応）
├── resources/
│   ├── js/                         # フロントエンド（React + Inertia.js）
│   │   └── generated/
│   │       └── generated.d.ts      # [仕様: API 契約] app/Data から生成した TS の型（php artisan typescript:transform で生成。編集しない）
│   └── views/
│       └── app.blade.php           # Inertia.js エントリーポイント
├── database/
│   ├── migrations/                 # [仕様: DB] マイグレーション（make:migration で作り手で書く。本番に出したものは書き換えず、新しい migration を足す）
│   ├── seeders/
│   └── factories/
└── tests/
    ├── Feature/                    # [仕様: 受け入れテスト] HTTP リクエストから通しで確かめる。DB を使う
    │   └── FeatureName/
    ├── Unit/                       # 単体テスト（純粋関数と Domain）。アプリを起動しないので DB は使えない
    │   └── Domain/FeatureName/
    └── TestCase.php
```

- `app/Http` と `app/Models` は Laravel の決まった場所（ミドルウェアの登録、`config/auth.php`、ファクトリ、受け入れテスト）から参照されるので、ディレクトリは動かさず、deptrac でそれぞれ Presentation と Infrastructure に入れる

## 層の責務

| 層 | 置くもの | やること | やらないこと |
|---|---|---|---|
| Presentation | Controller、FormRequest、Middleware、Data | HTTP の受け付け、バリデーション、Input への変換、Output から props（Data）への変換、セッション・認証状態の操作 | Eloquent Model・Repository・Domain を直接使う |
| Application | UseCase、Interactor、Input、Output、ポートの interface | Repository や Policy、Entity を組み合わせて 1 つの操作を実行する。トランザクションの境界を決める | ビジネスルールを書く（Domain に置く）。フレームワークのクラスを使う |
| Domain | Entity、Value Object、Repository の interface、Policy、例外 | ビジネスルール（状態の変え方・不変条件・認可） | フレームワーク・ライブラリのクラスを使う |
| Infrastructure | Repository・QueryService・ポートの実装、Eloquent Model | DB などの技術的な詳細。Model と Entity の変換 | ビジネスルールを書く |

- 1 アクションを 1 つの UseCase にする（例: `UpdateProfileUseCase`、`DeleteAccountUseCase`）
- Controller は UseCase の interface に依存する。Interactor を直接使わない
- Input・Output・Entity・Value Object は `readonly class` で書く（PHP 8.3 なので Property Hooks や `private(set)` は使えない）。状態を変えるメソッドは、新しいインスタンスを返す
- 認可は Domain の Policy に書き、Interactor から呼ぶ。違反したらドメインの例外を投げ、HTTP ステータスへの対応づけは `bootstrap/app.php` でする
- 一覧画面など読み取りだけの処理は、Entity を組み立てずに Infrastructure の QueryService から Output を返してよい（interface は Application に置く）
- 雛形: `ProfileController` の `update` と `destroy`（`app/Application/User/`、`app/Domain/User/`、`app/Infrastructure/User/`）

## 依存のルール（deptrac）

`deptrac.yaml` で、`app/` の全クラスと、依存先のライブラリを層に分けている。

| 層 | 依存してよい層 |
|---|---|
| Presentation | Application、Framework、External |
| Application | Domain |
| Domain | なし（PHP の組み込みクラスだけ） |
| Infrastructure | Application、Domain、Eloquent、Framework、External |
| Bootstrap（Providers、Actions） | すべて |

ライブラリの層:

- Eloquent: `Illuminate\Database\*`
- Framework: `Illuminate\*`（Database 以外）、`Laravel\*`、`Inertia\*`、`Spatie\*`、`Symfony\*`
- External: それ以外の名前空間（Carbon、`Database\Factories` など）

`--fail-on-uncovered` を付けて実行するので、どの層にも入らないクラス（例: `app/` 直下に新しく作った名前空間）に依存すると落ちる。新しい名前空間を作ったら、`deptrac.yaml` のどの層に入れるかを決める。

```bash
cd src && php vendor/bin/deptrac analyse --config-file=deptrac.yaml --fail-on-uncovered
```

deptrac が確かめるのはクラスの依存の向きだけで、Interactor にビジネスルールを書いても検出しない。
