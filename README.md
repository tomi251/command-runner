# Command Runner

サイドパネルのボタンを押してターミナルコマンドを実行する VS Code 拡張機能。

## 機能

- `settings.json` に登録したコマンドをサイドパネルにボタンとして表示
- ボタンをクリックすると新しいターミナルが開いてコマンドを実行
- 作業ディレクトリ（`cwd`）を個別に指定可能
- 設定変更時にパネルを自動更新

## 使い方

### 1. コマンドを登録する

`settings.json`（`Cmd + Shift + P` → "Open User Settings (JSON)"）に以下を追加する：

```json
"commandRunner.commands": [
  {
    "label": "Hello",
    "command": "echo Hello World"
  },
  {
    "label": "Build",
    "command": "npm run build",
    "cwd": "${workspaceFolder}"
  }
]
```

### 2. ボタンを実行する

アクティビティバー（左サイドバー）の Command Runner アイコンをクリックしてパネルを開き、実行したいコマンドのボタンをクリックする。

## 設定

| プロパティ | 型 | 必須 | 説明 |
|---|---|---|---|
| `label` | string | yes | パネルに表示するボタン名 |
| `command` | string | yes | 実行するシェルコマンド |
| `cwd` | string | no | 作業ディレクトリ。`${workspaceFolder}` が使用可能。省略時はワークスペースフォルダ |

## 開発

```bash
# 依存パッケージのインストール
npm install

# ビルド
npm run compile

# ウォッチモード（ファイル変更時に自動ビルド）
npm run watch
```

VS Code で F5 を押すと Extension Development Host が起動し、拡張機能をデバッグ実行できる。

## 動作環境

- VS Code 1.85.0 以上
- Node.js 20 以上（開発時のみ）
