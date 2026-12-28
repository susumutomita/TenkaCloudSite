import type { Quest } from ".";

/** From the installation to the first points in a real problem. Walked through with v3.0.0. */
export const ownComputer: Quest = {
  jobId: "01HZX0M1L0CALPLAYTENKA0002",
  problemId: "play-local-mode",
  name: {
    ja: "WordPress問題を自分のパソコンで試す",
    en: "Try the WordPress problem on your computer",
  },
  description: {
    ja: `ここからは見本ではなく、実際のWordPressサイトを自分のパソコンで動かして調べる。公開中のサイトへ影響を出さず、大会を開く→問題を解く→採点される流れを、主催者と参加者の両方の役で体験できる。

#### 最初に言葉を整理

- **ターミナル**: マウス操作ではなく、短い命令文を入力してパソコンへ指示する画面
- **Homebrew**: 命令文1つでソフトを入れられるようにする道具
- **Docker**: WordPress本体・設定・必要なソフトをひとまとめにし、同じ練習環境を作り直せるようにする道具
- **コンテナ**: Dockerが起動する、ほかから区切られた練習用の実行環境。この問題ではWordPressと採点処理が動く

#### 必要なもの

- macOSかLinux
- [Homebrew](https://brew.sh/ja/)
- DockerとCompose（Docker Desktopでもよい）。使うのはこの問題で、TenkaCloudだけなら要らない

AWSアカウントは要らない。Homebrewを使わない場合やWindowsの場合は、[はじめ方](https://tenkacloud.com/docs/getting-started/index.ja.html)を見る。

#### 大会を開く（主催者の役）

1. Dockerを起動する。TenkaCloudより先に起動しておかないと、WordPressの問題を選べない
2. ターミナルで \`brew install susumutomita/tap/tenkacloud\` を実行し、TenkaCloudを入れる
3. 続けて \`tenkacloud\` を実行し、起動する。ターミナルに2つのURLと主催者キーが出る。このターミナルは開いたままにする
4. \`http://127.0.0.1:5174\` を開き、主催者キーでサインインする
5. イベントを新しく作る。名前を付け、問題は **「前任者の忘れ物」** を選ぶ。チームは1つのままでよい
6. 作成するとチームのログインキーが出る。表示されるのはこのときだけなので、コピーしてから、今すぐデプロイするほうのボタンを押す
7. **「スケジュール」** タブで **「即座に開始」** を押し、競技時間を選んで開始する

#### 問題を解く（参加者の役）

1. \`http://127.0.0.1:5175\` を開き、チームのログインキーでサインインする
2. **「問題一覧」** から「前任者の忘れ物」を開き、**「起動・再開」** を押す。初めてのときは、コンテナの準備に数分かかることがある
3. **「実行中」** になったら **「環境を開く」** を押す。会社のWordPressサイトが出る
4. そのURLの末尾に \`/robots.txt\` を足して開く。隠したかったフォルダの場所が書かれている
5. 見つけた \`TC{...}\` の合言葉を、対応する欄へ提出する。得点が増えたら成功

終わったら、別のターミナルで \`tenkacloud down\` を実行して止める。大会と得点は残り、\`tenkacloud\` でまた続きから始められる。

#### チェックポイント

1. 参加者の画面のポート番号（URLの最後の4桁）を答える
2. TenkaCloudを起動したコマンドを提出する

ここへの提出は自己確認で、パソコンの中で本当に動いているかまでは調べない。手順に詰まったら各提出欄の **ヒント** を開こう（ペナルティなし）。ほかの端末からも参加するときは[接続ガイド](https://tenkacloud.com/docs/getting-started/index.ja.html#connect-from-another-device)を見る。クリアしたら、AIに任せる「AIエージェントでMac起動」か、作る側へ回る「独自問題を追加する」へ進もう。`,
    en: `This is no longer sample data. Run a real WordPress site on your own computer and inspect it without affecting a public site. You play both roles: the organizer who holds the event, and the participant who solves the problem and scores.

#### Four terms first

- **Terminal**: a window where you type short commands to tell your computer what to do
- **Homebrew**: a tool that installs software with one command
- **Docker**: a tool that packages WordPress, its settings, and required software so the same practice environment can be recreated
- **Container**: an isolated practice environment started by Docker; this problem runs WordPress and its verifier in containers

#### What you need

- macOS or Linux
- [Homebrew](https://brew.sh/)
- Docker with Compose (Docker Desktop is fine). This problem uses it; TenkaCloud alone does not need it

You need no AWS account. Without Homebrew, or on Windows, see [Start on your computer](https://tenkacloud.com/docs/getting-started/).

#### Hold the event (as the organizer)

1. Start Docker. If it is not running before TenkaCloud starts, the WordPress problem cannot be chosen
2. Install TenkaCloud: run \`brew install susumutomita/tap/tenkacloud\` in a terminal
3. Start it: run \`tenkacloud\`. The terminal shows two addresses and the organizer key. Leave this terminal open
4. Open \`http://127.0.0.1:5174\` and sign in with the organizer key
5. Create an event. Give it a name and choose the problem **"The Predecessor's Leftovers"**. One team is enough
6. After that you see the login key of the team. It is shown only this once, so copy it, and then choose **Deploy now**
7. On the **Schedule** tab choose **Start now**, pick a competition length, and start

#### Solve the problem (as a participant)

1. Open \`http://127.0.0.1:5175\` and sign in with the login key of the team
2. Open "The Predecessor's Leftovers" from **Problems** and choose **Start / resume**. The first time, preparing the containers can take a few minutes
3. When it says **Running**, choose **Open environment**. The WordPress site of a company appears
4. Add \`/robots.txt\` to the end of its address. It names the folders that somebody wanted to hide
5. Submit each \`TC{...}\` passphrase you find in its field. When your score goes up, it worked

When you are done, stop it with \`tenkacloud down\` in another terminal. The event and the score stay, and \`tenkacloud\` continues where you left off.

#### Checkpoints

1. Submit the port of the participants' page (the last four digits of its address)
2. Submit the command you used to start TenkaCloud

What you submit here is a self-check. It does not test whether TenkaCloud really runs on your computer. Stuck? Open the **hint** on each submission box (no penalty). To let other devices join, see the [connection guide](https://tenkacloud.com/docs/getting-started/#connect-from-another-device). Then leave the setup to an AI in "Launch on Mac with an AI agent", or move to the author side with "Add your own challenge".`,
  },
  instructions: {
    ja: "自分のパソコンで大会を開いて WordPress の問題を解き、2 つのチェックポイントを提出する。ヒントはペナルティなしで開ける。",
    en: "Hold an event on your own computer, solve the WordPress problem, then submit the 2 checkpoints. Hints are penalty-free.",
  },
  steps: [
    {
      id: "portal-port",
      label: {
        ja: "1. 参加者の画面のポート番号は?",
        en: "1. Which port does the participants' page use?",
      },
      hints: [
        {
          id: "local-h1",
          ja: "tenkacloud を実行すると、ターミナルに「Participant portal: http://127.0.0.1:5175」と出る。最後の 4 桁を提出する。",
          en: 'After you run tenkacloud, the terminal shows "Participant portal: http://127.0.0.1:5175". Submit the last four digits.',
        },
      ],
    },
    {
      id: "first-score",
      label: {
        ja: "2. TenkaCloud を起動したコマンドは?",
        en: "2. Which command did you use to start TenkaCloud?",
      },
      hints: [
        {
          id: "local-h2",
          ja: "主催者の役の手順 3 で実行したコマンドを、そのまま貼る。",
          en: "Paste the command that you ran in step 3 as the organizer.",
        },
      ],
    },
  ],
};
