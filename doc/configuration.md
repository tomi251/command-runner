# 設定リファレンス

## commandRunner.commands

ツリービューに表示するコマンドの一覧。`settings.json` に配列で記述する。

### 設定例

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
  },
  {
    "label": "Test",
    "command": "npm test",
    "cwd": "/path/to/project"
  }
]
```

### cwd の指定

| 値 | 動作 |
|---|---|
| 省略 | ワークスペースフォルダを使用 |
| `${workspaceFolder}` | ワークスペースフォルダに展開 |
| 絶対パス | そのパスを使用 |

### 設定の反映

設定を変更すると `onDidChangeConfiguration` イベントが発火し、ツリービューが自動で更新される。手動更新はツリービュー上部の更新ボタン（↻）からも可能。
