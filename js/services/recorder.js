// Bộ nghe dùng chung: chờ người nói im lặng đủ lâu mới chốt câu, ghép các đoạn nói chậm lại với nhau
const Listen = (() => {
  let h = null;
  const patience = () => (typeof store !== "undefined" && store && store.patience) || 3000;
  const supported = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const mobileUA = () =>
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "") ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  function message(code) {
    if (code === "insecure")
      return "Cần mở website bằng HTTPS để dùng micro. Hãy mở liên kết của website, không mở tệp index.html trực tiếp.";
    if (code === "unsupported") {
      const ua = navigator.userAgent || "";
      if (/iPhone|iPad|iPod/i.test(ua))
        return "Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy mở bằng Safari mới nhất, không mở bên trong Zalo/Facebook; nếu vẫn không được, thử Chrome/Edge trên máy tính.";
      if (/Android/i.test(ua))
        return "Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy mở bằng Chrome mới nhất trên Android hoặc Chrome/Edge trên máy tính.";
      return "Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy thử Chrome hoặc Edge mới nhất.";
    }
    if (code === "not-allowed" || code === "service-not-allowed")
      return "Micro đang bị từ chối quyền. Hãy bật quyền Micro cho website trong cài đặt trình duyệt rồi tải lại trang.";
    if (code === "network")
      return "Dịch vụ nhận diện giọng nói không kết nối được. Hãy kiểm tra Internet, tắt VPN/chặn mạng nếu có, rồi thử lại.";
    if (code === "audio-capture")
      return "Không truy cập được micro. Hãy đóng ứng dụng khác đang dùng micro, kiểm tra quyền Micro và thử lại.";
    if (code === "no-speech")
      return "Chưa nghe thấy tiếng nói. Hãy tăng âm lượng giọng nói, nói gần micro hơn và thử lại.";
    if (code === "language-not-supported" || code === "language-unavailable")
      return "Thiết bị chưa có dịch vụ nhận diện tiếng Anh. Hãy cập nhật trình duyệt hoặc thử Chrome/Edge.";
    if (code === "in-use")
      return "Micro đang được ứng dụng khác sử dụng. Hãy đóng ứng dụng đó rồi thử lại.";
    if (code === "start")
      return "Không khởi động được micro. Hãy tải lại trang, kiểm tra quyền Micro và thử lại.";
    return (
      "Không nhận diện được giọng nói (mã lỗi: " +
      (code || "không xác định") +
      "). Hãy thử lại trong Chrome/Edge mới nhất."
    );
  }
  // o: {maxMs, silenceMs}. Trả về {alts, conf, err}
  function run(o = {}) {
    return new Promise((res) => {
      const SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!window.isSecureContext) return res({ err: "insecure" });
      if (!SRc) return res({ err: "unsupported" });
      const maxMs = o.maxMs || (mobileUA() ? 60000 : 45000),
        silenceMs = o.silenceMs || (mobileUA() ? 4000 : patience());
      let r;
      try {
        r = new SRc();
      } catch (e) {
        return res({ err: "start" });
      }
      r.lang = "en-US";
      r.continuous = !o.singleShot;
      r.interimResults = true;
      r.maxAlternatives = 3;
      let carry = [],
        sessionFinal = [],
        sessionFinalConf = [],
        interim = "",
        lastAct = Date.now(),
        t0 = Date.now(),
        started = false,
        done = false,
        stopReq = false,
        abortReq = false,
        fatal = null,
        iv = null;
      const mergeCarry = (a, b) => {
        const normalized = (x) =>
          (x || "")
            .toLowerCase()
            .replace(/[^a-z0-9'\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
        if (!b.length) return a;
        const na = a.map((x) => normalized(x));
        let out = a.slice();
        b.forEach((x, i) => {
          if (!x) return;
          const nx = normalized(x),
            prev = na[out.length - 1];
          if (nx && !na.includes(nx) && (nx.length < 18 || prev !== nx)) {
            out.push(x);
            na.push(nx);
          }
        });
        return out;
      };
      const finish = () => {
        if (done) return;
        done = true;
        clearInterval(iv);
        h = null;
        let list = [];
        let finals = mergeCarry(carry, sessionFinal);
        if (interim.trim()) finals = mergeCarry(finals, [interim.trim()]);
        if (finals.length)
          list = finals.map((text, i) => ({ alts: [text], conf: sessionFinalConf[i] || null }));
        if (!list.length) return res(fatal ? { err: fatal } : { alts: [] });
        const alts = [0, 1, 2]
          .map((k) =>
            list
              .map((s) => s.alts[k] || s.alts[0])
              .join(" ")
              .replace(/\s+/g, " ")
              .trim(),
          )
          .filter((x, i, a) => x && a.indexOf(x) === i);
        const cs = list.map((s) => s.conf).filter((x) => x != null);
        res({ alts, conf: cs.length ? cs.reduce((a, b) => a + b) / cs.length : null });
      };
      const stop = () => {
        stopReq = true;
        try {
          r.stop();
        } catch (e) {
          finish();
        }
      };
      r.onresult = (e) => {
        lastAct = Date.now();
        started = true;
        sessionFinal = [];
        sessionFinalConf = [];
        interim = "";
        for (let i = 0; i < e.results.length; i++) {
          const R = e.results[i];
          const text = R[0].transcript.trim();
          if (!text) continue;
          if (R.isFinal) {
            sessionFinal.push(text);
            sessionFinalConf.push(R[0].confidence);
          } else interim = (interim + " " + text).trim();
        }
        const previews = mergeCarry(carry, sessionFinal);
        if (o.onInterim) o.onInterim(mergeCarry(previews, interim ? [interim] : []).join(" "));
      };
      r.onerror = (e) => {
        if (e.error !== "aborted") fatal = e.error;
      };
      r.onend = () => {
        if (done) return;
        carry = mergeCarry(carry, sessionFinal);
        // Trình duyệt mobile thường tự ngắt recognition sớm; khởi động lại trong cùng lượt
        // thay vì chấp nhận đoạn vừa nghe đã bị cắt.
        if (
          !o.singleShot &&
          !stopReq &&
          !abortReq &&
          !fatal &&
          started &&
          Date.now() - t0 < maxMs
        ) {
          sessionFinal = [];
          sessionFinalConf = [];
          interim = "";
          try {
            r.start();
            return;
          } catch (e) {
            fatal = "audio-capture";
          }
        }
        finish();
      };
      iv = setInterval(() => {
        const now = Date.now();
        if (now - t0 > maxMs) stop();
        else if (started && now - lastAct > silenceMs) stop();
      }, 150);
      h = {
        stop,
        abort: () => {
          abortReq = true;
          try {
            r.abort();
          } catch (e) {}
          finish();
        },
      };
      try {
        r.start();
      } catch (e) {
        clearInterval(iv);
        h = null;
        res({ err: "start" });
      }
    });
  }
  return {
    run,
    stop: () => {
      if (h) h.stop();
    },
    abort: () => {
      if (h) h.abort();
    },
    active: () => !!h,
    patience,
    supported,
    message,
  };
})();
// Thu âm + nhận diện giọng nói + phân tích âm thanh dùng chung (bài test, nói tự do, shadowing nâng cao)
const Rec = (() => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const ua = navigator.userAgent || "";
  const mobile =
    !!(navigator.userAgentData && navigator.userAgentData.mobile) ||
    /Android|iPhone|iPad|iPod/i.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const state = { noMeter: mobile };
  class Meter {
    async start() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
        throw new Error("Microphone API is unavailable");
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: true,
        },
      });
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        if (this.ctx.state === "suspended") await this.ctx.resume();
        this.an = this.ctx.createAnalyser();
        this.an.fftSize = 2048;
        this.ctx.createMediaStreamSource(this.stream).connect(this.an);
        this.buf = new Float32Array(2048);
        this.frames = [];
        this.t0 = performance.now();
        this.timer = setInterval(() => {
          this.an.getFloatTimeDomainData(this.buf);
          const r = Ana.rms(this.buf);
          this.frames.push({
            t: (performance.now() - this.t0) / 1000,
            rms: r,
            f0: Ana.pitch(this.buf, this.ctx.sampleRate),
          });
        }, 25);
      } catch (e) {
        this.stop();
        throw e;
      }
    }
    stop() {
      clearInterval(this.timer);
      try {
        this.stream && this.stream.getTracks().forEach((t) => t.stop());
      } catch (e) {}
      try {
        this.ctx && this.ctx.close();
      } catch (e) {}
      return this.frames || [];
    }
  }
  const listen = (o) => Listen.run(o);
  // o.maxMs: thời gian nghe tối đa. Trả về {alts, conf, err, frames, elapsed, limited}
  async function capture(o = {}) {
    let meter = null;
    let measureError = null;
    let mobileMeterTask = null;
    if (o.measureAudio === true || !state.noMeter) {
      const candidate = new Meter();
      if (mobile) {
        mobileMeterTask = (async () => {
          await sleep(300);
          try {
            await candidate.start();
            meter = candidate;
          } catch (e) {
            measureError = (e && e.name) || "unavailable";
            state.noMeter = true;
          }
        })();
      } else {
        try {
          await candidate.start();
          meter = candidate;
        } catch (e) {
          measureError = (e && e.name) || "unavailable";
          state.noMeter = true;
        }
      }
    }
    const t0 = performance.now();
    let res,
      frames = null;
    try {
      res = await listen({ maxMs: o.maxMs, silenceMs: o.silenceMs, singleShot: o.singleShot });
      if (
        meter &&
        (["audio-capture", "not-allowed", "service-not-allowed"].includes(res.err) ||
          (!res.err && !res.alts.length))
      ) {
        meter.stop();
        meter = null;
        state.noMeter = true;
        if (o.onRetry) o.onRetry();
        res = await listen({ maxMs: o.maxMs, silenceMs: o.silenceMs });
      }
    } finally {
      if (mobileMeterTask) {
        await mobileMeterTask;
      }
      if (meter) {
        await sleep(200);
        frames = meter.stop();
      }
    }
    return {
      alts: res.alts || [],
      conf: res.conf,
      err: res.err,
      frames,
      measureError,
      elapsed: (performance.now() - t0) / 1000,
      limited: state.noMeter || !frames,
    };
  }
  function abort() {
    Listen.abort();
  }
  return { capture, abort, state };
})();
