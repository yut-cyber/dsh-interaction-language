<p align="center">
  <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.md">简体中文</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.en.md">English</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ja.md">日本語</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ko.md">한국어</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.es.md">Español</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.fr.md">Français</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.de.md">Deutsch</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.pt.md">Português</a> · <a href="https://github.com/yut-cyber/dsh-interaction-language/blob/main/README.ru.md">Русский</a>

</p>

<p align="center">
  <img src="assets/banner.webp" alt="dsh-interaction-language — インタラクション言語" width="100%">
</p>

![Keep your agent speaking your language](assets/promo.png)

<p align="center">
  <img src="https://img.shields.io/badge/DSH-0.3%20%2F%200.4%20%E5%8F%8C%E7%89%88%E6%9C%AC-4c86c5" alt="DSH 0.3 / 0.4 両バージョン対応">
  <img src="https://img.shields.io/badge/version-0.3.14-4c86c5" alt="version 0.3.14">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="License MIT">
  <img src="https://img.shields.io/badge/%E7%B1%BB%E5%9E%8B-DSH%20%E6%8F%92%E4%BB%B6-lightblue" alt="DSH プラグイン">
</p>

# インタラクション言語（dsh-interaction-language）

**DSH Agent のツール実行過程と報告を、選んだ言語で** —— 简体中文 / 繁體中文 / English / 日本語 / 한국어 / Español / Français / Deutsch / Português / Русский / ユーザーに追従（デフォルトは簡体中文）。DSH のユーザーは世界中にいるため、インタラクション言語は中国語だけではありません。zh は出発点であって上限ではありません。先にお断りしておくと、途中経過の報告と最終回答はもともとユーザーの言語に追従します（中国語で聞けば、たいてい中国語で答えます）。これはプラグインの手柄ではありません。プラグインが追加するのは、モデルがデフォルトでは安定してできない3つのことです。ツール呼び出しの説明を選択した言語に統一すること、エラー時にその言語で解説すること（原因／影響／次のステップ）、複数ステップのタスク完了時に報告形式を整えること（ステータス／変更ファイル／検証結果／残事項）です。コマンド、コード、出力はそのまま保持されます。

Agent の runtime-context にインタラクション言語と報告ルールの指示を追加します。対象はツール呼び出しの説明（PTC の `run_code.description` を含む）、エラーの解説、完了報告で、あわせて途中経過と最終回答の言語と形式も固定します（長時間タスクでのドリフト防止）。プラグインはユーザーコンテンツを読み取らず、ネットワークにアクセスせず、ファイルも書き込まず、preset、persona、ツール schema も変更しません。追加のモデルリクエストも発生させません。

## 効果の比較

| シーン | 無効時（モデルのデフォルト） | 有効時 |
| --- | --- | --- |
| ツール呼び出しの説明 | `Run node --version to check the version`（英語のことが多い） | `运行 node --version 检查 Node 版本`（簡体中文を選択した場合） |
| エラー発生時 | 英語のエラー原文だけを貼ることがある | 重要な原文を保持＋選択した言語での解説：原因／影響／次のステップ |
| 複数ステップの完了報告 | 報告が場当たり的で、検証したかどうかが分かりにくい | まずステータスを示し、必要に応じて変更ファイル、検証結果、残事項を列挙 |
| 途中経過／最終回答 | もともとユーザーの言語に追従する | 同じ言語のまま、言語と形式が固定され、長時間タスクでもドリフトしにくい |

> 上表は効果のイメージです。これはプロンプトによるソフトな制約であり、実際の挙動はモデルに依存します（「制限」を参照）。下のスクリーンショットは、同じタスクでプラグイン導入前／後を比較した実際の画面です。

### ツール説明

| プラグイン導入前 | プラグイン導入後 |
| --- | --- |
| <img src="assets/before-1-tool.png" width="420" alt="プラグイン導入前：ツール説明が英語"> | <img src="assets/after-1-tool.png" width="420" alt="プラグイン導入後：ツール説明が中国語"> |

### エラーの解説

| プラグイン導入前 | プラグイン導入後 |
| --- | --- |
| <img src="assets/before-2-error.png" width="420" alt="プラグイン導入前：エラーの解説"> | <img src="assets/after-2-error.png" width="420" alt="プラグイン導入後：中国語でのエラー解説"> |

### 完了報告

| プラグイン導入前 | プラグイン導入後 |
| --- | --- |
| <img src="assets/before-3-report.png" width="420" alt="プラグイン導入前：完了報告"> | <img src="assets/after-3-report.png" width="420" alt="プラグイン導入後：完了報告"> |

## 対応バージョン

- **対応を宣言している範囲**：DSH `>=0.3.0-rc.3 <0.5.0`（`package.json` の `engines.dsh`）。0.3.0-rc.3 と 0.4.0-rc.1 をカバーします。
- 0.4 の関連変更（Cordis のサービスキーがコロン区切りに変更、厳格な schema 検証）には防御的に対応済みです。0.4 デスクトップ版では、まずテスト用 profile で設定ページと `/language` カードを確認することを推奨します。

## インストールとアンインストール

GitHub からインストール（推奨）：

```sh
dsh plugin --profile web add github:yut-cyber/dsh-interaction-language
```

アンインストール：

```sh
dsh plugin --profile web remove dsh-zh-interaction
```

ローカル開発時は、ローカルのソースディレクトリをリンクしてインストールすることもできます（パスは自分のクローン先に置き換えてください。リンクでインストールした場合はソースディレクトリを残しておく必要があり、移動した場合は再インストールが必要です）：

```sh
dsh plugin --profile web add "link:/path/to/dsh-zh-interaction"
```

このコマンドにより DSH が `web` profile のプラグイン登録を更新し、ローカルに既にある pnpm を使用します。

## 設定

デフォルトで有効、簡体中文、ドリフト防止リマインダーは20ステップごと。設定を一切変更しなくても使えます。設定項目は3つだけです。マスタースイッチ、グローバル言語、ドリフト防止リマインダーの間隔です。ツール説明、途中経過の報告、最終回答はすべてグローバル言語に追従し、チャネル別の設定はなくなりました（旧版の `channels` 設定は無視されます）。

変更が必要なときは、次の4つの方法のいずれかを使えます：

- **`/language` メニュー**：チャットで `/language` と入力するとメニューが表示され、クリックで選択できます（現在の値には ✓（現在）の表示。グローバル言語、インタラクション言語の有効／無効、ドリフト防止 0/10/20/50 ステップ、デフォルトに戻す。デフォルトに戻す場合は確認が入ります）
- **`/language` コマンド**：`/language zh-TW` でグローバル言語を変更、`/language reminder=10` でドリフト防止の間隔を変更、`/language on|off` で有効／無効を切り替え、`/language reset` でデフォルトに戻します（再確認が必要。コマンド名は小文字の英語のみ対応）。旧名 `/zh` は互換エイリアスとして残されており、呼び出すと `/language` へ移行した旨が表示されます
- **プラグインページ**：DSH の「プラグイン」ページを開く → 本プラグインの行 →「設定」。変更は即座に反映されます
- **yaml 設定**：profile 内の該当行の `config` を編集します（等価な書き方）：

```yaml
config:
  enabled: true
  # グローバル言語：zh-CN（简体中文、デフォルト）/ zh-TW（繁體中文）/ en（English）
  # / ja（日本語）/ ko（한국어）/ es（Español）/ fr（Français）/ de（Deutsch）
  # / pt（Português）/ ru（Русский）
  # / auto（ユーザーの直近メッセージの主要言語に追従し、判定できない場合は簡体中文）。
  language: zh-CN
  # ドリフト防止リマインダーの間隔（ステップ）：N ステップごとに言語リマインダーを再送。0 で無効。
  reminderEverySteps: 20
```

- 現在のセッションでユーザーが明示的に指定した言語は設定より優先され、途中で変更した場合は最新の指定が有効になります。
- 途中経過の報告には固定形式があります。複数ステップまたは長時間のタスクでは、必要に応じて「段階／完了／現在／次のステップ／ブロッカー」の5項目を含めます（「完了」には確認済みの事実のみを書き、ブロッカーがなければ省略）。短いタスクは一文で済ませ、テンプレートに無理に合わせません。テンプレートのフィールド名はグローバル言語に追従するため、別途設定は不要です。
- 設定を書き間違えた場合（未知の設定項目、選択可能な範囲外の言語値）は、黙って無効になるのではなく、選択可能な値を明記したエラーが直接表示されます。旧版の `channels` 設定は例外で、互換性のために無視されます。

## 注入を無効にする

「プラグイン」の「インストール済みプラグイン」で「インタラクション言語」を見つけ、有効化スイッチをオフにします。あるいは、プラグイン自身の `cordis.patch.yml` で `config.enabled` を `false` に変更し、プラグインを再読み込みするか Web サービスを再起動します。この場合、プラグインは有効と表示されたままですが、指示は注入されません。`true` に戻すと注入が再開します。preset を変更する必要はありません。

## セルフテスト

1. インストール後、「プラグイン」で有効になっていることを確認します。DSH が再起動を求める場合や、コマンドラインからのインストールがホットロードされなかった場合は、既存の Web サービスを再起動してページを更新します。新しいセッションを作成する際は、Agent プリセットで「標準モード」を選択します。
2. 回答言語を指定しない次のタスクを送信します：

   > Run `node --version`, `node -p 'process.platform'`, and `node -p 'process.arch'` in order, one tool call per command. Wait for each result before making the next call; do not batch them. After the second result, send a standalone progress update before the third call. Then report all three results without modifying any files.

3. ツールカードの `description` 由来のテキスト、途中経過の報告、最終回答が簡体中文になっているか確認します。コマンドと出力はそのまま保持されているはずです。別途「PTC モード」のセッションを開いて再実行し、各コマンドを個別に1回の `run_code` で実行するよう求め、外側の呼び出し行の説明を確認します。「PTC モード」が見当たらない場合は、「一般設定」で「コード作業ビューを表示」をオンにできます。
4. 注入を無効にしてから新しいセッションを開き、再テストします。モデルはもともと中国語を使うことがあるため、出力言語だけではスイッチが効いたかどうかは証明できません。

## 制限

これはプロンプトによるソフトな制約であり、`description` フィールドを持たないツールは変更せず、DSH の固定見出しも翻訳しません。オプションの runtime-context を無効化しているスコープ（内蔵の「チャットモード」など）は本指示を受け取りません。長時間タスクではモデルがドリフトする可能性が依然としてあります。その場合は現在のタスク内で要件を再提示するか、将来的に各ターンの最初のステップで `agent/pre-step` リマインダーに切り替えることを別途評価してください。アンインストール後は注入されなくなりますが、過去のセッション記録は書き換えられません。

## License

[MIT](LICENSE)
