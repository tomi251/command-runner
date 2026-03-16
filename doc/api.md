# API リファレンス

## interface CommandConfig

`settings.json` で定義するコマンド1件の型。

| プロパティ | 型 | 必須 | 説明 |
|---|---|---|---|
| `label` | `string` | yes | ツリービューに表示するラベル |
| `command` | `string` | yes | 実行するシェルコマンド |
| `cwd` | `string` | no | 作業ディレクトリ（省略時はワークスペースフォルダ）。`${workspaceFolder}` が使用可能 |

---

## class CommandItem

`vscode.TreeItem` のサブクラス。ツリービューの1行を表す。

### コンストラクタ

```ts
new CommandItem(config: CommandConfig)
```

- `this.tooltip` → `config.command`（ホバー時に表示）
- `this.description` → `config.command`（ラベル右側に表示）
- `this.iconPath` → `ThemeIcon('play')`（▶ アイコン）
- `this.command` → クリック時に `commandRunner.run` を発火

---

## class CommandTreeDataProvider

`vscode.TreeDataProvider<CommandItem>` の実装。サイドパネルのデータソース。

### メソッド

#### `refresh(): void`

ツリービューを再描画する。`_onDidChangeTreeData` イベントを発火することで VSCode に再描画を要求する。

#### `getTreeItem(element: CommandItem): vscode.TreeItem`

VSCode フレームワークが各行を描画する際に呼ぶコールバック。`element` をそのまま返す。

#### `getChildren(): CommandItem[]`

`commandRunner.commands` 設定を読み取り、`CommandItem` の配列を返す。設定が空の場合は空配列。

---

## function activate(context: vscode.ExtensionContext): void

拡張機能の初期化関数。VSCode が拡張機能を有効化する際に1度だけ呼ばれる。

登録する要素：

| 種別 | ID | 説明 |
|---|---|---|
| TreeDataProvider | `commandRunner.panel` | サイドパネルのビュー |
| Command | `commandRunner.run` | コマンドを実行する |
| Command | `commandRunner.refresh` | ツリービューを手動更新する |
| Event | `onDidChangeConfiguration` | 設定変更時にツリーを自動更新する |

### commandRunner.run の処理詳細

```ts
(item: CommandItem) => {
  const workspaceFolder = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? '';
  const cwd = (item.config.cwd ?? '${workspaceFolder}')
    .replace('${workspaceFolder}', workspaceFolder);
  const terminal = vscode.window.createTerminal({ name: item.config.label, cwd });
  terminal.sendText(item.config.command);
  terminal.show();
}
```

1. ワークスペースフォルダのパスを取得
2. `cwd` の `${workspaceFolder}` を実パスに置換
3. 新しいターミナルを作成してコマンドを送信・表示

---

## function deactivate(): void

拡張機能の終了処理。現在は何もしない。
