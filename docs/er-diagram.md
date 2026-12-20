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
    text two_factor_secret "nullable"
    text two_factor_recovery_codes "nullable"
    timestamp two_factor_confirmed_at "nullable"
    string remember_token "nullable"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  passkeys {
    bigint id PK
    bigint user_id FK "on delete cascade"
    string name
    string credential_id UK
    json credential
    timestamp last_used_at "nullable"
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

  users ||--o{ passkeys : "has"
  users |o--o{ sessions : "has"
```

- `sessions.user_id` は外部キー制約を持たない論理的な参照。
- `password_reset_tokens.email` は `users.email` に対応するが、外部キー制約はない。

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
