// The front page: lets the visitor solve the problem in place.
for (const link of document.querySelectorAll("a[hreflang]"))
  link.addEventListener("click", () => {
    try {
      localStorage.setItem("tenkacloud.lang", link.hreflang);
    } catch {
      // Without storage the page asks the browser for its language next time.
    }
  });

const section = document.getElementById("play");
const words = section.dataset;
const part = (name) => section.querySelector(`[data-part="${name}"]`);
const frame = section.querySelector("iframe");
const form = section.querySelector("form");
const language = document.documentElement.lang;
let played;

/** The text of the problem in the language of this page. */
function hints({ scoring, i18n }) {
  const local = new Map(i18n[language]?.hints.map(({ id, content }) => [id, content]));
  return scoring.hints.map(({ id, content, penalty }) => {
    const item = document.createElement("li");
    const summary = document.createElement("summary");
    summary.textContent = words.hint.replace("{points}", penalty);
    const details = document.createElement("details");
    details.append(summary, local.get(id) ?? content);
    item.append(details);
    return item;
  });
}

async function open() {
  const button = part("open");
  if (button.disabled) return;
  button.disabled = true;
  part("state").textContent = words.loading;
  try {
    const { play } = await import("./exercise/dce7202af5fd/play.js");
    const read = async (name) => {
      const answer = await fetch(`./exercise/dce7202af5fd/kintone-aruaru/${name}`);
      if (!answer.ok) throw new Error(`${name}: ${answer.status}`);
      return answer.text();
    };
    const [metadata, template] = await Promise.all([read("metadata.json"), read("template.yaml")]);
    let runs = 0;
    const began = performance.now();
    const onAnswer = (took) => {
      runs += 1;
      part("runs").textContent = words.runs
        .replace("{runs}", runs)
        .replace("{took}", (took / 1000).toFixed(2));
    };
    played = await play(frame, { metadata, template, language, onAnswer });
    part("deployed").textContent = words.seconds.replace(
      "{took}",
      ((performance.now() - began) / 1000).toFixed(1),
    );
    part("hints")
      .querySelector("ol")
      .replaceChildren(...hints(JSON.parse(metadata)));
    part("hints").hidden = false;
    frame.hidden = false;
    part("cover").remove();
    section.querySelector(".view img").remove();
  } catch (error) {
    console.error(error);
    part("state").textContent = words.failed;
    button.disabled = false;
  }
}

part("open").addEventListener("click", open);
document.querySelector("[data-open]").addEventListener("click", open);

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const output = part("verdict");
  const submission = new FormData(form).get("flag").trim();
  if (!played) {
    output.className = "wrong";
    output.textContent = words.first;
    return;
  }
  const right = await played.solvedBy(submission);
  output.className = right ? "right" : "wrong";
  output.textContent = right ? words.right : words.wrong;
  if (!right) return;
  document.body.classList.add("solved");
  document.getElementById("score").textContent = "100";
});
