// Giọng đọc: tự chọn giọng "tự nhiên" nhất của thiết bị, tách giọng nam/nữ, đọc theo từng câu
const Voice = (() => {
  let voices = [],
    token = 0,
    prefs = { m: "", f: "" },
    onError = () => {};
  const isIOS =
    /iPhone|iPad|iPod/i.test(navigator.userAgent || "") ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isMobile = /Android/i.test(navigator.userAgent || "") || isIOS;
  const brokenVoices = new Set();
  let currentUtterance = null;
  // --- clip thu âm cắt từ sách ---
  const clipCache = new Set();
  let player = null,
    playRes = null,
    lastClipError = "";
  function ensurePlayer() {
    if (!player) {
      player = new Audio();
      player.preload = "auto";
      player.playsInline = true;
      player.setAttribute("playsinline", "");
      player.setAttribute("webkit-playsinline", "");
    }
    return player;
  }
  function unlock() {
    ensurePlayer();
    try {
      if (window.speechSynthesis && speechSynthesis.paused) speechSynthesis.resume();
    } catch (e) {}
  }
  if (typeof document !== "undefined") {
    const onFirstTap = () => {
      unlock();
      document.removeEventListener("touchstart", onFirstTap);
      document.removeEventListener("pointerdown", onFirstTap);
    };
    document.addEventListener("touchstart", onFirstTap, { passive: true });
    document.addEventListener("pointerdown", onFirstTap, { passive: true });
  }
  async function clipURL(src) {
    if (clipCache.has(src)) return src;
    let r;
    try {
      r = await fetch(src);
    } catch (e) {
      throw new Error("không tải được " + src + " (mất mạng hoặc bị chặn)");
    }
    if (!r.ok) throw new Error("không tải được " + src + " (HTTP " + r.status + ")");
    await r.blob();
    clipCache.add(src);
    return src;
  }
  function stopClip() {
    try {
      player && player.pause();
    } catch (e) {}
    if (playRes) {
      const f = playRes;
      playRes = null;
      f("cancel");
    }
  }
  // tải trước các clip để bấm là phát ngay; trả về {ok, fail:[{src,msg}]}
  async function preload(list, cb) {
    const fail = [];
    let ok = 0,
      i = 0;
    async function worker() {
      while (i < list.length) {
        const s = list[i++];
        try {
          await clipURL(s);
          ok++;
        } catch (e) {
          fail.push({ src: s, msg: e.message });
        }
        if (cb) cb(ok, fail.length, list.length);
      }
    }
    await Promise.all([worker(), worker(), worker()]);
    return { ok, fail };
  }
  async function checkClip(src) {
    try {
      const r = await fetch(src, { cache: "no-store" });
      const b = await r.blob();
      return {
        ok: r.ok,
        status: r.status,
        type: r.headers.get("content-type") || b.type || "?",
        size: b.size,
      };
    } catch (e) {
      return { ok: false, status: "lỗi mạng", type: "?", size: 0 };
    }
  }
  // trả về "ok" | "cancel" | "error" (lý do lỗi nằm ở lastClipError)
  function playClip(src, o = {}) {
    const my = ++token;
    try {
      speechSynthesis.cancel();
    } catch (e) {}
    stopClip();
    lastClipError = "";
    ensurePlayer();
    return new Promise((res) => {
      let settled = false;
      const finish = (status, error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (player.onended === ended) player.onended = null;
        if (player.onerror === failed) player.onerror = null;
        if (playRes === finish) playRes = null;
        if (status !== "ok")
          try {
            player.pause();
          } catch (e) {}
        if (error) lastClipError = error;
        res(status);
      };
      const ended = () => finish(my === token ? "ok" : "cancel");
      const failed = () => {
        if (my !== token) return finish("cancel");
        const code = player.error && player.error.code;
        finish(
          "error",
          code === 3
            ? "trình duyệt không giải mã được file âm thanh"
            : "không tải hoặc phát được file âm thanh",
        );
      };
      const timer = setTimeout(
        () => finish("error", "phát âm thanh quá lâu không phản hồi; hãy thử lại"),
        30000,
      );
      playRes = finish;
      player.onended = ended;
      player.onerror = failed;
      player.playbackRate = o.rate || 1;
      try {
        player.preservesPitch = true;
      } catch (e) {}
      const fullSrc = new URL(src, document.baseURI).href;
      if (player.src !== fullSrc) {
        player.src = fullSrc;
        player.load();
      } else {
        try {
          player.currentTime = 0;
        } catch (e) {}
      }
      try {
        const p = player.play();
        if (p && p.catch)
          p.catch((e) => {
            if (e && e.name === "AbortError") {
              finish("cancel");
              return;
            }
            const message =
              e && e.name === "NotAllowedError"
                ? "trình duyệt chặn phát âm thanh; hãy chạm lại nút nghe và kiểm tra chế độ im lặng/âm lượng"
                : e && e.name === "NotSupportedError"
                  ? "định dạng âm thanh không được thiết bị hỗ trợ"
                  : "không phát được âm thanh (" + ((e && e.name) || "lỗi không xác định") + ")";
            finish("error", message);
          });
      } catch (e) {
        finish(
          "error",
          "không phát được âm thanh (" + ((e && e.name) || "lỗi không xác định") + ")",
        );
      }
    });
  }
  const FEM =
    /(female|aria|jenny|michelle|emma|\bana\b|sonia|libby|natasha|clara|samantha|\bava\b|allison|susan|serena|karen|moira|tessa|zira|hazel|catherine|fiona|victoria|joanna|kimberly|salli|ivy|kendra|nicole|amy|olivia|jane|linda|heera|sara|zoe|\bkate\b|stephanie)/i;
  const MAL =
    /(\bmale\b|guy|davis|christopher|eric|ryan|andrew|brian|roger|steffan|thomas|daniel|\balex\b|\btom\b|oliver|david|\bmark\b|george|james|fred|aaron|evan|arthur|rishi|liam|richard|mike|jason|noah|\bgary\b)/i;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const genderOf = (v) => (FEM.test(v.name) ? "f" : MAL.test(v.name) ? "m" : "u");
  function quality(v) {
    const n = v.name + " " + (v.voiceURI || "");
    let s = 0;
    if (/natural|neural/i.test(n)) s += 60;
    if (/online/i.test(n)) s += 15;
    if (/premium|enhanced/i.test(n)) s += 30;
    if (/google/i.test(n)) s += 35;
    if (/siri/i.test(n)) s += 40;
    if (
      /^(Samantha|Ava|Allison|Susan|Serena|Daniel|Oliver|Tom|Evan|Nicky|Karen|Moira|Tessa|Alex)/.test(
        v.name,
      )
    )
      s += 25;
    if (/espeak|festival|compact|pico/i.test(n)) s -= 60;
    if (/^en[-_]US/i.test(v.lang || "")) s += 6;
    else if (/^en[-_]GB/i.test(v.lang || "")) s += 5;
    else if (/^en[-_](AU|IN|CA|IE|ZA)/i.test(v.lang || "")) s += 2;
    if (isMobile) s += v.localService ? 18 : -12;
    else if (!v.localService) s += 8;
    return s;
  }
  const label = (v) => {
    const q = quality(v);
    return q >= 60 ? "Rất tự nhiên" : q >= 30 ? "Khá tự nhiên" : "Cơ bản";
  };
  function refresh() {
    try {
      voices = (window.speechSynthesis && speechSynthesis.getVoices()) || [];
    } catch (e) {
      voices = [];
    }
  }
  if (window.speechSynthesis) {
    refresh();
    try {
      speechSynthesis.onvoiceschanged = refresh;
    } catch (e) {}
  }
  function ready() {
    return new Promise((res) => {
      refresh();
      if (voices.length) return res();
      let n = 0;
      const iv = setInterval(() => {
        refresh();
        if (voices.length || ++n > 5) {
          clearInterval(iv);
          res();
        }
      }, 100);
    });
  }
  const english = () => voices.filter((v) => /^en[-_]/i.test(v.lang || ""));
  function pickLocal(g) {
    const en = english().filter((v) => v.localService && !brokenVoices.has(v.voiceURI));
    if (!en.length) return null;
    const sorted = en.slice().sort((a, b) => quality(b) - quality(a));
    const same = sorted.filter((v) => genderOf(v) === g);
    return same[0] || sorted[0];
  }
  function pick(g) {
    const en = english().filter((v) => !brokenVoices.has(v.voiceURI));
    if (!en.length) return null;
    if (prefs[g]) {
      const v = en.find((x) => x.voiceURI === prefs[g]);
      // Trên điện thoại, tránh dùng nhầm giọng online (localService=false) đồng bộ từ máy tính nếu máy có giọng cục bộ ổn định hơn
      if (v && (!isMobile || v.localService)) return v;
    }
    const sorted = en.slice().sort((a, b) => quality(b) - quality(a));
    const same = sorted.filter((v) => genderOf(v) === g);
    if (same.length) return same[0];
    const unk = sorted.filter((v) => genderOf(v) === "u");
    if (g === "f") return unk[0] || sorted[0];
    const f = pick("f");
    return unk.find((v) => v !== f) || sorted.find((v) => v !== f) || sorted[0];
  }
  function chunks(t) {
    const m = t.match(/[^.!?]+[.!?]*["')\]]*\s*/g) || [t],
      out = [];
    m.forEach((s) => {
      s = s.trim();
      if (!s) return;
      if (out.length && out[out.length - 1].length < 12) out[out.length - 1] += " " + s;
      else out.push(s);
    });
    return out;
  }
  function one(text, v, rate, pitch, my, isFallback) {
    return new Promise((res) => {
      let done = false,
        started = false,
        tm = null,
        startWatch = null,
        resumeKick = null,
        keepAlive = null;
      const tStart = Date.now();
      const fin = (r) => {
        if (done) return;
        done = true;
        clearTimeout(tm);
        clearTimeout(startWatch);
        clearTimeout(resumeKick);
        clearInterval(keepAlive);
        if (currentUtterance === u) currentUtterance = null;
        res(r);
      };
      const u = new SpeechSynthesisUtterance(text);
      currentUtterance = u;
      u.lang = (v && v.lang) || "en-US";
      try {
        if (v) u.voice = v;
      } catch (e) {}
      u.rate = rate;
      u.pitch = pitch;
      u.volume = 1;
      u.onstart = () => {
        started = true;
        clearTimeout(startWatch);
      };
      u.onend = () => {
        const elapsed = Date.now() - tStart;
        if (!isFallback && v && (!started || (elapsed < 120 && text.trim().length >= 6))) {
          if (v.voiceURI) brokenVoices.add(v.voiceURI);
          fin("retry");
          return;
        }
        fin(my === token ? "ok" : "cancel");
      };
      u.onerror = (e) => {
        if (e.error === "canceled" || e.error === "interrupted") fin("cancel");
        else if (v && !isFallback && my === token) {
          if (v.voiceURI) brokenVoices.add(v.voiceURI);
          fin("retry");
        } else {
          onError(e.error);
          fin("error");
        }
      };
      // Nếu giọng chọn (đặc biệt là giọng online) treo không bắt đầu đọc trong 1.8s -> chuyển sang giọng cục bộ ngay
      if (v && !isFallback) {
        startWatch = setTimeout(() => {
          if (done || started || my !== token) return;
          if (v.voiceURI) brokenVoices.add(v.voiceURI);
          try {
            speechSynthesis.cancel();
          } catch (e) {}
          fin("retry");
        }, 1800);
      }
      tm = setTimeout(
        () => {
          if (my !== token) {
            fin("cancel");
            return;
          }
          try {
            speechSynthesis.cancel();
          } catch (e) {}
          if (v && !isFallback) {
            if (v.voiceURI) brokenVoices.add(v.voiceURI);
            fin("retry");
            return;
          }
          onError("timeout");
          fin("error");
        },
        Math.max(4500, (text.length * 140) / rate + 3200),
      );
      resumeKick = setTimeout(() => {
        try {
          if (!done && speechSynthesis.paused) speechSynthesis.resume();
        } catch (e) {}
      }, 100);
      keepAlive = setInterval(() => {
        try {
          if (speechSynthesis.paused) speechSynthesis.resume();
        } catch (e) {}
      }, 2500);
      try {
        if (speechSynthesis.paused) speechSynthesis.resume();
        speechSynthesis.speak(u);
      } catch (e) {
        onError("unavailable");
        fin("error");
      }
    });
  }
  // trả về "ok" | "cancel" | "error"
  async function speak(text, o = {}) {
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      onError("unsupported");
      return "error";
    }
    const my = ++token;
    stopClip();
    let didCancel = false;
    try {
      if (speechSynthesis.speaking || speechSynthesis.pending) {
        speechSynthesis.cancel();
        didCancel = true;
      }
      if (speechSynthesis.paused) speechSynthesis.resume();
    } catch (e) {}
    // Chờ ngắn sau cancel() để Chrome/Safari không tự hủy câu đọc kế tiếp trong cùng tick
    if (didCancel) await sleep(isIOS ? 70 : 40);
    if (my !== token) return "cancel";
    refresh();
    const g = o.gender || "f",
      v = pick(g),
      localFallback = pickLocal(g),
      same = pick("m") === pick("f");
    if (!voices.length) {
      // Thử đọc với lang="en-US" mặc định và đồng thời nạp danh sách giọng cho lượt sau
      ready();
    }
    const pitch = o.pitch || (same ? (g === "m" ? 0.9 : 1.08) : 1),
      rate = o.rate || 0.95;
    const parts = chunks(text);
    for (let k = 0; k < parts.length; k++) {
      let r = await one(parts[k], v, rate, pitch, my, false);
      if (r === "retry" && my === token) {
        // Đợi Chromium/Safari hoàn tất cancel() bất đồng bộ rồi mới gọi giọng dự phòng
        await sleep(80);
        if (my !== token) return "cancel";
        const fbVoice = localFallback && localFallback !== v ? localFallback : null;
        r = await one(parts[k], fbVoice, rate, pitch, my, true);
      }
      if (r !== "ok") return r;
      if (k < parts.length - 1) await sleep(170);
    }
    return my === token ? "ok" : "cancel";
  }
  function cancel() {
    token++;
    try {
      speechSynthesis.cancel();
    } catch (e) {}
    stopClip();
  }
  function options() {
    return english()
      .slice()
      .sort((a, b) => quality(b) - quality(a))
      .map((v) => ({ uri: v.voiceURI, name: v.name, label: label(v), lang: v.lang }));
  }
  function current(g) {
    const v = pick(g);
    return v ? { name: v.name, label: label(v), uri: v.voiceURI } : null;
  }
  return {
    speak,
    playClip,
    preload,
    checkClip,
    clipError: () => lastClipError,
    cancel,
    unlock,
    ready,
    options,
    current,
    setPrefs: (p) => {
      prefs = Object.assign({ m: "", f: "" }, p || {});
    },
    getPrefs: () => prefs,
    onError: (f) => {
      onError = f;
    },
    hasEnglish: () => english().length > 0,
  };
})();
