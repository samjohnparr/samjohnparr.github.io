"use strict";
const $ = (id) => document.getElementById(id);
const [a, b] = lesson.pair,
  c = lesson.clue,
  [u, v] = lesson.exit;
const counts = lesson.counts,
  possible = candidates(a, b, counts);
const survivors = candidates(a, c, possible);
const nav = document.querySelector("nav");
const values = {},
  log = [],
  notes = [];
let page = 0,
  jump = -1,
  trial = null,
  proof = 0,
  second = false,
  rebuilt = false,
  checked = false;
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const val = (id) => (values[id] || "").trim();
const btn = (id, label, primary = false) =>
  `<button id="${id}" class="${primary ? "go" : ""}">${label}</button>`;
const field = (id, label, initial = "", signed = false) =>
  `<label>${label}<input id="${id}" value="${esc(values[id] ?? initial)}" inputmode="${signed ? "text" : "numeric"}" autocomplete="off"></label>`;
const area = (id, label) =>
  `<label>${label}<textarea id="${id}" rows="2">${esc(values[id])}</textarea></label>`;
const select = (id, label, opts, initial = "") =>
  `<label>${label}<select id="${id}">${opts.map((o) => `<option ${String(values[id] ?? initial) === String(o) ? "selected" : ""} value="${o}">${o || "Choose"}</option>`).join("")}</select></label>`;
const fold = (label, text) =>
  `<details><summary>${label}</summary>${text}</details>`;
const nums = (xs) => xs.map((x) => `<b class="slip">${x}</b>`).join("");
const row = (html) => `<div class="row">${html}</div>`;
const panel = (head, html) =>
  `<section class="board"><h2>${head}</h2>${html}</section>`;
const letters = (n) => ["", ..."ABCDEF".slice(0, n)];
const eq = (x, n) =>
  `${x} = ${n} × ${Math.floor(x / n) < 0 ? "(" + Math.floor(x / n) + ")" : Math.floor(x / n)} + <strong>${mod(x, n)}</strong>`;
function grid(n, xs, marked = []) {
  return `<div class="trays" style="--n:${n}">${letters(n)
    .slice(1)
    .map(
      (l) =>
        `<div><strong>${l}</strong>${xs
          .filter((x) => tray(x, n) === l)
          .map(
            (x) =>
              `<b class="slip ${marked.includes(x) ? "lit" : ""}">${x}</b>`,
          )
          .join("")}</div>`,
    )
    .join("")}</div>`;
}
function say(t = "") {
  $("message").textContent = t;
}
function feedback(t) {
  say(t);
  $("message").scrollIntoView({ block: "nearest" });
}
function remember(t) {
  notes.push(t);
}
function showInfo(title, html) {
  $("dialogTitle").textContent = title;
  $("info").innerHTML = html;
  document.querySelector("dialog").showModal();
}
function read(id, signed = false) {
  return readInt($(id).value, signed, lesson.max);
}
function render(focus) {
  nav.innerHTML = lesson.steps
    .map(
      (s, i) =>
        `<button data-page="${i}" ${page === i ? 'aria-current="step"' : ""}>0${i + 1} &nbsp;${s}</button>`,
    )
    .join("");
  $("task").innerHTML = [
    find,
    test,
    explain,
    rebuild,
    check,
    overview,
    rationale,
  ][page]();
  $("teacher").textContent = page >= 5 ? "Student view" : "Teacher view";
  $("back").disabled = page === 0;
  $("next").textContent = [
    "Next",
    "Next",
    "Next",
    "Next",
    "Finish",
    "Start activity",
    "Return to activity",
  ][page];
  say();
  if (focus && $(focus)) $(focus).focus({ preventScroll: true });
}
function go(i) {
  page = i;
  render();
  $("task").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function layout(tag, title, left, right) {
  return `<p class="kicker">${tag}</p><h1>${title}</h1><div class="split"><article>${left}</article>${right}</div>`;
}
function find() {
  const steps = (b - a) / 4,
    x = a + 4 * jump;
  let board = panel(
    "Order slips",
    grid(4, [1, 2, 3, 4, 5, 6, 7, 8]) +
      `<p>Slip ${a} is in B. Which tray holds ${b}?</p>` +
      row(nums([a, b])),
  );
  if (jump >= 0)
    board = panel(
      "Tray B",
      row(
        nums([2, 6, 10]) +
          Array.from(
            { length: jump + 1 },
            (_, i) =>
              `<b class="slip ${i === jump ? "lit" : ""}">${a + 4 * i}</b>`,
          ).join(""),
      ) +
        `<p class="formula">${a} + ${jump} × 4 = ${x}</p>` +
        row(
          (jump < steps
            ? btn("step", "Jump by 4", true) + btn("skip", "Show all")
            : "") + btn("again", "Try again"),
        ) +
        `<p>What are the terms? What is the common difference?</p>` +
        (jump === steps
          ? row(
              select("zero", "Tray for 24", letters(4)) +
                btn("zeroCheck", "Check 24"),
            ) +
            fold(
              "Why does zero matter?",
              "24 completes six rounds in D. If slip 15 goes missing, slip 16 still closes the fourth round in D. Always match the exact number before handing over an order.",
            )
          : ""),
    );
  return layout(
    "School canteen",
    "Where does slip " + b + " go?",
    `<p>${lesson.welcome}</p>` +
      row(
        select("prediction", "My prediction", letters(4)) +
          btn("predict", "Trace the slips", true),
      ) +
      area("reason", "Why that tray?") +
      fold("Hint", "Start at 14. How many places bring you back to B?") +
      fold("How to work", lesson.start) +
      fold("Our goals", goals()),
    board,
  );
}
function trialText(t) {
  const { x, y, n } = t;
  return `${n} trays. ${x} in ${tray(x, n)}, ${y} in ${tray(y, n)}. Remainders ${mod(x, n)} and ${mod(y, n)}. Difference ${y - x}.`;
}
function test() {
  let out = "Choose two slips and a tray count. Then select Test pair.";
  if (trial) {
    const { x, y, n } = trial;
    out =
      grid(n, [...new Set([x, y])], [x, y]) +
      `<p>${trialText(trial)}</p><strong>${match(x, y, n) ? "Same tray" : "Different trays"}</strong>` +
      fold("Show division", `<p>${eq(x, n)}</p><p>${eq(y, n)}</p>`);
  }
  return layout(
    "Partner challenge",
    "When do slips meet?",
    area("idea", lesson.conjecture) +
      `<p>${lesson.challenge}</p>` +
      row(
        field("x", "First slip", a) +
          field("y", "Second slip", b) +
          select("n", "Trays", counts, 4),
      ) +
      row(btn("run", "Test pair", true) + btn("retry", "Try again")) +
      `<small>Use slips 1 to ${lesson.max}. Change one thing at a time.</small>` +
      area("revision", "What would you change in your rule?") +
      fold(
        "Hint",
        "Keep 14 and 26. Try five trays. Now test 14 and 16 with four trays.",
      ),
    panel(
      "Last test, selected slips only",
      out +
        fold(
          "Trial log (" + log.length + ")",
          log.map((t) => `<p>${trialText(t)}</p>`).join("") || "No trials yet.",
        ),
    ),
  );
}
function explain() {
  const lines = [
    `<p>${eq(b, 4)}<br>${eq(a, 4)}</p>`,
    `<p>${b} − ${a} = 4 × (6 − 3) + <s>2 − 2</s><br>12 = 3 × 4</p><small>The equal remainders cancel.</small>`,
    `<p>${b} ≡ ${a} (mod 4)</p><small>Read this as “26 is congruent to 14 modulo 4.”</small>`,
  ];
  return layout(
    "From slips to integers",
    "Why does the rule work?",
    `<p>Compare 26 and 14 in four trays. What disappears when we subtract their division equations?</p>` +
      (proof === 3
        ? `<p>For integers a and b and a positive integer n, a ≡ b (mod n) means a − b = kn for an integer k.</p>` +
          fold(
            "Prove both directions",
            `<p>Same remainder. Write a = np + r and b = nq + r, with integer quotients and 0 ≤ r &lt; n. Subtract to get a − b = n(p − q).</p><p>Whole rounds. If a − b = kn and b = nq + r, then a = n(q + k) + r. The remainder is still r, even when k is zero or negative.</p>`,
          ) +
          fold(
            "Integer lab",
            `<p>Only positive slips go in trays. A residue class includes every integer with that remainder. Try −999 to 999 using the minus key.</p>` +
              row(
                field("ia", "a", -2, true) +
                  field("ib", "b", 14, true) +
                  select("im", "Modulus", counts, 4),
              ) +
              btn("compare", "Compare") +
              '<p id="integer" role="status"></p>',
          )
        : fold(
            "Hint",
            "Write each number as complete rounds plus what remains.",
          )) +
      area("why", "Why can a whole round go either way?"),
    panel(
      "Tray B",
      row(nums([2, 6, 10, 14, 18, 22, 26])) +
        `<div class="formula">${lines.slice(0, proof).join("")}</div>` +
        row(
          (proof < 3
            ? btn(
                "reveal",
                ["Divide", "Subtract", "Write congruence"][proof],
                true,
              )
            : "") + btn("restart", "Try again"),
        ),
    ),
  );
}
function rebuild() {
  const id = second ? "last" : "first";
  const boxes = counts
    .map(
      (n) =>
        `<label class="box"><input type="checkbox" id="${id + n}" ${values[id + n] ? "checked" : ""}>${n}</label>`,
    )
    .join("");
  return layout(
    "Yesterday’s setup",
    "How many trays were there?",
    `<p>The trays have been put away. Yesterday the helper used 3, 4, 5 or 6 trays and the same starting rule. Both notes refer to that one setup.</p>
    <p>Select every count still possible.</p>` +
      row(boxes) +
      area(id + "reason", "What rules out the other counts?") +
      row(
        btn("verify", second ? "Reconstruct" : "Check possibilities", true) +
          btn("redo", "Try again"),
      ) +
      fold(
        "Hint",
        "Which tray counts fit a whole number of times into the difference?",
      ) +
      fold(
        "Test a count",
        row(
          select("guess", "Trays", counts, 3) + btn("guessTest", "Test count"),
        ) + '<p id="result" role="status"></p>',
      ),
    panel(
      "Canteen notes",
      `<p class="note">01 &nbsp; Slips ${a} and ${b} were together.</p>` +
        (second
          ? `<p>Still possible after note 1 &nbsp; ${possible.join(", ")}</p><p class="note">02 &nbsp; Slips ${a} and ${c} were together too.</p>`
          : "<p>Check your choices to open the second note.</p>") +
        (rebuilt
          ? grid(survivors[0], [a, c, b]) +
            `<p>Of the allowed counts, only ${survivors[0]} divides both ${b - a} and ${c - a}.</p>`
          : ""),
    ),
  );
}
function check() {
  return layout(
    "Individual exit task",
    "A new lunch shift",
    `<p>Today there are five trays. Do ${u} and ${v} go together? Name both trays. Give a different slip from 1 to ${lesson.max} that joins ${u}.</p>` +
      row(
        select("tu", "Slip " + u, letters(5)) +
          select("tv", "Slip " + v, letters(5)) +
          field("extra", "Another slip"),
      ) +
      area("exit", "Explain using both remainders and the difference.") +
      select("six", "With six trays, do they stay together?", [
        "",
        "Yes",
        "No",
      ]) +
      area("sixwhy", "Give the new locations and explain.") +
      row(btn("grade", "Check answers", true) + btn("clearExit", "Try again")),
    panel(
      "Self-check",
      `<p>Use the exact slip numbers. Ask a partner or teacher to review your reasoning.</p>` +
        fold(
          "Hint",
          "Which tray finishes each round? Count the rounds in a gap of 15.",
        ) +
        (checked
          ? fold(
              "Worked answer",
              `<p>Both end a round in E. Both remainders are 0 and ${v} − ${u} = 15 = 3 × 5. For instance, 40 also ends a round.</p><p>With six trays, ${u} goes to ${tray(u, 6)} and ${v} to ${tray(v, 6)}. Six does not divide 15.</p>`,
            )
          : "") +
        "<p>Choose Print work to print or save a record of your answers. Reloading clears this page and the other steps.</p>",
    ),
  );
}
function goals() {
  return (
    "<ol>" + lesson.goals.map((s) => "<li>" + s + "</li>").join("") + "</ol>"
  );
}
function overview() {
  return layout(
    "Teacher view",
    "Congruence of integers modulo n",
    "<p>" +
      lesson.overview +
      "</p>" +
      fold(
        "Facilitation notes",
        "Allow 27 minutes. Ask for a reason before each reveal. Swap partner roles. Collect an individual explanation at the end.",
      ) +
      fold(
        "Answer notes",
        "26 goes in B. 24 goes in D. Try 14 and 16 against the parity claim. The first gap admits 3, 4 and 6, the second leaves 4. At exit look for E and E, then E and B.",
      ) +
      btn("design", "Design rationale"),
    panel("Learning objectives", goals()),
  );
}
function rationale() {
  return layout(
    "Teacher view",
    "Why use this arrangement?",
    lesson.rationale.map(([h, t]) => `<h2>${h}</h2><p>${t}</p>`).join(""),
    panel(
      "Evidence of understanding",
      "<p>Picking B may be a guess. Ask what stays the same when a slip moves through a whole round, then ask why the reverse also holds.</p>" +
        btn("sources", "Show credits") +
        btn("overview", "Overview") +
        (location.hostname === "samjohnparr.github.io"
          ? '<p class="address">Try it at ' +
            esc(location.origin + location.pathname) +
            "</p>"
          : ""),
    ),
  );
}
function credits() {
  showInfo(
    "Sources and credits",
    `<p>Samuel John E. Parreño<br>EDMT 207, UP Open University</p>
  <p>UP Open University. <em>Math D, Number Theory and Algebra for Teachers</em>, Unit III, Module 10, pp. 161–163. Definitions 10.1 and 10.2, SAQ 10-4 and properties of congruence.</p>
  <p><a href="https://www.deped.gov.ph/wp-content/uploads/SHS_GM_Q1_LE2.pdf">DepEd General Mathematics, Grade 11, Quarter 1, Unit 2</a>. Arithmetic sequences, competencies 4 and 5.</p>
  <p>Design influences include Ybañez and Vistro-Yu on visualization (2020, 2023) and Ombid, Ybañez and Vistro-Yu on contextual tasks (2023).</p>
  <p>OpenAI. (2026). <a href="https://chatgpt.com/">ChatGPT</a> [AI tool]. Used to generate the draft activities, interface code, diagrams and presentation materials.</p>`,
  );
}
function printWork() {
  const fields = {
    prediction: "Tray for 26",
    reason: "Prediction reason",
    zero: "Tray for 24",
    idea: "First rule",
    revision: "Revised rule",
    why: "Whole rounds",
    firstreason: "Note 1",
    lastreason: "Note 2",
    tu: "Tray for 35",
    tv: "Tray for 50",
    extra: "Another slip",
    exit: "Five trays",
    six: "Still together?",
    sixwhy: "Six trays",
  };
  $("record").innerHTML =
    "<h1>Saang Tray?</h1><h2>My responses</h2>" +
    Object.entries(fields)
      .map(
        ([k, label]) =>
          `<p><b>${label}</b> &nbsp;${esc(values[k]) || "________"}</p>`,
      )
      .join("") +
    "<h2>Trials and earlier attempts</h2>" +
    [...log.map(trialText), ...notes].map((t) => `<p>${esc(t)}</p>`).join("");
  window.print();
}
document.addEventListener("input", (e) => {
  const el = e.target;
  values[el.id] = el.type === "checkbox" ? el.checked : el.value;
  say();
  if (rebuilt && el.id.startsWith("last") && el.type === "checkbox") {
    rebuilt = false;
    render(el.id);
  }
  if (el.id === "guess") $("result").textContent = "";
  if (["ia", "ib", "im"].includes(el.id)) $("integer").textContent = "";
});
const actions = {
  teacher: () => go(page >= 5 ? 0 : 5),
  design: () => go(6),
  overview: () => go(5),
  back: () => go(page === 5 ? 0 : page - 1),
  next: () =>
    page === 4
      ? showInfo(
          "Before you leave",
          "Print work to keep a copy. Ask your partner to explain why the rule works.",
        )
      : go(page < 4 ? page + 1 : 0),
  credits,
  sources: credits,
  print: printWork,
  reset() {
    if (confirm("Clear all responses and trials and start over?"))
      location.reload();
  },
  predict() {
    if (!val("prediction") || !val("reason"))
      return feedback("Choose a tray and give a reason first.");
    remember("26 in " + val("prediction") + ". " + val("reason"));
    jump = 0;
    render("step");
    feedback("Start in B at 14. Take one whole round at a time.");
  },
  step() {
    jump++;
    render(jump < 3 ? "step" : "zero");
    feedback(
      jump < 3
        ? "Now at " + (a + 4 * jump) + " in B."
        : "26 lands in B. Compare with your prediction. The common difference is 4.",
    );
  },
  skip() {
    jump = 2;
    actions.step();
  },
  again() {
    jump = -1;
    delete values.prediction;
    render("prediction");
  },
  zeroCheck() {
    feedback(
      val("zero") === tray(24, 4)
        ? "Yes. D ends the sixth round."
        : "Which tray gets 4, 8 and 12? Try again.",
    );
  },
  run() {
    if (!val("idea")) return feedback("Record your initial rule first.");
    const x = read("x"),
      y = read("y"),
      n = Number($("n").value);
    if (x === null || y === null)
      return feedback("Use whole slip numbers from 1 to " + lesson.max + ".");
    trial = { x, y, n };
    log.push(trial);
    render("run");
    feedback(trialText(trial));
  },
  retry() {
    trial = null;
    for (const k of ["x", "y", "n"]) delete values[k];
    render("x");
  },
  reveal() {
    proof++;
    render(proof < 3 ? "reveal" : "restart");
    feedback(
      [
        "",
        "Both remainders are 2.",
        "The gap is three whole rounds.",
        "The numbers are congruent modulo four.",
      ][proof],
    );
  },
  restart() {
    proof = 0;
    render("reveal");
  },
  compare() {
    const x = read("ia", true),
      y = read("ib", true),
      n = Number($("im").value);
    if (x === null || y === null)
      return ($("integer").textContent = "Enter integers from −999 to 999.");
    $("integer").innerHTML =
      eq(x, n) +
      "<br>" +
      eq(y, n) +
      `<br>${x} ${match(x, y, n) ? "≡" : "≢"} ${y} (mod ${n}). Difference ${x - y}.`;
    remember($("integer").innerText);
  },
  guessTest() {
    const n = Number($("guess").value);
    $("result").textContent =
      `Gap ${b - a} leaves ${mod(b - a, n)} after division by ${n}.` +
      (second ? ` Gap ${c - a} leaves ${mod(c - a, n)}.` : "");
  },
  verify() {
    const k = second ? "last" : "first",
      chosen = counts.filter((n) => values[k + n]);
    if (!chosen.length || !val(k + "reason"))
      return feedback("Select at least one count and explain your choice.");
    remember(k + " choices " + chosen.join(", ") + ". " + val(k + "reason"));
    const target = second ? survivors : possible;
    if (chosen.join() !== target.join())
      return feedback(
        chosen.some((n) => !target.includes(n))
          ? "At least one selected count leaves a partial round. Use Test a count."
          : "Those counts work. Is there another divisor? Try each allowed count.",
      );
    if (second) rebuilt = true;
    else second = true;
    render(rebuilt ? "redo" : "last3");
    feedback(
      rebuilt
        ? "Four fits both gaps. Check your reasoning with a partner."
        : "Now use both notes. Select the remaining count.",
    );
  },
  redo() {
    for (const k of ["first", "last"])
      for (const n of counts) delete values[k + n];
    second = rebuilt = false;
    render("first3");
  },
  grade() {
    const extra = read("extra");
    if (!["tu", "tv", "exit", "six", "sixwhy"].every(val) || extra === null)
      return feedback(
        "Fill in all answers. Use a whole slip number from 1 to 999.",
      );
    remember(
      [
        val("tu"),
        val("tv"),
        extra,
        val("exit"),
        val("six"),
        val("sixwhy"),
      ].join(" / "),
    );
    checked = true;
    render("grade");
    if (val("tu") !== tray(u, 5) || val("tv") !== tray(v, 5))
      return feedback("Check where a complete round ends.");
    if ([u, v].includes(extra) || !match(u, extra, 5))
      return feedback("Use a different number that completes a round of five.");
    if (val("six") !== "No")
      return feedback("Does 15 contain a whole number of sixes?");
    feedback(
      "The tray choices, extra slip and Yes/No answer agree. Review both written reasons with your teacher.",
    );
  },
  clearExit() {
    for (const k of ["tu", "tv", "exit", "six", "sixwhy", "extra"])
      delete values[k];
    checked = false;
    render("tu");
  },
};
document.addEventListener("click", (e) => {
  const el = e.target.closest("button");
  if (!el) return;
  if (el.dataset.page !== undefined) return go(Number(el.dataset.page));
  if (Object.hasOwn(actions, el.id)) actions[el.id]();
});
render();
// Direct reload must clear browser-restored form state as well.
window.addEventListener("pageshow", (e) => {
  if (!e.persisted) render();
});
