// SayItRight – ứng dụng chính: luyện nói, bài học lớp 11 + shadowing, tiến độ, đăng nhập
const APP_VERSION = "v74 · 10/12/2026";
const $ = (id) => document.getElementById(id);
const z2 = (n) => String(n).padStart(2, "0");
const key = (d) => d.getFullYear() + "-" + z2(d.getMonth() + 1) + "-" + z2(d.getDate());
const ago = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
const norm = (w) => w.toLowerCase().replace(/[^a-z']/g, "");
// Khoảng cách Levenshtein: đếm số thao tác nhỏ nhất để biến chuỗi nghe được thành câu mục tiêu.
// Giá trị này là cơ sở để tính điểm tương đồng sim(a,b) ở phần chấm phát âm.
function lev(a, b) {
  const m = [];
  for (let i = 0; i <= a.length; i++) m[i] = [i];
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(
        m[i - 1][j] + 1,
        m[i][j - 1] + 1,
        m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
  return m[a.length][b.length];
}
const sim = (a, b) => (!a || !b ? 0 : 1 - lev(a, b) / Math.max(a.length, b.length));
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const spoken = (t) => t.replace(/\b90th\b/, "ninetieth").replace(/\b18\b/, "eighteen");
const tts = (t) =>
  spoken(t)
    .replace(/\bMs\b/g, "Miss")
    .replace(/\bMr\b/g, "Mister")
    .replace(/AYVP/g, "A Y V P")
    .replace(/\bAI\b/g, "A I")
    .replace(/\bMai\b/g, "My")
    .replace(/\bNam\b/g, "Nahm")
    .replace(/\bHoa\b/g, "Hwah")
    .replace(/\bNguyen\b/g, "Win");
const AL = { ms: ["ms", "miss", "mrs", "miz"], mr: ["mr", "mister"] };
const GENDER = {
  Mark: "m",
  Nam: "m",
  "Mr Quang": "m",
  Mai: "f",
  "Ms Hoa": "f",
  "Ms Smith": "f",
  "Ms Pang": "f",
};

// ---------- dữ liệu người dùng ----------
const EMPTY = () => ({
  weak: {},
  days: {},
  streak: 0,
  last: null,
  log: [],
  best: {},
  done: {},
  pbest: {},
  shadowRuns: {},
  talk: { speed: 0, debate: 0 },
  useClips: true,
  patience: 3000,
  tests: [],
  test: null,
  voices: { m: "", f: "" },
  pass: 85,
  counts: { lines: 0, passed: 0, tests: 0 },
  updatedAt: 0,
});
let store = EMPTY(),
  USER = null,
  pushT = null,
  userLoadToken = 0;
const skey = () => "noichuan:" + (USER ? USER.uid : "anon");
function save() {
  // Lưu dữ liệu vào máy trước; sau đó đồng bộ lên Firebase sau 1,5 giây
  // để tránh gửi dữ liệu liên tục trong khi người dùng đang luyện từng câu.
  store.updatedAt = Date.now();
  const user = USER;
  let snapshot = null;
  try {
    const serialized = JSON.stringify(store);
    snapshot = JSON.parse(serialized);
    localStorage.setItem(skey(), serialized);
  } catch (e) {
    console.warn("Không lưu được dữ liệu học trên thiết bị:", e);
    toast("Không lưu được dữ liệu trên thiết bị. Hãy kiểm tra dung lượng lưu trữ của trình duyệt.");
  }
  clearTimeout(pushT);
  if (snapshot) pushT = setTimeout(() => Auth.push(user, snapshot), 1500);
}
function bumpDay() {
  const t = key(new Date()),
    y = key(ago(1));
  if (store.last !== t) {
    store.streak = store.last === y ? (store.streak || 0) + 1 : 1;
    store.last = t;
  }
  if (!store.days[t]) store.days[t] = [0, 0];
}
function logAct(type, label, score) {
  store.log.unshift({ t: Date.now(), type, label, score: score == null ? null : score });
  if (store.log.length > 120) store.log.length = 120;
}
function record(sc, bad, good) {
  bumpDay();
  const d = store.days[key(new Date())];
  d[0] += sc;
  d[1]++;
  store.counts.lines = (store.counts.lines || 0) + 1;
  bad.forEach((w) => {
    w = norm(w);
    if (w.length > 1) store.weak[w] = (store.weak[w] || 0) + 1;
  });
  good.forEach((w) => {
    w = norm(w);
    if (store.weak[w]) {
      store.weak[w]--;
      if (store.weak[w] <= 0) delete store.weak[w];
    }
  });
  save();
  stats();
}
function toast(t) {
  const e = $("toast");
  e.textContent = t;
  e.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => {
    e.hidden = true;
  }, 7000);
}
function speechError(code) {
  const messages = {
    "not-allowed":
      "Trình duyệt đang chặn giọng đọc. Hãy chạm nút nghe lại và kiểm tra chế độ im lặng/âm lượng.",
    timeout:
      "Giọng đọc không phản hồi. Hãy thử bấm nghe lại hoặc tải giọng tiếng Anh trong cài đặt thiết bị.",
    unsupported:
      "Trình duyệt này không hỗ trợ phát giọng máy. Hãy cập nhật Safari/Chrome hoặc dùng giọng thu âm của bài học.",
    "voice-unavailable":
      "Thiết bị không có giọng tiếng Anh đã chọn. Hãy chọn Tự động hoặc cài thêm giọng tiếng Anh.",
    "language-unavailable":
      "Thiết bị chưa cài giọng tiếng Anh. Hãy tải giọng tiếng Anh trong cài đặt Trợ năng/Đọc văn bản.",
    network:
      "Không tải được giọng đọc trực tuyến. Hãy kiểm tra Internet hoặc chọn giọng đọc có sẵn trên thiết bị.",
    unavailable: "Không khởi động được giọng đọc. Hãy thử Safari/Chrome mới nhất.",
  };
  toast(
    messages[code] ||
      "Không phát được giọng đọc (mã lỗi: " +
        (code || "không xác định") +
        "). Hãy thử lại hoặc chọn giọng khác.",
  );
}
Voice.onError(speechError);

// ---------- chấm điểm ----------
function scoreText(text, alts) {
  const target = spoken(text).split(" ");
  let best = null;
  alts.forEach((t) => {
    const hw = t.split(/\s+/).map(norm).filter(Boolean),
      joined = hw.join("");
    const res = target.map((w) => {
      const n = norm(w);
      if (!n) return 1;
      if (AL[n] && hw.some((h) => AL[n].includes(h))) return 1;
      if (/^[A-Z]{3,}\W*$/.test(w) && joined.includes(n)) return 1;
      let s = 0;
      hw.forEach((h) => {
        s = Math.max(s, sim(n, h));
      });
      return s;
    });
    const total = res.reduce((a, b) => a + b, 0) / res.length;
    if (!best || total > best.total) best = { total, res, t };
  });
  return { best, target };
}
const cls = (s) => (s >= 0.85 ? "good" : s >= 0.6 ? "mid" : "bad");
function hear(o) {
  if (!window.isSecureContext) return Promise.resolve({ err: "insecure" });
  if (!SR) return Promise.resolve({ err: "unsupported" });
  cur = { abort: () => Listen.abort(), stop: () => Listen.stop() };
  return Listen.run(o || {}).then((r) => {
    cur = null;
    if (r.err) return { err: r.err };
    const arr = r.alts.slice();
    arr.conf = r.conf;
    return arr;
  });
}
let cur = null;

// ---------- Tab 1: Luyện nói ----------
const T1 = "Phát âm rõ âm cuối – tiếng Việt hay bỏ nên người nghe dễ hiểu sai.";
const DATA = {
  "Âm cuối": [
    [
      "He asked about the test.",
      "Anh ấy hỏi về bài kiểm tra.",
      T1 + " Chú ý /t/ ở “asked”, “about”, “test”.",
    ],
    [
      "She needs five books.",
      "Cô ấy cần năm cuốn sách.",
      "Đừng bỏ âm /s/ cuối ở “needs”, “books”; “five” kết thúc bằng /v/.",
    ],
    [
      "I washed the dishes and walked home.",
      "Tôi rửa bát rồi đi bộ về nhà.",
      "“washed” kết thúc /t/, “walked” cũng /t/ (không đọc thành “wost”).",
    ],
    [
      "Please check the red bag.",
      "Làm ơn kiểm tra túi đỏ.",
      "Bật hơi nhẹ ở /k/ của “check” và /g/ của “bag”.",
    ],
  ],
  "Âm TH": [
    [
      "Thank you for the three gifts.",
      "Cảm ơn vì ba món quà.",
      "/θ/: đặt đầu lưỡi giữa hai hàm răng rồi thổi hơi, không đọc thành /t/ hay /s/.",
    ],
    [
      "This is my brother's mother.",
      "Đây là mẹ của anh tôi.",
      "/ð/: đầu lưỡi giữa răng và rung dây thanh, gần giống chữ “đ” nhưng lưỡi lộ ra.",
    ],
    [
      "I think that's the thirteenth.",
      "Tôi nghĩ đó là cái thứ mười ba.",
      "Câu này có cả /θ/ và /ð/, đọc chậm trước rồi tăng tốc.",
    ],
  ],
  "Âm R/L": [
    [
      "The red rose is really lovely.",
      "Bông hồng đỏ thật đáng yêu.",
      "/r/: cuộn lưỡi lên, đầu lưỡi không chạm vòm miệng.",
    ],
    [
      "Please light the long yellow lamp.",
      "Làm ơn bật chiếc đèn dài màu vàng.",
      "/l/: đầu lưỡi chạm lợi trên, âm cuối như “all” thì giữ lưỡi chạm.",
    ],
  ],
  "Cặp dễ nhầm": [
    [
      "The ship is next to the sheep.",
      "Con tàu ở cạnh con cừu.",
      "ship /ɪ/ ngắn, sheep /iː/ dài và căng môi.",
    ],
    [
      "I live in a big building.",
      "Tôi sống trong tòa nhà lớn.",
      "“live” /ɪ/ ngắn; “building” có chữ u câm.",
    ],
    [
      "She sat on the seat.",
      "Cô ấy ngồi trên ghế.",
      "sat /æ/ miệng mở rộng, seat /iː/ miệng kéo ngang.",
    ],
  ],
  "Hội thoại": [
    [
      "Nice to meet you.",
      "Rất vui được gặp bạn.",
      "Nhấn mạnh “meet”, nối “to meet” thành một mạch.",
    ],
    ["Where is the bathroom?", "Nhà vệ sinh ở đâu?", "Lên giọng nhẹ ở cuối câu hỏi."],
    [
      "I would like a coffee, please.",
      "Cho tôi một ly cà phê.",
      "“would” đọc nhẹ /wʊd/, nhấn vào “coffee”.",
    ],
    [
      "Could you repeat that more slowly?",
      "Bạn nói lại chậm hơn được không?",
      "“Could you” thường nối thành /kʊdʒə/.",
    ],
  ],
  "Công việc": [
    [
      "Let's schedule a meeting for tomorrow.",
      "Hãy hẹn họp vào ngày mai.",
      "“schedule” (Mỹ) đọc /ˈskedʒuːl/, nhấn âm đầu.",
    ],
    [
      "I'll send you the report by Friday.",
      "Tôi sẽ gửi báo cáo trước thứ Sáu.",
      "Chú ý /r/ ở “report”, /fr/ ở “Friday”.",
    ],
    [
      "Thank you for your feedback.",
      "Cảm ơn góp ý của bạn.",
      "Nhấn âm đầu của “feedback” và đọc rõ /k/ cuối.",
    ],
  ],
  "Từ yếu": [],
};
let level = "Âm cuối",
  idx = 0,
  rate = 0.9,
  list = [],
  rec = null;
function getList() {
  if (level === "Từ yếu")
    return Object.keys(store.weak)
      .sort((a, b) => store.weak[b] - store.weak[a])
      .slice(0, 12)
      .map((w) => [w, "Từ bạn hay đọc sai", "Nghe mẫu chậm, đọc 3 lần liên tiếp rồi mới chấm."]);
  return DATA[level];
}
function renderLevels() {
  $("levels").innerHTML = "";
  Object.keys(DATA).forEach((k) => {
    const b = document.createElement("button");
    b.textContent = k;
    b.setAttribute("aria-pressed", k === level);
    b.onclick = () => {
      Listen.abort();
      level = k;
      idx = 0;
      renderLevels();
      show();
    };
    $("levels").appendChild(b);
  });
}
function show() {
  // Hiển thị câu hiện tại, nghĩa tiếng Việt, mẹo phát âm và con số tiến trình.
  // Hàm này được gọi lại sau nút Câu trước/Câu tiếp/đổi chủ đề luyện.
  list = getList();
  if (!list.length) {
    $("sent").textContent = "Chưa có từ yếu";
    $("vi").textContent = "Hãy luyện vài câu trước, app sẽ ghi lại các từ bạn đọc sai.";
    $("tip").style.display = "none";
    $("cnt").textContent = "";
    $("result").innerHTML = "";
    return;
  }
  if (idx >= list.length) idx = 0;
  const [en, vi, tip] = list[idx];
  $("sent").innerHTML = en
    .split(" ")
    .map((w) => `<span>${esc(w)}</span>`)
    .join(" ");
  $("vi").textContent = vi;
  $("tip").textContent = "💡 " + tip;
  $("tip").style.display = "block";
  $("cnt").textContent = `Câu ${idx + 1}/${list.length}`;
  setMood("happy");
  $("result").innerHTML = "";
}
function setMood(m) {
  $("mm").setAttribute(
    "d",
    m === "happy" ? "M20 38 Q30 48 40 38" : m === "ok" ? "M22 41 H38" : "M21 44 Q30 35 39 44",
  );
}
function confetti() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  for (let i = 0; i < 14; i++) {
    const e = document.createElement("span");
    e.className = "cf";
    e.textContent = ["⭐", "🎉", "✨"][i % 3];
    e.style.left = 8 + Math.random() * 84 + "vw";
    e.style.animationDelay = Math.random() * 0.4 + "s";
    document.body.appendChild(e);
    setTimeout(() => e.remove(), 2200);
  }
}
$("sent").onclick = (e) => {
  if (e.target.tagName === "SPAN") Voice.speak(e.target.textContent, { gender: "f", rate: 0.8 });
};
$("listen").onclick = () => list.length && Voice.speak(list[idx][0], { gender: "f", rate });
$("speed").onclick = () => {
  rate = rate === 0.9 ? 0.75 : 0.9;
  const slow = rate < 0.9;
  $("speed").textContent = slow ? "Tốc độ: Chậm" : "Tốc độ: Thường";
  $("speed").setAttribute("aria-pressed", String(slow));
};
$("prev").onclick = () => {
  if (list.length) {
    Listen.abort();
    idx = (idx - 1 + list.length) % list.length;
    show();
  }
};
$("next").onclick = () => {
  if (list.length) {
    Listen.abort();
    idx = (idx + 1) % list.length;
    show();
  }
};
const inApp = Listen.inAppBrowser && Listen.inAppBrowser();
const iosStandalone =
  Listen.isIOS && Listen.isIOS() && Listen.isStandalone && Listen.isStandalone();
if (!SR || !window.isSecureContext) {
  $("warn").textContent = Listen.message(!window.isSecureContext ? "insecure" : "unsupported");
  $("warn").style.display = "block";
} else if (inApp) {
  $("warn").textContent =
    `Bạn đang mở trong trình duyệt của ${inApp} nên micro hoặc đăng nhập Google/Facebook có thể không ổn định. Hãy bấm dấu ⋯ (hoặc Chia sẻ) chọn “Mở bằng Chrome / Safari”.`;
  $("warn").style.display = "block";
} else if (iosStandalone) {
  $("warn").textContent =
    "Mẹo trên iPhone: nếu chế độ app cài ngoài Màn hình chính bị chặn micro khi chấm phát âm, hãy mở link web trực tiếp bằng trình duyệt Safari.";
  $("warn").style.display = "block";
}
$("mic").onclick = async () => {
  if (!window.isSecureContext || !SR) {
    $("warn").textContent = Listen.message(!window.isSecureContext ? "insecure" : "unsupported");
    $("warn").style.display = "block";
    return;
  }
  if (!list.length) return;
  if (Rec.active() || Listen.active()) {
    Rec.stop();
    Listen.stop();
    return;
  }
  Voice.cancel();
  const targetLevel = level,
    targetIdx = idx,
    sec = Math.round(Listen.patience() / 100) / 10,
    idleHint = `Đang nghe… nói xong thì bấm lại, hoặc im lặng ${sec} giây để chấm`;
  $("mic").classList.add("rec");
  $("mic").setAttribute("aria-label", "Bấm để dừng nói");
  $("mlabel").textContent = idleHint;
  setMood("ok");
  const r = await Rec.capture({
    maxMs: 30000,
    measureAudio: true,
    onInterim: (tx) => {
      if ($("mic").classList.contains("rec")) {
        $("mlabel").textContent = tx ? `Đang nghe: “${tx.slice(0, 90)}”` : idleHint;
      }
    },
  });
  $("mic").classList.remove("rec");
  $("mic").setAttribute("aria-label", "Bấm để nói");
  $("mlabel").textContent = "Bấm vào micro và đọc to câu trên";
  if (r.err === "aborted" || level !== targetLevel || idx !== targetIdx) return;
  if (r.err) {
    const code = r.err === "no-speech" && r.hadAudio === false ? "mic-silent" : r.err;
    $("result").innerHTML = `<p class="hint">${esc(Listen.message(code))}</p>`;
    return;
  }
  if (!r.alts.length) {
    $("result").innerHTML = `<p class="hint">${esc(r.hadAudio === false ? Listen.message("mic-silent") : "Chưa nghe thấy giọng bạn, hãy thử lại nhé.")}</p>`;
    return;
  }
  gradePractice(r.alts, r.frames);
};
function gradePractice(alts, frames) {
  // So sánh giọng nói của người dùng với câu mục tiêu, tô màu từng từ
  // (xanh = tốt, vàng = khá, đỏ = sai), kèm phân tích âm nhấn (stress) và ngữ pháp.
  const targetText = list[idx][0];
  const { best, target } = scoreText(targetText, alts);
  const sp = $("sent").querySelectorAll("span");
  best.res.forEach((s, i) => {
    sp[i].className = norm(target[i]) ? cls(s) : "";
  });
  const sc = Math.round(best.total * 100),
    ok = (k) => norm(target[k]);
  record(
    sc,
    target.filter((w, k) => ok(k) && best.res[k] < 0.6),
    target.filter((w, k) => ok(k) && best.res[k] >= 0.85),
  );
  if (sc >= 70) {
    logAct("practice", `Luyện: “${targetText.slice(0, 40)}”`, sc);
    save();
  }
  const col = sc >= 90 ? "var(--good)" : sc >= 70 ? "var(--mid)" : "var(--bad)";
  const msg =
    sc >= 90
      ? ["Tuyệt vời! 🎉", "Phát âm rõ và chính xác."]
      : sc >= 70
        ? ["Khá tốt! 👍", "Luyện lại các từ màu vàng và đỏ."]
        : ["Cố lên, thử lại nhé 💪", "Nghe mẫu, rồi đọc chậm từng từ."];
  setMood(sc >= 70 ? "happy" : "sad");
  if (sc >= 90) confetti();
  const bad = target
    .filter((w, k) => ok(k) && best.res[k] < 0.6)
    .map((w) => w.replace(/[^\w']/g, ""));

  // Phân tích âm nhấn trong giọng đọc nếu thu được sóng âm
  let stressHTML = "";
  if (frames && frames.length && typeof Ana !== "undefined" && typeof Feat !== "undefined") {
    const an = Ana.analyze(frames),
      W = Feat.words(targetText);
    if (an && W.length >= 2) {
      const prof = Ana.profile(an, W),
        sr = prof ? Feat.stressReport(prof) : null;
      if (prof && sr) {
        const chips = prof
          .map(
            (p, i) =>
              `<span class="sc ${sr.stressed[i] ? "st" : "wk"}${p.content ? " cw" : ""}">${esc(p.w)}</span>`,
          )
          .join(" ");
        const stNote = sr.monotone
          ? "⚠️ Giọng đọc hơi đều. Hãy nhấn mạnh hơn vào các từ mang nội dung chính."
          : `✅ Có độ nhấn âm rõ ràng (độ tương phản ${sr.contrast.toFixed(2)}).`;
        stressHTML = `<div class="mm" style="margin-top:8px">Âm nhấn micro nghe được (xanh đậm = nhấn mạnh):</div><div class="schips">${chips}</div><p class="hint" style="margin:4px 0">${stNote}</p>`;
      }
    }
  }
  // Đánh giá ngữ pháp cho câu máy nghe được
  let gramHTML = "";
  if (typeof Feat !== "undefined" && Feat.grammarCheck && best.t) {
    const gr = Feat.grammarCheck(best.t);
    if (gr && gr.items.length) {
      const icon = { ok: "✅", bad: "⚠️", n: "ℹ️" };
      gramHTML = `<ul class="fb" style="margin-top:8px">${gr.items.map((x) => `<li>${icon[x.k] || ""} ${x.h}</li>`).join("")}</ul>`;
    }
  }
  $("result").innerHTML =
    `<div class="res"><div class="ring" style="--p:${sc};--c:${col}"><b>${sc}</b></div><div><strong>${msg[0]}</strong><p>${msg[1]}${bad.length ? " Cần luyện: <b>" + esc(bad.join(", ")) + "</b>." : ""}</p></div></div><p class="hint">Máy nghe được: “${esc(best.t)}”</p>${stressHTML}${gramHTML}`;
}

// ---------- Tab 2: Bài học lớp 11 + shadowing ----------
let UI = 0,
  LES = [],
  busy = false,
  stopFlag = false,
  paused = false,
  skipFlag = false;
const msg = (t) => {
  $("smsg").textContent = t;
};
const PASS = () => +$("pass").value || 85;
const gate = async () => {
  while (paused && !stopFlag && !skipFlag) await sleep(150);
};
const interrupted = () => stopFlag || skipFlag || paused;
function abortStep() {
  Voice.cancel();
  Rec.abort();
  Listen.abort();
  try {
    cur && cur.abort();
  } catch (e) {}
}
const dkey = (i) => UI + ":" + i;
function speakers() {
  return LES.map((l, i) => (l[0] ? i : -1)).filter((i) => i >= 0);
}
function unitPct(u) {
  const L = LESSONS[u].lines;
  let n = 0,
    d = 0;
  L.forEach((l, i) => {
    if (l[0]) {
      d++;
      if (store.done[u + ":" + i]) n++;
    }
  });
  return d ? Math.round((n / d) * 100) : 0;
}
function renderUnits() {
  $("units").innerHTML = "";
  LESSONS.forEach((x, k) => {
    const b = document.createElement("button");
    const p = unitPct(k);
    b.textContent = x.unit + (p ? " · " + p + "%" : "");
    b.setAttribute("aria-pressed", k === UI);
    b.onclick = () => loadUnit(k);
    $("units").appendChild(b);
  });
}
function renderShadowHistory(u) {
  const current = LESSONS[u].unit;
  const saved = store.shadowRuns && Array.isArray(store.shadowRuns[u]) ? store.shadowRuns[u] : [];
  const legacy = (store.log || [])
    .filter(
      (x) =>
        x.type === "session" && typeof x.label === "string" && x.label.startsWith(current + ":"),
    )
    .map((x) => {
      const m = x.label.match(/đạt (\d+)\/(\d+) câu/i);
      return m ? { ts: x.t, avg: x.score, passed: +m[1], total: +m[2], tries: null } : null;
    })
    .filter(Boolean);
  const runs = [
    ...saved,
    ...legacy.filter(
      (x) =>
        !saved.some(
          (y) =>
            Math.abs(y.ts - x.ts) < 10000 &&
            y.avg === x.avg &&
            y.passed === x.passed &&
            y.total === x.total,
        ),
    ),
  ]
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 5);
  if (!runs.length) {
    $("sumry").innerHTML = "";
    return;
  }
  const recent = runs[0],
    details = Array.isArray(recent.lines)
      ? recent.lines
          .map((x) => {
            const i = Number(x.i),
              d = x.detail;
            if (!Number.isInteger(i) || i < 0 || i >= LESSONS[u].lines.length) return "";
            const score = Number.isFinite(Number(x.score)) ? Math.round(Number(x.score)) : "–";
            return `<div class="lg"><span class="lt">Câu ${i + 1}</span><span>${d ? `Chữ ${Number(d.text) || 0} · Nhấn ${Number(d.stress) || 0} · Ngữ điệu ${d.intonation == null ? "–" : Number(d.intonation) || 0} · Nối âm ${d.linking == null ? "–" : Number(d.linking) || 0} · Ngắt nghỉ ${Number(d.pauses) || 0}` : "Chỉ chấm nội dung từ (không có audio mẫu)"}</span><b class="ls2">${score}/100</b></div>`;
          })
          .join("")
      : "";
  $("sumry").innerHTML =
    `<section class="card"><h2>Lịch sử shadowing gần đây</h2>${runs.map((r, i) => `<div class="lg"><span class="lt">${i + 1}. ${new Date(r.ts).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span><span>Đạt ${r.passed}/${r.total} câu${r.tries ? ` · ${r.tries} lượt đọc` : ""}</span><b class="ls2">${r.avg}/100</b></div>`).join("")}${details}</section>`;
}
function lineBadge(i) {
  const b = store.best[dkey(i)];
  return b == null ? "" : (store.done[dkey(i)] ? "✓ " : "") + b;
}
let lmode = "dlg";
function setMode(m) {
  if (busy) return;
  Rec.abort();
  Listen.abort();
  lmode = m;
  [
    ["mdD", "dlg"],
    ["mdP", "pron"],
    ["mdT", "talk"],
  ].forEach(([id, k]) => $(id).setAttribute("aria-pressed", m === k));
  $("dlgwrap").hidden = m !== "dlg";
  $("pron").hidden = m !== "pron";
  $("talk").hidden = m !== "talk";
  Voice.cancel();
  if (m === "pron") PronUI.render(UI);
  if (m === "talk") Talk.render(UI);
}
$("mdD").onclick = () => setMode("dlg");
$("mdP").onclick = () => setMode("pron");
$("mdT").onclick = () => setMode("talk");
$("useclip").onchange = () => {
  store.useClips = $("useclip").checked;
  save();
  fillVoices();
};
const ICO_PLAY =
  '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>';
const ICO_MIC =
  '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="17" x2="12" y2="22"/></svg>';

function highlightRole() {
  const chosen = $("role").value;
  document.querySelectorAll("#lines .ln[data-speaker]").forEach((el) => {
    el.classList.toggle("is-me", chosen !== "all" && el.dataset.speaker === chosen);
  });
}

function loadUnit(u) {
  // Tải toàn bộ giao diện của một Unit: tên bài, ảnh, vai hội thoại,
  // danh sách câu và lịch sử shadowing đã lưu gần nhất.
  if (busy) return;
  Rec.abort();
  Listen.abort();
  UI = u;
  const D = LESSONS[u];
  LES = D.lines;
  renderUnits();
  if (lmode === "pron") PronUI.render(u);
  if (lmode === "talk") Talk.render(u);
  $("uname").textContent = D.unit + " · " + D.name;
  $("ltitle").textContent = D.title;
  $("pic").src = D.pic;
  renderShadowHistory(u);
  const names = [...new Set(LES.filter((l) => l[0]).map((l) => l[0]))];
  $("role").innerHTML =
    '<option value="all">Đọc theo tất cả các vai</option>' +
    names.map((n) => `<option value="${esc(n)}">Tôi đóng vai ${esc(n)}</option>`).join("");
  $("lines").innerHTML = LES.map((l, i) => {
    if (!l[0]) return `<div class="ln dots" id="ln${i}">${esc(l[1])}</div>`;
    const roleIdx = Math.max(0, names.indexOf(l[0])) % 3;
    const initial =
      l[0]
        .replace(/^(Ms|Mr)\s+/i, "")
        .charAt(0)
        .toUpperCase() || l[0].charAt(0);
    return `<div class="ln ln-role-${roleIdx}" data-speaker="${esc(l[0])}" id="ln${i}"><div class="ln-head"><span class="ln-ava" aria-hidden="true">${esc(initial)}</span><span class="who">${esc(l[0])}</span><div class="ln-act"><button type="button" class="ib" data-a="play" data-i="${i}" aria-label="Nghe câu này">${ICO_PLAY}</button><button type="button" class="ib" data-a="shadow" data-i="${i}" aria-label="Đọc theo câu này">${ICO_MIC}</button><span class="lsc" id="ls${i}">${lineBadge(i)}</span></div></div><div class="tx">${l[1]
      .split(" ")
      .map((w) => `<span>${esc(w)}</span>`)
      .join(" ")}</div></div>`;
  }).join("");
  highlightRole();
  msg(
    "Bấm nút loa để nghe từng câu, hoặc micro để nghe rồi đọc theo. Đọc lại đến khi đạt mới sang câu tiếp.",
  );
  clipStatus(u);
}
async function clipStatus(u) {
  const st = $("clipst");
  if (!st) return;
  const list = typeof CLIPS !== "undefined" && CLIPS[u] ? CLIPS[u] : null;
  document.querySelectorAll(".src").forEach((x) => x.remove());
  if (typeof CLIPS === "undefined") {
    st.className = "cst bad";
    st.textContent =
      "⚠️ Không tìm thấy js/data/audio-clips.js nên đang dùng GIỌNG MÁY. Hãy tải lên đủ file (xem docs/HUONG-DAN.md).";
    return;
  }
  if (!list) {
    st.className = "cst";
    st.textContent = "🤖 Unit này chưa có file âm thanh nên dùng giọng máy.";
    return;
  }
  if (store.useClips === false) {
    st.className = "cst";
    st.textContent = "🤖 Đang TẮT giọng thu âm – dùng giọng máy (bật lại ở mục Giọng đọc).";
    return;
  }
  const srcs = list.filter(Boolean);
  st.className = "cst";
  st.textContent = "⏳ Đang tải giọng thu âm của sách…";
  const r = await Voice.preload(srcs, (ok, bad, n) => {
    if (UI === u) st.textContent = `⏳ Đang tải giọng thu âm: ${ok + bad}/${n}`;
  });
  if (UI !== u) return;
  if (r.fail.length) {
    st.className = "cst bad";
    st.textContent = `⚠️ Chỉ tải được ${r.ok}/${srcs.length} đoạn thu âm (${r.fail[0].msg}). Các câu lỗi sẽ dùng giọng máy. Hãy kéo thả lại CẢ thư mục, gồm thư mục con audio.`;
  } else {
    st.className = "cst ok";
    st.textContent = `🎙️ Đang dùng giọng thu âm của sách: ${r.ok}/${srcs.length} câu sẵn sàng.`;
  }
  const failed = new Set(r.fail.map((f) => f.src));
  list.forEach((c, i) => {
    if (c && !failed.has(c)) {
      const row = $("ln" + i);
      if (row) {
        const s = document.createElement("span");
        s.className = "src";
        s.title = "Giọng thu âm của sách";
        s.textContent = "🎙️";
        row.querySelector(".who").after(s);
      }
    }
  });
}
async function audioDiag() {
  const out = $("adiagout");
  out.hidden = false;
  const L = [];
  const show = () => {
    out.textContent = L.join("\n");
  };
  L.push("Phiên bản app: " + APP_VERSION);
  L.push(
    "js/data/audio-clips.js: " +
      (typeof CLIPS !== "undefined"
        ? "có ✅"
        : "KHÔNG TÌM THẤY ❌ (chưa tải lên file js/data/audio-clips.js)"),
  );
  L.push(
    "Service worker: " +
      (navigator.serviceWorker && navigator.serviceWorker.controller ? "đang chạy" : "chưa chạy"),
  );
  try {
    L.push("Bộ nhớ đệm: " + (await caches.keys()).join(", "));
  } catch (e) {}
  L.push(
    "Trình duyệt phát mp3: " +
      (document.createElement("audio").canPlayType("audio/mpeg") || "không hỗ trợ ❌"),
  );
  L.push(
    "Tuỳ chọn dùng giọng thu âm: " + (store.useClips !== false ? "đang BẬT ✅" : "đang TẮT ❌"),
  );
  L.push("Kết nối bảo mật (HTTPS/localhost): " + (window.isSecureContext ? "có ✅" : "không ❌"));
  L.push("Thiết bị: " + (Rec.isMobile && Rec.isMobile() ? "Di động" : "Máy tính"));
  if (Listen.inAppBrowser && Listen.inAppBrowser()) {
    L.push("⚠️ Đang mở trong trình duyệt tích hợp: " + Listen.inAppBrowser() + " (nên mở bằng Chrome/Safari)");
  }
  L.push("Nhận diện giọng nói (SpeechRecognition): " + (SR ? "hỗ trợ ✅" : "không hỗ trợ ❌"));
  L.push(
    "API Micro (getUserMedia): " +
      (navigator.mediaDevices && navigator.mediaDevices.getUserMedia ? "hỗ trợ ✅" : "không hỗ trợ ❌"),
  );
  try {
    if (navigator.permissions && navigator.permissions.query) {
      const perm = await navigator.permissions.query({ name: "microphone" });
      L.push("Quyền Micro hiện tại: " + perm.state);
    }
  } catch (e) {}
  show();
  await Voice.ready();
  const vOpts = Voice.options();
  L.push("Giọng tiếng Anh trên máy: " + (vOpts.length ? vOpts.length + " giọng ✅" : "0 giọng ❌"));
  const c = typeof CLIPS !== "undefined" && CLIPS[UI];
  if (!c) L.push(`Unit ${UI + 1}: không có file âm thanh (chỉ Unit 1–4 có).`);
  else {
    const first = c.find(Boolean),
      r = await Voice.checkClip(first);
    L.push(
      `Tải ${first}: HTTP ${r.status}, ${r.type}, ${Math.round(r.size / 1024)} KB ` +
        (r.ok
          ? "✅"
          : "❌ → website đang thiếu thư mục audio. Hãy kéo thả lại CẢ thư mục SayItRight."),
    );
    show();
    if (r.ok) {
      const res = await Voice.playClip(first, { rate: 1 });
      L.push(
        "Phát thử câu đầu: " +
          (res === "ok" ? "✅ nghe được giọng thu âm" : "❌ " + res + " – " + Voice.clipError()),
      );
    }
  }
  const ttsRes = await Voice.speak("Hello, this is a voice test.", { gender: "f", rate: 0.95 });
  L.push("Phát thử giọng AI (TTS): " + (ttsRes === "ok" ? "✅ hoạt động" : "❌ " + ttsRes));
  show();
}
$("adiag").onclick = audioDiag;
function clipFor(i) {
  return store.useClips !== false && typeof CLIPS !== "undefined" && CLIPS[UI] && CLIPS[UI][i]
    ? CLIPS[UI][i]
    : null;
}
const shadowReferenceCache = new Map();
let shadowAudioContext = null;
async function referenceAnalysis(src) {
  if (shadowReferenceCache.has(src)) return shadowReferenceCache.get(src);
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) throw new Error("Trình duyệt không hỗ trợ phân tích âm thanh mẫu.");
  if (!shadowAudioContext) shadowAudioContext = new AC();
  const response = await fetch(src);
  if (!response.ok)
    throw new Error("Không tải được file âm thanh mẫu (HTTP " + response.status + ").");
  const buffer = await shadowAudioContext.decodeAudioData(await response.arrayBuffer());
  const channels = Array.from({ length: buffer.numberOfChannels }, (_, i) =>
    buffer.getChannelData(i),
  );
  const size = 2048,
    hop = Math.max(1, Math.round(buffer.sampleRate * 0.025)),
    windowBuffer = new Float32Array(size),
    frames = [];
  for (let start = 0; start + size <= buffer.length; start += hop) {
    for (let i = 0; i < size; i++) {
      let sample = 0;
      for (const channel of channels) sample += channel[start + i];
      windowBuffer[i] = sample / channels.length;
    }
    frames.push({
      t: (start + size / 2) / buffer.sampleRate,
      rms: Ana.rms(windowBuffer),
      f0: Ana.pitch(windowBuffer, buffer.sampleRate),
    });
    if (frames.length % 24 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
  }
  const analysis = Ana.analyze(frames);
  if (!analysis) throw new Error("File mẫu quá ngắn hoặc không có tiếng nói rõ để phân tích.");
  shadowReferenceCache.set(src, analysis);
  while (shadowReferenceCache.size > 8)
    shadowReferenceCache.delete(shadowReferenceCache.keys().next().value);
  return analysis;
}
const clipRate = (r) => (r <= 0.8 ? 0.8 : r <= 0.9 ? 1 : 1.05);
let lastWarn = 0;
function say(i, r) {
  if (!LES[i][0]) return Promise.resolve("ok");
  const rt = r || +$("lspeed").value,
    clip = clipFor(i);
  const tts1 = () => Voice.speak(tts(LES[i][1]), { gender: GENDER[LES[i][0]] || "f", rate: rt });
  if (clip)
    return Voice.playClip(clip, { rate: clipRate(rt) }).then((res) => {
      if (res === "error") {
        if (Date.now() - lastWarn > 15000) {
          lastWarn = Date.now();
          toast(
            "⚠️ Không phát được giọng thu âm: " +
              Voice.clipError() +
              ". Tạm dùng giọng máy. Bấm “🔧 Kiểm tra âm thanh” để xem chi tiết.",
          );
        }
        return tts1();
      }
      return res;
    });
  return tts1();
}
function mark(i) {
  document.querySelectorAll(".ln.now").forEach((x) => x.classList.remove("now"));
  if (i >= 0) {
    const l = $("ln" + i);
    l.classList.add("now");
    l.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
}
// Một lượt shadowing: nghe mẫu -> đọc theo -> chấm. Trả về số điểm, -1 (chưa nghe thấy), "aborted" hoặc "error"
async function attemptLine(i, tries) {
  // Một lượt shadowing gồm 3 bước: nghe mẫu, ghi âm người học,
  // sau đó chấm phần chữ và phần âm thanh nếu có file mp3 mẫu.
  // !SR||!window.isSecureContext chức năng nhận diện giọng nói của trình duyệt speechRecognition .Không có SR thì app báo cần mở bằng HTTPS và dùng Chrome/Edge.
  if (!window.isSecureContext || !SR) {
    msg(Listen.message(!window.isSecureContext ? "insecure" : "unsupported"));
    return "error";
  }
  mark(i);
  msg(
    "🔊 Bước 1: nghe kỹ câu mẫu " +
      (clipFor(i) ? "🎙️ (giọng thu âm của sách)" : "🤖 (giọng máy)") +
      (tries > 1 ? ` · lần ${tries}` : ""),
  );
  const r = await say(i, tries >= 3 ? 0.75 : undefined);
  if (interrupted()) return "aborted";
  if (r === "error") return "error";
  await sleep(350);
  if (interrupted()) return "aborted";
  const L = $("ln" + i);
  L.classList.add("rec");
  const sec = Math.round(Listen.patience() / 100) / 10;
  const listenPrompt = `🎤 Bước 2: đọc theo ngay! (tự chấm sau ${sec} giây im lặng, hoặc bấm “Nói xong”)`;
  msg(listenPrompt);
  const words = LES[i][1].trim().split(/\s+/).filter(Boolean).length;
  const mobile =
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "") ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const maxMs = Math.max(mobile ? 60000 : 45000, Math.min(90000, words * 1800));
  const silenceMs = Math.max(Listen.patience(), mobile ? 4500 : 3000);
  const source = clipFor(i);
  const a = await Rec.capture({
    maxMs,
    silenceMs,
    measureAudio: !!source,
    onInterim: (tx) => {
      if (!interrupted() && L.classList.contains("rec")) {
        msg(tx ? `🎤 Đang nghe: “${tx.slice(0, 90)}” (bấm “Nói xong” để chấm ngay)` : listenPrompt);
      }
    },
    onRetry: () => {
      if (!interrupted()) {
        msg("🎤 Micro bị xung đột khi phân tích âm thanh – hãy đọc lại câu này nhé!");
      }
    },
  });
  L.classList.remove("rec");
  if (interrupted()) return "aborted";
  if (a.err && a.err !== "no-speech" && a.err !== "aborted") {
    const errText = Listen.message(a.err);
    msg(errText);
    return { err: errText };
  }
  if (!a.alts.length || a.err) {
    if (a.measureError === "NotAllowedError" || a.measureError === "PermissionDeniedError") {
      const errText =
        "Micro bị từ chối quyền. Mở cài đặt trình duyệt > Quyền trang web > Micro, cho phép trang SayItRight rồi thử lại.";
      msg(errText);
      return { err: errText };
    }
    if (a.hadAudio === false) {
      msg(Listen.message("mic-silent"));
      return -2;
    }
    return -1;
  }
  const { best, target } = scoreText(LES[i][1], a.alts);
  document.querySelectorAll("#ln" + i + " .tx span").forEach((e, k) => {
    e.className = norm(e.textContent) ? cls(best.res[k]) : "";
  });
  const textScore = Math.round(best.total * 100),
    ok = (k) => norm(target[k]);
  let grade = textScore,
    detail = null;
  if (source && a.frames && a.frames.length) {
    try {
      const [reference] = await Promise.all([referenceAnalysis(source)]);
      const heard = Ana.analyze(a.frames);
      const joins = Feat.linkPairs(LES[i][1]);
      const comparison = Ana.compare(reference, heard, Feat.words(LES[i][1]), joins);
      if (comparison) {
        detail = { text: textScore, ...comparison };
        grade = Math.round(textScore * 0.4 + comparison.prosody * 0.6);
        if (comparison.linking != null && comparison.linking < 65) grade = Math.min(grade, 69);
      }
    } catch (e) {
      console.warn("Không phân tích được audio mẫu shadowing, tạm chấm theo chữ:", e);
    }
  }
  record(
    grade,
    target.filter((w, k) => ok(k) && best.res[k] < 0.6),
    target.filter((w, k) => ok(k) && best.res[k] >= 0.85),
  );
  return { score: grade, detail, heard: best.t };
}
function setLsc(i, sc, done, detail) {
  const e = $("ls" + i);
  if (!e) return;
  e.textContent = (done ? "✓ " : "") + sc;
  e.title = detail
    ? `Đọc đúng chữ ${detail.text} · Nhấn ${detail.stress} · Ngữ điệu ${detail.intonation == null ? "chưa đo" : detail.intonation} · Nối âm ${detail.linking == null ? "không có chỗ nối" : detail.linking} · Ngắt nghỉ ${detail.pauses}`
    : "";
  e.style.color = sc >= 90 ? "var(--good)" : sc >= 70 ? "var(--mid)" : "var(--bad)";
}
// Lặp lại một câu đến khi đạt ngưỡng; có thể tạm dừng / bỏ qua / kết thúc
async function shadowUntilPass(i) {
  let tries = 0,
    best = -1,
    bestAttempt = null;
  skipFlag = false;
  while (!stopFlag && !skipFlag) {
    await gate();
    if (stopFlag || skipFlag) break;
    tries++;
    $("satt").textContent = `Lần ${tries} · tốt nhất ${best >= 0 ? best : "–"} · cần ≥ ${PASS()}`;
    const r = await attemptLine(i, tries);
    if (r === "aborted") {
      if (paused) {
        tries--;
        continue;
      }
      break;
    }
    if (r === "error" || (r && r.err)) return { res: "error", err: r && r.err, tries, best };
    if (r === -1 || r === -2) {
      if (r === -1) msg("Chưa nghe thấy giọng bạn – nghe lại và thử nữa nhé.");
      await sleep(r === -2 ? 1500 : 900);
      continue;
    }
    if (r.score > best) {
      best = r.score;
      bestAttempt = r;
    }
    setLsc(i, best, false, bestAttempt && bestAttempt.detail);
    if (r.score >= PASS()) {
      const k = dkey(i);
      store.best[k] = Math.max(store.best[k] || 0, best);
      store.done[k] = true;
      store.counts.passed = (store.counts.passed || 0) + 1;
      logAct(
        "shadow",
        `${LESSONS[UI].unit} · ${LES[i][0]} · câu ${i + 1}${tries > 1 ? ` (lần ${tries})` : ""}`,
        best,
      );
      save();
      setLsc(i, store.best[k], true);
      setLsc(i, store.best[k], true, bestAttempt && bestAttempt.detail);
      const d = bestAttempt && bestAttempt.detail;
      msg(
        d
          ? `Đạt ${r.score}/100 🎉 · Chữ ${d.text} · Nhấn ${d.stress} · Ngữ điệu ${d.intonation == null ? "–" : d.intonation} · Nối âm ${d.linking == null ? "–" : d.linking} · Ngắt nghỉ ${d.pauses}`
          : `Đạt ${r.score}/100 🎉`,
      );
      if (r.score >= 90) confetti();
      await sleep(900);
      return {
        res: "pass",
        tries,
        best,
        detail: bestAttempt && bestAttempt.detail,
        heard: bestAttempt && bestAttempt.heard,
      };
    }
    const k = dkey(i);
    if ((store.best[k] || 0) < best) {
      store.best[k] = best;
      save();
    }
    const d = r.detail;
    msg(
      `${r.score}/100 – chưa đạt ${PASS()}. Máy nghe được: “${r.heard.slice(0, 100)}”. ${d ? `Nhấn ${d.stress} · Ngữ điệu ${d.intonation == null ? "–" : d.intonation} · Nối âm ${d.linking == null ? "–" : d.linking} · Ngắt nghỉ ${d.pauses}. ${d.linking != null && d.linking < 65 ? "Hãy nối phụ âm cuối sang nguyên âm đầu, tránh ngắt giữa hai từ cần nối. " : ""}` : ""} Thử đọc sát nhịp, cách nhấn và nối âm trong mẫu hơn nhé.`,
    );
    await sleep(1700);
  }
  return {
    res: skipFlag ? "skip" : "stop",
    tries,
    best,
    detail: bestAttempt && bestAttempt.detail,
    heard: bestAttempt && bestAttempt.heard,
  };
}
function showCtl(on) {
  $("sctl").hidden = !on;
  $("shadow").disabled = on;
  if (!on) {
    $("spause").textContent = "Tạm dừng";
  }
}
function end() {
  busy = false;
  stopFlag = false;
  paused = false;
  skipFlag = false;
  mark(-1);
  showCtl(false);
  $("playall").textContent = "Nghe cả bài";
  renderUnits();
}
async function runSession(idxs, role) {
  try {
    await runSession0(idxs, role);
  } catch (e) {
    console.error(e);
    msg("Có lỗi khi chạy phiên luyện. Hãy thử lại.");
  } finally {
    end();
    stats();
  }
}
async function runSession0(idxs, role) {
  busy = true;
  stopFlag = false;
  paused = false;
  skipFlag = false;
  showCtl(true);
  $("sumry").innerHTML = "";
  const targetCount = idxs.filter(
    (i) => LES[i][0] && (role === "all" || LES[i][0] === role),
  ).length;
  let failed = false,
    failMsg = "";
  if (idxs.length > 1) {
    document.querySelectorAll(".tx span").forEach((x) => (x.className = ""));
  }
  const out = [];
  for (const i of idxs) {
    if (stopFlag) break;
    if (!LES[i][0]) continue;
    if (role !== "all" && LES[i][0] !== role) {
      mark(i);
      msg("🔊 " + LES[i][0] + " đang nói… " + (clipFor(i) ? "🎙️" : "🤖"));
      $("satt").textContent = "Lượt của bạn bè";
      let r;
      do {
        await gate();
        if (stopFlag) break;
        r = await say(i);
        if (paused || skipFlag) {
          skipFlag = false;
          if (paused) continue;
        }
        break;
      } while (!stopFlag);
      if (r === "error") break;
      await sleep(300);
      continue;
    }
    const o = await shadowUntilPass(i);
    if (o.res === "error" || o.res === "stop") {
      if (o.res === "error") {
        failed = true;
        if (o.err) failMsg = o.err;
      }
      if (o.res === "stop" && o.best >= 0) out.push({ i, ...o });
      break;
    }
    out.push({ i, ...o });
  }
  const passed = out.filter((o) => o.res === "pass"),
    skipped = out.filter((o) => o.res === "skip");
  if (out.length) {
    const avg = passed.length
      ? Math.round(passed.reduce((s, o) => s + o.best, 0) / passed.length)
      : 0;
    const history = (store.shadowRuns = store.shadowRuns || {});
    const runs = Array.isArray(history[UI]) ? history[UI] : [];
    runs.unshift({
      ts: Date.now(),
      avg,
      passed: passed.length,
      total: targetCount,
      tries: out.reduce((s, o) => s + o.tries, 0),
      lines: out.map((o) => ({ i: o.i, score: o.best, detail: o.detail || null })),
    });
    history[UI] = runs.slice(0, 5);
    save();
    renderShadowHistory(UI);
  }
  if (out.length > 1 || (out.length === 1 && idxs.length > 1)) {
    const avg = passed.length
      ? Math.round(passed.reduce((s, o) => s + o.best, 0) / passed.length)
      : 0;
    const tr = out.reduce((s, o) => s + o.tries, 0);
    const summary = document.createElement("section");
    summary.className = "card";
    summary.innerHTML = `<h2>Kết quả shadowing</h2><div class="big">${avg}<small> / 100</small></div><p class="hint">Đạt ${passed.length}/${out.length} câu · ${tr} lượt đọc${skipped.length ? " · bỏ qua " + skipped.length + " câu (" + skipped.map((o) => o.i + 1).join(", ") + ")" : ""}. ${skipped.length || avg < 85 ? "Hãy quay lại luyện các câu chưa đạt." : "Rất tốt! Hãy thử tăng ngưỡng đạt lên."}</p>${out
      .map((o) => {
        const d = o.detail;
        return `<div class="lg"><span class="lt">Câu ${o.i + 1}</span><span>${d ? `Chữ ${d.text} · Nhấn ${d.stress} · Ngữ điệu ${d.intonation == null ? "–" : d.intonation} · Nối âm ${d.linking == null ? "–" : d.linking} · Ngắt nghỉ ${d.pauses}` : "Chỉ chấm nội dung từ (không có audio mẫu)"}</span><b class="ls2">${o.best}/100</b></div>`;
      })
      .join("")}`;
    $("sumry").prepend(summary);
    if (passed.length) {
      logAct("session", `${LESSONS[UI].unit}: đạt ${passed.length}/${out.length} câu`, avg);
      save();
    }
    msg(
      failed
        ? failMsg || "Phiên luyện đã dừng vì không thể dùng micro. Hãy kiểm tra quyền micro rồi thử lại."
        : stopFlag
          ? "Đã kết thúc phiên luyện."
          : "Hoàn thành bài shadowing! 🎉",
    );
    if (!failed && !stopFlag && passed.length === out.length) confetti();
  } else if (stopFlag) {
    msg("Đã kết thúc.");
  } else if (failed)
    msg(
      failMsg || "Phiên luyện đã dừng vì không thể dùng micro. Hãy kiểm tra quyền micro rồi thử lại.",
    );
}
$("lines").onclick = async (e) => {
  const b = e.target.closest(".ib");
  if (!b || busy) return;
  const i = +b.dataset.i;
  if (b.dataset.a === "play") {
    busy = true;
    stopFlag = false;
    mark(i);
    try {
      const r = await say(i);
      if (r === "error") msg("Không phát được giọng đọc.");
    } catch (err) {
      console.error(err);
    } finally {
      end();
    }
  } else runSession([i], "all");
};
$("playall").onclick = async () => {
  if (busy) {
    stopFlag = true;
    abortStep();
    return;
  }
  busy = true;
  stopFlag = false;
  $("playall").textContent = "Dừng";
  try {
    for (const i of speakers()) {
      if (stopFlag) break;
      mark(i);
      const r = await say(i);
      if (r === "error") break;
      await sleep(250);
    }
  } catch (err) {
    console.error(err);
  } finally {
    end();
  }
};
$("shadow").onclick = () => {
  if (busy) return;
  runSession(speakers(), $("role").value);
};
$("role").onchange = highlightRole;
$("spause").onclick = () => {
  if (!paused) {
    paused = true;
    abortStep();
    $("spause").textContent = "Tiếp tục";
    msg("Đã tạm dừng. Bấm “Tiếp tục” khi sẵn sàng.");
  } else {
    paused = false;
    $("spause").textContent = "Tạm dừng";
  }
};
$("sskip").onclick = () => {
  if (!busy) return;
  skipFlag = true;
  paused = false;
  $("spause").textContent = "Tạm dừng";
  abortStep();
};
$("sdone").onclick = () => Rec.stop();
$("sstop").onclick = () => {
  if (!busy) return;
  stopFlag = true;
  paused = false;
  abortStep();
};
$("pass").onchange = () => {
  store.pass = +$("pass").value;
  save();
};
$("patience").onchange = () => {
  store.patience = +$("patience").value;
  save();
  toast("Đã đổi: app sẽ chờ " + store.patience / 1000 + " giây im lặng rồi mới chấm.");
};

// giọng đọc
async function fillVoices() {
  await Voice.ready();
  const opts = Voice.options(),
    p = Voice.getPrefs();
  const html =
    '<option value="">Tự động (khuyên dùng)</option>' +
    opts.map((o) => `<option value="${esc(o.uri)}">${esc(o.name)} · ${o.label}</option>`).join("");
  $("vf").innerHTML = html;
  $("vm").innerHTML = html;
  $("vf").value = p.f || "";
  $("vm").value = p.m || "";
  const f = Voice.current("f"),
    m = Voice.current("m");
  $("vcur").textContent = f ? `${f.name} (${f.label})` : "chưa có giọng tiếng Anh";
  const top = opts.length ? opts[0].label : "";
  const hasClip = typeof CLIPS !== "undefined" && CLIPS[UI];
  $("vhint").textContent =
    hasClip && store.useClips !== false
      ? "Unit này đang dùng giọng thu âm của sách (cắt từ file mp3). Giọng máy chỉ dùng cho phần khác hoặc khi tắt tuỳ chọn trên."
      : !hasClip && store.useClips !== false
        ? "Unit này chưa có file âm thanh nên dùng giọng máy."
        : !opts.length
          ? "Thiết bị chưa có giọng đọc tiếng Anh. Hãy cài giọng tiếng Anh trong cài đặt hệ thống."
          : top === "Rất tự nhiên"
            ? "Đang dùng giọng tự nhiên nhất của thiết bị. Nam và nữ dùng hai giọng khác nhau cho giống hội thoại thật."
            : "Để nghe giống người thật nhất, hãy mở app bằng Microsoft Edge (có giọng “Natural”) hoặc Chrome mới nhất. Trên iPhone: Cài đặt › Trợ năng › Nội dung đã đọc › Giọng nói, tải giọng Premium/Enhanced.";
}
function applyVoicePrefs() {
  Voice.setPrefs(store.voices);
  fillVoices();
}
["vf", "vm"].forEach(
  (id) =>
    ($(id).onchange = () => {
      store.voices = { f: $("vf").value, m: $("vm").value };
      Voice.setPrefs(store.voices);
      save();
      fillVoices();
    }),
);
$("vtest").onclick = async () => {
  await Voice.speak("Hi, Nam! Long time no see. How are you?", { gender: "f" });
  await Voice.speak("I'm fine, thanks. You look so fit and healthy!", { gender: "m" });
};

// ---------- Tab 4: Tiến độ ----------
// đọc dữ liệu lưu ở localStorage và hiển thị thống kê
function stats() {
  if (!$("streak")) return;
  const t = key(new Date()),
    n = store.days[t] ? store.days[t][1] : 0;
  const eff = store.last === t || store.last === key(ago(1)) ? store.streak : 0;
  $("streak").textContent = eff;
  $("gbar").style.width = Math.min(100, (n / 5) * 100) + "%";
  $("gl").textContent = n >= 5 ? "Xong mục tiêu 🎯" : `${n}/5 câu hôm nay`;
  let s = 0,
    c = 0;
  Object.values(store.days).forEach((v) => {
    s += v[0];
    c += v[1];
  });
  $("avg").textContent = c ? Math.round(s / c) : "–";
  $("k1").textContent = eff;
  $("k2").textContent = store.counts.lines || 0;
  $("k3").textContent = store.counts.passed || 0;
  $("k4").textContent = store.counts.tests || 0;
  let h = "";
  for (let i = 6; i >= 0; i--) {
    const dt = ago(i),
      v = store.days[key(dt)],
      a = v && v[1] ? Math.round(v[0] / v[1]) : 0;
    h += `<div><i style="height:${a * 0.8}px"></i>${a || "–"}<br>${["CN", "T2", "T3", "T4", "T5", "T6", "T7"][dt.getDay()]}</div>`;
  }
  $("bars").innerHTML = h;
  let hm = "",
    act = 0;
  for (let i = 27; i >= 0; i--) {
    const dt = ago(i),
      k = key(dt),
      v = store.days[k],
      on = !!v;
    if (on) act++;
    hm += `<span class="${on ? "on" : ""}${i === 0 ? " today" : ""}" title="${k}${v ? " · " + v[1] + " câu" : ""}"></span>`;
  }
  $("heat").innerHTML = hm;
  $("heatnote").textContent = `Bạn đã học ${act}/28 ngày gần đây.`;
  $("uprog").innerHTML = LESSONS.map((x, k) => {
    const p = unitPct(k);
    return `<div class="up"><span>${esc(x.unit)} · ${esc(x.name)}</span><div class="goal"><i style="width:${p}%"></i></div><b>${p}%</b></div>`;
  }).join("");
  const w = Object.keys(store.weak)
    .sort((a, b) => store.weak[b] - store.weak[a])
    .slice(0, 12);
  $("weak").innerHTML = w.length
    ? w.map((x) => `<span>${esc(x)}</span>`).join("")
    : '<p class="hint">Chưa có dữ liệu.</p>';
  const L = {
    practice: "Luyện câu",
    shadow: "Shadowing",
    session: "Phiên luyện",
    test: "Bài test",
    pron: "Pronunciation",
    talk: "Nói tự do",
  };
  $("actlog").innerHTML = store.log.length
    ? store.log
        .slice(0, 25)
        .map(
          (a) =>
            `<div class="lg"><span class="lt">${new Date(a.t).toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span><span><b>${L[a.type] || a.type}</b> · ${esc(a.label)}</span><b class="ls2">${a.score == null ? "" : a.score}</b></div>`,
        )
        .join("")
    : '<p class="hint">Chưa có hoạt động nào. Hãy luyện một câu nhé!</p>';
  const tt = store.test;
  $("ptest").innerHTML = tt
    ? `<section class="card"><h2>Kết quả test phát âm gần nhất</h2><div class="row" style="justify-content:flex-start;gap:16px;align-items:flex-end"><div class="big">${tt.overall.toFixed(1)}<small> / 5</small></div><p class="hint" style="margin:0">${new Date(tt.ts).toLocaleDateString("vi-VN")}</p></div>${CRITS.map((c) => `<div class="up"><span>${RUBRIC[c].name}</span><div class="goal"><i style="width:${(tt.levels[c] || 0) * 20}%"></i></div><b>${tt.levels[c] || "–"}/5</b></div>`).join("")}<button class="sec" id="ptgo" style="margin-top:10px">Xem chi tiết / Làm lại test</button></section>`
    : `<section class="card"><h2>Bạn chưa làm bài test phát âm</h2><p class="hint">Bài test ~6 phút giúp biết mức hiện tại ở 6 tiêu chí.</p><button class="go" id="ptgo">Làm bài test</button></section>`;
  $("ptgo").onclick = () => openTab("v4");
}

// ---------- Đăng nhập ----------
let authErrMsg = "";
function showAuthError(e, p) {
  const c = e && e.code;
  const label = p === "google" ? "Google" : p === "facebook" ? "Facebook" : "Google/Facebook";
  const inAppName = Listen.inAppBrowser && Listen.inAppBrowser();
  authErrMsg =
    c === "no-firebase"
      ? "Chưa cấu hình Firebase nên chưa đăng nhập được bằng " +
        label +
        ". Xem mục “Đăng nhập Google/Facebook” trong docs/HUONG-DAN.md, hoặc dùng tài khoản trong máy."
      : c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request"
        ? "Bạn đã đóng cửa sổ đăng nhập."
        : c === "auth/unauthorized-domain"
          ? `Tên miền ${window.location.hostname} chưa được thêm vào Firebase Console → Authentication → Settings → Authorized domains. Hãy thêm tên miền này vào Firebase hoặc dùng tài khoản trong máy.`
          : c === "standalone-auth-blocked"
            ? "Chế độ app cài ngoài màn hình chính trên điện thoại đang chặn cửa sổ đăng nhập Google/Facebook. Hãy đăng nhập trực tiếp trên trình duyệt Chrome/Safari hoặc dùng tài khoản trong máy bên dưới."
            : c === "auth/network-request-failed"
            ? "Không kết nối được máy chủ đăng nhập. Hãy kiểm tra Internet rồi thử lại."
            : inAppName
              ? `Google/Facebook chặn đăng nhập bên trong ${inAppName}. Hãy mở website bằng trình duyệt Chrome hoặc Safari, hoặc dùng tài khoản trong máy.`
              : "Không đăng nhập được (mã lỗi: " + (c || "không xác định") + ").";
  $("lnote").textContent = authErrMsg;
}
function showLogin() {
  $("login").hidden = false;
  $("lbtns").hidden = false;
  $("lload").hidden = true;
  $("lnote").textContent =
    authErrMsg ||
    (Auth.enabled()
      ? ""
      : "Đăng nhập Google/Facebook cần cấu hình Firebase (xem docs/HUONG-DAN.md). Trong lúc chờ, bạn có thể dùng tài khoản trong máy.");
}
function hideLogin() {
  $("login").hidden = true;
}
function renderUser() {
  const u = USER;
  if (!u) return;
  $("me").innerHTML = u.photo
    ? `<img src="${esc(u.photo)}" alt="" referrerpolicy="no-referrer">`
    : esc((u.name || "B").trim().charAt(0).toUpperCase());
  $("mname").textContent = u.name;
  $("mprov").textContent = u.cloud
    ? `Đăng nhập bằng ${u.provider} · dữ liệu đồng bộ trên mạng`
    : "Tài khoản trong máy · dữ liệu chỉ lưu trên thiết bị này";
}
let offered = false;
async function onUser(u) {
  const token = ++userLoadToken;
  USER = u;
  if (!u) {
    store = EMPTY();
    offered = false;
    showLogin();
    return;
  }
  authErrMsg = "";
  let local = EMPTY();
  try {
    const raw = localStorage.getItem(skey());
    if (raw) local = Object.assign(EMPTY(), JSON.parse(raw));
    else {
      const old = JSON.parse(localStorage.getItem("noichuan") || "null");
      if (old) local = Object.assign(EMPTY(), old);
    }
  } catch (e) {}
  let remote = null;
  try {
    remote = await Auth.pull(u);
  } catch (e) {
    console.warn(e);
  }
  if (token !== userLoadToken) return;
  store =
    remote && (remote.updatedAt || 0) > (local.updatedAt || 0)
      ? Object.assign(EMPTY(), remote)
      : local;
  if (store.pass === 80) store.pass = 85;
  store.counts = Object.assign({ lines: 0, passed: 0, tests: 0 }, store.counts);
  store.shadowRuns = store.shadowRuns || {};
  try {
    localStorage.setItem(skey(), JSON.stringify(store));
  } catch (e) {}
  hideLogin();
  renderUser();
  $("pass").value = String(store.pass || 85);
  $("useclip").checked = store.useClips !== false;
  $("patience").value = String(store.patience || 3000);
  applyVoicePrefs();
  show();
  renderLevels();
  if (LES.length) loadUnit(UI);
  else loadUnit(0);
  stats();
  if (!store.test && !offered) {
    offered = true;
    setTimeout(() => {
      $("modal").hidden = false;
    }, 500);
  }
}
$("bg").onclick = () => signIn("google");
$("bf").onclick = () => signIn("facebook");
async function signIn(p) {
  authErrMsg = "";
  $("lnote").textContent = "";
  try {
    await Auth.signIn(p);
  } catch (e) {
    showAuthError(e, p);
  }
}
$("blocal").onclick = () => Auth.signLocal($("lname").value);
$("lname").onkeydown = (e) => {
  if (e.key === "Enter") Auth.signLocal($("lname").value);
};
$("me").onclick = () => {
  const nextHidden = !$("umenu").hidden;
  $("umenu").hidden = nextHidden;
  $("me").setAttribute("aria-expanded", String(!nextHidden));
};
$("bout").onclick = async () => {
  $("umenu").hidden = true;
  $("me").setAttribute("aria-expanded", "false");
  await Auth.signOut();
};
document.addEventListener("click", (e) => {
  if (!e.target.closest("#me") && !e.target.closest("#umenu")) {
    $("umenu").hidden = true;
    $("me").setAttribute("aria-expanded", "false");
  }
  const vbox = document.querySelector(".vbox[open]");
  if (vbox && !vbox.contains(e.target) && window.innerWidth >= 1060) {
    vbox.removeAttribute("open");
  }
});
$("mgo").onclick = () => {
  $("modal").hidden = true;
  openTab("v4");
  Test.start();
};
$("mlater").onclick = () => {
  $("modal").hidden = true;
};

// ---------- Điều hướng ----------
function openTab(v) {
  // Điều hướng tab chính: bật/mở tab được chọn, cập nhật thanh điều hướng,
  // chạy lại animation nhẹ và gọi dữ liệu riêng (test hoặc thống kê) khi cần.
  if (busy && v !== "v3") return toast("Hãy kết thúc phiên shadowing trước khi chuyển tab.");
  Rec.abort();
  Listen.abort();
  if (typeof Test !== "undefined" && Test.abort) Test.abort();
  document.querySelectorAll(".tabs button").forEach((x) => {
    if (x.dataset.v === v) x.setAttribute("aria-current", "page");
    else x.removeAttribute("aria-current");
  });
  ["v1", "v2", "v3", "v4"].forEach((k) => {
    $(k).hidden = k !== v;
  });
  Voice.cancel();
  scrollTo(0, 0);
  if (v === "v4") Test.open();
  if (v === "v2") stats();
}
document.querySelectorAll(".tabs button").forEach((b) => (b.onclick = () => openTab(b.dataset.v)));
{
  const h = new Date().getHours();
  $("hi").textContent = h < 12 ? "Chào buổi sáng!" : h < 18 ? "Chào buổi chiều!" : "Chào buổi tối!";
  $("sub").textContent = "Luyện nói tiếng Anh mỗi ngày nhé";
}
renderLevels();
show();
loadUnit(0);
stats();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    let hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (hadController && !busy && !Listen.active() && !Rec.active()) {
        window.location.reload();
      }
    });
    navigator.serviceWorker
      .register("sw.js", { updateViaCache: "none" })
      .then((reg) => {
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") reg.update().catch(() => {});
        });
      })
      .catch((e) => console.error("Không đăng ký được service worker:", e));
  });
}
// ---------- Giao diện Sáng / Tối ----------
function getEffectiveTheme() {
  const saved = document.documentElement.dataset.theme;
  if (saved === "dark" || saved === "light") return saved;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function syncThemeMeta() {
  const dark = getEffectiveTheme() === "dark";
  const meta = $("meta-theme-color");
  if (meta) meta.setAttribute("content", dark ? "#0b0e14" : "#f5f6fa");
  const btn = $("themeToggle");
  if (btn)
    btn.setAttribute(
      "aria-label",
      dark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối",
    );
}
if ($("themeToggle")) {
  $("themeToggle").onclick = () => {
    const next = getEffectiveTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("sayitright:theme", next);
    } catch (e) {}
    syncThemeMeta();
  };
}
syncThemeMeta();

$("appver").textContent = "Phiên bản " + APP_VERSION;
Auth.init(onUser, (e) => showAuthError(e));
