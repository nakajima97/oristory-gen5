# ER図

`src/database/migrations` の定義をもとにしている。

## アプリケーションテーブル

```mermaid
erDiagram
  users {
    bigint id PK
    string name
    string email UK
    timestamp email_verified_at "nullable"
    string password
    string remember_token "nullable"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  sessions {
    string id PK
    bigint user_id "nullable, index（外部キー制約なし）"
    string ip_address "nullable, 45文字"
    text user_agent "nullable"
    longtext payload
    int last_activity "index"
  }
  password_reset_tokens {
    string email PK
    string token
    timestamp created_at "nullable"
  }
  stories {
    bigint id PK
    char public_id UK "21文字, ascii / ascii_bin"
    bigint user_id FK "users.id, ON DELETE CASCADE"
    string title
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }

  users |o--o{ sessions : "has"
  users ||--o{ stories : "owns"
```

- `sessions.user_id` は外部キー制約を持たない論理的な参照。
- `password_reset_tokens.email` は `users.email` に対応するが、外部キー制約はない。
- `stories` は作品。`(user_id, updated_at)` の複合インデックスがあり、外部キー `user_id` のインデックスを兼ねる。ユーザーを削除すると、その作品も削除される。
- `stories.public_id` は URL とブラウザに渡すデータで作品を指すためのランダムな値。主キーの `id` はサーバーの外に出さない。

## フレームワーク管理テーブル

キャッシュ・キュー用のテーブル。他テーブルとのリレーションはない。

```mermaid
erDiagram
  cache {
    string key PK
    mediumtext value
    bigint expiration "index"
  }
  cache_locks {
    string key PK
    string owner
    bigint expiration "index"
  }
  jobs {
    bigint id PK
    string queue "index"
    longtext payload
    smallint attempts "unsigned"
    int reserved_at "unsigned, nullable"
    int available_at "unsigned"
    int created_at "unsigned"
  }
  job_batches {
    string id PK
    string name
    int total_jobs
    int pending_jobs
    int failed_jobs
    longtext failed_job_ids
    mediumtext options "nullable"
    int cancelled_at "nullable"
    int created_at
    int finished_at "nullable"
  }
  failed_jobs {
    bigint id PK
    string uuid UK
    string connection
    string queue
    longtext payload
    longtext exception
    timestamp failed_at "default CURRENT_TIMESTAMP"
  }
```

- `failed_jobs` には `(connection, queue, failed_at)` の複合インデックスがある。
