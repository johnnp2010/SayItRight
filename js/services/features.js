// Các hàm phân tích riêng cho từng unit: nối âm, nuốt âm, dạng yếu/mạnh, rút gọn, trọng âm câu, đồ thị nhịp
const Feat = (() => {
  const nrm = (w) =>
    w
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/[^a-z']/g, "");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const sd = (a) => {
    const m = mean(a);
    return Math.sqrt(mean(a.map((x) => (x - m) * (x - m))));
  };
  const FUNC = new Set(
    "a an the is are was were be been am do does did has have had will would can could should may might must shall and or but so because if of in on at to for from by with into through about as than i you he she it we they me him her us them my your his its our their not there some any".split(
      " ",
    ),
  );
  const isContent = (w) => !FUNC.has(nrm(w));
  // slow/fast are visual pronunciation guides; TTS should receive the original word.
  const ELI = {
    history: {
      full: 3,
      eli: 2,
      ipaE: "/ˈhɪs.tri/",
      ipaF: "/ˈhɪs.tər.i/",
      sp: "hist(o)ry",
      slow: "his to ry",
      fast: "histry",
    },
    different: {
      full: 3,
      eli: 2,
      ipaE: "/ˈdɪf.rənt/",
      ipaF: "/ˈdɪf.ə.rənt/",
      sp: "diff(e)rent",
      slow: "dif fer ent",
      fast: "diffrent",
    },
    dictionary: {
      full: 4,
      eli: 3,
      ipaE: "/ˈdɪk.ʃən.ri/",
      ipaF: "/ˈdɪk.ʃən.er.i/",
      sp: "diction(a)ry",
      slow: "dic tion ar y",
      fast: "dictionry",
    },
    library: {
      full: 3,
      eli: 2,
      ipaE: "/ˈlaɪ.bri/",
      ipaF: "/ˈlaɪ.bə.ri/",
      sp: "libr(a)ry",
      slow: "li bra ry",
      fast: "libry",
    },
    family: {
      full: 3,
      eli: 2,
      ipaE: "/ˈfæm.li/",
      ipaF: "/ˈfæm.ə.li/",
      sp: "fam(i)ly",
      slow: "fa mi ly",
      fast: "famly",
    },
    correct: {
      full: 2,
      eli: 1,
      ipaE: "/kˈrekt/",
      ipaF: "/kəˈrekt/",
      sp: "c(o)rrect",
      slow: "cor rect",
      fast: "crect",
    },
    tonight: {
      full: 2,
      eli: 1,
      ipaE: "/tˈnaɪt/",
      ipaF: "/təˈnaɪt/",
      sp: "t(o)night",
      slow: "to night",
      fast: "tnight",
    },
    police: {
      full: 2,
      eli: 1,
      ipaE: "/pˈliːs/",
      ipaF: "/pəˈliːs/",
      sp: "p(o)lice",
      slow: "po lice",
      fast: "plice",
    },
  };
  function syl(word) {
    const w = nrm(word);
    if (!w) return /\d/.test(word) ? 2 : 0;
    if (ELI[w]) return ELI[w].full;
    const g = w.match(/[aeiouy]+/g) || [];
    let n = g.length;
    if (w.endsWith("e") && !/(le|ee)$/.test(w) && n > 1) n--;
    if (/ed$/.test(w) && n > 1 && !/(ted|ded)$/.test(w)) n--;
    return Math.max(1, n);
  }
  // ---- nối âm phụ âm -> nguyên âm ----
  const VOWEL_E = new Set(["the", "he", "she", "we", "me", "be", "ye"]);
  function endsCons(w) {
    w = nrm(w).replace(/'s$/, "s");
    if (!w) return false;
    const l = w[w.length - 1];
    if ("bcdfgjklmnpqrstvxz".includes(l)) return true;
    if (l === "h") return !/(oh|ah|eh|uh)$/.test(w);
    if (l === "e")
      return w.length > 2 && !VOWEL_E.has(w) && "bcdfghjklmnpqrstvwxz".includes(w[w.length - 2]);
    return false;
  }
  function startsVowel(w) {
    w = nrm(w);
    if (!w) return false;
    if (/^(hour|honest|honor|honour|heir)/.test(w)) return true;
    if (/^(uni|use|usu|usa|eu|one|once|ewe)/.test(w)) return false;
    return "aeiou".includes(w[0]);
  }
  function linkPairs(text) {
    const t = text.trim().split(/\s+/),
      out = [];
    for (let k = 0; k < t.length - 1; k++) {
      if (/[,.!?;:…]$/.test(t[k])) continue;
      if (endsCons(t[k]) && startsVowel(t[k + 1])) out.push(k);
    }
    return out;
  }
  // ---- dạng rút gọn ----
  const SPECIAL = {
    "can't": "cannot",
    "won't": "will not",
    "shan't": "shall not",
    "let's": "let us",
    "i'm": "i am",
  };
  function expand(c) {
    c = c.toLowerCase();
    if (SPECIAL[c]) return SPECIAL[c];
    if (/n't$/.test(c)) return c.slice(0, -3) + " not";
    const m = c.match(/^(.+)'(ll|re|ve|m|s|d)$/);
    if (!m) return c;
    return m[1] + " " + { ll: "will", re: "are", ve: "have", m: "am", s: "is", d: "would" }[m[2]];
  }
  function contractions(text) {
    return (
      text.replace(/[’‘]/g, "'").match(/\b[\w]+(?:'(?:ll|re|ve|m|s|d|t)\b)|\b\w+n't\b/gi) || []
    ).map((x) => x.toLowerCase());
  }
  function checkContractions(text, alts) {
    const norm = (a) =>
      a
        .toLowerCase()
        .replace(/[’‘]/g, "'")
        .replace(/[^a-z' ]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    const heard = alts.map(norm);
    return contractions(text).map((c) => {
      const full = expand(c),
        alt = c === "can't" ? "can not" : null;
      const hc = heard.some((h) => (" " + h + " ").includes(" " + c + " "));
      const hf = heard.some(
        (h) =>
          (" " + h + " ").includes(" " + full + " ") ||
          (alt && (" " + h + " ").includes(" " + alt + " ")),
      );
      return { c, full, status: hc ? "contracted" : hf ? "full" : "unknown" };
    });
  }
  // ---- trọng âm câu ----
  function words(text) {
    return text
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((w) => ({ w: w.replace(/[^\w'’-]/g, ""), raw: w, syl: syl(w), content: isContent(w) }))
      .filter((x) => x.w);
  }
  function stressReport(prof) {
    if (!prof || prof.length < 2) return null;
    // Kết hợp cả đỉnh (peak) và năng lượng trung bình (rms) để tránh phụ âm bật hơi (/p/,/t/,/k/) làm sai lệch âm nhấn nguyên âm
    const L = prof.map((p) => 0.55 * p.peak + 0.45 * p.rms),
      P = prof.map((p) => p.stMax);
    const mL = mean(L),
      sL = sd(L) || 1e-6,
      pv = P.filter((v) => v != null),
      mP = mean(pv),
      sP = sd(pv) || 1;
    const z = prof.map(
      (p, i) => (0.65 * (L[i] - mL)) / sL + (P[i] != null ? (0.35 * (P[i] - mP)) / sP : 0),
    );
    const cz = [],
      fz = [];
    prof.forEach((p, i) => (p.content ? cz : fz).push(z[i]));
    const contrast = cz.length && fz.length ? mean(cz) - mean(fz) : cz.length ? 0.5 : 0;
    const stressed = z.map((v) => v >= 0.15);
    const recall = cz.length
      ? prof.filter((p, i) => p.content && stressed[i]).length / cz.length
      : 0;
    const spec = fz.length
      ? prof.filter((p, i) => !p.content && !stressed[i]).length / fz.length
      : 1;
    const cv = sd(L) / (mL || 1);
    const monotone = contrast < 0.35 || cv < 0.12;
    const score = Math.round(clamp((contrast - 0.1) / 0.9, 0, 1) * 70 + recall * 20 + spec * 10);
    return { z, stressed, contrast, recall, spec, cv, monotone, score };
  }
  function weakStrong(prof, idx, expect) {
    const r = stressReport(prof);
    if (!r || !prof[idx]) return null;
    const target = prof[idx],
      others = prof.filter((_, i) => i !== idx);
    if (!others.length) return null;
    // Dùng riêng năng lượng (peak + rms) để tránh ngữ điệu lên giọng cuối câu hỏi Yes/No làm sai lệch đánh giá dạng yếu
    const L = prof.map((p) => p.peak),
      R = prof.map((p) => p.rms),
      mL = mean(L),
      sL = sd(L) || 1e-6,
      mR = mean(R),
      sR = sd(R) || 1e-6;
    const ez = prof.map((p, i) => 0.65 * ((L[i] - mL) / sL) + 0.35 * ((R[i] - mR) / sR));
    if (expect === "weak") {
      const content = others.filter((p) => p.content),
        ref = content.length ? content : others;
      const refPeak = mean(ref.map((p) => p.peak)),
        refRms = mean(ref.map((p) => p.rms)),
        next = idx + 1 < prof.length ? prof[idx + 1] : null;
      const peakRatio = refPeak > 0 ? target.peak / refPeak : 1,
        rmsRatio = refRms > 0 ? target.rms / refRms : 1,
        nextRmsRatio = next && next.rms > 0 ? target.rms / next.rms : 1,
        delta = ez[idx] - mean(ez.filter((_, i) => i !== idx));
      // Nếu trợ động từ đầu câu to/mạnh gần bằng hoặc hơn từ nội dung -> đọc nặng (sai dạng yếu)
      if (
        peakRatio >= 0.8 ||
        rmsRatio >= 0.82 ||
        delta >= 0.08 ||
        (nextRmsRatio >= 1.25 && rmsRatio >= 0.72)
      ) {
        return { z: ez[idx], delta, peakRatio, ok: false, strong: true };
      }
      // Chỉ tính đạt dạng yếu khi trợ động từ nhẹ hơn rõ rệt so với từ nội dung
      if (peakRatio <= 0.72 && rmsRatio <= 0.76 && delta <= -0.2) {
        return { z: ez[idx], delta, peakRatio, ok: true, strong: false };
      }
      return { z: ez[idx], delta, peakRatio, ok: null, strong: null };
    }
    // Dạng mạnh ở cuối câu trả lời ngắn: so sánh với từ đứng ngay trước (chủ ngữ I/you/she/it...) và trung bình câu
    const prev = idx > 0 ? prof[idx - 1] : null;
    const prevPeakRatio = prev && prev.peak > 0 ? target.peak / prev.peak : 1,
      prevRmsRatio = prev && prev.rms > 0 ? target.rms / prev.rms : 1;
    const z = r.z[idx],
      otherZ = r.z.filter((_, i) => i !== idx),
      delta = z - mean(otherZ);
    if (prevPeakRatio < 0.92 && prevRmsRatio < 0.92 && delta < 0.1) {
      return { z, delta, ok: false, strong: false };
    }
    if (prevPeakRatio >= 1.12 || prevRmsRatio >= 1.12 || delta >= 0.25) {
      return { z, delta, ok: true, strong: true };
    }
    return { z, delta, ok: null, strong: null };
  }
  function beatAlign(an, prof) {
    const keys = prof.filter((p) => p.content);
    if (!keys.length) return 0;
    const hit = keys.filter((p) =>
      an.nucT.some((t) => t >= p.t0 - 0.05 && t <= p.t1 + 0.05),
    ).length;
    return hit / keys.length;
  }
  // ---- đồ thị ----
  const esc = (s) =>
    String(s).replace(
      /[&<>"]/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
    );
  function graphSVG(an, prof) {
    const W = Math.max(640, prof ? prof.length * 76 : 640),
      L = 16,
      R = 16,
      top = 10,
      axisY = 170,
      T0 = an.T0,
      T1 = an.T1,
      X = (t) => L + ((t - T0) / (T1 - T0)) * (W - L - R);

    // Xếp chữ thành nhiều hàng khi câu dài để không bị dính/chồng chữ lên nhau
    const labels = [];
    const rowRight = [];
    if (prof) {
      prof.forEach((p) => {
        const fs = p.content ? 14 : 12,
          estW = p.w.length * (p.content ? 10.5 : 8.8) + 20,
          half = estW / 2,
          rawX = (X(p.t0) + X(p.t1)) / 2,
          cx = clamp(rawX, L + half, W - R - half),
          left = cx - half,
          right = cx + half;
        let row = 0;
        while (row < rowRight.length && rowRight[row] + 14 > left) row++;
        rowRight[row] = right;
        labels.push({ p, rawX, cx, row, fs });
      });
    }
    const rowsUsed = Math.max(1, rowRight.length),
      H = axisY + 14 + rowsUsed * 25 + 6;

    let s = `<div class="gwrap"><div class="gscroll"><svg viewBox="0 0 ${W} ${H}" style="min-width:${W > 640 ? W : 560}px" class="gsvg" role="img" aria-label="Đồ thị nhịp điệu và cao độ">`;
    if (prof)
      prof.forEach((p) => {
        const x0 = X(p.t0),
          x1 = X(p.t1);
        s += `<rect x="${x0.toFixed(1)}" y="${top}" width="${Math.max(2, x1 - x0).toFixed(1)}" height="${axisY - top}" fill="${p.content ? "var(--acc)" : "var(--line)"}" opacity="${p.content ? 0.16 : 0.35}"/>`;
      });
    const ev = an.env,
      eh = axisY - top - 6;
    s +=
      `<path d="M${X(ev[0].t).toFixed(1)} ${axisY}` +
      ev.map((p) => ` L${X(p.t).toFixed(1)} ${(axisY - p.v * eh).toFixed(1)}`).join("") +
      ` L${X(ev[ev.length - 1].t).toFixed(1)} ${axisY} Z" fill="var(--acc)" opacity="0.45"/>`;
    const pp = an.pitchPts;
    if (pp.length > 3) {
      const mn = Math.min(...pp.map((p) => p.st)),
        mx = Math.max(...pp.map((p) => p.st)),
        rg = Math.max(4, mx - mn);
      s += `<path d="${pp.map((p, i) => (i ? "L" : "M") + X(p.t).toFixed(1) + " " + (axisY - 8 - ((p.st - mn) / rg) * (axisY - top - 30)).toFixed(1)).join(" ")}" fill="none" stroke="var(--st)" stroke-width="2.5" stroke-linejoin="round"/>`;
    }
    an.nucT.forEach((t) => {
      const x = X(t);
      s += `<line x1="${x.toFixed(1)}" y1="${top}" x2="${x.toFixed(1)}" y2="${axisY}" stroke="var(--ink)" stroke-dasharray="3 4" opacity="0.35"/><circle cx="${x.toFixed(1)}" cy="${axisY}" r="4" fill="var(--ink)"/>`;
    });
    s += `<line x1="${L}" y1="${axisY}" x2="${W - R}" y2="${axisY}" stroke="var(--ink)" opacity="0.5"/>`;
    labels.forEach(({ p, rawX, cx, row, fs }) => {
      const ty = axisY + 22 + row * 25;
      if (row > 0) {
        s += `<line x1="${rawX.toFixed(1)}" y1="${axisY + 2}" x2="${cx.toFixed(1)}" y2="${ty - 14}" stroke="var(--line-strong)" stroke-width="1" stroke-dasharray="2 2" opacity="0.45"/>`;
      }
    });
    labels.forEach(({ p, cx, row, fs }) => {
      const ty = axisY + 22 + row * 25;
      s += `<text x="${cx.toFixed(1)}" y="${ty}" text-anchor="middle" font-size="${fs}" font-weight="${p.content ? 700 : 400}" fill="var(--ink)" style="paint-order:stroke;stroke:var(--surface);stroke-width:4px;stroke-linejoin:round">${esc(p.w)}</text>`;
    });
    s += `</svg></div><div class="glegend">━ cao độ (đỏ) · ▅ độ lớn (xanh) · ● nhịp (đỉnh âm tiết) · nền xanh = từ nội dung</div></div>`;
    return s;
  }
  function waveSVG(an) {
    const W = 300,
      H = 60,
      N = 60,
      ev = an.env,
      out = [];
    for (let i = 0; i < N; i++) {
      const a = Math.floor((i / N) * ev.length),
        b = Math.max(a + 1, Math.floor(((i + 1) / N) * ev.length));
      out.push(Math.max(...ev.slice(a, b).map((p) => p.v)));
    }
    return (
      `<svg viewBox="0 0 ${W} ${H}" class="wsvg" role="img" aria-label="Sóng âm">` +
      out
        .map(
          (v, i) =>
            `<rect x="${((i * W) / N + 1).toFixed(1)}" y="${(H / 2 - (v * H) / 2).toFixed(1)}" width="${(W / N - 2).toFixed(1)}" height="${Math.max(2, v * H).toFixed(1)}" rx="2" fill="var(--acc)"/>`,
        )
        .join("") +
      `</svg>`
    );
  }
  // ---- đánh giá ngữ pháp chi tiết (chạy tại máy, không cần API ngoài) ----
  function grammarCheck(text) {
    const raw = (text || "").trim().replace(/\s+/g, " ");
    if (!raw) return null;
    const low = raw.toLowerCase().replace(/[’‘]/g, "'");
    const ws = raw.split(/\s+/).filter(Boolean);
    const issues = [];
    const good = [];

    // Phân loại cấu trúc câu
    const isShortAns = /^(yes|no),?\s+(i|you|we|they|he|she|it)\s+(am|is|are|was|were|do|does|did|can|could|will|would|should|have|has|had|don't|doesn't|didn't|can't|couldn't|won't|wouldn't|shouldn't|haven't|hasn't|isn't|aren't|wasn't|weren't)[.!]?$/i.test(
      raw,
    );
    const isWhQ = /^(what|where|when|why|who|whom|whose|which|how)\b/i.test(raw);
    const isYesNoQ =
      /^(do|does|did|can|could|will|would|should|have|has|had|am|is|are|was|were|may|might|don't|doesn't|didn't|can't|won't)\b/i.test(
        raw,
      );
    const hasConnector = /\b(because|although|though|while|whereas|since|however|therefore|so|but|and|if|when|which|that|who)\b/i.test(
      low,
    );
    const typeLabel = isShortAns
      ? "Câu trả lời ngắn"
      : isWhQ
        ? "Câu hỏi Wh-"
        : isYesNoQ
          ? "Câu hỏi Yes/No"
          : hasConnector
            ? "Câu ghép / có mệnh đề mở rộng"
            : "Câu đơn";

    // 1. I am agree / he is agree
    if (/\b(i\s+am|i'm|you\s+are|you're|we\s+are|we're|they\s+are|they're|he\s+is|he's|she\s+is|she's)\s+agree\b/i.test(low)) {
      issues.push(
        "<b>Thừa động từ 'to be' trước 'agree':</b> <i>agree</i> là động từ thường → sửa thành <b>I agree / He agrees</b> (không dùng <i>I am agree</i>).",
      );
    }
    // 2. Hòa hợp chủ ngữ – trợ động từ / to be
    if (/\b(he|she|it)\s+don't\b/i.test(low)) {
      issues.push(
        "<b>Hòa hợp chủ ngữ – động từ:</b> Ngôi 3 số ít (<i>he/she/it</i>) dùng <b>doesn't</b> thay vì <i>don't</i>.",
      );
    }
    if (/\b(i|you|we|they)\s+doesn't\b/i.test(low)) {
      issues.push(
        "<b>Hòa hợp chủ ngữ – động từ:</b> Với <i>I/you/we/they</i> dùng <b>don't</b> thay vì <i>doesn't</i>.",
      );
    }
    if (/\b(you|we|they)\s+(is|was)\b/i.test(low)) {
      issues.push(
        "<b>Chia động từ 'to be':</b> Chủ ngữ <i>you/we/they</i> đi với <b>are / were</b> (không dùng <i>is/was</i>).",
      );
    }
    if (/\bi\s+(is|are)\b/i.test(low)) {
      issues.push("<b>Chia động từ 'to be':</b> Chủ ngữ <i>I</i> phải đi với <b>am</b> (<i>I am / I'm</i>).");
    }
    if (/(?:^|[,.!?]\s*)(he|she|it)\s+have\b/i.test(low)) {
      issues.push(
        "<b>Chia động từ 'have':</b> Ngôi 3 số ít (<i>he/she/it</i>) ở hiện tại đơn dùng <b>has</b> thay vì <i>have</i>.",
      );
    }
    // 3. Động từ khuyết thiếu + to V
    const modTo = low.match(/\b(can|could|should|must|will|would|may|might)\s+to\s+([a-z]+)/i);
    if (modTo) {
      issues.push(
        `<b>Thừa 'to' sau động từ khuyết thiếu:</b> Sau <i>${modTo[1]}</i> dùng động từ nguyên mẫu không 'to' → <b>${modTo[1]} ${modTo[2]}</b>.`,
      );
    }
    // 4. Sau does/did/doesn't/didn't vẫn chia động từ
    const auxPast = low.match(
      /\b(did|didn't)\s+(?:you|he|she|it|we|they|i)\s+(went|ate|saw|bought|came|had|did|made|took|got|liked|played|worked|lived|visited|started)\b/i,
    );
    if (auxPast) {
      issues.push(
        `<b>Chia thừa quá khứ sau '${auxPast[1]}':</b> Sau <i>${auxPast[1]}</i>, động từ chính phải đưa về nguyên mẫu (không dùng <i>${auxPast[2]}</i>).`,
      );
    }
    const doesS = low.match(
      /\b(does|doesn't)\s+(?:he|she|it|[a-z]+)\s+(goes|likes|lives|plays|works|eats|drinks|wants|needs|has|watches|studies)\b/i,
    );
    if (doesS) {
      issues.push(
        `<b>Chia thừa -s/-es sau '${doesS[1]}':</b> Sau <i>${doesS[1]}</i>, động từ chính giữ nguyên mẫu (không dùng <i>${doesS[2]}</i>).`,
      );
    }
    // 5. So sánh hơn kép
    const dblCmp = low.match(/\bmore\s+(better|worse|hotter|faster|bigger|smaller|easier|cheaper|higher|lower|longer|shorter|healthier)\b/i);
    if (dblCmp) {
      issues.push(
        `<b>So sánh hơn kép:</b> Không dùng <i>more ${dblCmp[1]}</i> → chỉ cần dùng <b>${dblCmp[1]}</b>.`,
      );
    }
    // 6. Mạo từ a / an
    const badA = low.match(/\ba\s+(apple|orange|hour|urban|area|idea|energy|important|interesting|old|umbrella|environment|environmental|exercise|active|answer|address)\b/i);
    if (badA) {
      issues.push(
        `<b>Mạo từ a/an:</b> Trước từ bắt đầu bằng âm nguyên âm (<i>${badA[1]}</i>) cần dùng <b>an ${badA[1]}</b>.`,
      );
    }
    const badAn = low.match(/\ban\s+(book|car|city|house|school|university|user|useful|unit|history|family|library|dictionary|different|healthy|modern|planet|problem)\b/i);
    if (badAn) {
      issues.push(
        `<b>Mạo từ a/an:</b> Trước từ bắt đầu bằng âm phụ âm (<i>${badAn[1]}</i>) cần dùng <b>a ${badAn[1]}</b>.`,
      );
    }
    // 7. very + động từ (lỗi dịch từ tiếng Việt "rất thích")
    const veryV = low.match(/\bvery\s+(like|love|hate|enjoy|want|need)\b/i);
    if (veryV) {
      issues.push(
        `<b>Cách dùng 'very':</b> Không đặt <i>very</i> trước động từ <i>${veryV[1]}</i> → dùng <b>really ${veryV[1]}</b> hoặc <b>${veryV[1]} … very much</b>.`,
      );
    }
    // 8. want/need/like/try + to V-ing
    const toIng = low.match(/\b(want|need|like|love|try|plan|decide|hope)\s+to\s+([a-z]+ing)\b/i);
    if (toIng) {
      issues.push(
        `<b>Cấu trúc 'to + V-inf':</b> Sau <i>${toIng[1]} to</i> dùng động từ nguyên mẫu, không thêm <i>-ing</i> (<i>${toIng[2]}</i>).`,
      );
    }
    // 9. Dấu hiệu quá khứ nhưng dùng hiện tại
    if (
      /\b(yesterday|last\s+(night|week|month|year)|ago)\b/i.test(low) &&
      /\b(i|you|we|they|he|she)\s+(go|eat|buy|see|come|is|are)\b/i.test(low)
    ) {
      issues.push(
        "<b>Thì của động từ:</b> Câu có trạng từ quá khứ (<i>yesterday / last… / ago</i>), nhớ chia động từ ở <b>Quá khứ đơn</b> (<i>went, ate, bought, saw, was/were</i>).",
      );
    }
    // 10. There is / There are
    if (/\bthere\s+is\s+(many|two|three|four|five|several|a\s+lot\s+of\s+[a-z]+s)\b/i.test(low)) {
      issues.push("<b>Cấu trúc There is/are:</b> Với danh từ số nhiều phía sau, dùng <b>There are</b>.");
    }
    if (/\bthere\s+are\s+(a|an)\b/i.test(low)) {
      issues.push("<b>Cấu trúc There is/are:</b> Với danh từ số ít (<i>a/an</i>) phía sau, dùng <b>There is</b>.");
    }
    // 11. Độ dài / cấu trúc câu
    if (!isShortAns && ws.length < 3) {
      issues.push(
        "<b>Độ đầy đủ của câu:</b> Câu còn quá ngắn (" +
          ws.length +
          " từ). Hãy nói trọn câu gồm <b>Chủ ngữ + Động từ + Tân ngữ/Chi tiết</b>.",
      );
    }

    // Điểm mạnh về cấu trúc
    if (isShortAns) {
      good.push("Đúng mẫu <b>câu trả lời ngắn</b> chuẩn tiếng Anh (<i>Yes/No + S + trợ động từ</i>).");
    } else if (isYesNoQ || isWhQ) {
      good.push(`Đúng trật tự <b>${typeLabel}</b> với trợ động từ/từ để hỏi đặt ở đầu câu.`);
    }
    if (hasConnector && ws.length >= 6) {
      good.push("Biết dùng <b>từ nối/mệnh đề mở rộng</b> giúp câu tự nhiên và giàu ý hơn.");
    }

    const score = clamp(100 - issues.length * 18 - (!isShortAns && ws.length < 4 ? 10 : 0), 30, 100);
    const items = [];
    if (!issues.length) {
      items.push({
        k: "ok",
        h: `<b>Ngữ pháp (${score}/100 · ${typeLabel}):</b> Không phát hiện lỗi ngữ pháp cơ bản.${good.length ? " " + good.join(" ") : ""}`,
      });
      if (!isShortAns && !hasConnector && ws.length < 8) {
        items.push({
          k: "n",
          h: "<b>Gợi ý nâng cao câu:</b> Thử nối thêm lý do hoặc ví dụ bằng <i>because / so / although / every day</i> để câu dài và thuyết phục hơn.",
        });
      }
    } else {
      items.push({
        k: "bad",
        h: `<b>Ngữ pháp (${score}/100 · ${typeLabel}):</b> Phát hiện ${issues.length} điểm cần chỉnh:`,
      });
      issues.forEach((h) => items.push({ k: "bad", h }));
      if (good.length) items.push({ k: "ok", h: good.join(" ") });
    }
    return { score, typeLabel, issues, items };
  }
  return {
    nrm,
    syl,
    ELI,
    isContent,
    words,
    linkPairs,
    endsCons,
    startsVowel,
    contractions,
    expand,
    checkContractions,
    stressReport,
    weakStrong,
    beatAlign,
    grammarCheck,
    graphSVG,
    waveSVG,
  };
})();
if (typeof module !== "undefined") module.exports = Feat;
