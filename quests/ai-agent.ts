import type { Quest } from ".";

/** What the agent does here is what `public/llms-full.txt` tells it to do. */
export const aiAgent: Quest = {
  jobId: "01HZX0M2A1AGENTMACTENKA0003",
  problemId: "ai-agent-local-mac",
  name: { ja: "AIエージェントでMac起動", en: "Launch on Mac with an AI agent" },
  video: {
    ja: "https://www.youtube.com/embed/nLsSJ3npdfw",
    en: "https://www.youtube.com/embed/GDu9FhWrQns",
  },
  description: {
    ja: `[トップページ](https://tenkacloud.com/index.ja.html)の **AI エージェントで始める** にあるプロンプトを Claude Code や Codex へ貼ると、TenkaCloud の説明だけでなく、遊び始めるところまで案内してくれる。人が手順書を読み解くのではなく、AI が実際のパソコンを見ながら進めるのがポイントだ。

冒頭の 1 分動画は、プロンプトを貼ってから起動するまでの様子。**以前の手順で収録したので、いまのコマンドとは違う。** いまは次の 2 行で済む。

\`\`\`bash
brew install susumutomita/tap/tenkacloud
tenkacloud
\`\`\`

#### 分担

- **AI に任せる**: 足りないものの確認、インストール、起動したあとに画面が応答するかの確認、大会の開き方の案内
- **自分でやる**: 自分のターミナルでの \`tenkacloud\` の実行。ターミナルに主催者キーが出るので、キーはチャットに貼らない

#### チェックポイント

1. AI が最初に読む正規ブリーフィングのファイル名を答える
2. 起動したあとに HTTP 200 を確認する、参加者の画面のポート番号を答える

ここへの提出は自己確認で、パソコンの中で本当に動いているかまでは調べない。ヒントはペナルティなしで開ける。`,
    en: `Paste the prompt from **Start with an AI agent** on the [front page](https://tenkacloud.com/) into Claude Code or Codex. The agent does more than explain TenkaCloud: it guides you all the way to the first problem. The point is not to work through a manual, but to have an agent look at the real computer and go on from there.

The one-minute video shows the path from the pasted prompt to a running TenkaCloud. **It was recorded with earlier steps, so its commands are not the current ones.** Today two lines are enough.

\`\`\`bash
brew install susumutomita/tap/tenkacloud
tenkacloud
\`\`\`

#### Who does what

- **Leave to the agent**: checking what is missing, installing, checking that the pages answer after the start, and explaining how to hold the event
- **Do yourself**: run \`tenkacloud\` in your own terminal. It shows the organizer key there, so do not paste that key into the chat

#### Checkpoints

1. Submit the filename of the canonical briefing the agent reads first
2. Submit the port of the participants' page, which answers with HTTP 200 after the start

What you submit here is a self-check. It does not test whether TenkaCloud really runs on your computer. Hints are penalty-free.`,
  },
  instructions: {
    ja: "トップページのプロンプトを AI エージェントに渡して TenkaCloud を起動し、AI が読んだブリーフィング名と、参加者の画面のポート番号を提出する。",
    en: "Give the prompt from the front page to an AI agent and start TenkaCloud, then submit the briefing filename and the port of the participants' page.",
  },
  steps: [
    {
      id: "briefing-file",
      label: {
        ja: "1. AI が最初に読むブリーフィングは?",
        en: "1. Which briefing does the agent read first?",
      },
      hints: [
        {
          id: "ai-mac-h1",
          ja: "トップページのプロンプトは「Fetch https://tenkacloud.com/…」で始まる。URL 末尾のファイル名を、拡張子まで含めて提出する。",
          en: 'The prompt on the front page starts with "Fetch https://tenkacloud.com/…". Submit the filename at the end of that URL, including its extension.',
        },
      ],
    },
    {
      id: "portal-port",
      label: {
        ja: "2. HTTP 200 を確認する、参加者の画面のポート番号は?",
        en: "2. Which port of the participants' page returns HTTP 200?",
      },
      hints: [
        {
          id: "ai-mac-h2",
          ja: "起動すると、ターミナルの「Participant portal:」の行に URL が出る。その最後の 4 桁を提出する。動画の終盤に出る番号も同じ。",
          en: 'After the start, the terminal shows an address on the line "Participant portal:". Submit its last four digits. The number near the end of the video is the same.',
        },
      ],
    },
  ],
};
