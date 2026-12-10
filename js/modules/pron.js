// Phần Pronunciation của từng unit (Tiếng Anh 11 – Global Success), làm theo ảnh sách
const PRON = [
  {
    // Unit 1
    title: "Strong and weak forms of auxiliary verbs",
    remember: {
      ul: [
        "Auxiliary verbs at the beginning of Yes/No questions do not receive stress and are pronounced in their weak forms.",
        "At the end of short answers, they often receive stress and are pronounced in their strong forms.",
      ],
    },
    ex: [
      {
        n: 1,
        type: "ws",
        title:
          "Listen and repeat. Pay attention to the strong and weak forms of the auxiliary verbs. Then practise saying them.",
        rows: [
          {
            w: ["{Do} you ...?", "/də/", "Do you like it?"],
            s: ["I {do}.", "/duː/", "Yes, I do."],
          },
          {
            w: ["{Does} she ...?", "/dəz/", "Does she live here?"],
            s: ["She {does}.", "/dʌz/", "Yes, she does."],
          },
          {
            w: ["{Can} I ...?", "/kən/", "Can I come in?"],
            s: ["You {can}.", "/kæn/", "Yes, you can."],
          },
          {
            w: ["{Could} we ...?", "/kəd/*", "Could we go now?"],
            s: ["We {could}.", "/kʊd/*", "Yes, we could."],
          },
        ],
        dlg: [
          ["Mark", "{Have} you started working out again?", "/həv/", "wk"],
          ["Nam", "Yes, I {have}.", "/hæv/", "stg"],
          ["Mark", "{Was} it your grandfather who taught you?", "/wəz/", "wk"],
          ["Nam", "Yes, it {was}.", "/wɒz/", "stg"],
        ],
      },
    ],
  },
  {
    // Unit 2
    title: "Contracted forms",
    ex: [
      {
        n: 1,
        type: "rep",
        fullAll: true,
        title:
          "Listen and repeat. Pay attention to the contracted forms in the following sentences. What are their full forms?",
        items: [
          [
            "Today, we'll talk about the generation gap.",
            "Today, we will talk about the generation gap.",
          ],
          ["You're right, Mark.", "You are right, Mark."],
          ["We can't avoid daily arguments.", "We cannot avoid daily arguments."],
          ["That's a good point.", "That is a good point."],
          ["No, they don't.", "No, they do not."],
          [
            "Now let's continue our discussion with...",
            "Now let us continue our discussion with...",
          ],
        ],
      },
      {
        n: 2,
        type: "choose",
        title: "Listen and choose what you hear: contracted or full forms.",
        items: [
          [
            ["A", [["What's", "What is"], " the topic of today's discussion?"]],
            ["B", [["We'll", "We will"], " talk about the generation gap."]],
          ],
          [
            ["A", [["Don't you", "Do you not"], " live with your grandparents?"]],
            ["B", ["No, I ", ["don't", "do not"], "."]],
          ],
          [
            [
              "A",
              [
                "I'm not sure ",
                ["who'll", "who will"],
                " be the next presenter. Will you speak next?",
              ],
            ],
            ["B", ["Yes, ", ["I'll", "I will"], "."]],
          ],
        ],
      },
    ],
  },
  {
    // Unit 3
    title: "Linking final consonants to initial vowels",
    remember: {
      ul: [
        "When we speak naturally, we don't pause between most words. We usually link the end and beginning of some words so that they are easy to say and flow together smoothly.",
        "Consonant-to-vowel linking is very common and occurs between a word ending with a consonant sound and a word beginning with a vowel sound.",
      ],
    },
    ex: [
      {
        n: 2,
        type: "link",
        title: "Listen and mark (‿) the consonant and vowel sounds that are linked.",
        items: [
          ["Traffic jams are the city's biggest problem, especially during rush hour.", [1, 9]],
          ["This is the most beautiful city I've ever visited.", [0, 6]],
          ["Would you like a guided tour of the city this afternoon?", [2, 9]],
          ["The Fine Art Museum was built in the new urban area last year.", [1, 5, 9]],
        ],
      },
    ],
    note: "Đáp án nối âm do app tự phân tích theo quy tắc “phụ âm cuối + nguyên âm đầu”, có thể khác đáp án của sách đôi chút. Chạm vào dấu ‿ giữa hai từ để đánh dấu, rồi bấm “Kiểm tra”.",
  },
  {
    // Unit 4
    title: "Elision of vowels",
    remember: {
      p: [
        "Elision is the omission of sounds or syllables in fast, informal speech.",
        "Weak vowels, such as the schwa sound /ə/, can be omitted before /l/, /n/, or /r/. As a result, the words have one less syllable than the spelling suggests.",
      ],
    },
    ex: [
      {
        n: 2,
        type: "rep",
        title: "Listen and repeat. Pay attention to the words with elision.",
        items: [
          ["Let's find the {correct} answer!", "", "correct → /kˈrekt/ (bỏ /ə/ đầu)"],
          [
            "We also provide mobile {library} services in rural areas.",
            "",
            "library → /ˈlaɪbri/ (2 âm tiết, không phải 3)",
          ],
          [
            "My {family} will move to a {different} country.",
            "",
            "family → /ˈfæmli/ · different → /ˈdɪfrənt/ (mỗi từ bớt 1 âm tiết)",
          ],
          [
            "Please bring your {dictionary} to the {history} class.",
            "",
            "dictionary → /ˈdɪkʃənri/ · history → /ˈhɪstri/",
          ],
        ],
      },
    ],
  },
  {
    // Unit 5
    title: "Sentence stress and rhythm",
    remember: {
      ul: [
        "Content words (e.g. main verbs, nouns, adjectives, and adverbs) are often stressed, while grammatical words (e.g. conjunctions, pronouns, prepositions, auxiliaries, articles) are not.",
        "This combination of stressed and unstressed syllables produces the rhythm of spoken English.",
        "To sound natural and fluent, you should try to stress the correct words in your spoken sentences.",
      ],
    },
    ex: [
      {
        n: 2,
        type: "stress",
        title: "Underline the stressed words in the sentences. Listen and check.",
        items: [
          [
            "The village was completely destroyed by floods.",
            ["village", "completely", "destroyed", "floods"],
            [],
          ],
          [
            "Some gases are released into the air through human activities.",
            ["gases", "released", "air", "human", "activities"],
            ["some"],
          ],
          [
            "Has the earth's temperature increased in the past few years?",
            ["earth's", "temperature", "increased", "past", "years"],
            ["few"],
          ],
          [
            "Some environmental disasters will become more frequent.",
            ["environmental", "disasters", "become", "frequent"],
            ["some", "more"],
          ],
        ],
      },
    ],
  },
];

// ---- Tính năng AI gắn vào đúng unit (theo mô tả trong ảnh) ----
PRON[0].ex.push(
  {
    n: "★",
    type: "pair",
    u: 0,
    title:
      "Work in pairs – Interactive AI Partner: bạn đóng vai Nam hoặc Mark, AI đóng vai nhân vật còn lại",
    goal: "AI kiểm tra bạn có tự động chuyển từ dạng yếu ở câu hỏi (Have /həv/) sang dạng mạnh ở câu trả lời (have /hæv/) hay không.",
    names: { A: "Mark", B: "Nam" },
    roleLbl: { B: "Tôi là Nam (trả lời)", A: "Tôi là Mark (hỏi)" },
    gA: "m",
    gB: "m",
    pairs: [
      ["Have you started working out again?", "Yes, I have."],
      ["Was it your grandfather who taught you?", "Yes, it was."],
    ],
  },
);
PRON[1].ex.push({
  n: "★",
  type: "pair",
  u: 1,
  title: "Work in pairs – Context-based Dialogue Roleplay (Conversation A – B)",
  goal: "AI phân tích bạn có phát âm tự nhiên We'll /wiːl/ thay vì lúng túng đọc thành We will hay không.",
  names: { A: "A", B: "B" },
  roleLbl: { B: "Tôi là B (trả lời)", A: "Tôi là A (hỏi)" },
  gA: "f",
  gB: "m",
  pairs: [
    ["What's the topic of today's discussion?", "We'll talk about the generation gap."],
    ["Don't you live with your grandparents?", "No, I don't."],
    ["I'm not sure who'll be the next presenter. Will you speak next?", "Yes, I'll."],
  ],
});
PRON[3].ex[0].elision = true;
PRON[3].ex.unshift({
  n: 1,
  type: "strike",
  u: 3,
  title: "Listen and repeat. (Chạm hoặc vuốt vào chữ trong ngoặc để gạch ngang chữ bị nuốt)",
  items: [
    ["hist", "o", "ry", "history"],
    ["diff", "e", "rent", "different"],
    ["t", "o", "night", "tonight"],
    ["c", "o", "rrect", "correct"],
    ["p", "o", "lice", "police"],
    ["diction", "a", "ry", "dictionary"],
  ],
});
PRON[3].ex.push(
  {
    n: "★",
    type: "syl",
    u: 3,
    title: "Đếm âm tiết – đọc từ mục tiêu để AI kiểm tra xem bạn đã nuốt âm chưa",
    words: [
      "dictionary",
      "history",
      "different",
      "library",
      "family",
      "correct",
      "tonight",
      "police",
    ],
  },
  {
    n: "★",
    type: "cmp",
    u: 3,
    title:
      "Slow vs. Fast Speech Comparison – nghe và thu hai kiểu nói: Careful Speech và Informal Fast Speech",
    words: ["history", "different", "dictionary", "library", "family"],
  },
  {
    n: "★",
    type: "speed",
    u: 3,
    title: "Speed Interview – AI hỏi nhanh, bạn trả lời trong 8 giây để luyện phản xạ nuốt âm",
    questions: [
      "What history book do you read?",
      "Is your school different from mine?",
      "Do you use a dictionary every day?",
      "Does your school have a library?",
      "Do you like your family history?",
    ],
  },
);
PRON[4].ex[0].items[2] = [
  "Has the earth's temperature increased in the past few years?",
  ["earth's", "temperature", "increased", "past", "few", "years"],
  [],
];
PRON[4].ex.push(
  {
    n: "★",
    type: "an",
    u: 4,
    title: "Sentence Stress Analyzer – AI quét xem từ nào được nhấn mạnh, từ nào đọc lướt",
    sents: [
      "The planet is getting hotter and hotter.",
      "The village was completely destroyed by floods.",
      "Some gases are released into the air through human activities.",
    ],
  },
  {
    n: "★",
    type: "graph",
    u: 4,
    title: "Rhythm & Pitch Contour Graph – đồ thị nhịp điệu và cao độ",
    keys: "burning, coal, bad, health",
    sents: ["Burning coal is bad for our health.", "The planet is getting hotter and hotter."],
  },
);

const PronUI = (() => {
  let ui = 0,
    pbusy = false,
    activeEx = 0,
    S = {};
  const tok = (t) =>
    t.split(" ").map((w) => ({ w: w.replace(/[{}]/g, ""), hi: w.indexOf("{") >= 0 }));
  const plain = (t) => t.replace(/[{}]/g, "");
  const words = (t, hiCls) =>
    tok(t)
      .map((o) => `<span class="w${o.hi ? " " + (hiCls || "hl") : ""}">${esc(o.w)}</span>`)
      .join(" ");
  const g1 = (s) => s;
  const root = () => $("pron");
  const rate = () => +$("lspeed").value || 0.9;
  const say = (text, g) => Voice.speak(tts(text), { gender: g || "f", rate: rate() });
  const btn = (a, ic, x = "") =>
    `<button type="button" class="ib" data-a="${a}" ${x} aria-label="${a === "say" || a === "hear" ? "Nghe" : "Đọc theo"}">${ic}</button>`;
  const item = (id, text, o = {}) =>
    `<div class="${o.cls || "pit"}" data-id="${id}" data-text="${esc(plain(text))}" data-g="${o.g || "f"}"${o.form ? ` data-form="${o.form}"` : ""}${o.say ? ` data-say="${esc(o.say)}"` : ""}>${o.num ? `<b class="nm">${o.num}.</b>` : ""}${btn("say", "🔊")}<div class="ct">${o.prefix || ""}<span class="txt">${words(text, o.hi)}</span>${o.ipa ? `<span class="ipa ${o.hi || ""}">${esc(o.ipa)}</span>` : ""}${o.extra || ""}${o.analysis ? '<div class="sres wsres" aria-live="polite"></div>' : ""}</div>${btn("mic", "🎤")}<span class="psc"></span></div>`;

  function exHTML(ex, e) {
    if (ex.type === "ws") {
      const cells = ex.rows
        .map(
          (r, i) =>
            item(`e${e}r${i}w`, r.w[0], {
              cls: "cell",
              hi: "wk",
              ipa: r.w[1],
              say: r.w[2],
              form: "weak",
              analysis: true,
            }) +
            item(`e${e}r${i}s`, r.s[0], {
              cls: "cell",
              hi: "stg",
              ipa: r.s[1],
              say: r.s[2],
              form: "strong",
              analysis: true,
            }),
        )
        .join("");
      const dl = ex.dlg
        .map((d, i) =>
          item(`e${e}d${i}`, d[1], {
            cls: "pit",
            hi: d[3],
            ipa: d[2],
            g: "m",
            prefix: `<i class="who">${d[0]}:</i> `,
            form: d[3] === "wk" ? "weak" : "strong",
            analysis: true,
          }),
        )
        .join("");
      return `<div class="wsx"><div class="ws"><div class="h w1">Weak forms</div><div class="h s1">Strong forms</div>${cells}</div><div class="dlgp">${dl}</div></div>`;
    }
    if (ex.type === "rep") {
      return ex.items
        .map((it, i) =>
          item(`e${e}i${i}`, it[0], {
            num: i + 1,
            extra:
              (ex.elision ? '<div class="sres"></div>' : "") +
              (it[1] ? `<div class="fullf" hidden>= ${esc(it[1])}</div>` : "") +
              (it[2] ? `<span class="ipa">${esc(it[2])}</span>` : ""),
          })
            .replace(
              '<div class="pit" ',
              ex.elision ? '<div class="pit" data-elision="1" ' : '<div class="pit" ',
            )
            .replace(
              '<span class="psc"></span>',
              (it[1] ? `<button class="ib" data-a="full" title="Xem dạng đầy đủ">↔</button>` : "") +
                '<span class="psc"></span>',
            ),
        )
        .join("");
    }
    if (ex.type === "choose") {
      S[e] = {
        truth: ex.items.map((it) =>
          it.map((l) => l[1].map((s) => (Array.isArray(s) ? (Math.random() < 0.5 ? 0 : 1) : null))),
        ),
        pick: ex.items.map((it) => it.map((l) => l[1].map((s) => (Array.isArray(s) ? -1 : null)))),
      };
      const rows = ex.items
        .map(
          (it, i) =>
            `<div class="pit chs" data-e="${e}" data-i="${i}"><b class="nm">${i + 1}.</b>${btn("hear", "🔊")}<div class="tx2">${it.map((l, li) => `<div><i class="who">${l[0]}:</i> ${l[1].map((s, si) => (Array.isArray(s) ? `<span class="opt" data-li="${li}" data-si="${si}">${s.map((o, oi) => `<button class="ob" data-a="opt" data-oi="${oi}">${esc(o)}</button>`).join(" / ")}</span>` : esc(s))).join("")}</div>`).join("")}</div></div>`,
        )
        .join("");
      return (
        rows +
        `<div class="row" style="justify-content:flex-start;margin-top:10px"><button class="go" data-a="chk" data-e="${e}">Kiểm tra</button><button class="sec" data-a="again" data-e="${e}">Làm lại</button></div><p class="hint" id="res${e}"></p>`
      );
    }
    if (ex.type === "link") {
      S[e] = { sel: ex.items.map(() => new Set()) };
      const rows = ex.items
        .map((it, i) => {
          const ws = it[0].split(" ");
          const inner = ws
            .map(
              (w, k) =>
                `<span class="w">${esc(w)}</span>` +
                (k < ws.length - 1
                  ? `<button class="gp" data-a="gap" data-g="${k}" aria-label="Nối âm">‿</button>`
                  : ""),
            )
            .join("");
          return `<div class="pit" data-id="e${e}i${i}" data-text="${esc(it[0])}" data-g="f" data-e="${e}" data-i="${i}"><b class="nm">${i + 1}.</b>${btn("say", "🔊")}<div class="ct"><span class="txt lk">${inner}</span></div>${btn("mic", "🎤")}<span class="psc"></span></div>`;
        })
        .join("");
      return (
        rows +
        `<div class="row" style="justify-content:flex-start;margin-top:10px"><button class="go" data-a="chk" data-e="${e}">Kiểm tra</button><button class="sec" data-a="again" data-e="${e}">Làm lại</button></div><p class="hint" id="res${e}"></p>`
      );
    }
    if (ex.type === "stress") {
      S[e] = { sel: ex.items.map(() => new Set()) };
      const rows = ex.items
        .map((it, i) => {
          const ws = it[0].split(" ");
          return `<div class="pit" data-id="e${e}i${i}" data-text="${esc(it[0])}" data-g="f" data-e="${e}" data-i="${i}" data-stress="1"><b class="nm">${i + 1}.</b>${btn("say", "🔊")}<div class="ct"><span class="txt st">${ws.map((w, k) => `<span class="w pk" data-k="${k}">${esc(w)}</span>`).join(" ")}</span><div class="sres"></div></div>${btn("mic", "🎤")}<span class="psc"></span></div>`;
        })
        .join("");
      return (
        rows +
        `<div class="row" style="justify-content:flex-start;margin-top:10px"><button class="go" data-a="chk" data-e="${e}">Kiểm tra</button><button class="sec" data-a="again" data-e="${e}">Làm lại</button></div><p class="hint" id="res${e}"></p>`
      );
    }
    if (ex.type === "pair") {
      S[e] = { role: "B", pair: 0, expect: "" };
      return pairHTML(ex, e);
    }
    if (ex.type === "strike") return strikeHTML(ex, e);
    if (ex.type === "syl") {
      S[e] = { w: ex.words[0] };
      return `<div class="xbox" data-e="${e}" data-x="syl">${sylInner(ex, e)}</div>`;
    }
    if (ex.type === "cmp") {
      S[e] = { w: ex.words[0], cmp: {} };
      return `<div class="xbox" data-e="${e}" data-x="cmp">${cmpInner(ex, e)}</div>`;
    }
    if (ex.type === "an" || ex.type === "graph") {
      S[e] = {};
      return anHTML(ex, e);
    }
    if (ex.type === "speed") {
      S[e] = {};
      return speedHTML(ex, e);
    }
    return "";
  }
  // ---------- Tính năng AI theo unit ----------
  const C = () => Talk.core;
  const boxOf = (el) => el.closest(".xbox"),
    outOf = (b) => b.querySelector(".out");
  const inpOf = (b) => b.querySelector(".pin");
  function pairHTML(ex, e) {
    return `<div class="tkcard xbox" data-e="${e}" data-x="pair"><p class="hint">${esc(ex.goal)}</p>
  <div class="tkrow">${["B", "A"].map((r) => `<button class="pillb" data-a="prole" data-r="${r}" aria-pressed="${r === "B"}">${esc(ex.roleLbl[r])}</button>`).join("")}</div>
  <div class="tkrow"><button class="sec" data-a="ppair" data-d="-1">←</button><b class="pn">Cặp 1/${ex.pairs.length}</b><button class="sec" data-a="ppair" data-d="1">→</button></div>
  <p class="hint ptask"></p>
  <div class="tkrow"><button class="go" data-a="pread">🎤 Đọc theo gợi ý</button><button class="sec" data-a="preset">↻ Làm lại cặp này</button></div>
  <div class="chat out"></div>
  <div class="composer2"><input class="pin" name="pair-input" maxlength="200" placeholder="Hoặc nhắn câu trả lời của riêng bạn…"><div class="tkrow"><button type="button" class="sec" data-a="ptyped">🎤 Đọc câu vừa nhắn</button></div></div></div>`;
  }
  function pairStart(box, speak) {
    const e = +box.dataset.e,
      ex = PRON[ui].ex[e],
      st = S[e],
      p = ex.pairs[st.pair],
      out = outOf(box);
    out.innerHTML = "";
    box.querySelector(".pn").textContent = `Cặp ${st.pair + 1}/${ex.pairs.length}`;
    if (st.role === "B") {
      C().bubble(
        "ai",
        `<b>${esc(ex.names.A)}:</b> ${esc(p[0])} <button class="ib" data-a="preplay" data-t="${esc(p[0])}" data-g="${ex.gA}">🔊</button>`,
        out,
      );
      if (speak) say(p[0], ex.gA);
    }
    st.expect = st.role === "B" ? p[1] : p[0];
    box.querySelector(".ptask").innerHTML =
      `Đến lượt bạn (${esc(ex.names[st.role])}): đọc <b>“${esc(st.expect)}”</b> hoặc tự nhắn câu khác ở ô bên dưới.`;
  }
  async function pairAfter(box) {
    const e = +box.dataset.e,
      ex = PRON[ui].ex[e],
      st = S[e],
      p = ex.pairs[st.pair];
    if (st.role === "A") {
      C().bubble(
        "ai",
        `<b>${esc(ex.names.B)}:</b> ${esc(p[1])} <button class="ib" data-a="preplay" data-t="${esc(p[1])}" data-g="${ex.gB}">🔊</button>`,
        outOf(box),
      );
      await say(p[1], ex.gB);
    }
  }
  async function afterMsg(box) {
    const e = +box.dataset.e,
      ex = PRON[ui].ex[e];
    if (ex.type === "pair") await pairAfter(box);
  }
  async function sendTyped(box, b, typed) {
    const e = +box.dataset.e,
      ex = PRON[ui].ex[e],
      out = outOf(box);
    let text;
    if (typed) {
      text = inpOf(box).value.trim().replace(/\s+/g, " ");
      if (!text) {
        toast("Hãy nhắn một câu tiếng Anh vào ô trước, rồi bấm đọc.");
        inpOf(box).focus();
        return;
      }
    }
    const cap = await C().doCapture(b, { measureAudio: ex.u === 0 });
    if (!cap) return;
    if (!typed) text = cap.alts[0].trim().replace(/\s+/g, " ");
    else inpOf(box).value = "";
    await C().handleMessage(text, cap, typed, out, ex.u, "Work in pairs");
    await afterMsg(box);
  }
  // ----- Unit 4: gạch ngang âm bị nuốt -----
  function strikeHTML(ex, e) {
    return (
      `<p class="hint">Chạm (hoặc vuốt qua) chữ trong ngoặc để “gạch ngang” chữ bị nuốt. Bấm 🔊 để nghe <b>Careful</b> rồi <b>Fast</b> (chữ trong ngoặc mờ đi khi được lướt qua). Bấm 🎤 để đọc, AI đếm số âm tiết bạn phát ra.</p>` +
      ex.items
        .map((r, i) => {
          const info = Feat.ELI[r[3]];
          return `<div class="skrow2" data-w="${r[3]}" data-id="e${e}w${i}"><div class="skline"><b class="nm">${i + 1}.</b><button class="ib" data-a="skplay" aria-label="Nghe">🔊</button><span class="skw">${r[0]}<button class="sk" data-a="sk">(${r[1]})</button>${r[2]}</span><span class="ipa">${info.ipaE}</span><button class="ib" data-a="skmic" aria-label="Đọc theo">🎤</button><span class="psc"></span></div><div class="sres"></div></div>`;
        })
        .join("")
    );
  }
  async function skPlay(row) {
    const w = row.dataset.w,
      sk = row.querySelector(".sk");
    row.classList.add("playing");
    await Voice.speak(w, { gender: "f", rate: 0.6 });
    sk.classList.add("ghost");
    await Voice.speak(w, { gender: "f", rate: 1.05 });
    sk.classList.add("struck");
    sk.classList.remove("ghost");
    row.classList.remove("playing");
  }
  async function skMic(row, b) {
    const w = row.dataset.w,
      i = Feat.ELI[w],
      cap = await C().doCapture(b, { maxMs: 9000, measureAudio: true });
    if (!cap) return;
    const B = C().baseScores(w, cap, true),
      an = B.an,
      out = row.querySelector(".sres");
    record(B.sc, [], []);
    const key = ui + ":" + row.dataset.id;
    store.pbest[key] = Math.max(store.pbest[key] || 0, B.sc);
    const sc = row.querySelector(".psc");
    sc.textContent = B.sc;
    sc.style.color = B.sc >= 90 ? "var(--good)" : B.sc >= 70 ? "var(--mid)" : "var(--bad)";
    if (!an) {
      out.innerHTML = `<p class="hint">Máy nghe được “${esc(cap.alts[0])}” nhưng chưa ghi được âm thanh để đếm âm tiết.</p>`;
      save();
      return;
    }
    const n = an.elisionNuclei || an.nuclei,
      tooSlow = an.dur > i.eli * 0.42 + 0.18,
      unclear = n < 1,
      ok = !unclear && n <= i.eli && !tooSlow;
    const showSc = ok ? B.sc : Math.min(B.sc, unclear ? 70 : 60);
    store.pbest[key] = Math.max(store.pbest[key] || 0, showSc);
    sc.textContent = showSc;
    sc.style.color = showSc >= 90 ? "var(--good)" : showSc >= 70 ? "var(--mid)" : "var(--bad)";
    logAct("pron", `${LESSONS[ui].unit} · Đếm âm tiết “${w}”: ~${n}`, ok ? 95 : unclear ? 70 : 55);
    save();
    out.innerHTML =
      `<div class="aih">${C().ring(showSc)}<div><b>Ước lượng: ${n} âm tiết (${an.dur.toFixed(2)}s)</b><div class="mm">Máy nghe được “${esc(cap.alts[0])}”</div></div></div>` +
      C().items([
        unclear
          ? {
              k: "n",
              h: `Chưa tách rõ số âm tiết của từ “${esc(w)}”. Hãy đọc to, rõ và gần micro hơn rồi thử lại.`,
            }
          : ok
            ? {
                k: "ok",
                h: `Rất tốt! Bạn đã nuốt thành công nguyên âm để giảm từ ${i.full} âm tiết xuống ${i.eli} âm tiết (${i.ipaE}).`,
              }
            : {
                k: "bad",
                h:
                  tooSlow && n <= i.eli
                    ? `Bạn đọc còn kéo dài (${an.dur.toFixed(2)}s), chưa lướt nhanh nguyên âm. Hãy đọc gọn hơn thành ${i.ipaE}.`
                    : `Bạn đang đọc đủ ~${n} âm tiết (${i.ipaF}), chưa nuốt âm. Hãy lướt nhanh hơn để giảm còn ${i.eli} âm tiết: ${i.ipaE}.`,
              },
      ]);
    if (ok && showSc >= 80) confetti();
  }
  // ----- Unit 4 bài 2: chấm nuốt âm trong câu -----
  async function elisionRead(el, b) {
    const cap = await C().doCapture(b, { measureAudio: true });
    if (!cap) return;
    const text = el.dataset.text,
      B = C().baseScores(text, cap, true),
      A = C().ANALYZE[3](text, cap, B);
    const sp = el.querySelectorAll(".txt .w");
    B.res.forEach((s, k) => {
      const x = sp[k];
      if (!x) return;
      x.classList.remove("good", "mid", "bad");
      if (Feat.nrm(B.target[k])) x.classList.add(cls(s));
    });
    const okw = (k) => Feat.nrm(B.target[k]);
    record(
      B.sc,
      B.target.filter((w, k) => okw(k) && B.res[k] < 0.6),
      B.target.filter((w, k) => okw(k) && B.res[k] >= 0.85),
    );
    let overall = A.sub != null ? Math.round(0.5 * B.sc + 0.5 * A.sub) : B.sc;
    if (A.sub != null && A.sub < 50) overall = Math.min(overall, 65);
    const key = ui + ":" + el.dataset.id;
    store.pbest[key] = Math.max(store.pbest[key] || 0, overall);
    const s = el.querySelector(".psc");
    s.textContent = overall;
    s.style.color = overall >= 90 ? "var(--good)" : overall >= 70 ? "var(--mid)" : "var(--bad)";
    el.querySelector(".sres").innerHTML =
      `<div class="aih">${C().ring(overall)}<div><b>AI chấm: ${overall}/100</b><div class="mm">đọc đúng chữ ${B.sc}${A.sub != null ? ` · nuốt âm ${A.sub}` : ""}</div></div></div>` +
      C().items(A.items);
    logAct("pron", `${LESSONS[ui].unit} · Nuốt âm trong câu: “${text.slice(0, 36)}”`, overall);
    save();
    stats();
    if (overall >= 90) confetti();
  }
  // ----- Unit 4: đếm âm tiết -----
  function sylInner(ex, e) {
    const w = S[e].w || ex.words[0],
      i = Feat.ELI[w];
    return `<div class="tkcard"><p class="hint">Chọn một từ, đọc một mình từ đó. AI ước lượng số âm tiết bạn phát ra và cho biết bạn đã nuốt âm chưa.</p>
  <div class="tkrow wrap">${ex.words.map((x) => `<button class="pillb" data-a="sylw" data-w="${x}" aria-pressed="${x === w}">${x}</button>`).join("")}</div>
  <div class="skw big">${i.sp.replace(/\((\w+)\)/, '<span class="sk static">($1)</span>')}</div>
  <p class="hint">Đủ âm: ${i.full} âm tiết ${i.ipaF}<br>Nuốt âm: <b>${i.eli} âm tiết ${i.ipaE}</b></p>
  <div class="tkrow"><button class="sec" data-a="sylplay" data-t="${w}">🔊 Nghe</button><button class="go" data-a="sylread">🎤 Đọc từ này</button></div>
  <div class="sres"></div></div>`;
  }
  async function sylRead(b) {
    const bx = boxOf(b),
      e = +bx.dataset.e,
      w = S[e].w,
      i = Feat.ELI[w],
      out = bx.querySelector(".sres"),
      cap = await C().doCapture(b, { maxMs: 9000, measureAudio: true });
    if (!cap) return;
    const B = C().baseScores(w, cap, true),
      an = B.an;
    record(B.sc, [], []);
    if (!an) {
      out.innerHTML = `<p class="hint">Máy nghe được “${esc(cap.alts[0])}” nhưng chưa ghi được âm thanh để đếm âm tiết.</p>`;
      save();
      return;
    }
    const n = an.elisionNuclei || an.nuclei,
      tooSlow = an.dur > i.eli * 0.42 + 0.18,
      unclear = n < 1,
      ok = !unclear && n <= i.eli && !tooSlow;
    logAct("pron", `${LESSONS[ui].unit} · Đếm âm tiết “${w}”: ~${n}`, ok ? 95 : unclear ? 70 : 55);
    save();
    stats();
    out.innerHTML =
      `<div class="aih">${C().ring(ok ? B.sc : Math.min(B.sc, unclear ? 70 : 60))}<div><b>Ước lượng: ${n} âm tiết (${an.dur.toFixed(2)}s)</b><div class="mm">Máy nghe được “${esc(cap.alts[0])}”</div></div></div>` +
      C().items([
        unclear
          ? {
              k: "n",
              h: `Chưa tách rõ số âm tiết của từ “${esc(w)}”. Hãy đọc to, rõ và gần micro hơn rồi thử lại.`,
            }
          : ok
            ? {
                k: "ok",
                h: `Rất tốt! Bạn đã nuốt thành công nguyên âm để giảm từ ${i.full} âm tiết xuống ${i.eli} âm tiết (${i.ipaE}).`,
              }
            : {
                k: "bad",
                h:
                  tooSlow && n <= i.eli
                    ? `Bạn đọc còn kéo dài (${an.dur.toFixed(2)}s), chưa lướt nhanh nguyên âm. Hãy đọc gọn hơn thành ${i.ipaE}.`
                    : `Bạn đang đọc đủ ~${n} âm tiết (${i.ipaF}), chưa nuốt âm. Hãy lướt nhanh hơn để giảm còn ${i.eli} âm tiết: ${i.ipaE}.`,
              },
      ]);
    if (ok && B.sc >= 80) confetti();
  }
  // ----- Unit 4: so sánh Careful / Fast -----
  function cmpInner(ex, e) {
    const st = S[e],
      w = st.w,
      i = Feat.ELI[w],
      c = st.cmp[w] || {};
    const box = (k, lbl) =>
      `<div class="cmpb"><b>${lbl}</b>${c[k] ? Feat.waveSVG(c[k]) + `<div class="mm">${c[k].dur.toFixed(2)} giây · ~${c[k].elisionNuclei || c[k].nuclei} âm tiết</div>` : '<div class="mm">Chưa thu</div>'}<button class="sec" data-a="cmprec" data-k="${k}">🎤 Thu ${lbl}</button></div>`;
    let verdict = "";
    if (c.careful && c.fast) {
      const r = c.fast.dur / c.careful.dur,
        d = Math.round((1 - r) * 100),
        fn = c.fast.elisionNuclei || c.fast.nuclei,
        cn = c.careful.elisionNuclei || c.careful.nuclei;
      verdict = `<p class="${r <= 0.85 ? "okt" : "hint"}">${r <= 0.85 ? `✅ Sóng âm bản Fast ngắn hơn <b>${d}%</b>` + (fn < cn ? ` và ít âm tiết hơn (${fn} so với ${cn}) – bạn đã nuốt âm!` : " – bạn đã nói nhanh hơn rõ rệt.") : `⚠️ Bản Fast chỉ ngắn hơn ${Math.max(0, d)}%. Hãy lướt nhanh hơn: ${i.ipaE}.`}</p>`;
    }
    return `<div class="tkcard"><div class="tkrow wrap">${ex.words.map((x) => `<button class="pillb" data-a="cmpw" data-w="${x}" aria-pressed="${x === w}">${x}</button>`).join("")}</div>
  <div class="tkrow"><b>${w}</b><span class="ipa">Careful: ${i.slow.replace(/ /g, "-")} · Fast: ${i.ipaE}</span></div>
  <div class="tkrow"><button class="sec" data-a="cmpplay" data-k="careful">🐢 Nghe Careful</button><button class="sec" data-a="cmpplay" data-k="fast">⚡ Nghe Fast</button></div>
  <div class="cmpg">${box("careful", "Careful")}${box("fast", "Fast")}</div>${verdict}</div>`;
  }
  async function cmpRec(b, k) {
    const bx = boxOf(b),
      e = +bx.dataset.e,
      ex = PRON[ui].ex[e],
      st = S[e];
    const cap = await C().doCapture(b, { maxMs: 7000, measureAudio: true, audioOnly: Rec.state.noMeter });
    if (!cap) return;
    const an = cap.frames ? Ana.analyze(cap.frames) : null;
    if (!an) {
      toast("Chưa ghi được âm thanh để so sánh. Hãy thử lại bằng Chrome/Edge.");
      return;
    }
    st.cmp[st.w] = st.cmp[st.w] || {};
    st.cmp[st.w][k] = an;
    bx.innerHTML = cmpInner(ex, e);
    const c = st.cmp[st.w];
    if (c.careful && c.fast) {
      logAct(
        "pron",
        `${LESSONS[ui].unit} · So sánh Careful/Fast “${st.w}”`,
        Math.round(100 * Math.max(0, 1 - c.fast.dur / c.careful.dur)),
      );
      bumpDay();
      save();
      stats();
    }
  }
  // ----- Unit 4: Speed Interview -----
  function hl4(t) {
    return esc(t)
      .split(" ")
      .map((w) => (Feat.ELI[Feat.nrm(w)] ? `<span class="w hl">${w}</span>` : w))
      .join(" ");
  }
  function speedHTML(ex, e) {
    return `<div class="tkcard xbox" data-e="${e}" data-x="speed"><p class="hint">Speed Challenge: AI hỏi nhanh, bạn trả lời <b>trong 8 giây</b>. Nói nhanh sẽ tự nhiên nuốt âm (history → hist-ry).</p>
  <div class="spq">${S[e].sq != null ? hl4(ex.questions[S[e].sq]) : "Bấm “Bắt đầu” để nhận câu hỏi."}</div>
  <div class="spt"></div>
  <div class="tkrow"><button class="go" data-a="spstart">⚡ Bắt đầu thử thách</button><span class="mm">Thắng: <b class="spwin">${store.talk.speed || 0}</b></span></div>
  <div class="chat out"></div></div>`;
  }
  async function speedStart(b) {
    const bx = boxOf(b),
      e = +bx.dataset.e,
      ex = PRON[ui].ex[e],
      st = S[e],
      out = outOf(bx);
    if (Rec.active() || Listen.active()) {
      Rec.stop();
      return;
    }
    if (st.asking) return;
    st.asking = true;
    st.sq = ((st.sq == null ? -1 : st.sq) + 1) % ex.questions.length;
    const q = ex.questions[st.sq];
    bx.querySelector(".spq").innerHTML = hl4(q);
    const tm = bx.querySelector(".spt");
    tm.textContent = "AI đang hỏi…";
    let iv = null;
    try {
      const sp = await Voice.speak(q, { gender: "m", rate: 1.15 });
      if (sp === "cancel") {
        tm.textContent = "";
        return;
      }
      let left = 8;
      tm.textContent = "⏱ 8";
      iv = setInterval(() => {
        left--;
        tm.textContent = left > 0 ? "⏱ " + left : "Hết giờ!";
      }, 1000);
      st.asking = false;
      const cap = await C().doCapture(b, { maxMs: 8000, silenceMs: 1800, measureAudio: true });
      clearInterval(iv);
      iv = null;
      if (!cap) {
        tm.textContent = "";
        return;
      }
      const text = cap.alts[0],
        B = C().baseScores(text, cap, false),
        an = B.an;
      C().userBubble(text, B, false, cap, out);
      const fb = [];
      let win = false;
      if (an) {
        const inTime = an.T1 <= 8.3;
        win = inTime;
        fb.push({
          k: inTime ? "ok" : "bad",
          h: inTime
            ? `Bạn trả lời xong sau ${an.T1.toFixed(1)} giây (dưới 8 giây).`
            : `Bạn trả lời mất ${an.T1.toFixed(1)} giây. Hãy nói gọn và nhanh hơn.`,
        });
        fb.push({
          k: an.rate >= 4.2 ? "ok" : "n",
          h: `Tốc độ ${an.rate.toFixed(1)} âm tiết/giây ${an.rate >= 4.2 ? "– đủ nhanh để tự nhiên nuốt âm." : "– nói nhanh hơn để dễ nuốt âm."}`,
        });
        const ans = C().elisionWords(text);
        if (ans.length) {
          const W = Feat.words(text),
            prof = C().profileOf(an, W);
          if (prof) {
            ans.forEach((t) => {
              const seg = prof[t.i];
              const nuc = Ana.wordNuclei ? Ana.wordNuclei(an, seg.t0, seg.t1) : seg.nuc;
              fb.push(C().elisionLine(t.w, t.info, nuc));
            });
          }
        } else
          fb.push({
            k: "n",
            h: "Hãy dùng thêm từ như history, different, dictionary trong câu trả lời để AI chấm nuốt âm.",
          });
      } else
        fb.push({ k: "n", h: "Chưa ghi được âm thanh nên chưa chấm được thời gian và tốc độ." });
      if (win) {
        store.talk.speed = (store.talk.speed || 0) + 1;
        const w = bx.querySelector(".spwin");
        if (w) w.textContent = store.talk.speed;
      }
      const sc = win ? 90 : 60;
      logAct("pron", `${LESSONS[ui].unit} · Speed Interview: ${win ? "thắng" : "chưa thắng"}`, sc);
      record(Math.round((cap.conf || 0.7) * 100), [], []);
      save();
      stats();
      C().bubble(
        "ai",
        `<div class="aih">${C().ring(sc)}<div><b>${win ? "⚡ Speed Interview: thành công!" : "Chưa kịp 8 giây, thử câu tiếp nhé"}</b></div></div>` +
          C().items(fb),
        out,
      );
      tm.textContent = "";
      if (win) confetti();
    } finally {
      st.asking = false;
      if (iv) clearInterval(iv);
    }
  }
  // ----- Unit 5: phân tích trọng âm + đồ thị nhịp -----
  function anHTML(ex, e) {
    return `<div class="tkcard xbox" data-e="${e}" data-x="${ex.type}"><p class="hint">${ex.type === "an" ? "Chọn hoặc gõ một câu, nghe mẫu rồi đọc. AI phân loại từ nào được nhấn (to, cao độ lớn hơn) và từ nào đọc lướt; nếu bạn đọc đều giọng AI sẽ báo lỗi." : `Đọc câu; app vẽ đồ thị nhịp điệu và cao độ rồi chấm xem các đỉnh nhịp có rơi đúng vào từ khóa (${esc(ex.keys || "")}) hay không.`}</p>
  <div class="tkrow wrap">${ex.sents.map((t) => `<button class="fillb" data-a="pfill" data-t="${esc(t)}">${esc(t)}</button>`).join("")}</div>
  <input class="pin" name="stress-input" value="${esc(ex.sents[0])}" maxlength="140">
  <div class="tkrow"><button class="sec" data-a="panlisten">🔊 Nghe mẫu</button><button class="go" data-a="panread">🎤 Đọc &amp; ${ex.type === "an" ? "phân tích" : "vẽ đồ thị"}</button></div><div class="chat out"></div></div>`;
  }
  async function anRead(box, b) {
    const e = +box.dataset.e,
      ex = PRON[ui].ex[e],
      out = outOf(box),
      text = inpOf(box).value.trim().replace(/\s+/g, " ");
    if (!text) {
      toast("Hãy nhập một câu tiếng Anh.");
      return;
    }
    const cap = await C().doCapture(b, { measureAudio: true });
    if (!cap) return;
    if (ex.type === "an") {
      await C().handleMessage(text, cap, true, out, 4, "Sentence Stress Analyzer");
      return;
    }
    const B = C().baseScores(text, cap, true);
    C().userBubble(text, B, true, cap, out);
    const W = Feat.words(text);
    if (!B.an || W.length < 3) {
      C().bubble(
        "ai",
        "Chưa ghi được âm thanh để vẽ đồ thị. Hãy dùng Chrome/Edge và cho phép micro.",
        out,
      );
      return;
    }
    const prof = C().profileOf(B.an, W);
    if (!prof) {
      C().bubble("ai", "Âm thanh quá ngắn để vẽ đồ thị.", out);
      return;
    }
    const keys = prof.filter((p) => p.content),
      hit = keys.filter((p) => B.an.nucT.some((t) => t >= p.t0 - 0.05 && t <= p.t1 + 0.05)),
      al = keys.length ? hit.length / keys.length : 0,
      sc = Math.round(100 * al);
    record(B.sc, [], []);
    logAct("pron", `${LESSONS[ui].unit} · Đồ thị nhịp điệu: “${text.slice(0, 36)}”`, sc);
    save();
    stats();
    C().bubble(
      "ai",
      `<div class="aih">${C().ring(sc)}<div><b>Rhythm score: ${sc}/100</b><div class="mm">${hit.length}/${keys.length} từ khóa rơi đúng đỉnh nhịp</div></div></div>` +
        C().items([
          {
            k: al >= 0.7 ? "ok" : "bad",
            h:
              al >= 0.7
                ? `Các đỉnh nhịp rơi vào từ khóa: <b>${hit.map((p) => esc(p.w)).join(", ")}</b>.`
                : `Đỉnh nhịp chưa rơi vào: <b>${keys
                    .filter((p) => !hit.includes(p))
                    .map((p) => esc(p.w))
                    .join(", ")}</b>. Hãy nhấn mạnh các từ này.`,
          },
          {
            k: "n",
            h: "Nền xanh = từ nội dung (từ khóa); chấm đen = nhịp (đỉnh âm tiết); đường đỏ = cao độ.",
          },
        ]) +
        Feat.graphSVG(B.an, prof),
      out,
    );
    if (sc >= 85) confetti();
  }
  let dragging = false;
  function skPointer(e) {
    if (e.type === "pointerdown") {
      dragging = !!e.target.closest(".sk");
      return;
    }
    if (e.type === "pointerup" || e.type === "pointercancel") {
      dragging = false;
      return;
    }
    if (dragging && e.type === "pointermove") {
      const t = document.elementFromPoint(e.clientX, e.clientY);
      if (t && t.classList && t.classList.contains("sk")) t.classList.add("struck");
    }
  }
  function exTabLabel(ex) {
    if (ex.type === "ws") return "Bài 1 · Dạng yếu/mạnh";
    if (ex.type === "rep") return ex.elision ? "Bài 2 · Nuốt âm câu" : "Bài 1 · Nghe & Lặp lại";
    if (ex.type === "choose") return "Bài 2 · Nghe & Chọn";
    if (ex.type === "link") return "Bài 2 · Nối âm";
    if (ex.type === "stress") return "Bài 2 · Trọng âm câu";
    if (ex.type === "strike") return "Bài 1 · Gạch âm nuốt";
    if (ex.type === "pair") return "★ Đóng vai cặp";
    if (ex.type === "syl") return "★ Đếm âm tiết";
    if (ex.type === "cmp") return "★ Chậm vs Nhanh";
    if (ex.type === "speed") return "★ Speed Interview";
    if (ex.type === "an") return "★ Phân tích trọng âm";
    if (ex.type === "graph") return "★ Đồ thị nhịp điệu";
    return `Bài ${ex.n}`;
  }
  function render(u, keepEx) {
    Rec.abort();
    Listen.abort();
    ui = u;
    S = {};
    const P = PRON[u];
    activeEx = typeof keepEx === "number" && keepEx >= 0 && keepEx < P.ex.length ? keepEx : 0;
    const tabsHTML =
      P.ex.length > 1
        ? `<div class="subtabs pron-tabs">${P.ex.map((ex, e) => `<button type="button" data-a="pex" data-pe="${e}" aria-pressed="${e === activeEx}">${esc(exTabLabel(ex))}</button>`).join("")}</div>`
        : "";
    const remHTML = P.remember
      ? `<div class="rem"><h4>💡 Remember!</h4>${P.remember.ul ? `<ul>${P.remember.ul.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : P.remember.p.map((x) => `<p>${esc(x)}</p>`).join("")}</div>`
      : "";
    const hasAside = !!remHTML;
    const panesHTML = P.ex
      .map(
        (ex, e) =>
          `<section class="pron-pane" data-pe="${e}"${e === activeEx ? "" : " hidden"}><h3 class="ex"><b>${ex.n}</b> ${esc(ex.title)}${ex.fullAll ? ` <button type="button" class="ib" data-a="fullall" title="Xem tất cả dạng đầy đủ">↔</button>` : ""}</h3>${exHTML(ex, e)}</section>`,
      )
      .join("");
    root().innerHTML = `<div class="pron-head"><div class="phead"><span class="pill">Pronunciation</span><span class="ptitle">${esc(P.title)}</span></div>${tabsHTML}</div><div class="pron-layout${hasAside ? " has-aside" : ""}">${hasAside ? `<aside class="pron-aside">${remHTML}</aside>` : ""}<div class="pron-main">${panesHTML}</div></div>`;
    root()
      .querySelectorAll('.xbox[data-x="pair"]')
      .forEach((b) => pairStart(b, false));
    root()
      .querySelectorAll(".pit[data-id],.cell[data-id]")
      .forEach((el) => {
        const b = store.pbest[ui + ":" + el.dataset.id];
        if (b != null) {
          const s = el.querySelector(".psc");
          s.textContent = b;
          s.style.color = b >= 90 ? "var(--good)" : b >= 70 ? "var(--mid)" : "var(--bad)";
        }
      });
  }
  async function mic(el, b) {
    if (el.dataset.elision) {
      await elisionRead(el, b);
      return;
    }
    if (el.dataset.stress) {
      const e = +el.dataset.e,
        i = +el.dataset.i,
        ws = el.dataset.text.split(" ");
      Talk.stressRead(
        el,
        [...S[e].sel[i]].map((k) => ws[k]),
      );
      return;
    }
    if (ui === 0 && el.dataset.form) {
      const out = el.querySelector(".wsres");
      if (pbusy) {
        Rec.stop();
        Listen.stop();
        return;
      }
      const cap = await C().doCapture(b, { measureAudio: true });
      if (!cap) return;
      if (out) out.innerHTML = "";
      const res = await C().handleMessage(
        el.dataset.say || el.dataset.text,
        cap,
        true,
        out,
        0,
        "Strong/weak forms",
      );
      if (res && res.overall != null) {
        const key = ui + ":" + el.dataset.id;
        store.pbest[key] = Math.max(store.pbest[key] || 0, res.overall);
        const s = el.querySelector(".psc");
        if (s) {
          s.textContent = res.overall;
          s.style.color =
            res.overall >= 90 ? "var(--good)" : res.overall >= 70 ? "var(--mid)" : "var(--bad)";
        }
        save();
      }
      return;
    }
    if (pbusy || Rec.active() || Listen.active()) {
      Rec.stop();
      Listen.stop();
      return;
    }
    if (!window.isSecureContext || !SR) {
      toast(Listen.message(!window.isSecureContext ? "insecure" : "unsupported"));
      return;
    }
    pbusy = true;
    Voice.cancel();
    el.classList.add("recing");
    b.classList.add("on");
    const a = await hear();
    el.classList.remove("recing");
    b.classList.remove("on");
    pbusy = false;
    if (a && a.err === "aborted") return;
    if (a && a.err) {
      toast(Listen.message(a.err));
      return;
    }
    if (!a || !a.length) {
      toast("Chưa nghe thấy giọng bạn, thử lại nhé.");
      return;
    }
    const text = el.dataset.text,
      { best, target } = scoreText(text, a);
    const sp = el.querySelectorAll(".txt .w");
    best.res.forEach((s, k) => {
      const x = sp[k];
      if (!x) return;
      x.classList.remove("good", "mid", "bad");
      if (norm(target[k])) x.classList.add(cls(s));
    });
    const sc = Math.round(best.total * 100),
      ok = (k) => norm(target[k]);
    record(
      sc,
      target.filter((w, k) => ok(k) && best.res[k] < 0.6),
      target.filter((w, k) => ok(k) && best.res[k] >= 0.85),
    );
    const key = ui + ":" + el.dataset.id;
    store.pbest[key] = Math.max(store.pbest[key] || 0, sc);
    const s = el.querySelector(".psc");
    s.textContent = sc;
    s.style.color = sc >= 90 ? "var(--good)" : sc >= 70 ? "var(--mid)" : "var(--bad)";
    if (sc >= 70)
      logAct("pron", `${LESSONS[ui].unit} · ${PRON[ui].title}: “${plain(text).slice(0, 36)}”`, sc);
    save();
    if (sc >= 90) confetti();
  }
  function chooseText(e, i, li) {
    const l = PRON[ui].ex[e].items[i][li][1],
      t = S[e].truth[i][li];
    return l.map((s, si) => (Array.isArray(s) ? s[t[si]] : s)).join("");
  }
  async function onClick(ev) {
    const w = ev.target.closest(".pk");
    if (w) {
      if (w.closest(".pit").dataset.checked) return;
      const it = w.closest(".pit"),
        e = +it.dataset.e,
        i = +it.dataset.i,
        k = +w.dataset.k,
        set = S[e].sel[i];
      if (set.has(k)) {
        set.delete(k);
        w.classList.remove("u");
      } else {
        set.add(k);
        w.classList.add("u");
      }
      return;
    }
    const b = ev.target.closest("button");
    if (!b) return;
    const a = b.dataset.a,
      el = b.closest("[data-text]");
    const box0 = b.closest(".xbox"),
      e0 = box0 ? +box0.dataset.e : null;
    if (a === "pfill") {
      inpOf(box0).value = b.dataset.t;
      return;
    }
    if (a === "acretry") return C().retryAcoustic(b);
    if (a === "panlisten") {
      say(inpOf(box0).value, "f");
      return;
    }
    if (a === "panread") return anRead(box0, b);
    if (a === "preplay") {
      say(b.dataset.t, b.dataset.g);
      return;
    }
    if (a === "prole") {
      S[e0].role = b.dataset.r;
      box0
        .querySelectorAll('[data-a="prole"]')
        .forEach((x) => x.setAttribute("aria-pressed", x.dataset.r === S[e0].role));
      return pairStart(box0, true);
    }
    if (a === "ppair") {
      const n = PRON[ui].ex[e0].pairs.length;
      S[e0].pair = (S[e0].pair + +b.dataset.d + n) % n;
      return pairStart(box0, true);
    }
    if (a === "preset") return pairStart(box0, true);
    if (a === "pread") {
      const cap = await C().doCapture(b, { measureAudio: ui === 0 });
      if (!cap) return;
      await C().handleMessage(
        S[e0].expect,
        cap,
        true,
        outOf(box0),
        PRON[ui].ex[e0].u,
        "Work in pairs",
      );
      return pairAfter(box0);
    }
    if (a === "ptyped") return sendTyped(box0, b, true);
    if (a === "sk") {
      b.classList.toggle("struck");
      return;
    }
    if (a === "skplay") return skPlay(b.closest(".skrow2"));
    if (a === "skmic") return skMic(b.closest(".skrow2"), b);
    if (a === "sylw") {
      S[e0].w = b.dataset.w;
      box0.innerHTML = sylInner(PRON[ui].ex[e0], e0);
      return;
    }
    if (a === "sylplay") return say(b.dataset.t, "f");
    if (a === "sylread") return sylRead(b);
    if (a === "spstart") return speedStart(b);
    if (a === "cmpw") {
      S[e0].w = b.dataset.w;
      box0.innerHTML = cmpInner(PRON[ui].ex[e0], e0);
      return;
    }
    if (a === "cmpplay") {
      return Voice.speak(S[e0].w, { gender: "f", rate: b.dataset.k === "careful" ? 0.6 : 1.05 });
    }
    if (a === "cmprec") return cmpRec(b, b.dataset.k);
    if (a === "say" && el) {
      say(el.dataset.say || el.dataset.text, el.dataset.g);
      return;
    }
    if (a === "mic" && el) {
      mic(el, b);
      return;
    }
    if (a === "full") {
      const f = b.closest(".pit").querySelector(".fullf");
      if (f) f.hidden = !f.hidden;
      return;
    }
    if (a === "fullall") {
      const all = [...root().querySelectorAll(".fullf")],
        show = all.some((x) => x.hidden);
      all.forEach((x) => (x.hidden = !show));
      return;
    }
    if (a === "gap") {
      const it = b.closest(".pit"),
        e = +it.dataset.e,
        i = +it.dataset.i,
        g = +b.dataset.g,
        set = S[e].sel[i];
      b.classList.remove("ok", "bad", "miss");
      if (set.has(g)) {
        set.delete(g);
        b.classList.remove("on");
      } else {
        set.add(g);
        b.classList.add("on");
      }
      return;
    }
    if (a === "opt") {
      const o = b.closest(".opt"),
        it = b.closest(".chs"),
        e = +it.dataset.e,
        i = +it.dataset.i;
      S[e].pick[i][+o.dataset.li][+o.dataset.si] = +b.dataset.oi;
      o.querySelectorAll(".ob").forEach((x) => x.classList.remove("sel", "ok", "bad", "truth"));
      b.classList.add("sel");
      return;
    }
    if (a === "hear") {
      const it = b.closest(".chs"),
        e = +it.dataset.e,
        i = +it.dataset.i;
      await say(chooseText(e, i, 0), "f");
      await new Promise((r) => setTimeout(r, 250));
      await say(chooseText(e, i, 1), "m");
      return;
    }
    if (a === "pex") {
      const pe = +b.dataset.pe;
      if (!Number.isInteger(pe) || pe === activeEx) return;
      Rec.abort();
      Listen.abort();
      Voice.cancel();
      activeEx = pe;
      root()
        .querySelectorAll('.pron-tabs button[data-a="pex"]')
        .forEach((x) => x.setAttribute("aria-pressed", String(+x.dataset.pe === pe)));
      root()
        .querySelectorAll(".pron-pane[data-pe]")
        .forEach((p) => {
          p.hidden = +p.dataset.pe !== pe;
        });
      const pm = root().querySelector(".pron-main");
      if (pm) pm.scrollTop = 0;
      return;
    }
    if (a === "again") {
      render(ui, activeEx);
      return;
    }
    if (a === "chk") {
      check(+b.dataset.e);
      return;
    }
  }
  function check(e) {
    const ex = PRON[ui].ex[e];
    let good = 0,
      tot = 0,
      bad = 0;
    if (ex.type === "choose") {
      root()
        .querySelectorAll(`.chs[data-e="${e}"]`)
        .forEach((it) => {
          const i = +it.dataset.i;
          it.querySelectorAll(".opt").forEach((o) => {
            const li = +o.dataset.li,
              si = +o.dataset.si,
              t = S[e].truth[i][li][si],
              p = S[e].pick[i][li][si];
            tot++;
            const bs = o.querySelectorAll(".ob");
            if (p === t) {
              good++;
              bs[p].classList.add("ok");
            } else {
              bad++;
              if (p >= 0) bs[p].classList.add("bad");
              bs[t].classList.add("truth");
            }
          });
        });
    } else if (ex.type === "link") {
      root()
        .querySelectorAll(`.pit[data-e="${e}"]`)
        .forEach((it) => {
          const i = +it.dataset.i,
            key = new Set(ex.items[i][1]),
            sel = S[e].sel[i];
          it.dataset.checked = 1;
          it.querySelectorAll(".gp").forEach((g) => {
            const k = +g.dataset.g,
              u = sel.has(k),
              kk = key.has(k);
            g.classList.remove("on", "ok", "bad", "miss");
            if (u && kk) {
              g.classList.add("ok");
              good++;
            } else if (u) {
              g.classList.add("bad");
              bad++;
            } else if (kk) g.classList.add("miss");
          });
          tot += key.size;
        });
    } else if (ex.type === "stress") {
      root()
        .querySelectorAll(`.pit[data-e="${e}"]`)
        .forEach((it) => {
          const i = +it.dataset.i,
            key = new Set(ex.items[i][1]),
            opt = new Set(ex.items[i][2]),
            sel = S[e].sel[i];
          it.dataset.checked = 1;
          it.querySelectorAll(".pk").forEach((wd) => {
            const k = +wd.dataset.k,
              n = norm(wd.textContent),
              u = sel.has(k),
              kk = key.has(n),
              oo = opt.has(n);
            wd.classList.remove("ok", "bad", "miss");
            if (u && kk) {
              wd.classList.add("ok");
              good++;
            } else if (u && !oo) {
              wd.classList.add("bad");
              bad++;
            } else if (!u && kk) wd.classList.add("miss");
          });
          tot += key.size;
        });
    }
    const pc = tot ? Math.round((Math.max(0, good - bad * 0.5) / tot) * 100) : 0;
    $("res" + e).textContent =
      `Đúng ${good}/${tot}${bad ? ` · chọn nhầm ${bad}` : ""} → ${pc >= 80 ? "Rất tốt! 🎉" : pc >= 50 ? "Khá ổn, xem lại các chỗ màu đỏ/cam." : "Hãy nghe lại và thử lần nữa."} (xanh: đúng · đỏ: sai · cam: bỏ sót)` +
      (ex.type === "stress"
        ? " Bước 2: bấm 🎤 ở từng câu để đọc to, AI sẽ kiểm chứng bạn có thật sự nhấn đúng các từ đó."
        : "");
    if (ex.type === "stress")
      root()
        .querySelectorAll(`.pit[data-e="${e}"] [data-a="mic"]`)
        .forEach((m) => m.classList.add("nudge"));
    logAct(
      "pron",
      `${LESSONS[ui].unit} · ${PRON[ui].title} · bài ${ex.n}: đúng ${good}/${tot}`,
      pc,
    );
    bumpDay();
    save();
    stats();
  }
  const init = () => {
    const r = document.getElementById("pron");
    if (r && !r.dataset.bound) {
      r.dataset.bound = 1;
      r.addEventListener("click", onClick);
      ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((t) =>
        r.addEventListener(t, skPointer),
      );
    }
  };
  init();
  return { render, init };
})();
