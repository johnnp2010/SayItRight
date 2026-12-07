// Bài test đầu vào: 16 câu, chấm 6 tiêu chí theo thang 5 mức của Ma (2015)
const Test = (() => {
  const TASKS = [
    {
      id: "v1",
      c: "vowels",
      type: "words",
      text: "The ship is next to the sheep.",
      targets: ["ship", "sheep"],
      hint: "ship có /ɪ/ ngắn, sheep có /iː/ dài.",
    },
    {
      id: "v2",
      c: "vowels",
      type: "words",
      text: "Put the full bag by the pool.",
      targets: ["full", "pool"],
      hint: "full /ʊ/ ngắn – pool /uː/ dài.",
    },
    {
      id: "v3",
      c: "vowels",
      type: "words",
      text: "I put my hat on the hot cup.",
      targets: ["hat", "hot", "cup"],
      hint: "hat /æ/, hot /ɒ/, cup /ʌ/ là ba nguyên âm khác nhau.",
    },
    {
      id: "c1",
      c: "consonants",
      type: "words",
      text: "Thank you for the three thick books.",
      targets: ["thank", "three", "thick", "books"],
      hint: "/θ/: đặt đầu lưỡi giữa hai hàm răng; đọc rõ âm cuối của books.",
    },
    {
      id: "c2",
      c: "consonants",
      type: "words",
      text: "This is my brother and the other mother.",
      targets: ["this", "brother", "other", "mother"],
      hint: "/ð/: lưỡi giữa răng và rung dây thanh.",
    },
    {
      id: "c3",
      c: "consonants",
      type: "words",
      text: "She asked for six fresh lists of words.",
      targets: ["asked", "six", "fresh", "lists", "words"],
      hint: "Đọc rõ cụm phụ âm và phụ âm cuối: asked, lists, words.",
    },
    {
      id: "i1",
      c: "intonation",
      type: "into",
      text: "Are you coming to the party?",
      expect: "rise",
      hint: "Câu hỏi Yes/No: lên giọng ở cuối câu ↗",
    },
    {
      id: "i2",
      c: "intonation",
      type: "into",
      text: "I'm going home now.",
      expect: "fall",
      hint: "Câu trần thuật: xuống giọng ở cuối câu ↘",
    },
    {
      id: "i3",
      c: "intonation",
      type: "into",
      text: "What time does the film start?",
      expect: "fall",
      hint: "Câu hỏi Wh-: thường xuống giọng ở cuối câu ↘",
    },
    {
      id: "w1",
      c: "wordstress",
      type: "wstress",
      text: "photograph",
      n: 3,
      s: 0,
      hint: "PHO-to-graph: nhấn âm tiết đầu.",
    },
    {
      id: "w2",
      c: "wordstress",
      type: "wstress",
      text: "photographer",
      n: 4,
      s: 1,
      hint: "pho-TO-gra-pher: nhấn âm tiết thứ hai.",
    },
    {
      id: "w3",
      c: "wordstress",
      type: "wstress",
      text: "development",
      n: 4,
      s: 1,
      hint: "de-VEL-op-ment: nhấn âm tiết thứ hai.",
    },
    {
      id: "r1",
      c: "rhythm",
      type: "rhythm",
      text: "She wants to buy a lot of fresh fruit from the market.",
      hint: "Đọc liền mạch một hơi; nhấn wants, buy, fresh fruit, market và đọc lướt nhẹ to, a, of, from, the.",
    },
    {
      id: "r2",
      c: "rhythm",
      type: "rhythm",
      text: "We could have gone to the park, but it was raining.",
      hint: "Đọc liền mạch; đọc nhẹ could have, to, the, but it was.",
    },
    {
      id: "s1",
      c: "sentstress",
      type: "sstress",
      text: "I didn't say HE stole the money.",
      w: [1, 2, 1, 1, 1, 1, 2],
      key: 3,
      hint: "Nhấn mạnh từ viết HOA: HE.",
    },
    {
      id: "s2",
      c: "sentstress",
      type: "sstress",
      text: "I wanted the BLUE one, not the red one.",
      w: [1, 2, 1, 1, 1, 1, 1, 1, 1],
      key: 3,
      hint: "Nhấn mạnh từ viết HOA: BLUE.",
    },
  ];
  const ACOUSTIC = { into: 1, wstress: 1, rhythm: 1, sstress: 1 };
  const ICO_SPEAKER =
    '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>';
  const ICO_MIC_LG =
    '<svg class="ico-mic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>';
  let S = null;
  const box = () => $("tbox");

  // ---- ghi âm để phân tích ----
  const capture = async (t, cb = {}) => {
    const needAcoustic = !!ACOUSTIC[t.type];
    const cap = await Rec.capture({
      maxMs: 20000,
      silenceMs: Listen.patience(),
      measureAudio: needAcoustic,
      onInterim: cb.onInterim,
      onRetry: () => {
        if (S) S.limited = true;
        if (cb.onRetry) cb.onRetry();
      },
    });
    if (needAcoustic && !cap.frames && S) S.limited = true;
    return cap;
  };

  // ---- chấm điểm từng phần (0..1 hoặc null nếu không đo được) ----
  function evalTask(t, cap) {
    const alts = cap.alts || [];
    if (t.type === "words" && !alts.length) return null;
    const plain = t.text.toLowerCase();
    const sim0 = alts.length ? scoreText(plain, alts).best.total : 0;
    if (t.type === "words") {
      const heard = alts.map((a) => a.split(/\s+/).map(norm).filter(Boolean));
      const hit = t.targets.filter((w) =>
        heard.some((h) => h.some((x) => sim(w, x) >= 0.9)),
      ).length;
      return hit / t.targets.length;
    }
    const an = Ana.analyze(cap.frames);
    if (t.type === "into") {
      const a = Ana.intonation(an, t.expect);
      return a == null ? null : a * (sim0 >= 0.5 ? 1 : 0.6);
    }
    if (t.type === "wstress") {
      const heard = alts.map((a) => a.split(/\s+/).map(norm).filter(Boolean));
      const m = heard.some((h) => h.some((x) => sim(norm(t.text), x) >= 0.85)) ? 1 : 0;
      const a = Ana.wordStress(an, t.n, t.s);
      return a == null ? null : 0.35 * m + 0.65 * a;
    }
    if (t.type === "rhythm") {
      const a = Ana.rhythm(an);
      return a == null ? null : a * (sim0 >= 0.55 ? 1 : 0.6);
    }
    if (t.type === "sstress") {
      const a = Ana.sentStress(an, t.w, t.key);
      return a == null ? null : 0.3 * Math.min(1, sim0 / 0.9) + 0.7 * a;
    }
    return null;
  }

  // ---- giao diện ----
  const labelOf = (o) =>
    o < 2
      ? "Cần cải thiện nhiều"
      : o < 3
        ? "Đang tiến bộ"
        : o < 4
          ? "Khá"
          : o < 4.6
            ? "Tốt"
            : "Rất tốt";
  function resultHTML(tst, prev) {
    const rows = CRITS.map((c) => {
      const lv = tst.levels[c],
        R = RUBRIC[c],
        d = prev && prev.levels && prev.levels[c] && lv ? lv - prev.levels[c] : 0;
      const seg = [1, 2, 3, 4, 5]
        .map((k) => `<i class="${lv && k <= lv ? "on" : ""}"></i>`)
        .join("");
      const delta = d
        ? ` <span class="dl ${d > 0 ? "pos" : "neg"}">${d > 0 ? "▲ +" : "▼ "}${d}</span>`
        : "";
      const body = lv
        ? `<p class="en">${R.lv[lv][0]}</p><p class="vn">${R.lv[lv][1]}</p>`
        : `<p class="vn">Chưa đo được phần này (không ghi được âm thanh hoặc chưa nghe rõ). Hãy làm lại bằng Chrome/Edge trên máy tính, dùng tai nghe và ở nơi yên tĩnh.</p>`;
      return `<div class="crit"><div class="ch"><b>${R.name}</b> <span class="mute">${R.en}</span><span class="lvn">${lv ? "Mức " + lv + "/5" : "–"}${delta}</span></div><div class="seg">${seg}</div>${body}</div>`;
    }).join("");
    const known = CRITS.filter((c) => tst.levels[c])
      .sort((a, b) => tst.levels[a] - tst.levels[b])
      .slice(0, 2);
    const adv = known.length
      ? `<div class="card"><h2>Nên luyện tiếp</h2>${known.map((c) => `<p><b>${RUBRIC[c].name}:</b> ${RUBRIC[c].tip}</p>`).join("")}</div>`
      : "";
    const dt = new Date(tst.ts).toLocaleDateString("vi-VN");
    return `<div class="card"><p class="cnt">Kết quả ngày ${dt}</p><div class="big">${tst.overall.toFixed(1)}<small> / 5</small></div><p class="vi" style="margin:4px 0 0">${labelOf(tst.overall)}${prev ? ` · lần trước ${prev.overall.toFixed(1)}` : ""}</p></div>${rows}${adv}<p class="hint">Kết quả là <b>ước lượng tự động</b>: nguyên âm và phụ âm dựa trên việc máy nhận ra đúng từ; ngữ điệu, trọng âm và nhịp điệu dựa trên cao độ và năng lượng giọng nói. Không thay thế đánh giá của giáo viên. Thang đánh giá: Ma (2015).</p>`;
  }
  function intro() {
    const last = store.test;
    box().innerHTML = `<section class="card"><p class="unit">Bài test đầu vào</p><h2 class="ltitle">Đánh giá phát âm theo 6 tiêu chí</h2>
  <p>Gồm ${TASKS.length} câu ngắn (khoảng 6 phút), đo: <b>Nguyên âm, Phụ âm, Ngữ điệu, Trọng âm từ, Nhịp điệu, Trọng âm câu</b> theo thang 5 mức của Ma (2015).</p>
  <ul class="tl"><li>Ngồi nơi yên tĩnh, nên dùng tai nghe để micro không thu lại giọng mẫu.</li><li>Cho phép micro khi trình duyệt hỏi.</li><li>Trên điện thoại, app ưu tiên nhận diện lời nói để tránh xung đột micro; phân tích ngữ điệu, trọng âm và nhịp có thể cần Chrome/Edge trên máy tính.</li><li>Mỗi câu bạn được nghe mẫu và thử lại tùy ý trước khi sang câu tiếp.</li></ul>
  <div class="row" style="justify-content:flex-start"><button class="go" id="tstart">Bắt đầu test</button>${last ? '<button class="sec" id="tlast">Xem kết quả gần nhất</button>' : ""}</div></section>`;
    $("tstart").onclick = start;
    if (last)
      $("tlast").onclick = () =>
        showResult(
          last,
          store.tests.length > 1 ? store.tests[store.tests.length - 2] : null,
          false,
        );
  }
  function showResult(t, prev, fresh) {
    box().innerHTML =
      (fresh ? '<p class="smsg">Hoàn thành bài test 🎉</p>' : "") +
      resultHTML(t, prev) +
      '<div class="row" style="justify-content:flex-start;margin-top:12px"><button class="go" id="tagain">Làm lại bài test</button></div>';
    $("tagain").onclick = start;
  }
  function start() {
    S = { i: 0, res: {}, limited: false, busy: false };
    task();
  }
  function task() {
    const t = TASKS[S.i],
      R = RUBRIC[t.c],
      pct = Math.round((S.i / TASKS.length) * 100);
    const shown = t.type === "sstress" ? t.text : t.text;
    const ins =
      t.type === "wstress"
        ? "Đọc to từ sau, chú ý trọng âm"
        : t.type === "sstress"
          ? "Đọc to câu, nhấn mạnh từ viết HOA"
          : "Đọc to câu sau";
    box().innerHTML = `<section class="card"><p class="cnt">Phần ${S.i + 1}/${TASKS.length} · ${R.name}</p><div class="goal" style="margin-bottom:12px"><i style="width:${pct}%"></i></div>
  <p class="vi">${ins}</p><p class="sent">${shown}</p><p class="tip">💡 ${t.hint}</p>
  <div class="row"><button type="button" class="sec with-ico" id="tlisten">${ICO_SPEAKER}<span>Nghe mẫu</span></button></div>
  <div class="micwrap"><button type="button" class="mic" id="tmic" aria-label="Bấm để nói">${ICO_MIC_LG}</button><div class="wave" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><span class="mlabel" id="tlabel">Bấm micro rồi đọc to</span></div>
  <p class="hint" id="tres" aria-live="polite"></p></section>
  <div class="nav"><button type="button" class="sec" id="tskip">Bỏ qua phần này</button><button type="button" class="go" id="tnext" disabled>Tiếp →</button></div>`;
    $("tlisten").onclick = () =>
      Voice.speak(t.text.toLowerCase().replace(/\bhe\b/, "he"), { gender: "f", rate: 0.9 });
    $("tmic").onclick = () => mic(t);
    $("tskip").onclick = next;
    $("tnext").onclick = next;
  }
  async function mic(t) {
    if (!S) return;
    if (!window.isSecureContext || !Listen.supported()) {
      $("tres").textContent =
        Listen.message(!window.isSecureContext ? "insecure" : "unsupported") +
        (!Listen.supported() ? " Bạn có thể bỏ qua phần này." : "");
      return;
    }
    if (S.busy) {
      Rec.stop();
      return;
    }
    const taskIdx = S.i;
    S.busy = true;
    Voice.cancel();
    const b = $("tmic"),
      skip = $("tskip"),
      nxt = $("tnext"),
      hadResultBefore = !nxt.disabled,
      sec = Math.round(Listen.patience() / 100) / 10,
      listenHint = `Đang nghe… nói xong thì bấm lại, hoặc im lặng ${sec} giây`;
    b.classList.add("rec");
    b.setAttribute("aria-label", "Bấm để dừng nói");
    skip.disabled = true;
    nxt.disabled = true;
    $("tlabel").textContent = listenHint;
    $("tres").textContent = "";
    let cap;
    try {
      cap = await capture(t, {
        onInterim: (tx) => {
          if (b.isConnected && b.classList.contains("rec")) {
            $("tlabel").textContent = tx ? `Đang nghe: “${tx.slice(0, 90)}”` : listenHint;
          }
        },
        onRetry: () => {
          if (b.isConnected) {
            $("tlabel").textContent = "Đang thử lại micro – hãy đọc lại câu trên nhé!";
            $("tres").textContent =
              "Micro gặp xung đột khi phân tích âm thanh, app đã tự chuyển sang chế độ tương thích. Hãy đọc lại câu trên.";
          }
        },
      });
    } catch (e) {
      console.error("Không thu được âm thanh bài test:", e);
      if (b.isConnected)
        $("tres").textContent = "Không thể thu âm lúc này. Hãy kiểm tra quyền micro rồi thử lại.";
      return;
    } finally {
      b.classList.remove("rec");
      b.setAttribute("aria-label", "Bấm để nói");
      if (S) S.busy = false;
      if (b.isConnected) {
        skip.disabled = false;
        if (hadResultBefore) nxt.disabled = false;
        $("tlabel").textContent = "Bấm micro để thử lại";
      }
    }
    if (!S || S.i !== taskIdx || !b.isConnected || cap.err === "aborted") return;
    const hasAcoustic = ACOUSTIC[t.type] && cap.frames && cap.frames.length;
    if (cap.err && !hasAcoustic) {
      const code = cap.err === "no-speech" && cap.hadAudio === false ? "mic-silent" : cap.err;
      $("tres").textContent =
        Listen.message(code) + (cap.err === "unsupported" ? " Bạn có thể bỏ qua phần này." : "");
      return;
    }
    if (!cap.alts.length && !hasAcoustic) {
      const code = cap.hadAudio === false ? "mic-silent" : cap.err || "no-speech";
      $("tres").textContent = Listen.message(code);
      return;
    }
    const sc = evalTask(t, cap),
      prev = S.res[t.id];
    S.res[t.id] = {
      score:
        sc == null
          ? prev
            ? prev.score
            : null
          : prev && prev.score != null
            ? Math.max(prev.score, sc)
            : sc,
    };
    const heardNote = cap.alts.length ? ` (máy nghe: “${cap.alts[0].slice(0, 80)}”)` : "";
    if (sc == null && ACOUSTIC[t.type]) {
      S.limited = true;
      $("tres").textContent =
        `✓ Đã ghi nhận${heardNote} nhưng chưa phân tích được âm thanh phần này (có thể thử lại).`;
    } else if (!cap.alts.length && hasAcoustic)
      $("tres").textContent =
        "✓ Đã phân tích âm thanh. Trình duyệt không trả về bản chép lời; bạn có thể thử lại để bổ sung dữ liệu.";
    else $("tres").textContent = `✓ Đã ghi nhận${heardNote}. Bạn có thể thử lại hoặc sang câu tiếp.`;
    nxt.disabled = false;
  }
  function abort() {
    if (S && S.busy) {
      Rec.abort();
      Listen.abort();
      S.busy = false;
    }
  }
  function next() {
    Rec.abort();
    Listen.abort();
    Voice.cancel();
    if (!S) return;
    S.i++;
    if (S.i >= TASKS.length) finish();
    else task();
  }
  function finish() {
    const per = {},
      levels = {};
    CRITS.forEach((c) => {
      const sc = TASKS.filter((t) => t.c === c)
        .map((t) => S.res[t.id] && S.res[t.id].score)
        .filter((x) => x != null);
      per[c] = sc.length ? Ana.mean(sc) : null;
      levels[c] = per[c] == null ? null : Ana.levelOf(per[c]);
    });
    const known = CRITS.map((c) => levels[c]).filter((x) => x);
    if (!known.length) {
      box().innerHTML =
        '<section class="card"><h2>Chưa có đủ dữ liệu</h2><p>Bạn đã bỏ qua hoặc app chưa nghe được giọng ở các phần. Hãy làm lại bài test ở nơi yên tĩnh.</p><button class="go" id="tagain">Làm lại</button></section>';
      $("tagain").onclick = start;
      return;
    }
    const prev = store.test,
      overall = Ana.mean(known);
    const tst = { ts: Date.now(), levels, scores: per, overall, limited: S.limited };
    store.test = tst;
    store.tests.push(tst);
    if (store.tests.length > 20) store.tests.shift();
    store.counts.tests = (store.counts.tests || 0) + 1;
    logAct("test", "Bài test phát âm: " + overall.toFixed(1) + "/5", Math.round(overall * 20));
    bumpDay();
    save();
    stats();
    showResult(tst, prev, true);
    S = null;
  }
  function open() {
    if (S) return;
    store.test
      ? showResult(
          store.test,
          store.tests.length > 1 ? store.tests[store.tests.length - 2] : null,
          false,
        )
      : intro();
  }
  return { open, start, abort, resultHTML, tasks: TASKS.length };
})();
