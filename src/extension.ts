import * as vscode from "vscode";

/**
 * settings.json で定義するコマンド1件の設定型。
 *
 * @example
 * {
 *   "label": "Build",
 *   "command": "npm run build",
 *   "cwd": "${workspaceFolder}"
 * }
 */
interface CommandConfig {
  /** サイドパネルに表示するボタンのラベル */
  label: string;
  /** ボタンを押したときに実行するシェルコマンド */
  command: string;
  /**
   * コマンドを実行する作業ディレクトリ（省略可）。
   * `${workspaceFolder}` はワークスペースの絶対パスに自動展開される。
   * 省略時はワークスペースフォルダが使われる。
   */
  cwd?: string;
}

/**
 * サイドパネルのツリービューに表示する1行（ボタン）を表すクラス。
 * VSCode の TreeItem を継承し、クリック時にコマンドを実行する。
 */
class CommandItem extends vscode.TreeItem {
  /**
   * @param config - settings.json から読み込んだコマンド設定
   */
  constructor(public readonly config: CommandConfig) {
    // ラベルを表示テキストとして設定し、子要素は持たない（折りたたみ不可）
    super(config.label, vscode.TreeItemCollapsibleState.None);

    // ホバー時のツールチップにコマンド文字列を表示
    this.tooltip = config.command;
    // ラベルの右側にもコマンド文字列を小さく表示
    this.description = config.command;
    // ▶ アイコンを表示
    this.iconPath = new vscode.ThemeIcon("play");
    // クリック時に commandRunner.run コマンドを発火し、自分自身を引数として渡す
    this.command = {
      command: "commandRunner.run",
      title: "Run",
      arguments: [this],
    };
  }
}

/**
 * サイドパネル（ツリービュー）のデータソース。
 * settings.json の `commandRunner.commands` を読み取り、CommandItem の一覧を返す。
 */
class CommandTreeDataProvider implements vscode.TreeDataProvider<CommandItem> {
  /**
   * ツリービューの更新を VSCode へ通知するためのイベントエミッター。
   * fire() を呼ぶとビューが再描画される。
   */
  private _onDidChangeTreeData = new vscode.EventEmitter<
    CommandItem | undefined | null | void
  >();

  /** VSCode フレームワークがビューの変更を購読するためのイベント */
  readonly onDidChangeTreeData = this._onDidChangeTreeData.event;

  /**
   * ツリービューを手動で再描画する。
   * 設定変更時や「更新」ボタン押下時に呼ばれる。
   */
  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  /**
   * VSCode フレームワークが各行を描画する際に呼ぶコールバック。
   * @param element - 描画対象の CommandItem
   * @returns そのまま element を返す
   */
  getTreeItem(element: CommandItem): vscode.TreeItem {
    return element;
  }

  /**
   * ツリービューに表示する CommandItem の一覧を返す。
   * settings.json の `commandRunner.commands` を毎回読み取るため、
   * 設定変更後に refresh() を呼べば最新の内容が反映される。
   *
   * @returns CommandItem の配列（設定が空の場合は空配列）
   */
  getChildren(): CommandItem[] {
    const config = vscode.workspace.getConfiguration("commandRunner");
    const commands = config.get<CommandConfig[]>("commands", []);
    return commands.map((cmd) => new CommandItem(cmd));
  }
}

/**
 * 拡張機能の初期化関数。VSCode が拡張機能を有効化する際に1度だけ呼ばれる。
 * ツリービューの登録と各コマンドのハンドラを context.subscriptions へ登録する。
 * subscriptions に登録しておくと、拡張機能が無効化された際に自動でクリーンアップされる。
 *
 * @param context - VSCode が提供する拡張機能のライフサイクル管理オブジェクト
 */
export function activate(context: vscode.ExtensionContext): void {
  const provider = new CommandTreeDataProvider();

  context.subscriptions.push(
    // サイドパネルのビュー ID と CommandTreeDataProvider を紐付ける
    vscode.window.registerTreeDataProvider("commandRunner.panel", provider),

    // ツリービューのボタンをクリックしたときのハンドラ
    vscode.commands.registerCommand(
      "commandRunner.run",
      (item: CommandItem) => {
        // ワークスペースフォルダの絶対パスを取得（未設定の場合は空文字）
        const workspaceFolder =
          vscode.workspace.workspaceFolders?.[0]?.uri.fsPath ?? "";

        // cwd が未指定の場合は ${workspaceFolder} をデフォルト値として使い、
        // さらにプレースホルダを実際のパスに置換する
        const cwd = (item.config.cwd ?? "${workspaceFolder}").replace(
          "${workspaceFolder}",
          workspaceFolder,
        );

        // 新しいターミナルを作成してコマンドを送信・表示
        const terminal = vscode.window.createTerminal({
          name: item.config.label,
          cwd: cwd || workspaceFolder || undefined,
        });
        terminal.sendText(item.config.command);
        terminal.show();
      },
    ),

    // ツリービュー上部の更新ボタン（↻）に対応するコマンド
    vscode.commands.registerCommand("commandRunner.refresh", () => {
      provider.refresh();
    }),

    // settings.json の commandRunner.commands が変更されたら自動でツリーを更新する
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration("commandRunner.commands")) {
        provider.refresh();
      }
    }),
  );
}

/**
 * 拡張機能の終了処理。VSCode が拡張機能を無効化する際に呼ばれる。
 * subscriptions は VSCode が自動でクリーンアップするため、ここでは何もしない。
 */
export function deactivate(): void {}
