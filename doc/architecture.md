# アーキテクチャ概要

## 構成

```
command-runner/
├─ src/
│  └─ extension.ts      # 拡張機能のエントリポイント
├─ out/
│  └─ extension.js      # コンパイル済みJS（tscが生成）
├─ images/
│  └─ icon.svg          # アクティビティバー用アイコン
├─ doc/                 # ドキュメント
├─ package.json         # 拡張機能マニフェスト
└─ .vscodeignore        # VSIX パッケージ除外設定
```

## クラス構成

```
extension.ts
├─ interface CommandConfig      # コマンド設定の型定義
├─ class CommandItem            # ツリービューの1行（TreeItem）
├─ class CommandTreeDataProvider # ツリービューのデータソース
└─ function activate()          # 拡張機能の初期化
```

## データフロー

```
settings.json
  └─ commandRunner.commands[]
        └─ CommandTreeDataProvider.getChildren()
              └─ CommandItem[]
                    └─ (クリック) commandRunner.run
                          └─ vscode.window.createTerminal()
                                └─ terminal.sendText(command)
```
