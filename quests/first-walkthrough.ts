import type { Quest } from ".";

/** The first three steps ask what the video says. The others use the page of a problem. */
export const firstWalkthrough: Quest = {
  jobId: "01HZX0M0UNDR5TND7ENKA0CL0D",
  problemId: "what-is-tenkacloud",
  name: { ja: "はじめての TenkaCloud", en: "Your first TenkaCloud walkthrough" },
  video: {
    ja: "https://www.youtube.com/embed/mcL_O17QVsA",
    en: "https://www.youtube.com/embed/6qMzFcP5dgw",
  },
  description: {
    ja: `動画のあと、動画で説明したTenkaCloudの仕組みを3問で振り返り、問題文・ヒント・接続先・flag提出をTenkaCloudの実際の問題画面で体験する。

#### この画面で確かめること

1. TenkaCloudは紙の知識クイズではなく、実際に動く環境で調査や修正を練習する
2. Battleは同時に得点を競い、Challengeは自分のペースで進める
3. Localは自分のパソコンで、Cloudは自分のクラウドで大会を開く
4. 困ったら「ヒントを公開する」を押し、確認画面からヒントを開く
5. 問題環境が動き始めたら接続先を開き、表示された接続確認コードを提出する
6. 同じ接続先で見つけた\`TC{...}\`形式のflagを提出して得点する

#### はじめて出てくる言葉

- **クラウド**: インターネット越しに、サーバーや保存場所を必要な分だけ使う仕組み
- **Docker**: アプリ、設定、必要なソフトをひとまとめにし、同じ練習環境をどのパソコンでも作れるようにする仕組み。使うのは一部の問題だけで、TenkaCloudを動かすだけなら要らない
- **問題環境**: その問題専用に起動する、壊しても本番のサービスへ影響しない練習場所
- **flag**: 問題を解けた証拠として提出する\`TC{...}\`形式の文字列

下の6問はすべて、実際のTenkaCloudと同じ接続先表示・flag入力・ヒント公開・採点の仕組みを使う。4問目ではヒントを実際に開き、5問目では練習環境の接続先を開く。終わったら、次の問題で本物の環境を自分のパソコンに用意する。`,
    en: `After the video, review three TenkaCloud concepts, then use the real problem page to practise reading, revealing a hint, opening an endpoint, and submitting a flag.

#### What this walkthrough checks

1. TenkaCloud uses real running environments, not a paper knowledge quiz
2. Battle is a simultaneous score competition; Challenge is self-paced
3. Local hosts an event on your own computer, Cloud in your own cloud
4. How to select Reveal hint and confirm the reveal when you get stuck
5. How to open the endpoint once the environment runs, and submit its connection code
6. How to submit the \`TC{...}\` flag found at the same endpoint and score

#### Terms introduced here

- **Cloud**: a way to use servers and storage over the internet as needed
- **Docker**: packages an app, its settings, and the software it needs, so that the same practice environment can be created on any computer. Only some problems use it; TenkaCloud itself runs without it
- **Problem environment**: an isolated practice area created for one problem, safe to investigate or repair without affecting a production service
- **Flag**: a \`TC{...}\` value submitted as proof that you solved the problem

All six checks use the same endpoint display, flag input, hint reveal, and scoring as a real TenkaCloud problem. Check 4 asks you to reveal a hint, and check 5 to open the practice endpoint. The next problem then sets up a real environment on your own computer.`,
  },
  instructions: {
    ja: "動画を見たあと、6つの提出欄を順番に進める。わからないときは各欄の「ヒントを公開する」を押す。4問目では必ずヒントを開き、TenkaCloudのヒント公開操作を体験する。",
    en: "Watch the video, then complete all six flag rows in order. Use Reveal hint whenever you get stuck. On check 4, reveal the hint so you experience the real hint flow.",
  },
  steps: [
    {
      id: "tenka-what",
      label: {
        ja: "1. TenkaCloudが練習に使う場所は？",
        en: "1. Where does TenkaCloud run its practice environments?",
      },
      hints: [
        {
          id: "whatis-h1",
          ja: "動画では、紙のクイズではなく「本物のクラウド」を練習の舞台にすると説明している。答えは「本物のクラウド」。自分のパソコンで大会を開くときは、内蔵のSimulatorがAWSの代わりをする。",
          en: 'The video says that TenkaCloud uses the real cloud, rather than a paper quiz. Submit "real cloud". When you host an event on your own computer, the built-in Simulator takes the place of AWS.',
        },
      ],
    },
    {
      id: "battle-challenge",
      label: {
        ja: "2. 同時に得点を競う形式は？",
        en: "2. Which format is a simultaneous score competition?",
      },
      hints: [
        {
          id: "whatis-h2",
          ja: "Battleは同時に得点を競う形式。Challengeは自分のペースで進める形式。答えは「Battle」。",
          en: 'Battle is the simultaneous score competition; Challenge is self-paced. Submit "Battle".',
        },
      ],
    },
    {
      id: "choose-mode",
      label: {
        ja: "3. 手元のパソコンだけで試すモードは？",
        en: "3. Which mode runs only on your own computer?",
      },
      hints: [
        {
          id: "whatis-h3",
          ja: "Localは、手元のパソコンの1つの実行ファイルで大会を開く。AWSアカウントは要らず、Dockerが要るのは一部の問題だけ。Cloudは、自分のAWSかCloudflareに共有サービスとして置く（プレビュー版）。答えは「Local」。",
          en: 'Local hosts an event with one executable on your computer. It needs no AWS account, and Docker only for some problems. Cloud is a shared service in your own AWS or Cloudflare account (a preview). Submit "Local".',
        },
      ],
    },
    {
      id: "read-problem",
      label: {
        ja: "4. ヒントを開き、問題で最初に読むものを提出",
        en: "4. Reveal the hint and submit what you read first in a problem",
      },
      hints: [
        {
          id: "whatis-h4",
          ja: "ヒントを公開できた。問題では、起動や操作の前に状況・ゴール・完了条件が書かれた「問題文」を読む。答えは「問題文」。",
          en: 'You revealed the hint. Before starting or operating anything, read the problem statement for the situation, goal, and completion condition. Submit "problem statement".',
        },
      ],
    },
    {
      id: "open-endpoint",
      label: {
        ja: "5. 接続先を開き、接続確認コードを提出",
        en: "5. Open the endpoint and submit its connection code",
      },
      hints: [
        {
          id: "whatis-h5",
          ja: "この問題の「練習環境の接続先」を開き、ページの「接続確認コード」に表示された値全体を提出する。答えは接続先で確認できるため、ヒントには表示しない。",
          en: "Open the Practice environment endpoint of this problem, then submit the complete value under Connection code. The hint does not reveal that value because it is available at the endpoint.",
        },
      ],
    },
    {
      id: "first-flag",
      label: {
        ja: "6. 問題で見つけたflagを提出",
        en: "6. Submit the flag found in the problem",
      },
      hints: [
        {
          id: "whatis-h6",
          ja: "ステップ5と同じ接続先を開き、「完了証拠」に表示された値を、TC{ から最後の } まで全部提出する。",
          en: "Open the same endpoint as step 5, then submit the complete value under Completion proof, including TC{ and the final }.",
        },
      ],
    },
  ],
};
