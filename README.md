# Google Calendar ↔ Notion 同期ツール

Google Calendar のイベントを Notion データベースに自動同期する Google Apps Script (GAS) プロジェクトです。

## 機能

- カレンダーのイベント新規作成 → Notion にページを自動作成
- カレンダーのイベント更新 → Notion ページを自動更新
- カレンダーのイベント削除 → Notion ページを自動アーカイブ
- Notion ページの URL をカレンダーイベントの説明欄に自動挿入
- 5分間隔のタイムポーリングによる定期同期

## 技術スタック

| 用途 | ツール |
|------|--------|
| 実行環境 | Google Apps Script |
| 言語 | TypeScript |
| バンドラー | esbuild + esbuild-gas-plugin |
| デプロイ | clasp |
| テスト | Vitest |
| Lint | ESLint (flat config) + typescript-eslint |
| フォーマット | Prettier |
| Git フック | Husky + lint-staged |

## ディレクトリ構成

```
src/
├── main.ts                  # GAS エントリーポイント
├── calendar/
│   ├── CalendarClient.ts    # カレンダークライアントのファクトリ
│   ├── types/
│   │   └── ICalendarClient.ts
│   └── methods/             # 各メソッドの実装 + テスト
├── notion/
│   ├── NotionClient.ts      # Notion クライアントのファクトリ
│   ├── types/
│   │   └── INotionClient.ts
│   └── methods/             # 各メソッドの実装 + テスト
├── sync/
│   ├── SyncService.ts       # 同期サービスのファクトリ
│   ├── types/
│   │   └── ISyncService.ts
│   └── methods/             # 同期ロジックの実装 + テスト
└── types/
    └── gas.d.ts             # GAS 型定義の補完
```

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. clasp の設定

```bash
npx clasp login
npx clasp clone <SCRIPT_ID>  # または clasp create
```

### 3. スクリプトプロパティの設定

GAS エディタ の「プロジェクトの設定 → スクリプトプロパティ」に以下を追加します。

| キー | 説明 |
|------|------|
| `NOTION_API_TOKEN` | Notion インテグレーションのトークン |
| `NOTION_PARENT_PAGE_ID` | DB を作成する Notion ページの ID |
| `NOTION_DATABASE_ID` | 同期先の Notion データベース ID（`InitDatabase` 実行後に自動設定） |

### 4. Notion インテグレーションの接続

Notion の親ページに作成したインテグレーションを接続してください。

## 使い方

### 初回セットアップ

GAS エディタで以下の関数を順番に実行します。

```
1. InitDatabase  → Notion にデータベースを作成し、NOTION_DATABASE_ID を自動保存
2. SetupTrigger  → 5分間隔の自動同期トリガーを設定
```

### 手動同期

```
Sync  → 即時同期を実行
```

## 開発

```bash
# ビルド + デプロイ
npm run deploy

# テスト
npm test
npm run test:watch

# Lint / フォーマット
npm run lint
npm run lint:fix
npm run format
```

## 同期のしくみ

1. Google Calendar から過去 30 日〜未来 30 日のイベントを取得
2. Notion から全ページを 1 回のAPI呼び出しで取得し、`calendarEventId` でインデックス化
3. `getLastUpdated() > LAST_SYNC_TIME` のイベントのみを処理（変更検知）
4. 新規イベント → `createPage` → カレンダーの説明欄に Notion URL を挿入
5. 既存イベント → `updatePage` → 説明欄の URL を確認し、未設定なら挿入
6. Notion にあってカレンダーにないページ → `archivePage`（削除検知）
7. `LAST_SYNC_TIME` を更新
