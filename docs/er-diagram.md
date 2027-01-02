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
  themes {
    bigint id PK
    bigint story_id FK,UK "stories.id, ON DELETE CASCADE"
    string summary "nullable"
    text description "nullable"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  eras {
    bigint id PK
    bigint story_id FK,UK "stories.id, ON DELETE CASCADE"
    text description "nullable"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  locations {
    bigint id PK
    char public_id UK "21文字, ascii / ascii_bin"
    bigint story_id FK "stories.id, ON DELETE CASCADE"
    string name
    text description "nullable"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  motifs {
    bigint id PK
    char public_id UK "21文字, ascii / ascii_bin"
    bigint story_id FK "stories.id, ON DELETE CASCADE"
    string name
    text description "nullable"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  characters {
    bigint id PK
    char public_id UK "21文字, ascii / ascii_bin"
    bigint story_id FK "stories.id, ON DELETE CASCADE"
    string name
    text age_and_appearance "nullable"
    text personality "nullable"
    text goal "nullable"
    text motivation "nullable"
    text flaw "nullable"
    text secret "nullable"
    text backstory "nullable"
    text speech_style "nullable"
    text memo "nullable"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  terms {
    bigint id PK
    char public_id UK "21文字, ascii / ascii_bin"
    bigint story_id FK "stories.id, ON DELETE CASCADE"
    string name
    string reading "nullable"
    text description "nullable"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  references {
    bigint id PK
    char public_id UK "21文字, ascii / ascii_bin"
    bigint story_id FK "stories.id, ON DELETE CASCADE"
    string title
    string author "nullable"
    text source "nullable"
    text memo "nullable"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  lines {
    bigint id PK
    char public_id UK "21文字, ascii / ascii_bin"
    bigint story_id FK "stories.id, ON DELETE CASCADE"
    string summary
    text detail "nullable"
    int sort_order "unsigned"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  sequences {
    bigint id PK
    char public_id UK "21文字, ascii / ascii_bin"
    bigint story_id FK "line_id と組で lines を参照"
    bigint line_id FK "(line_id, story_id) → lines (id, story_id), ON DELETE CASCADE"
    string summary
    text detail "nullable"
    int sort_order "unsigned"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  scenes {
    bigint id PK
    char public_id UK "21文字, ascii / ascii_bin"
    bigint story_id FK "stories.id, ON DELETE CASCADE。sequence_id と組で sequences も参照"
    bigint sequence_id FK "(sequence_id, story_id) → sequences (id, story_id), ON DELETE CASCADE"
    string summary
    text detail "nullable"
    int sort_order "unsigned"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  presence_changes {
    bigint id PK
    char public_id UK "21文字, ascii / ascii_bin"
    bigint story_id FK "character_id・line_id・sequence_id・scene_id とそれぞれ組で参照"
    bigint character_id FK "(character_id, story_id) → characters (id, story_id), ON DELETE CASCADE"
    bigint line_id FK "nullable, (line_id, story_id) → lines (id, story_id), ON DELETE CASCADE"
    bigint sequence_id FK "nullable, (sequence_id, story_id) → sequences (id, story_id), ON DELETE CASCADE"
    bigint scene_id FK "nullable, (scene_id, story_id) → scenes (id, story_id), ON DELETE CASCADE"
    enum type "entrance / exit"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }
  relationship_changes {
    bigint id PK
    char public_id UK "21文字, ascii / ascii_bin"
    bigint story_id FK "人物・ライン・シークエンス・シーンの ID とそれぞれ組で参照"
    bigint source_character_id FK "(source_character_id, story_id) → characters (id, story_id), ON DELETE CASCADE"
    bigint target_character_id FK "(target_character_id, story_id) → characters (id, story_id), ON DELETE CASCADE"
    bigint line_id FK "nullable, (line_id, story_id) → lines (id, story_id), ON DELETE CASCADE"
    bigint sequence_id FK "nullable, (sequence_id, story_id) → sequences (id, story_id), ON DELETE CASCADE"
    bigint scene_id FK "nullable, (scene_id, story_id) → scenes (id, story_id), ON DELETE CASCADE"
    string label "nullable, null なら関係の終わり"
    timestamp created_at "nullable"
    timestamp updated_at "nullable"
  }

  users |o--o{ sessions : "has"
  users ||--o{ stories : "owns"
  stories ||--o| themes : "has"
  stories ||--o| eras : "has"
  stories ||--o{ locations : "has"
  stories ||--o{ motifs : "has"
  stories ||--o{ characters : "has"
  stories ||--o{ terms : "has"
  stories ||--o{ references : "has"
  stories ||--o{ lines : "has"
  stories ||--o{ scenes : "has"
  lines ||--o{ sequences : "has"
  sequences ||--o{ scenes : "has"
  characters ||--o{ presence_changes : "enters / exits"
  lines |o--o{ presence_changes : "at"
  sequences |o--o{ presence_changes : "at"
  scenes |o--o{ presence_changes : "at"
  characters ||--o{ relationship_changes : "source of"
  characters ||--o{ relationship_changes : "target of"
  lines |o--o{ relationship_changes : "at"
  sequences |o--o{ relationship_changes : "at"
  scenes |o--o{ relationship_changes : "at"
```

- `sessions.user_id` は外部キー制約を持たない論理的な参照。
- `password_reset_tokens.email` は `users.email` に対応するが、外部キー制約はない。
- `stories` は作品。`(user_id, updated_at)` の複合インデックスがあり、外部キー `user_id` のインデックスを兼ねる。ユーザーを削除すると、その作品も削除される。
- `stories.public_id` は URL とブラウザに渡すデータで作品を指すためのランダムな値。主キーの `id` はサーバーの外に出さない。
- `themes` は作品のテーマ。`summary` は一言でのまとめ、`description` は詳しい説明で、未記入の項目は `null`。`story_id` のユニーク制約で、1 作品に最大 1 行になる。作品を削除すると、そのテーマも削除される。
- `eras` は作品の時代背景。`description` は説明で、未記入なら `null`。`story_id` のユニーク制約で、1 作品に最大 1 行になる。作品を削除すると、その時代背景も削除される。
- `locations` は作品の舞台で、1 作品に複数の行を持てる。`name` は名前、`description` は説明で、説明が未記入なら `null`。同じ作品に同じ名前の舞台があってもよい。`public_id` は `stories.public_id` と同じく、URL とブラウザに渡すデータで舞台を指すためのランダムな値。作品を削除すると、その舞台も削除される。
- `motifs` は作品のモチーフで、1 作品に複数の行を持てる。`name` は名前、`description` は説明で、説明が未記入なら `null`。同じ作品に同じ名前のモチーフがあってもよい。`public_id` は `stories.public_id` と同じく、URL とブラウザに渡すデータでモチーフを指すためのランダムな値。作品を削除すると、そのモチーフも削除される。
- `characters` は作品の登場人物で、1 作品に複数の行を持てる。`name` は名前で、ほかの 9 項目（`age_and_appearance` 〜 `memo`）は未記入なら `null`。同じ作品に同じ名前の登場人物がいてもよい。`public_id` は `stories.public_id` と同じく、URL とブラウザに渡すデータで登場人物を指すためのランダムな値。作品を削除すると、その登場人物も削除される。
- `terms` は作品の用語で、1 作品に複数の行を持てる。`name` は名前、`reading` は読み、`description` は説明で、読みと説明は未記入なら `null`。同じ作品に同じ名前の用語があってもよい。`public_id` は `stories.public_id` と同じく、URL とブラウザに渡すデータで用語を指すためのランダムな値。作品を削除すると、その用語も削除される。
- `references` は作品の参考文献で、1 作品に複数の行を持てる。`title` はタイトル、`author` は著者、`source` は出典（出版社・掲載紙・日付・ページ・URL など、資料を見つけ直すための情報）、`memo` はメモで、タイトル以外は未記入なら `null`。同じ作品に同じタイトルの参考文献があってもよい。`public_id` は `stories.public_id` と同じく、URL とブラウザに渡すデータで参考文献を指すためのランダムな値。作品を削除すると、その参考文献も削除される。`references` は MySQL の予約語なので、手書きの SQL ではバッククォートで囲む。
- `lines`・`sequences`・`scenes` は作品の構成（ライン・シークエンス・シーン）。シークエンスは必ず 1 つのラインに、シーンは必ず 1 つのシークエンスに属する。`summary` は概要、`detail` は詳細で、詳細が未記入なら `null`。同じ概要のものがあってもよい。`public_id` は `stories.public_id` と同じく、ブラウザに渡すデータで指すためのランダムな値。作品・ライン・シークエンスを削除すると、その中のものも削除される。
- `lines`・`sequences`・`scenes` の `sort_order` は、同じ親の中での時系列の順番。並べ替えの途中で番号が重なるので、ユニーク制約は付けない。インデックスは `lines (story_id, sort_order)`・`sequences (line_id, sort_order)`・`scenes (sequence_id, sort_order)`。
- `sequences` と `scenes` は、親の `id` と `story_id` を組で参照するので、別の作品の親にはつなげられない。参照される側の `lines` と `sequences` には `(id, story_id)` のユニーク制約がある。`characters` と `scenes` にも、`presence_changes` と `relationship_changes` から参照するための同じ制約がある。`lines` は MySQL の予約語なので、手書きの SQL ではバッククォートで囲む。
- `presence_changes` は登場人物の登場（`entrance`）と退場（`exit`）の記録。記録した位置は `line_id`・`sequence_id`・`scene_id` のどれか 1 つで表し、すべて `null` なら物語の始まり。人物・ライン・シークエンス・シーン・作品を削除すると、その記録も削除される。並び順は持たず、適用する順番は構成の `sort_order` から求める。
- `presence_changes` は、1 つの位置に 1 人の記録を 1 つだけ持つ。`(character_id, line_id)`・`(character_id, sequence_id)`・`(character_id, scene_id)` のユニーク制約で防ぐが、物語の始まりの重複と、位置が 2 つ以上入ることは DB では防げないので、アプリで防ぐ。
- `relationship_changes` は登場人物どうしの関係の変化の記録。`source_character_id` から `target_character_id` への関係が、その位置から `label` になることを表し、`label` が `null` ならその位置で終わることを表す。位置の表し方・連動する削除・適用する順番は `presence_changes` と同じ。人物の登場・退場とは結びつけない。
- `relationship_changes` は、1 つの位置に、同じ向きの記録を 1 つだけ持つ。`(source_character_id, target_character_id)` と `line_id`・`sequence_id`・`scene_id` それぞれとのユニーク制約で防ぐが、物語の始まりの重複、位置が 2 つ以上入ること、関係元と関係先が同じ人物になることは DB では防げないので、アプリで防ぐ。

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
