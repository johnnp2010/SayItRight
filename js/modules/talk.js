// Nói tự do: nhắn một câu bất kỳ -> đọc -> AI chấm, gắn theo tính năng của từng unit
const Talk = (() => {
  let ui = 0,
    tab = "",
    busy = false,
    S = {};
  const root = () => $("talk"),
    chat = () => $("chat");
  const el = (h) => {
    const d = document.createElement("div");
    d.innerHTML = h.trim();
    return d.firstElementChild;
  };
  const rate = () => +$("lspeed").value || 0.9;
  const sayT = (t, g, r) => Voice.speak(tts(t), { gender: g || "f", rate: r || rate() });
  const sleepT = (ms) => new Promise((r) => setTimeout(r, ms));
  const ring = (sc) => {
    const c = sc >= 85 ? "var(--good)" : sc >= 65 ? "var(--mid)" : "var(--bad)";
    return `<div class="ring sm" style="--p:${sc};--c:${c}"><b>${sc}</b></div>`;
  };
  const icon = { ok: "✅", bad: "⚠️", n: "ℹ️" };
  function bubble(side, html, out) {
    const b = el(`<div class="bub ${side}">${html}</div>`);
    (out || chat()).appendChild(b);
    try {
      b.scrollIntoView({ block: "nearest", behavior: "smooth" });
    } catch (e) {}
    return b;
  }
  function items(list) {
    return `<ul class="fb">${list.map((x) => `<li>${icon[x.k] || ""} ${x.h}</li>`).join("")}</ul>`;
  }

  // ---------- thu âm có xử lý lỗi ----------
  async function doCapture(btn, o = {}) {
    if (busy) {
      Rec.stop();
      return null;
    }
    if (!window.isSecureContext || (!o.audioOnly && !Listen.supported())) {
      toast(Listen.message(!window.isSecureContext ? "insecure" : "unsupported"));
      return null;
    }
    busy = true;
    Voice.cancel();
    const isIconBtn = btn && btn.classList.contains("ib");
    const origHtml = btn && !isIconBtn ? btn.innerHTML : null;
    const origAria = btn ? btn.getAttribute("aria-label") : null;
    if (btn) {
      btn.classList.add("on");
      btn.setAttribute("aria-pressed", "true");
      if (isIconBtn) btn.setAttribute("aria-label", "Đang nghe – bấm để dừng");
      else btn.textContent = "⏹ Đang nghe… (bấm dừng)";
    }
    let cap;
    try {
      cap = await Rec.capture({
        ...o,
        onInterim: (tx) => {
          if (o.onInterim) o.onInterim(tx);
          if (btn && !isIconBtn && btn.isConnected && btn.classList.contains("on")) {
            btn.textContent = tx ? `⏹ “${tx.slice(0, 32)}${tx.length > 32 ? "…" : ""}”` : "⏹ Đang nghe… (bấm dừng)";
          }
        },
        onRetry: () =>
          toast(
            "Chưa nhận được giọng nói khi đang phân tích micro. Hãy đọc lại câu; app đang thử thu âm lại.",
          ),
      });
    } catch (e) {
      console.error(e);
      toast("Không thể thu âm lúc này. Hãy kiểm tra quyền micro rồi thử lại.");
      return null;
    } finally {
      busy = false;
      if (btn) {
        btn.classList.remove("on");
        btn.removeAttribute("aria-pressed");
        if (origHtml != null) btn.innerHTML = origHtml;
        if (origAria != null) btn.setAttribute("aria-label", origAria);
        else if (isIconBtn) btn.removeAttribute("aria-label");
      }
    }
    if (cap.err === "aborted") return null;
    if (cap.err) {
      const code = cap.err === "no-speech" && cap.hadAudio === false ? "mic-silent" : cap.err;
      toast(Listen.message(code));
      return null;
    }
    if (o.audioOnly) {
      if (!cap.frames || !cap.frames.length || cap.hadAudio === false) {
        toast(Listen.message("mic-silent"));
        return null;
      }
      return cap;
    }
    if (!cap.alts.length) {
      toast(cap.hadAudio === false ? Listen.message("mic-silent") : "Chưa nghe thấy giọng bạn, thử lại nhé.");
      return null;
    }
    return cap;
  }
  function baseScores(text, cap, typed) {
    const an = cap.frames ? Ana.analyze(cap.frames) : null;
    let sc = null,
      res = null,
      target = null;
    if (typed) {
      const r = scoreText(text, cap.alts);
      sc = Math.round(r.best.total * 100);
      res = r.best.res;
      target = r.target;
    }
    return { an, sc, res, target, heard: cap.alts[0] };
  }
  function profileOf(an, W, wts) {
    const prof = Ana.profile(
      an,
      W.map((w, i) => ({ w: w.w, syl: wts ? wts[i] : w.syl })),
    );
    if (prof)
      prof.forEach((p, i) => {
        p.content = W[i].content;
      });
    return prof;
  }

  // ---------- phân tích theo từng unit ----------
  const AUXW = {
    have: ["/həv/", "/hæv/"],
    has: ["/həz/", "/hæz/"],
    had: ["/həd/", "/hæd/"],
    was: ["/wəz/", "/wɒz/"],
    were: ["/wə/", "/wɜː/"],
    do: ["/də/", "/duː/"],
    does: ["/dəz/", "/dʌz/"],
    did: ["/dɪd/", "/dɪd/"],
    can: ["/kən/", "/kæn/"],
    could: ["/kəd/", "/kʊd/"],
    will: ["/wəl/", "/wɪl/"],
    would: ["/wəd/", "/wʊd/"],
    should: ["/ʃəd/", "/ʃʊd/"],
    is: ["/z/", "/ɪz/"],
    are: ["/ə/", "/ɑː/"],
    am: ["/əm/", "/æm/"],
  };
  function a1(text, cap, B) {
    const W = Feat.words(text),
      out = [];
    let sub = null;
    if (!W.length) return { items: out, sub };
    const first = Feat.nrm(W[0].w),
      last = Feat.nrm(W[W.length - 1].w),
      isQ = /\?\s*$/.test(text.trim());
    const isShort = /^(yes|no)\b/i.test(text.trim()) && AUXW[last];
    if (!(isQ && AUXW[first]) && !isShort) {
      out.push({
        k: "n",
        h: "Hãy thử đặt câu hỏi bắt đầu bằng <b>Can / Could / Do / Does…</b> (đọc dạng yếu ở đầu câu) hoặc trả lời ngắn như “Yes, I have.” (đọc dạng mạnh ở cuối).",
      });
      return { items: out, sub };
    }
    if (!B.an) {
      const h =
        cap.measureError === "NotAllowedError"
          ? "Trình duyệt chưa cấp quyền thu âm để đo độ nhấn. Hãy cho phép micro rồi thử lại."
          : cap.measureError === "NotReadableError"
            ? "Micro đang bận hoặc thiết bị không cho phân tích âm thanh cùng lúc nhận diện. Hãy đóng ứng dụng khác đang dùng micro rồi thử lại."
            : "Máy nghe được từ nhưng chưa thu được đặc trưng âm thanh để kiểm tra độ nhấn. Hãy bật quyền micro và thử Chrome/Edge mới nhất.";
      out.push({ k: "n", h });
      return { items: out, sub };
    }
    const prof = profileOf(B.an, W);
    if (!prof) {
      out.push({ k: "n", h: "Âm thanh quá ngắn để phân tích." });
      return { items: out, sub };
    }
    if (isQ && AUXW[first]) {
      const r = Feat.weakStrong(prof, 0, "weak");
      out.push(
        r.ok === null
          ? {
              k: "n",
              h: `Chưa phân biệt rõ độ nhấn của “${esc(W[0].w)}”. Hãy đọc lại thành một câu liền mạch, đọc nhẹ từ này rồi nhấn các từ nội dung phía sau.`,
            }
          : r.ok
            ? {
                k: "ok",
                h: `“${esc(W[0].w)}” ở đầu câu hỏi được đọc nhẹ – đúng <b>dạng yếu ${AUXW[first][0]}</b>.`,
              }
            : {
                k: "bad",
                h: `“${esc(W[0].w)}” ở đầu câu hỏi đang bị nhấn khá mạnh. Hãy đọc lướt nhẹ thành <b>${AUXW[first][0]}</b> rồi mới nhấn các từ nội dung phía sau.`,
              },
      );
      sub = r.ok == null ? null : r.ok ? 92 : 55;
    } else {
      const r = Feat.weakStrong(prof, W.length - 1, "strong");
      out.push(
        r.ok === null
          ? {
              k: "n",
              h: `Chưa phân biệt rõ độ nhấn của “${esc(W[W.length - 1].w)}”. Hãy đọc lại câu trả lời, nhấn và kéo dài từ cuối câu.`,
            }
          : r.ok
            ? {
                k: "ok",
                h: `“${esc(W[W.length - 1].w)}” ở cuối câu trả lời được nhấn rõ – đúng <b>dạng mạnh ${AUXW[last][1]}</b>.`,
              }
            : {
                k: "bad",
                h: `“${esc(W[W.length - 1].w)}” ở cuối câu trả lời còn yếu. Ở câu trả lời ngắn hãy nhấn và kéo dài thành <b>${AUXW[last][1]}</b>.`,
              },
      );
      sub = r.ok == null ? null : r.ok ? 92 : 55;
    }
    return { items: out, sub, prof };
  }
  function aFree(text, cap, B, typed, context) {
    const W = Feat.words(text),
      heard = (cap.alts[0] || "").toLowerCase(),
      targetAux = ((context || "").match(/\b(can|could|do|does)\b/i) || [])[1];
    const first = Feat.nrm(W[0] ? W[0].w : ""),
      startsCorrect = !!targetAux && first === targetAux.toLowerCase(),
      enoughWords = W.length >= 3;
    const topics = [
      { re: /bơi|swim|swimming|pool|water/i, words: ["swim", "swimming", "pool", "water"] },
      {
        re: /tập thể dục|exercise|work out|gym|train|walk|run/i,
        words: ["exercise", "work", "out", "gym", "train", "walk", "run"],
      },
      {
        re: /rau|vegetable|veg|eat|salad|healthy|food/i,
        words: ["vegetable", "vegetables", "veg", "eat", "salad", "healthy", "food"],
      },
      {
        re: /ông|bà|grandfather|grandpa|grandmother|grandma|morning|exercise/i,
        words: [
          "grandfather",
          "grandpa",
          "grandmother",
          "grandma",
          "morning",
          "exercise",
          "active",
        ],
      },
    ];
    const topic = topics.find((x) => x.re.test(context || "")),
      relevant = topic && topic.words.some((w) => heard.includes(w));
    const relevance = topic ? (relevant ? 100 : 25) : 65;
    const grammar =
      (!startsCorrect ? 20 : 55) +
      (enoughWords ? 25 : 0) +
      (W.some((w) => w.w.length > 1) ? 20 : 0);
    const task = targetAux ? (startsCorrect ? 55 : 0) + relevance * 0.45 : 65;
    const clarity = typed
      ? B.sc == null
        ? null
        : B.sc
      : cap.conf == null
        ? 70
        : Math.round(100 * Math.max(0, Math.min(1, cap.conf)));
    const out = [
      {
        k: startsCorrect ? "ok" : "bad",
        h: targetAux
          ? `Yêu cầu câu hỏi bắt đầu bằng <b>${targetAux}</b>: ${startsCorrect ? "đúng" : "chưa đúng, hãy đặt trợ động từ lên đầu câu"}.`
          : "Đã xem nội dung câu trả lời.",
      },
      {
        k: relevant ? "ok" : "n",
        h: topic
          ? relevant
            ? "Câu có từ/cụm từ liên quan đến tình huống."
            : "Thêm từ vựng đúng chủ đề để câu trả lời bám sát tình huống hơn."
          : "Hãy bổ sung chi tiết cụ thể để câu nói tự nhiên và rõ ý hơn.",
      },
      {
        k: enoughWords ? "ok" : "n",
        h: enoughWords
          ? `Câu có ${W.length} từ, đủ ý để phản hồi.`
          : "Câu hơi ngắn; hãy thêm người nghe/động từ hoặc một chi tiết.",
      },
    ];
    let delivery = null;
    if (B.an) {
      const rate = W.length / B.an.dur,
        pace =
          rate >= 1.2 && rate <= 4.5
            ? 100
            : rate < 0.5
              ? 35
              : rate < 1.2
                ? 65
                : rate <= 6
                  ? 75
                  : 45;
      const pause = Math.max(0, 100 - B.an.pauses * 22),
        rise = Ana.intonation(B.an, "rise"),
        rhythm = Ana.rhythm(B.an);
      delivery = Math.round(
        0.35 * pace +
          0.25 * pause +
          0.25 * (rise == null ? 65 : rise * 100) +
          0.15 * (rhythm == null ? 65 : rhythm * 100),
      );
      out.push({
        k: pace >= 65 ? "ok" : "n",
        h: `Tốc độ khoảng ${rate.toFixed(1)} từ/giây${B.an.pauses ? ` · có ${B.an.pauses} khoảng ngắt` : " · nói liền mạch"}.`,
      });
    }
    const measured = clarity == null ? 65 : clarity;
    const rawSub = Math.round(
      delivery == null
        ? 0.48 * task + 0.3 * grammar + 0.22 * measured
        : 0.38 * task + 0.24 * grammar + 0.18 * measured + 0.2 * delivery,
    );
    const unmetTask = !!targetAux && (!startsCorrect || !enoughWords || (topic && !relevant));
    const sub = Math.min(rawSub, unmetTask ? 69 : 100);
    out.unshift({
      k: sub >= 75 ? "ok" : sub >= 55 ? "n" : "bad",
      h: `Đánh giá Nói tự do: <b>${sub}/100</b> · đúng yêu cầu ${Math.round(task)} · ngữ pháp/câu ${Math.round(grammar)}${clarity == null ? "" : " · độ rõ " + Math.round(clarity)}${delivery == null ? "" : " · nhịp nói " + delivery}${unmetTask ? " · chưa hoàn thành yêu cầu nên điểm tối đa 69" : ""}.`,
    });
    return { items: out, sub, freeTalk: true };
  }
  function a2(text, cap, B) {
    const cc = Feat.checkContractions(text, cap.alts),
      out = [];
    let sub = null;
    if (!cc.length)
      out.push({
        k: "n",
        h: "Câu chưa có dạng rút gọn. Thử dùng <b>I'm / don't / we'll / what's</b>…",
      });
    else {
      let ok = 0;
      cc.forEach((x) => {
        if (x.status === "contracted") {
          ok++;
          out.push({
            k: "ok",
            h: `“${esc(x.c)}” – bạn đọc tự nhiên dạng rút gọn thay vì “${esc(x.full)}”.`,
          });
        } else if (x.status === "full")
          out.push({
            k: "bad",
            h: `Câu có “${esc(x.c)}” nhưng bạn đọc “${esc(x.full)}” (dạng đầy đủ). Hãy gộp thành một âm tiết ngắn.`,
          });
        else
          out.push({
            k: "n",
            h: `Chưa rõ bạn đọc “${esc(x.c)}” hay “${esc(x.full)}”. Hãy đọc to và rõ hơn.`,
          });
      });
      sub = Math.round((100 * ok) / cc.length);
    }
    if (B.an) {
      const wps = Feat.words(text).length / B.an.dur;
      out.push({
        k: wps >= 2.3 ? "ok" : "n",
        h: `Tốc độ ${wps.toFixed(1)} từ/giây ${wps >= 2.3 ? "(khá tự nhiên)" : "(hơi chậm, hãy nói liền hơn)"}.`,
      });
    }
    return { items: out, sub };
  }
  function a3(text, cap, B) {
    const W = Feat.words(text),
      pairs = Feat.linkPairs(text),
      out = [];
    const tw = text.trim().split(/\s+/);
    const nm = (k) =>
      esc(tw[k].replace(/[^\w']/g, "").toLowerCase()) +
      "‿" +
      esc(tw[k + 1].replace(/[^\w']/g, "").toLowerCase());
    if (!B.an) {
      out.push({ k: "n", h: "Chưa ghi được âm thanh nên chưa chấm được độ liền mạch." });
      if (pairs.length) out.push({ k: "n", h: "Chỗ có thể nối âm: " + pairs.map(nm).join(", ") });
      return { items: out, sub: null };
    }
    const an = B.an,
      tot = W.reduce((s, w) => s + w.syl, 0);
    let acc = 0;
    const bf = W.map((w) => {
      acc += w.syl;
      return acc / tot;
    });
    const broken = new Set();
    pairs.forEach((k) => {
      if (an.pauseAt.some((f) => Math.abs(f - (bf[Math.min(k, bf.length - 1)] || 0)) < 0.08))
        broken.add(k);
    });
    const linked = pairs.filter((k) => !broken.has(k));
    const flu = an.pauses === 0 ? 1 : an.pauses === 1 ? 0.65 : an.pauses === 2 ? 0.3 : 0;
    let sub;
    if (pairs.length) {
      if (linked.length)
        out.push({ k: "ok", h: "Nối âm tốt: <b>" + linked.map(nm).join(", ") + "</b>." });
      if (broken.size)
        out.push({
          k: "bad",
          h:
            "Bị ngắt ở: <b>" +
            [...broken].map(nm).join(", ") +
            "</b>. Hãy đọc liền phụ âm cuối sang nguyên âm đầu của từ sau.",
        });
      sub = Math.round(
        100 *
          (0.55 * (linked.length / pairs.length) +
            0.3 * flu +
            0.15 * Math.min(1, pairs.length / 2)),
      );
    } else {
      out.push({
        k: "n",
        h: "Câu của bạn chưa có chỗ nối phụ âm–nguyên âm. Thử dùng cụm như <b>look‿at, live‿in, this‿is</b>.",
      });
      sub = Math.min(70, Math.round(100 * (0.25 + 0.45 * flu)));
    }
    out.push({
      k: flu >= 0.65 ? "ok" : "bad",
      h: `Ngắt nghỉ giữa câu: ${an.pauses} lần ${flu >= 0.65 ? "– nói khá liền mạch." : "– hơi rời rạc, hãy nói thành một hơi."} (Fluency &amp; Linking Score)`,
    });
    return { items: out, sub };
  }
  function elisionWords(text) {
    return text
      .trim()
      .split(/\s+/)
      .map((w) => Feat.nrm(w))
      .map((w, i) => (Feat.ELI[w] ? { i, w, info: Feat.ELI[w] } : null))
      .filter(Boolean);
  }
  function elisionLine(w, info, nuc) {
    const letter = (info.sp.match(/\((\w+)\)/) || [])[1] || "";
    if (!nuc || nuc <= 0)
      return {
        k: "n",
        h: `Chưa đo rõ số âm tiết của từ “<b>${w}</b>”. Hãy đọc rõ và liền mạch hơn.`,
      };
    if (nuc <= info.eli)
      return {
        k: "ok",
        h: `Từ “<b>${w}</b>” đã được nuốt âm /${letter}/ chuẩn xác (${info.eli} âm tiết ${info.ipaE})!`,
      };
    return {
      k: "bad",
      h: `Từ “<b>${w}</b>” bạn đọc đủ ~${nuc} âm tiết ${info.ipaF}. Hãy lướt nhanh thành ${info.ipaE} (${info.eli} âm tiết).`,
    };
  }
  function a4(text, cap, B) {
    const out = [],
      T = elisionWords(text);
    let sub = null;
    if (!T.length) {
      out.push({
        k: "n",
        h: "Câu chưa có từ nuốt âm. Thử dùng: <b>history, different, dictionary, library, family, correct</b>…",
      });
    } else if (!B.an) {
      out.push({ k: "n", h: "Chưa ghi được âm thanh nên chưa đếm được âm tiết." });
    } else {
      const W = Feat.words(text);
      const prof = profileOf(B.an, W);
      if (prof) {
        let ok = 0,
          measured = 0;
        T.forEach((t) => {
          const seg = prof[t.i];
          const nuc = Ana.wordNuclei ? Ana.wordNuclei(B.an, seg.t0, seg.t1) : seg.nuc;
          const r = elisionLine(t.w, t.info, nuc);
          if (nuc > 0) measured++;
          if (r.k === "ok") ok++;
          out.push(r);
        });
        sub = measured ? Math.round((100 * ok) / measured) : null;
      }
    }
    if (B.an)
      out.push({
        k: B.an.rate >= 4 ? "ok" : "n",
        h: `Tốc độ ${B.an.rate.toFixed(1)} âm tiết/giây ${B.an.rate >= 4 ? "(tự nhiên)" : "(nói nhanh hơn một chút sẽ dễ nuốt âm hơn)"}.`,
      });
    out.push({
      k: "n",
      h: "<i>Số âm tiết được ước lượng từ năng lượng giọng nói nên có thể sai lệch nhẹ.</i>",
    });
    return { items: out, sub };
  }
  function monoMsg(W) {
    const cw = W.filter((w) => w.content),
      pick = cw.length > 2 ? [cw[0], cw[cw.length - 1]] : cw.slice(0, 2);
    const c = pick.map((w) => `<b>${esc(w.w)}</b>`),
      f = W.filter((w) => !w.content && Feat.nrm(w.w) !== "the")
        .slice(0, 2)
        .map((w) => `<i>${esc(w.w)}</i>`);
    return `Bạn đang đọc đều giọng. Hãy nhấn mạnh vào các từ mang nội dung chính như ${c.join(" và ") || "danh từ, động từ chính"}, đồng thời đọc lướt nhẹ các từ ngữ pháp như ${f.join(", ") || "is, and"}.`;
  }
  function a5(text, cap, B) {
    const out = [];
    let sub = null,
      extra = "";
    const W = Feat.words(text);
    if (W.length < 3) {
      out.push({ k: "n", h: "Hãy nói một câu dài hơn (từ 3 từ trở lên) để phân tích trọng âm." });
      return { items: out, sub, extra };
    }
    if (!B.an) {
      out.push({ k: "n", h: "Chưa ghi được âm thanh nên chưa phân tích được trọng âm câu." });
      return { items: out, sub, extra };
    }
    const prof = profileOf(B.an, W);
    if (!prof) {
      out.push({ k: "n", h: "Âm thanh quá ngắn để phân tích." });
      return { items: out, sub, extra };
    }
    const r = Feat.stressReport(prof);
    const chips = prof
      .map(
        (p, i) =>
          `<span class="sc ${r.stressed[i] ? "st" : "wk"}${p.content ? " cw" : ""}">${esc(p.w)}</span>`,
      )
      .join(" ");
    extra = `<div class="schips">${chips}</div>` + Feat.graphSVG(B.an, prof);
    const al = Feat.beatAlign(B.an, prof);
    if (r.monotone) out.push({ k: "bad", h: monoMsg(W) });
    else
      out.push({
        k: "ok",
        h: `Bạn đã nhấn các từ nội dung (to, cao độ lớn hơn) và đọc lướt các từ ngữ pháp. Độ tương phản ${r.contrast.toFixed(2)}.`,
      });
    out.push({
      k: al >= 0.7 ? "ok" : "n",
      h: `${Math.round(al * W.filter((w) => w.content).length)}/${W.filter((w) => w.content).length} từ khóa rơi đúng vào đỉnh nhịp (Rhythm score).`,
    });
    sub = Math.round(0.8 * r.score + 0.2 * al * 100);
    return { items: out, sub, extra, report: r, prof };
  }
  const ANALYZE = [a1, a2, a3, a4, a5];

  // ---------- xử lý một tin nhắn ----------
  function userBubble(text, B, typed, cap, out) {
    const spans = text
      .split(" ")
      .map(
        (w, i) =>
          `<span class="w ${typed && B.res && Feat.nrm(w) ? cls(B.res[i]) : ""}">${esc(w)}</span>`,
      )
      .join(" ");
    const meta = typed
      ? `Điểm đọc ${B.sc}/100`
      : cap.conf != null
        ? `Máy nghe được với độ chắc chắn ${Math.round(cap.conf * 100)}%`
        : "Máy nghe được";
    return bubble("me", `<div class="mt">${spans}</div><div class="mm">${meta}</div>`, out);
  }
  async function handleMessage(text, cap, typed, out, unit, tag, context) {
    const U = unit != null ? unit : ui;
    const B = baseScores(text, cap, typed);
    userBubble(text, B, typed, cap, out);
    const A = tag === "Free Talk" ? aFree(text, cap, B, typed, context) : ANALYZE[U](text, cap, B);
    const sc = B.sc != null ? B.sc : cap.conf != null ? Math.round(cap.conf * 100) : null;
    let overall = A.freeTalk
      ? A.sub
      : A.sub != null && sc != null
        ? tag === "Strong/weak forms"
          ? Math.round(0.25 * sc + 0.75 * A.sub)
          : Math.round(0.5 * sc + 0.5 * A.sub)
        : A.sub != null
          ? A.sub
          : sc;
    if (tag === "Strong/weak forms" && overall != null) {
      if (A.sub == null) overall = Math.min(overall, 68);
      else if (A.sub < 60) overall = Math.min(overall, 65);
    }
    if (B.sc != null) {
      const ok = (k) => Feat.nrm(B.target[k]);
      record(
        B.sc,
        B.target.filter((w, k) => ok(k) && B.res[k] < 0.6),
        B.target.filter((w, k) => ok(k) && B.res[k] >= 0.85),
      );
    } else {
      bumpDay();
      save();
    }
    if (overall != null) {
      logAct(
        tag ? "pron" : "talk",
        `${LESSONS[U].unit} · ${tag || "Nói tự do"}: “${text.slice(0, 40)}”`,
        overall,
      );
      save();
      stats();
    }
    const head =
      overall != null
        ? `<div class="aih">${ring(overall)}<div><b>AI chấm: ${overall}/100</b><div class="mm">${typed ? `đọc đúng chữ ${B.sc}` : "nói tự do"}${A.sub != null ? ` · tính năng của unit ${A.sub}` : ""}</div></div></div>`
        : "";
    bubble("ai", head + items(A.items) + (A.extra || ""), out);
    if (overall != null && overall >= 90) confetti();
    return { B, A, overall, sc };
  }
  async function readTyped(btn, afterFn) {
    const inp = $("tkin"),
      text = inp.value.trim().replace(/\s+/g, " ");
    if (!text) {
      toast("Hãy nhắn một câu tiếng Anh vào ô trước, rồi bấm đọc.");
      inp.focus();
      return;
    }
    const cap = await doCapture(btn, { measureAudio: ui !== 1 });
    if (!cap) return;
    inp.value = "";
    const freeUnit1 = ui === 0 && tab === "free";
    const context = freeUnit1 ? SIT1[S.sit % SIT1.length] : undefined;
    const r = await handleMessage(
      text,
      cap,
      true,
      undefined,
      undefined,
      freeUnit1 ? "Free Talk" : undefined,
      context,
    );
    if (afterFn) await afterFn(text, r);
  }
  async function readFree(btn, afterFn) {
    const cap = await doCapture(btn, { measureAudio: ui !== 1 });
    if (!cap) return;
    const text = cap.alts[0].trim().replace(/\s+/g, " ");
    const freeUnit1 = ui === 0 && tab === "free";
    const context = freeUnit1 ? SIT1[S.sit % SIT1.length] : undefined;
    const r = await handleMessage(
      text,
      cap,
      false,
      undefined,
      undefined,
      freeUnit1 ? "Free Talk" : undefined,
      context,
    );
    if (afterFn) await afterFn(text, r);
  }
  const fillBtn = (t) =>
    `<button class="fillb" data-a="fill" data-t="${esc(t)}">${esc(t)}</button>`;

  // ---------- Unit 1 & 2: đóng vai theo cặp ----------
  const RP = [
    {
      title: "Interactive AI Partner",
      desc: "Đóng vai Nam hoặc Mark. AI đóng vai nhân vật còn lại và kiểm tra bạn có chuyển từ dạng yếu /həv/ (đầu câu hỏi) sang dạng mạnh /hæv/ (cuối câu trả lời) hay không.",
      names: { A: "Mark", B: "Nam" },
      roleLbl: { B: "Tôi là Nam (trả lời)", A: "Tôi là Mark (hỏi)" },
      gA: "m",
      gB: "m",
      pairs: [
        ["Have you started working out again?", "Yes, I have."],
        ["Was it your grandfather who taught you?", "Yes, it was."],
        ["Can you swim?", "Yes, I can."],
      ],
    },
    {
      title: "Context-based Dialogue Roleplay (A – B)",
      desc: "AI đóng vai A, bạn đóng vai B (hoặc ngược lại). AI phân tích bạn có phát âm tự nhiên dạng rút gọn như We'll /wiːl/ thay vì lúng túng đọc thành We will hay không.",
      names: { A: "A", B: "B" },
      roleLbl: { B: "Tôi là B (trả lời)", A: "Tôi là A (hỏi)" },
      gA: "f",
      gB: "m",
      pairs: [
        ["What's the topic of today's discussion?", "We'll talk about the generation gap."],
        ["Don't you live with your grandparents?", "No, I don't."],
        ["I'm not sure who'll be the next presenter. Will you speak next?", "Yes, I'll."],
      ],
    },
  ];
  function rpHTML() {
    const c = RP[ui],
      p = c.pairs[S.pair];
    return `<div class="tkcard"><div class="tkrow">${["B", "A"].map((r) => `<button class="pillb" data-a="role" data-r="${r}" aria-pressed="${S.role === r}">${c.roleLbl[r]}</button>`).join("")}</div>
  <div class="tkrow"><button class="sec" data-a="pair" data-d="-1">←</button><b>Cặp ${S.pair + 1}/${c.pairs.length}</b><button class="sec" data-a="pair" data-d="1">→</button></div>
  <p class="hint" id="rptask"></p><div class="tkrow"><button class="go" data-a="rpread">🎤 Đọc theo gợi ý</button><button class="sec" data-a="rpreset">↻ Làm lại cặp này</button></div></div>`;
  }
  function rpStart() {
    const c = RP[ui],
      p = c.pairs[S.pair];
    chat().innerHTML = "";
    if (S.role === "B") {
      bubble(
        "ai",
        `<b>${c.names.A}:</b> ${esc(p[0])} <button class="ib" data-a="replay" data-t="${esc(p[0])}" data-g="${c.gA}">🔊</button>`,
      );
      sayT(p[0], c.gA);
    }
    S.expect = S.role === "B" ? p[1] : p[0];
    const t = $("rptask");
    if (t)
      t.innerHTML = `Đến lượt bạn (${c.names[S.role]}): đọc <b>“${esc(S.expect)}”</b> hoặc tự nhắn câu khác ở ô bên dưới.`;
  }
  async function rpAfter(text) {
    const c = RP[ui],
      p = c.pairs[S.pair];
    if (S.role === "A") {
      bubble(
        "ai",
        `<b>${c.names.B}:</b> ${esc(p[1])} <button class="ib" data-a="replay" data-t="${esc(p[1])}" data-g="${c.gB}">🔊</button>`,
      );
      await sayT(p[1], c.gB);
    }
  }
  function auxReply(text) {
    const W = Feat.words(text),
      f = Feat.nrm(W[0] ? W[0].w : ""),
      low = text.toLowerCase();
    const sub = /\bshe\b/.test(low)
      ? "she"
      : /\bhe\b/.test(low)
        ? "he"
        : /\bwe\b/.test(low)
          ? "we"
          : /\bthey\b/.test(low)
            ? "they"
            : null;
    const m = {
      can: "Yes, I can.",
      could: sub === "we" ? "Yes, we could." : "Yes, I could.",
      do: sub === "they" ? "Yes, they do." : "Yes, I do.",
      does: `Yes, ${sub === "he" ? "he" : "she"} does.`,
      did: "Yes, I did.",
      have: "Yes, I have.",
      has: "Yes, he has.",
      is: "Yes, it is.",
      are: "Yes, I am.",
      was: "Yes, it was.",
      were: "Yes, we were.",
      will: "Yes, I will.",
      would: "Yes, I would.",
      should: "Yes, you should.",
    };
    return m[f] || null;
  }
  const SIT1 = [
    "Hỏi bạn của bạn xem bạn ấy có biết bơi không (dùng Can…?).",
    "Rủ bạn cùng đi tập thể dục ngay bây giờ (dùng Could we…?).",
    "Hỏi bạn có ăn rau mỗi ngày không (dùng Do you…?).",
    "Hỏi về ông của bạn có tập thể dục buổi sáng không (dùng Does he…?).",
  ];
  async function a1After(text) {
    const r = auxReply(text);
    if (r) {
      bubble(
        "ai",
        `<b>AI:</b> ${esc(r)} <button class="ib" data-a="replay" data-t="${esc(r)}" data-g="m">🔊</button><div class="mm">Dạng mạnh ở cuối câu trả lời – hãy nghe và so sánh.</div>`,
      );
      await sayT(r, "m");
    }
  }

  // ---------- Unit 3: hướng dẫn viên ----------
  const TOUR = [
    "Let's look at the map. This is our next destination.",
    "What do you think of this smart city?",
    "Would you like a guided tour of the city this afternoon?",
    "Which part of the city do you want to explore first?",
    "How can I help you today?",
  ];
  function linkMark(t) {
    const w = t.split(" "),
      p = new Set(Feat.linkPairs(t));
    return w
      .map((x, k) => esc(x) + (p.has(k) ? '<span class="lk">‿</span>' : ""))
      .join(" ")
      .replace(/<\/span> /g, "</span>");
  }
  function tourSay() {
    const t = TOUR[S.turn % TOUR.length];
    bubble(
      "ai",
      `<b>Hướng dẫn viên:</b> ${linkMark(t)} <button class="ib" data-a="replay" data-t="${esc(t)}" data-g="f">🔊</button>`,
    );
    return sayT(t, "f");
  }
  async function a3After(text, r) {
    const sub = r.A.sub;
    bubble(
      "ai",
      sub == null
        ? ""
        : sub >= 75
          ? "👏 <b>Tuyệt!</b> Bạn nối âm rất tự nhiên, nghe như người bản xứ." +
            (r.A.items.some((i) => i.k === "ok") ? "" : "")
          : "💬 Hãy nối phụ âm cuối với nguyên âm đầu của từ sau rồi nói lại một hơi nhé (ví dụ <b>look‿at the map</b>).",
    );
    S.turn++;
    await sleepT(300);
    await tourSay();
  }

  // ---------- Unit 4 ----------
  const STRIKE = [
    ["hist", "o", "ry", "history"],
    ["diff", "e", "rent", "different"],
    ["t", "o", "night", "tonight"],
    ["c", "o", "rrect", "correct"],
    ["p", "o", "lice", "police"],
    ["diction", "a", "ry", "dictionary"],
  ];
  const CTX4 = [
    "Let's find the correct answer!",
    "We also provide mobile library services in rural areas.",
    "My family will move to a different country.",
    "Please bring your dictionary to the history class.",
  ];
  const SYLW = [
    "dictionary",
    "history",
    "different",
    "library",
    "family",
    "correct",
    "tonight",
    "police",
  ];
  const SPEEDQ = [
    "What history book do you read?",
    "Is your school different from mine?",
    "Do you use a dictionary every day?",
    "Does your school have a library?",
    "Do you like your family history?",
  ];
  function hl4(t) {
    return esc(t)
      .split(" ")
      .map((w) => (Feat.ELI[Feat.nrm(w)] ? `<span class="w hl">${w}</span>` : w))
      .join(" ");
  }
  function t4Html() {
    if (tab === "strike")
      return (
        `<p class="hint">Chạm (hoặc vuốt qua) chữ cái trong ngoặc để “gạch ngang” chữ bị nuốt. Bấm 🔊 để nghe phiên bản <b>Careful</b> rồi <b>Fast</b>: chữ cái sẽ mờ đi khi được lướt qua.</p>` +
        STRIKE.map((r) => {
          const info = Feat.ELI[r[3]];
          return `<div class="skrow" data-w="${r[3]}"><span class="skw">${r[0]}<button class="sk" data-a="sk">(${r[1]})</button>${r[2]}</span><button class="ib" data-a="skplay" aria-label="Nghe">🔊</button><span class="ipa">${info.ipaE}</span></div>`;
        }).join("")
      );
    if (tab === "ctx")
      return (
        `<p class="hint">Đọc từng câu. AI sẽ bôi sáng riêng từ mục tiêu (correct, library, different, dictionary, history) và nhận xét việc nuốt âm.</p>` +
        CTX4.map(
          (t, i) =>
            `<div class="pit" data-t="${esc(t)}"><b class="nm">${i + 1}.</b><button class="ib" data-a="replay" data-t="${esc(t)}" data-g="f">🔊</button><div class="ct">${hl4(t)}</div><button class="ib" data-a="ctxread" data-t="${esc(t)}">🎤</button></div>`,
        ).join("")
      );
    if (tab === "syl")
      return (
        `<p class="hint">Chọn một từ, đọc một mình từ đó. AI ước lượng số âm tiết bạn phát ra và cho biết bạn đã nuốt âm chưa.</p><div class="tkrow wrap">${SYLW.map((w) => `<button class="pillb" data-a="selw" data-w="${w}" aria-pressed="${S.w === w}">${w}</button>`).join("")}</div>` +
        sylCard()
      );
    if (tab === "cmp")
      return (
        `<p class="hint">Thu hai lần cùng một từ: <b>Careful</b> (chậm, rõ từng âm tiết) và <b>Fast</b> (nói tự nhiên, nuốt âm). AI so sánh độ dài sóng âm.</p><div class="tkrow wrap">${SYLW.slice(
          0,
          5,
        )
          .map(
            (w) =>
              `<button class="pillb" data-a="selw" data-w="${w}" aria-pressed="${S.w === w}">${w}</button>`,
          )
          .join("")}</div>` + cmpCard()
      );
    if (tab === "speed")
      return `<p class="hint">Speed Challenge: AI hỏi nhanh, bạn trả lời <b>trong 5 giây</b>. Nói nhanh sẽ tự nhiên nuốt âm (history → hist-ry).</p><div class="tkcard"><div id="spq" class="spq">${S.sq != null ? hl4(SPEEDQ[S.sq]) : "Bấm “Bắt đầu” để nhận câu hỏi."}</div><div id="spt" class="spt"></div><div class="tkrow"><button class="go" data-a="spstart">⚡ Bắt đầu thử thách</button><span class="mm">Thắng: <b id="spwin">${store.talk.speed || 0}</b></span></div></div>`;
    return "";
  }
  function sylCard() {
    const w = S.w || "dictionary",
      i = Feat.ELI[w];
    return `<div class="tkcard"><div class="skw big">${i.sp.replace(/\((\w+)\)/, '<span class="sk static">($1)</span>')}</div><p class="hint">Đủ âm: ${i.full} âm tiết ${i.ipaF}<br>Nuốt âm: <b>${i.eli} âm tiết ${i.ipaE}</b></p><div class="tkrow"><button class="sec" data-a="replay" data-t="${w}" data-g="f">🔊 Nghe</button><button class="go" data-a="sylread">🎤 Đọc từ này</button></div><div id="sylres"></div></div>`;
  }
  function cmpCard() {
    const w = S.w || "history",
      i = Feat.ELI[w],
      c = S.cmp && S.cmp.w === w ? S.cmp : {};
    const box = (k, lbl) =>
      `<div class="cmpb"><b>${lbl}</b>${c[k] ? Feat.waveSVG(c[k]) + `<div class="mm">${c[k].dur.toFixed(2)} giây · ~${c[k].nuclei} âm tiết</div>` : '<div class="mm">Chưa thu</div>'}<button class="sec" data-a="cmprec" data-k="${k}">🎤 Thu ${lbl}</button></div>`;
    let verdict = "";
    if (c.careful && c.fast) {
      const r = c.fast.dur / c.careful.dur,
        d = Math.round((1 - r) * 100);
      verdict = `<p class="${r <= 0.85 ? "okt" : "hint"}">${r <= 0.85 ? `✅ Bản Fast ngắn hơn <b>${d}%</b>` + (c.fast.nuclei < c.careful.nuclei ? ` và ít âm tiết hơn (${c.fast.nuclei} so với ${c.careful.nuclei}) – bạn đã nuốt âm!` : " – bạn đã nói nhanh hơn rõ rệt.") : `⚠️ Bản Fast chỉ ngắn hơn ${Math.max(0, d)}%. Hãy lướt nhanh hơn: ${i.ipaE}.`}</p>`;
    }
    return `<div class="tkcard"><div class="tkrow"><b>${w}</b><span class="ipa">${i.ipaF} → ${i.ipaE}</span></div><div class="tkrow"><button class="sec" data-a="cmpplay" data-k="careful">🐢 Nghe Careful</button><button class="sec" data-a="cmpplay" data-k="fast">⚡ Nghe Fast</button></div><div class="cmpg">${box("careful", "Careful")}${box("fast", "Fast")}</div>${verdict}</div>`;
  }
  async function skPlay(row) {
    const w = row.dataset.w,
      sk = row.querySelector(".sk");
    row.classList.add("playing");
    await sayT(w, "f", 0.6);
    sk.classList.add("ghost");
    await sayT(w, "f", 1.05);
    sk.classList.add("struck");
    sk.classList.remove("ghost");
    row.classList.remove("playing");
  }
  async function sylRead(btn) {
    const w = S.w || "dictionary",
      i = Feat.ELI[w],
      cap = await doCapture(btn, { maxMs: 9000, measureAudio: true });
    if (!cap) return;
    const B = baseScores(w, cap, true),
      an = B.an,
      out = $("sylres");
    if (!an) {
      out.innerHTML = `<p class="hint">Máy nghe được “${esc(cap.alts[0])}” nhưng chưa ghi được âm thanh để đếm âm tiết.</p>`;
      return;
    }
    const n = an.elisionNuclei || an.nuclei,
      ok = n <= i.eli;
    record(B.sc, [], []);
    logAct("talk", `${LESSONS[ui].unit} · Đếm âm tiết “${w}”: ~${n}`, ok ? 95 : 60);
    save();
    out.innerHTML =
      `<div class="aih">${ring(B.sc)}<div><b>Ước lượng: ${n} âm tiết</b><div class="mm">Máy nghe được “${esc(cap.alts[0])}”</div></div></div>` +
      items([
        ok
          ? {
              k: "ok",
              h: `Rất tốt! Bạn đã nuốt thành công nguyên âm để giảm từ ${i.full} âm tiết xuống ${i.eli} âm tiết (${i.ipaE}).`,
            }
          : {
              k: "bad",
              h: `Bạn đang đọc gần như đủ ${i.full} âm tiết (${i.ipaF}). Hãy lướt nhanh hơn để nói tự nhiên: ${i.ipaE}.`,
            },
        {
          k: "n",
          h: "<i>Số âm tiết là ước lượng từ năng lượng giọng nói nên có thể lệch nhẹ.</i>",
        },
      ]);
    if (ok && B.sc >= 80) confetti();
  }
  async function cmpRec(btn, k) {
    const w = S.w || "history",
      cap = await doCapture(btn, { maxMs: 7000, measureAudio: true, audioOnly: Rec.state.noMeter });
    if (!cap) return;
    const an = cap.frames ? Ana.analyze(cap.frames) : null;
    if (!an) {
      toast("Chưa ghi được âm thanh để so sánh. Hãy thử lại bằng Chrome/Edge.");
      return;
    }
    if (!S.cmp || S.cmp.w !== w) S.cmp = { w };
    S.cmp[k] = an;
    $("tkbody").innerHTML = t4Html();
    if (S.cmp.careful && S.cmp.fast) {
      logAct(
        "talk",
        `${LESSONS[ui].unit} · So sánh Careful/Fast “${w}”`,
        Math.round(100 * Math.max(0, 1 - S.cmp.fast.dur / S.cmp.careful.dur)),
      );
      save();
    }
  }
  async function speedStart(btn) {
    if (busy) {
      Rec.stop();
      return;
    }
    if (S.speedAsking) return;
    S.speedAsking = true;
    S.sq = ((S.sq == null ? -1 : S.sq) + 1) % SPEEDQ.length;
    const q = SPEEDQ[S.sq];
    $("spq").innerHTML = hl4(q);
    const tm = $("spt");
    tm.textContent = "AI đang hỏi…";
    let iv = null;
    try {
      const sp = await sayT(q, "m", 1.15);
      if (sp === "cancel") {
        tm.textContent = "";
        return;
      }
      let left = 5;
      tm.textContent = "⏱ 5";
      iv = setInterval(() => {
        left--;
        tm.textContent = left > 0 ? "⏱ " + left : "Hết giờ!";
      }, 1000);
      S.speedAsking = false;
      const cap = await doCapture(btn, { maxMs: 5000, silenceMs: 1500, measureAudio: true });
      clearInterval(iv);
      iv = null;
      if (!cap) {
        tm.textContent = "";
        return;
      }
      const text = cap.alts[0],
        B = baseScores(text, cap, false),
        an = B.an;
      userBubble(text, B, false, cap);
      const out = [];
      let win = false;
      if (an) {
        const inTime = an.T1 <= 5.3;
        win = inTime;
        out.push({
          k: inTime ? "ok" : "bad",
          h: inTime
            ? `Bạn trả lời xong sau ${an.T1.toFixed(1)} giây (dưới 5 giây).`
            : `Bạn trả lời mất ${an.T1.toFixed(1)} giây. Hãy nói gọn và nhanh hơn.`,
        });
        out.push({
          k: an.rate >= 4.2 ? "ok" : "n",
          h: `Tốc độ ${an.rate.toFixed(1)} âm tiết/giây ${an.rate >= 4.2 ? "– đủ nhanh để tự nhiên nuốt âm." : "– nói nhanh hơn để dễ nuốt âm."}`,
        });
        const ans = elisionWords(text);
        if (ans.length) {
          const W = Feat.words(text),
            prof = profileOf(an, W);
          if (prof) {
            ans.forEach((t) => {
              const seg = prof[t.i];
              const nuc = Ana.wordNuclei ? Ana.wordNuclei(an, seg.t0, seg.t1) : seg.nuc;
              out.push(elisionLine(t.w, t.info, nuc));
            });
          }
        } else
          out.push({
            k: "n",
            h: "Hãy dùng thêm từ như history, different, dictionary trong câu trả lời để AI chấm nuốt âm.",
          });
      } else
        out.push({ k: "n", h: "Chưa ghi được âm thanh nên chưa chấm được thời gian và tốc độ." });
      if (win) {
        store.talk.speed = (store.talk.speed || 0) + 1;
        const w = $("spwin");
        if (w) w.textContent = store.talk.speed;
      }
      const sc = win ? 90 : 60;
      logAct("talk", `${LESSONS[ui].unit} · Speed Challenge: ${win ? "thắng" : "chưa thắng"}`, sc);
      record(Math.round((cap.conf || 0.7) * 100), [], []);
      save();
      bubble(
        "ai",
        `<div class="aih">${ring(sc)}<div><b>${win ? "⚡ Speed Challenge: thành công!" : "Chưa kịp 5 giây, thử câu tiếp nhé"}</b></div></div>` +
          items(out),
      );
      tm.textContent = "";
      if (win) confetti();
    } finally {
      S.speedAsking = false;
      if (iv) clearInterval(iv);
    }
  }

  // ---------- Unit 5 ----------
  const SENT5 = [
    "The planet is getting hotter and hotter.",
    "The village was completely destroyed by floods.",
    "Burning coal is bad for our health.",
    "Some gases are released into the air through human activities.",
  ];
  const DEBATE = [
    "I think human activities are destroying our planet!",
    "Climate change is not a serious problem.",
    "Cars and factories cause most of the pollution.",
    "We should stop using fossil fuels now.",
  ];
  const DEBATE_TOPICS = [
    {
      words: [
        "human",
        "activities",
        "planet",
        "destroy",
        "destroying",
        "climate",
        "damage",
        "natural",
      ],
      follow: "Can you give one example of a human activity that damages the planet?",
    },
    {
      words: ["climate", "change", "serious", "problem", "temperature", "hot", "weather", "sea"],
      follow: "What evidence can you use to explain why climate change is or is not serious?",
    },
    {
      words: [
        "car",
        "cars",
        "factory",
        "factories",
        "pollution",
        "pollute",
        "industry",
        "transport",
      ],
      follow: "Which is more harmful in your opinion: cars or factories? Why?",
    },
    {
      words: ["fossil", "fuel", "fuels", "coal", "oil", "gas", "renewable", "energy"],
      follow: "How could people reduce their use of fossil fuels in daily life?",
    },
  ];
  function debateReply(text, dq) {
    const low = (text || "").toLowerCase(),
      words = Feat.words(text || "");
    const topic = DEBATE_TOPICS[typeof dq === "number" ? dq : S.dq || 0] || DEBATE_TOPICS[0];
    const matched = topic.words.filter((w) => low.includes(w));
    const replyHasPosition =
      /\b(i think|i believe|because|no,|yes,|in my opinion|however|but|although)\b/.test(low);
    const relevant =
      matched.length >= 1 ||
      (words.length >= 8 &&
        /\b(planet|pollution|climate|environment|energy|weather|human|earth)\b/.test(low));
    const enough = words.length >= 5;
    const contradict = /\b(no|disagree|wrong|not true|however|but|opposite)\b/.test(low);
    return { relevant, enough, contradict, replyHasPosition, matched, follow: topic.follow };
  }
  function t5Html() {
    if (tab === "an")
      return `<p class="hint">Gõ hoặc chọn một câu, nghe mẫu rồi đọc. AI phân loại từ nào được nhấn mạnh (to, cao độ lớn hơn) và từ nào đọc lướt, rồi vẽ đồ thị nhịp điệu và cao độ.</p><div class="tkrow wrap">${SENT5.map((t) => fillBtn(t).replace('data-a="fill"', 'data-a="anfill"')).join("")}</div><input id="anin" class="anin" value="${esc(S.an || SENT5[0])}" maxlength="140"><div class="tkrow"><button class="sec" data-a="anlisten">🔊 Nghe mẫu</button><button class="go" data-a="anread">🎤 Đọc &amp; phân tích</button></div>`;
    if (tab === "debate")
      return `<p class="hint">Mini-debate: Gemini sẽ đối đáp theo nội dung bạn vừa nói và hỏi tiếp bằng tiếng Anh. Phần chấm phát âm, trọng âm và nhịp điệu vẫn chạy trong app.</p><div class="tkcard"><div class="spq" id="dbq">${S.dq != null ? esc(DEBATE[S.dq]) : "Bấm “Bắt đầu” để AI nêu ý kiến."}</div><div class="tkrow"><button class="sec" data-a="dbstart">${S.dq == null ? "▶ Bắt đầu" : "↻ Ý kiến khác"}</button><button class="go" data-a="dbread">🎤 Phản biện</button></div></div>`;
    return "";
  }
  async function anRead(btn) {
    const text = ($("anin").value || "").trim().replace(/\s+/g, " ");
    S.an = text;
    if (!text) {
      toast("Hãy nhập một câu tiếng Anh.");
      return;
    }
    const cap = await doCapture(btn, { measureAudio: true });
    if (!cap) return;
    await handleMessage(text, cap, true);
  }
  async function dbStart() {
    if (S.replying) {
      toast("Gemini đang phản hồi, chờ một chút nhé.");
      return;
    }
    Rec.abort();
    S.dq = S.dq == null ? 0 : (S.dq + 1) % DEBATE.length;
    S.history = [{ role: "model", text: DEBATE[S.dq] }];
    $("tkbody").innerHTML = t5Html();
    bubble(
      "ai",
      `<b>Đối thủ:</b> “${esc(DEBATE[S.dq])}” <button class="ib" data-a="replay" data-t="${esc(DEBATE[S.dq])}" data-g="m">🔊</button>`,
    );
    await sayT(DEBATE[S.dq], "m");
  }
  async function dbRead(btn) {
    if (busy) {
      Rec.stop();
      return;
    }
    if (S.replying) {
      toast("Gemini đang phản hồi, chờ một chút nhé.");
      return;
    }
    if (S.dq == null) {
      toast("Hãy bấm Bắt đầu để AI nêu ý kiến trước.");
      return;
    }
    const cap = await doCapture(btn, { measureAudio: true });
    if (!cap) return;
    S.replying = true;
    let pending = null;
    try {
      const text = cap.alts[0].trim().replace(/\s+/g, " ");
      pending = bubble(
        "ai",
        '<span class="mm">Đang phân tích câu nói và chờ Gemini phản hồi…</span>',
      );
      const r = await handleMessage(text, cap, false);
      const debate = debateReply(text, S.dq);
      const stressed = r.A.report && !r.A.report.monotone;
      const good =
        debate.relevant &&
        debate.enough &&
        (debate.contradict || debate.replyHasPosition || debate.matched.length >= 2) &&
        stressed;
      if (good) {
        store.talk.debate = (store.talk.debate || 0) + 1;
        save();
      }
      const reply = await Auth.unit5Debate({
        topic: DEBATE[S.dq],
        history: (S.history || []).slice(-10),
        message: text,
      });
      S.history = S.history || [];
      S.history.push({ role: "user", text }, { role: "model", text: reply });
      pending.innerHTML = `<b>Gemini:</b> ${esc(reply).replace(/\n/g, "<br>")}`;
      await sayT(reply, "m");
    } catch (e) {
      console.error("Không lấy được phản hồi Gemini:", e);
      const code = (e && e.code) || "unknown";
      const message =
        code === "auth-required"
          ? "Đối đáp Gemini cần đăng nhập Google/Facebook. Hãy đăng xuất tài khoản trong máy rồi chọn đăng nhập Google hoặc Facebook."
          : code === "unauthenticated"
            ? "Phiên đăng nhập Firebase đã hết hạn. Hãy tải lại trang rồi đăng nhập Google/Facebook."
            : code === "api-key-missing"
              ? "Netlify chưa được cấu hình GEMINI_API_KEY. Thêm biến môi trường vào site rồi deploy lại."
              : code === "gemini-api-error"
                ? "Gemini API từ chối yêu cầu. Kiểm tra key, quyền Gemini API và Netlify Function logs."
                : code === "function-not-found"
                  ? "Netlify Function chưa được deploy. Hãy deploy site bằng Netlify CLI hoặc kết nối Git."
                  : code === "timeout"
                    ? "Gemini phản hồi quá lâu. Hãy kiểm tra mạng và thử lại."
                    : code === "network"
                      ? "Không kết nối được máy chủ. Hãy kiểm tra mạng Internet trên điện thoại rồi thử lại."
                      : "Gemini lỗi (" + code + "). Kiểm tra Netlify Function logs.";
      if (pending) pending.innerHTML = `⚠️ ${esc(message)}`;
      else toast(message);
    } finally {
      S.replying = false;
    }
  }
  // đọc to để kiểm chứng trọng âm (bài gạch chân ở phần Pronunciation)
  async function stressRead(elm, marked) {
    const text = elm.dataset.text,
      btn = elm.querySelector('[data-a="mic"]');
    const cap = await doCapture(btn, { measureAudio: true });
    if (!cap) return;
    const B = baseScores(text, cap, true),
      out = elm.querySelector(".sres");
    const W = Feat.words(text);
    if (!B.an || W.length < 3) {
      out.innerHTML = `<p class="hint">Máy nghe được “${esc(cap.alts[0])}” (điểm đọc ${B.sc}) nhưng chưa phân tích được trọng âm.</p>`;
      return;
    }
    const prof = profileOf(B.an, W);
    const r = prof ? Feat.stressReport(prof) : null;
    if (!prof || !r) {
      out.innerHTML = `<p class="hint">Máy nghe được “${esc(cap.alts[0])}” (điểm đọc ${B.sc}) nhưng âm thanh quá ngắn để kiểm chứng trọng âm.</p>`;
      return;
    }
    const mk = new Set(marked.map((w) => Feat.nrm(w)));
    let agree = 0;
    const chips = prof
      .map((p, i) => {
        const m = mk.has(Feat.nrm(p.w)),
          s = r.stressed[i],
          ok = m === s;
        if (ok) agree++;
        return `<span class="sc ${s ? "st" : "wk"}${ok ? "" : " dis"}" title="${m ? "bạn gạch chân" : "bạn không gạch"} · ${s ? "đọc nhấn" : "đọc nhẹ"}">${esc(p.w)}</span>`;
      })
      .join(" ");
    out.innerHTML =
      `<div class="schips">${chips}</div><p class="hint">Bước 2 – kiểm chứng: bạn <b>gạch chân</b> và <b>đọc nhấn</b> khớp ${agree}/${prof.length} từ (từ gạch đứt = chưa khớp).${r.monotone ? " " + monoMsg(W) : ""}</p>` +
      Feat.graphSVG(B.an, prof);
    logAct(
      "talk",
      `${LESSONS[ui].unit} · Kiểm chứng trọng âm: “${text.slice(0, 36)}”`,
      Math.round((100 * agree) / prof.length),
    );
    save();
  }

  // ---------- khung chính ----------
  const CFG = [
    {
      title: "Interactive AI Partner & Free Talk",
      desc: "Dạng yếu và dạng mạnh của trợ động từ: đóng vai theo cặp với AI, hoặc tự đặt câu hỏi dùng Can/Could/Do/Does rồi để AI chấm phản xạ phát âm.",
      tabs: [
        ["rp", "Đóng vai theo cặp"],
        ["free", "Free Talk"],
      ],
    },
    {
      title: "Context-based Dialogue Roleplay",
      desc: "Dạng rút gọn (We'll, don't, what's…): đối thoại 2 chiều A–B và phân tích bạn có nói tự nhiên không.",
      tabs: [
        ["rp", "Đóng vai A – B"],
        ["free", "Nhắn câu có rút gọn"],
      ],
    },
    {
      title: "Hội thoại tự do: Hướng dẫn viên du lịch",
      desc: "AI là hướng dẫn viên dẫn bạn đi thăm thành phố tương lai. AI chủ động dùng cụm nối âm và chấm điểm Fluency & Linking Score cho câu trả lời của bạn.",
      tabs: [["tour", "Tham quan thành phố"]],
    },
    {
      title: "Nuốt nguyên âm (Elision) trong hội thoại",
      desc: "Trực quan hóa âm bị nuốt, chấm nuốt âm trong câu, bộ đếm âm tiết, so sánh nói chậm – nhanh và Speed Interview.",
      tabs: [
        ["strike", "Gạch âm nuốt"],
        ["ctx", "Nuốt âm trong câu"],
        ["syl", "Đếm âm tiết"],
        ["cmp", "Chậm vs Nhanh"],
        ["speed", "Speed Interview"],
      ],
    },
    {
      title: "Trọng âm câu & nhịp điệu: Mini-debate",
      desc: "Phân tích trọng âm câu, đồ thị nhịp điệu và cao độ, và tranh biện nhóm nhỏ về biến đổi khí hậu để không nói đều đều như robot.",
      tabs: [
        ["an", "Phân tích trọng âm"],
        ["debate", "Mini-debate"],
      ],
    },
  ];
  function renderBody() {
    const b = $("tkbody");
    if (ui === 0 || ui === 1) {
      if (tab === "rp") {
        b.innerHTML = rpHTML();
        rpStart();
      } else {
        b.innerHTML =
          ui === 0
            ? `<div class="tkcard"><b>Tình huống</b><p id="sit">${SIT1[S.sit % SIT1.length]}</p><div class="tkrow"><button class="sec" data-a="sit">↻ Tình huống khác</button></div></div>`
            : `<div class="tkcard"><b>Nhắn một câu có rút gọn</b><p class="hint">Chọn gợi ý hoặc tự nhắn, rồi đọc to.</p><div class="tkrow wrap">${["We'll talk about the generation gap.", "I don't live with my grandparents.", "What's the topic of today's discussion?", "You're right, Mark."].map(fillBtn).join("")}</div></div>`;
      }
    } else if (ui === 2) {
      b.innerHTML = `<div class="tkcard"><p class="hint">Trả lời hướng dẫn viên bằng tiếng Anh (nhắn rồi đọc, hoặc nói tự do). Gợi ý:</p><div class="tkrow wrap">${["I want to live in a modern area.", "I'd like to look at the map.", "Let's explore the old town first."].map(fillBtn).join("")}</div></div>`;
    } else if (ui === 3) {
      b.innerHTML = t4Html();
    } else {
      b.innerHTML = t5Html();
    }
  }
  function render(u) {
    Rec.abort();
    Listen.abort();
    ui = u;
    const C = CFG[u];
    S = { role: "B", pair: 0, sit: 0, turn: 0, w: "dictionary" };
    tab = C.tabs[0][0];
    root().innerHTML = `<div class="talk-head"><div class="phead"><span class="pill">Nói tự do</span><span class="ptitle">${esc(C.title)}</span></div>${C.tabs.length > 1 ? `<div class="subtabs talk-tabs">${C.tabs.map((t) => `<button type="button" data-a="tab" data-t="${t[0]}" aria-pressed="${t[0] === tab}">${t[1]}</button>`).join("")}</div>` : ""}</div>
  <div class="talk-grid"><div class="talk-left"><p class="hint talk-desc">${esc(C.desc)}</p><div id="tkbody"></div></div>
  <div class="talk-right"><div class="chat" id="chat"></div>
  <div class="composer"><input id="tkin" name="talk-input" maxlength="200" placeholder="Nhắn một câu bất kỳ bằng tiếng Anh…" autocomplete="off"><div class="tkrow"><button type="button" class="go" data-a="tkread">🎤 Đọc câu vừa nhắn</button><button type="button" class="sec" data-a="tkfree">🎤 Nói tự do</button></div></div></div></div>`;
    renderBody();
    if (ui === 2) tourSay();
  }
  function setTab(t) {
    Rec.abort();
    Listen.abort();
    tab = t;
    Voice.cancel();
    root()
      .querySelectorAll(".subtabs button")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === t));
    S.cmp = null;
    renderBody();
  }
  function afterFor() {
    if (ui <= 1 && tab === "rp") return (t) => rpAfter(t);
    if (ui === 0 && tab === "free") return a1After;
    if (ui === 2) return a3After;
    return null;
  }
  async function onClick(ev) {
    const b = ev.target.closest("button");
    if (!b) return;
    const a = b.dataset.a;
    if (a === "tab") return setTab(b.dataset.t);
    if (a === "replay") return sayT(b.dataset.t, b.dataset.g);
    if (a === "fill") {
      $("tkin").value = b.dataset.t;
      $("tkin").focus();
      return;
    }
    if (a === "tkread") return readTyped(b, afterFor());
    if (a === "tkfree") return readFree(b, afterFor());
    if (a === "role") {
      S.role = b.dataset.r;
      root()
        .querySelectorAll('[data-a="role"]')
        .forEach((x) => x.setAttribute("aria-pressed", x.dataset.r === S.role));
      return rpStart();
    }
    if (a === "pair") {
      const n = RP[ui].pairs.length;
      S.pair = (S.pair + +b.dataset.d + n) % n;
      return renderBody();
    }
    if (a === "rpreset") return rpStart();
    if (a === "rpread") {
      const cap = await doCapture(b, { measureAudio: ui === 0 });
      if (!cap) return;
      const r = await handleMessage(S.expect, cap, true);
      return rpAfter(S.expect, r);
    }
    if (a === "sit") {
      S.sit++;
      $("sit").textContent = SIT1[S.sit % SIT1.length];
      return;
    }
    if (a === "sk") {
      b.classList.toggle("struck");
      return;
    }
    if (a === "skplay") return skPlay(b.closest(".skrow"));
    if (a === "ctxread") {
      const cap = await doCapture(b, { measureAudio: true });
      if (!cap) return;
      return handleMessage(b.dataset.t, cap, true);
    }
    if (a === "selw") {
      S.w = b.dataset.w;
      return renderBody();
    }
    if (a === "sylread") return sylRead(b);
    if (a === "cmpplay") {
      return sayT(S.w || "history", "f", b.dataset.k === "careful" ? 0.6 : 1.05);
    }
    if (a === "cmprec") return cmpRec(b, b.dataset.k);
    if (a === "spstart") return speedStart(b);
    if (a === "anfill") {
      $("anin").value = b.dataset.t;
      S.an = b.dataset.t;
      return;
    }
    if (a === "anlisten") return sayT($("anin").value, "f");
    if (a === "anread") return anRead(b);
    if (a === "dbstart") return dbStart();
    if (a === "dbread") return dbRead(b);
  }
  // vuốt để gạch chữ
  let drag = false;
  function skPointer(e) {
    if (e.type === "pointerdown") {
      drag = !!e.target.closest(".sk:not(.static)");
      return;
    }
    if (e.type === "pointerup" || e.type === "pointercancel") {
      drag = false;
      return;
    }
    if (drag && e.type === "pointermove") {
      const t = document.elementFromPoint(e.clientX, e.clientY);
      if (t && t.classList && t.classList.contains("sk") && !t.classList.contains("static"))
        t.classList.add("struck");
    }
  }
  const init = () => {
    const r = document.getElementById("talk");
    if (r && !r.dataset.bound) {
      r.dataset.bound = 1;
      r.addEventListener("click", onClick);
      ["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach((t) =>
        r.addEventListener(t, skPointer),
      );
    }
  };
  init();
  return {
    render,
    init,
    stressRead,
    core: {
      bubble,
      userBubble,
      handleMessage,
      doCapture,
      baseScores,
      profileOf,
      items,
      ring,
      ANALYZE,
      auxReply,
      SIT1,
      sayT,
      debateReply,
    },
  };
})();
