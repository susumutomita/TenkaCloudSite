import type { Quest } from ".";

/** The conditions to meet are those that `tenkacloud pack verify-tutorial` checks. */
export const ownChallenge: Quest = {
  jobId: "01HZX0M3CUSTOMCHALLENGE0006",
  problemId: "add-custom-challenge",
  name: { ja: "独自問題を追加する", en: "Add your own challenge" },
  description: {
    ja: `最後は、問題を **解く側から作る側** へ進む。

Problem Pack は問題をまとめた 1 つのフォルダで、問題 1 問は次の 2 ファイルでできている。

- \`metadata.json\` — 問題の id / タイトル / 説明 / ヒント / 採点方法
- \`template.yaml\` — デプロイされる CloudFormation。flag はこの中の Outputs で出す

雛形には \`hello-world\` が 1 問だけ入っている。これを **消さずに残したまま**、2 問目として自分の Challenge を足す。書き換えではなく「足す」のがポイントで、カタログに問題が 1 問増えるとはどういうことかを一度自分の手で通しておく。

#### 手順

1. \`tenkacloud pack init ./my-first-pack\` で雛形を作る（\`hello-world\` が 1 問できる）
2. \`tenkacloud pack example ./my-first-pack/problems/challenges/find-the-forgotten-bucket\` で、例の問題を 2 問目として作る
3. 作った \`metadata.json\` と \`template.yaml\` を自分のものに書き換える（書き換えるところは下にある）
4. \`tenkacloud pack validate ./my-first-pack\` で、問題の数と書式を確かめる
5. \`tenkacloud pack verify-tutorial ./my-first-pack\` で、仕上がりを確かめる。成功すると \`Checkpoint:\` が出る

\`find-the-forgotten-bucket\` は例で、自分の問題 id に置き換えてよい。ただし **フォルダ名と \`metadata.json\` の \`id\` は必ず一致させる**。

#### 書き換えるところ

手順 5 が見ている条件は次の 8 つ。上から順に済ませれば通る。

1. 問題が 2 問あり、\`hello-world\` が残っている（消さない）
2. 2 問目のフォルダが \`problems/challenges/<id>\` で、\`metadata.json\` の \`id\` と一致する
3. \`id\` は英小文字と数字をハイフンでつないだ形（\`find-the-forgotten-bucket\` など）で、例のままでない
4. \`category\` が \`challenges\`
5. \`title\` と \`description\` が例のままでない（自分の文言にする）
6. \`scoring.hints\` の 1 つ目が例のままでない
7. \`scoring.kind\` が \`flag\` で、\`scoring.flagOutputKey\` の名前が \`template.yaml\` の \`Outputs\` に存在する
8. \`template.yaml\` に例の flag 値 \`TENKA{golden-reference-flag}\` が残っていない

\`runtime\`（\`aws\` / \`cloudformation\` / \`template.yaml\`）は触らずそのままにする。

#### チェックポイント

1. 手順 4 が通した問題の数を答える
2. 手順 5 が表示した checkpoint を提出する

必要なのは、前の問題で入れた \`tenkacloud\` だけ。大会を開いておく必要も、AWS の資格情報もネットワークも要らない。ヒントは 3 つともペナルティなしで開けるので、詰まったら先に開いてよい。もっと作り込むときは[問題の作り方](https://tenkacloud.com/docs/manual/problem-author/index.ja.html)へ。`,
    en: `Finish by moving from **problem solver to problem author**.

A Problem Pack is one folder holding problems, and each problem is these two files:

- \`metadata.json\` — the problem's id, title, description, hints and scoring
- \`template.yaml\` — the CloudFormation that gets deployed. The flag comes out of its Outputs

A new pack contains exactly one problem, \`hello-world\`. **Keep it**, and add your own Challenge as a second problem. Adding rather than rewriting is the point: go through, once and by hand, what it takes for a catalog to grow by one problem.

#### Steps

1. \`tenkacloud pack init ./my-first-pack\` creates the pack (one problem, \`hello-world\`)
2. \`tenkacloud pack example ./my-first-pack/problems/challenges/find-the-forgotten-bucket\` creates the example as the second problem
3. Rewrite its \`metadata.json\` and \`template.yaml\` as your own (what you must change is listed below)
4. \`tenkacloud pack validate ./my-first-pack\` checks the format and counts the problems
5. \`tenkacloud pack verify-tutorial ./my-first-pack\` checks the result. On success it shows \`Checkpoint:\`

\`find-the-forgotten-bucket\` is only an example, so use any id you like. But the **folder name and the \`id\` in \`metadata.json\` must match exactly**.

#### What to change

Step 5 checks these eight things. Work down the list and it will pass.

1. There are 2 problems and \`hello-world\` is still there (do not delete it)
2. The second problem's folder is \`problems/challenges/<id>\` and matches \`id\` in \`metadata.json\`
3. \`id\` is lowercase letters and digits joined by hyphens (e.g. \`find-the-forgotten-bucket\`), and not the one of the example
4. \`category\` is \`challenges\`
5. \`title\` and \`description\` are no longer those of the example (make them yours)
6. The first entry in \`scoring.hints\` is no longer that of the example
7. \`scoring.kind\` is \`flag\`, and the name in \`scoring.flagOutputKey\` exists in \`Outputs\` in \`template.yaml\`
8. The flag value of the example, \`TENKA{golden-reference-flag}\`, is gone from \`template.yaml\`

Leave \`runtime\` (\`aws\` / \`cloudformation\` / \`template.yaml\`) exactly as it is.

#### Checkpoints

1. Submit how many problems step 4 accepted
2. Submit the checkpoint that step 5 shows

All you need is the \`tenkacloud\` that you installed for an earlier problem. No event has to run, and you need neither AWS credentials nor a network. All three hints are penalty-free, so open them early if you are stuck. To go further, see [Write a problem](https://tenkacloud.com/docs/manual/problem-author/).`,
  },
  instructions: {
    ja: "Problem Pack に自分の問題を 1 問足して検査を通し、2 つのチェックポイントを提出する。ヒントはペナルティなしで開ける。",
    en: "Add a problem of your own to a problem pack, get it through the checks, then submit the 2 checkpoints. Hints are penalty-free.",
  },
  steps: [
    {
      id: "problem-count",
      label: {
        ja: "1. validate を通過した問題の数は?",
        en: "1. How many problems passed validation?",
      },
      hints: [
        {
          id: "custom-challenge-h1",
          ja: "手順 1 で hello-world が 1 問できる。これを消さずに、手順 2 で例の問題を 2 問目として作る。手順 4 を実行し、「Valid pack. Problems:」に続けて出る数を提出する。",
          en: 'Step 1 creates one problem, hello-world. Keep it, and create the example as the second problem in step 2. Then run step 4 and submit the number after "Valid pack. Problems:".',
        },
      ],
    },
    {
      id: "custom-challenge-verified",
      label: {
        ja: "2. verify-tutorial が表示した checkpoint は?",
        en: "2. Which checkpoint did verify-tutorial show?",
      },
      hints: [
        {
          id: "custom-challenge-h2",
          ja: "手順 5 は、足りない条件をファイルの場所と理由つきで全部並べる。「書き換えるところ」を上から順に済ませ、そのたびに手順 5 を実行すると、1 つずつ消えていく。",
          en: 'Step 5 lists every condition that is not met yet, with its place in the files and the reason. Work down "What to change" and run step 5 again each time: they disappear one by one.',
        },
        {
          id: "custom-challenge-h3",
          ja: "よく落ちるのは 2 つ。「the directory must be problems/challenges/<id>」と出たら、フォルダ名と metadata.json の id を同じ文字列にする。「replace the flag of the example with one of your own」と出たら、template.yaml の TENKA{...} の中身を自分の値にする。全部通ると「Checkpoint: TC{CUSTOM-CHALLENGE:<自分のid>}」と出るので、TC{ から } までを提出する。",
          en: 'Two things account for most failures. If you see "the directory must be problems/challenges/<id>", make the folder name and the id in metadata.json the same. If you see "replace the flag of the example with one of your own", put your own value inside TENKA{...} in template.yaml. Once everything passes you see "Checkpoint: TC{CUSTOM-CHALLENGE:<your-id>}". Submit it from TC{ to }.',
        },
      ],
    },
  ],
};
