// Bộ nghe dùng chung: chờ người nói im lặng đủ lâu mới chốt câu, ghép các đoạn nói chậm lại với nhau
const Listen = (() => {
  let h = null;
  const patience = () => (typeof store !== "undefined" && store && store.patience) || 3000;
  const supported = () => !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  const isIOS = () =>
    /iPhone|iPad|iPod/i.test(navigator.userAgent || "") ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isStandalone = () =>
    !!(
      window.navigator.standalone ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
    );
  const mobileUA = () => /Android/i.test(navigator.userAgent || "") || isIOS();
  function inAppBrowser() {
    const ua = navigator.userAgent || "";
    if (/Zalo/i.test(ua)) return "Zalo";
    if (/FBAN|FBAV|FBIOS|Messenger/i.test(ua)) return "Facebook / Messenger";
    if (/Instagram/i.test(ua)) return "Instagram";
    if (/Line\//i.test(ua)) return "LINE";
    if (/BytedanceWebview|Musical_ly|TikTok/i.test(ua)) return "TikTok";
    if (/; wv\)/i.test(ua)) return "trình duyệt tích hợp";
    return null;
  }
  function message(code) {
    if (code === "insecure")
      return "Cần mở website bằng HTTPS để dùng micro. Hãy mở liên kết của website, không mở tệp index.html trực tiếp.";
    if (code === "unsupported") {
      const ua = navigator.userAgent || "";
      const app = inAppBrowser();
      if (app)
        return `Trình duyệt bên trong ${app} không hỗ trợ micro. Hãy bấm dấu ⋯ (hoặc Chia sẻ) chọn “Mở bằng Safari / Chrome”.`;
      if (isIOS())
        return "Trình duyệt này trên iPhone/iPad chưa hỗ trợ nhận diện giọng nói. Hãy mở bằng Safari mới nhất (Chrome trên iPhone chưa hỗ trợ Web Speech API).";
      if (/Android/i.test(ua))
        return "Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy mở bằng Google Chrome mới nhất trên Android.";
      return "Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Hãy thử Chrome hoặc Edge mới nhất.";
    }
    if (code === "not-allowed" || code === "service-not-allowed") {
      if (isIOS() && isStandalone()) {
        return "iPhone thường chặn nhận diện giọng nói khi chạy ở chế độ app cài ngoài Màn hình chính. Hãy mở link trực tiếp bằng trình duyệt Safari để nói và chấm điểm ổn định.";
      }
      return "Micro đang bị từ chối quyền. Hãy bật quyền Micro cho website trong cài đặt trình duyệt rồi tải lại trang.";
    }
    if (code === "network")
      return "Dịch vụ nhận diện giọng nói không kết nối được. Hãy kiểm tra Internet, tắt VPN/chặn mạng nếu có, rồi thử lại.";
    if (code === "audio-capture")
      return "Không truy cập được micro. Hãy đóng ứng dụng khác đang dùng micro, kiểm tra quyền Micro và thử lại.";
    if (code === "mic-silent")
      return "Micro chưa nhận được tín hiệu âm thanh. Hãy kiểm tra xem micro máy tính/tai nghe có đang tắt tiếng (mute) hoặc chọn sai thiết bị đầu vào không, rồi thử lại.";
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
  // o: {maxMs, silenceMs, singleShot, onInterim, onSound}. Trả về {alts, conf, err, stoppedByUser}
  function run(o = {}) {
    if (h) {
      try {
        h.abort();
      } catch (e) {}
    }
    return new Promise((res) => {
      const SRc = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!window.isSecureContext) return res({ err: "insecure", alts: [] });
      if (!SRc) return res({ err: "unsupported", alts: [] });
      const maxMs = o.maxMs || (mobileUA() ? 60000 : 45000),
        silenceMs = o.silenceMs || (mobileUA() ? 4000 : patience());
      let r;
      try {
        r = new SRc();
      } catch (e) {
        return res({ err: "start", alts: [] });
      }
      const ios = isIOS();
      r.lang = "en-US";
      r.continuous = !o.singleShot && !ios;
      r.interimResults = true;
      r.maxAlternatives = 3;
      let carry = [],
        sessionFinal = [],
        interim = "",
        lastAct = Date.now(),
        t0 = Date.now(),
        started = false,
        soundHeard = false,
        firedStart = false,
        done = false,
        stopReq = false,
        stoppedByUser = false,
        abortReq = false,
        fatal = null,
        iv = null,
        stopFallback = null,
        restartTimer = null;
      const normalizeText = (x) =>
        (x || "")
          .toLowerCase()
          .replace(/[^a-z0-9'\s]/g, " ")
          .replace(/\s+/g, " ")
          .trim();
      const mergeCarry = (a, b) => {
        if (!b.length) return a;
        const na = a.map((x) => normalizeText(x.alts[0]));
        const out = a.slice();
        b.forEach((seg) => {
          const primary = seg && seg.alts && seg.alts[0];
          if (!primary) return;
          const nx = normalizeText(primary),
            prev = na[out.length - 1];
          if (nx && !na.includes(nx) && (nx.length < 18 || prev !== nx)) {
            out.push(seg);
            na.push(nx);
          }
        });
        return out;
      };
      const finish = () => {
        if (done) return;
        done = true;
        clearInterval(iv);
        clearTimeout(stopFallback);
        clearTimeout(restartTimer);
        if (h === ctrl) h = null;
        if (abortReq) return res({ err: "aborted", alts: [], stoppedByUser: true });
        let finals = mergeCarry(carry, sessionFinal);
        if (interim.trim()) finals = mergeCarry(finals, [{ alts: [interim.trim()], conf: null }]);
        if (!finals.length)
          return res(fatal ? { err: fatal, alts: [], stoppedByUser } : { alts: [], stoppedByUser });
        const alts = [0, 1, 2]
          .map((k) =>
            finals
              .map((s) => s.alts[k] || s.alts[0])
              .join(" ")
              .replace(/\s+/g, " ")
              .trim(),
          )
          .filter((x, i, a) => x && a.indexOf(x) === i);
        const cs = finals.map((s) => s.conf).filter((x) => x != null && x > 0);
        res({
          alts,
          conf: cs.length ? cs.reduce((a, b) => a + b, 0) / cs.length : null,
          stoppedByUser,
        });
      };
      const stop = (byUser = false) => {
        if (done) return;
        stopReq = true;
        if (byUser) stoppedByUser = true;
        clearTimeout(restartTimer);
        clearTimeout(stopFallback);
        stopFallback = setTimeout(finish, 1500);
        try {
          r.stop();
        } catch (e) {
          finish();
        }
      };
      r.onstart = () => {
        if (!firedStart) {
          firedStart = true;
          if (o.onStart) o.onStart();
        }
      };
      r.onsoundstart = () => {
        lastAct = Date.now();
        soundHeard = true;
        if (o.onSound) o.onSound();
      };
      r.onspeechstart = () => {
        lastAct = Date.now();
        soundHeard = true;
      };
      r.onresult = (e) => {
        lastAct = Date.now();
        started = true;
        sessionFinal = [];
        interim = "";
        for (let i = 0; i < e.results.length; i++) {
          const R = e.results[i];
          const segAlts = [];
          for (let k = 0; k < Math.min(3, R.length); k++) {
            const tx = (R[k] && R[k].transcript ? R[k].transcript : "").trim();
            if (tx && !segAlts.includes(tx)) segAlts.push(tx);
          }
          if (!segAlts.length) continue;
          if (R.isFinal) {
            sessionFinal.push({
              alts: segAlts,
              conf: R[0] && Number.isFinite(R[0].confidence) ? R[0].confidence : null,
            });
          } else {
            interim = (interim + " " + segAlts[0]).trim();
          }
        }
        const previews = mergeCarry(carry, sessionFinal);
        const previewText = mergeCarry(
          previews,
          interim ? [{ alts: [interim], conf: null }] : [],
        )
          .map((s) => s.alts[0])
          .join(" ")
          .replace(/\s+/g, " ")
          .trim();
        if (o.onInterim) o.onInterim(previewText);
      };
      r.onerror = (e) => {
        if (e.error === "aborted") return;
        if (e.error === "no-speech" && (started || carry.length)) return;
        fatal = e.error;
      };
      r.onend = () => {
        if (done) return;
        carry = mergeCarry(carry, sessionFinal);
        // Trình duyệt Android thường tự ngắt recognition sớm; chờ ngắn rồi khởi động lại
        // trong cùng lượt để ghép câu nói chậm. Trên iOS Safari dùng chế độ tự kết thúc để tránh lỗi InvalidStateError.
        if (
          !ios &&
          !o.singleShot &&
          !stopReq &&
          !abortReq &&
          !fatal &&
          started &&
          Date.now() - t0 < maxMs
        ) {
          sessionFinal = [];
          interim = "";
          clearTimeout(restartTimer);
          restartTimer = setTimeout(() => {
            if (done || stopReq || abortReq) return;
            try {
              r.start();
            } catch (e) {
              finish();
            }
          }, 120);
          return;
        }
        finish();
      };
      iv = setInterval(() => {
        const now = Date.now();
        if (now - t0 > maxMs) stop(false);
        else if (!started && !soundHeard && !carry.length && now - t0 > 12000) {
          if (!fatal) fatal = "no-speech";
          stop(false);
        } else if (started && now - lastAct > silenceMs) stop(false);
      }, 150);
      const ctrl = {
        stop: () => stop(true),
        abort: () => {
          abortReq = true;
          stoppedByUser = true;
          clearTimeout(restartTimer);
          clearTimeout(stopFallback);
          try {
            r.abort();
          } catch (e) {}
          finish();
        },
      };
      h = ctrl;
      try {
        r.start();
      } catch (e) {
        clearInterval(iv);
        clearTimeout(stopFallback);
        if (h === ctrl) h = null;
        res({ err: "start", alts: [] });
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
    inAppBrowser,
    isIOS,
    isStandalone,
    mobileUA,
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
  const state = { noMeter: false };
  let activeCtrl = null;
  class Meter {
    constructor(onLevel) {
      this.onLevel = onLevel || null;
      this.frames = [];
      this.maxRms = 0;
      this.stopped = false;
    }
    async start() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia)
        throw new Error("Microphone API is unavailable");
      let stream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });
      } catch (e) {
        if (e && (e.name === "OverconstrainedError" || e.name === "TypeError")) {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } else {
          throw e;
        }
      }
      if (this.stopped) {
        try {
          stream.getTracks().forEach((t) => t.stop());
        } catch (e) {}
        return;
      }
      this.stream = stream;
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC();
        if (this.ctx.state === "suspended") await this.ctx.resume();
        if (this.stopped) {
          this.stop();
          return;
        }
        this.an = this.ctx.createAnalyser();
        this.an.fftSize = 2048;
        this.ctx.createMediaStreamSource(this.stream).connect(this.an);
        this.buf = new Float32Array(2048);
        this.frames = [];
        this.maxRms = 0;
        this.t0 = performance.now();
        this.timer = setInterval(() => {
          this.an.getFloatTimeDomainData(this.buf);
          const r = Ana.rms(this.buf);
          if (r > this.maxRms) this.maxRms = r;
          this.frames.push({
            t: (performance.now() - this.t0) / 1000,
            rms: r,
            f0: Ana.pitch(this.buf, this.ctx.sampleRate),
          });
          if (this.onLevel) this.onLevel(r);
        }, 25);
      } catch (e) {
        this.stop();
        throw e;
      }
    }
    stop() {
      this.stopped = true;
      clearInterval(this.timer);
      this.timer = null;
      try {
        this.stream && this.stream.getTracks().forEach((t) => t.stop());
      } catch (e) {}
      this.stream = null;
      try {
        this.ctx && this.ctx.close();
      } catch (e) {}
      this.ctx = null;
      return this.frames || [];
    }
  }
  const listen = (o) => Listen.run(o);
  // o: {maxMs, silenceMs, singleShot, measureAudio, onInterim, onLevel, onRetry}
  // Trả về {alts, conf, err, frames, measureError, meterPeak, hadAudio, elapsed, limited}
  async function capture(o = {}) {
    if (activeCtrl) activeCtrl.cancel("abort");
    let cancelResolve = null;
    const cancelPromise = new Promise((resolve) => {
      cancelResolve = resolve;
    });
    const ctrl = {
      aborted: false,
      stopped: false,
      listening: false,
      meter: null,
      cancel(mode) {
        if (mode === "abort") this.aborted = true;
        this.stopped = true;
        if (this.meter && (mode === "abort" || !this.listening)) this.meter.stop();
        if (cancelResolve) {
          const fn = cancelResolve;
          cancelResolve = null;
          fn(mode);
        }
        if (mode === "abort") Listen.abort();
        else Listen.stop();
      },
    };
    activeCtrl = ctrl;

    let meter = null;
    let measureError = null;
    let meterPeak = null;
    const t0 = performance.now();

    // Chế độ chỉ thu sóng âm (không dùng SpeechRecognition): dùng cho bài so sánh Careful/Fast trên điện thoại
    if (o.audioOnly) {
      const candidate = new Meter(o.onLevel);
      ctrl.meter = candidate;
      const startTask = candidate
        .start()
        .then(() => ({ ok: true }))
        .catch((e) => ({ err: e }));
      const outcome = await Promise.race([
        startTask,
        cancelPromise.then((mode) => ({ canceled: mode })),
      ]);
      if (outcome.canceled) {
        candidate.stop();
        if (activeCtrl === ctrl) activeCtrl = null;
        return {
          alts: [],
          conf: null,
          err: outcome.canceled === "abort" ? "aborted" : undefined,
          frames: null,
          measureError: null,
          meterPeak: null,
          hadAudio: null,
          elapsed: 0,
          limited: true,
        };
      }
      if (outcome.err) {
        measureError = (outcome.err && outcome.err.name) || "unavailable";
        if (activeCtrl === ctrl) activeCtrl = null;
        const errCode =
          measureError === "NotAllowedError" || measureError === "PermissionDeniedError"
            ? "not-allowed"
            : "audio-capture";
        return {
          alts: [],
          conf: null,
          err: errCode,
          frames: null,
          measureError,
          meterPeak: null,
          hadAudio: false,
          elapsed: 0,
          limited: true,
        };
      }
      meter = candidate;
      ctrl.listening = true;
      const maxDur = Math.min(o.maxMs || 7000, 9000);
      const silenceStopMs = o.silenceMs || 1200;
      let heardVoice = false,
        lastVoiceAt = performance.now();
      const origOnLevel = candidate.onLevel;
      candidate.onLevel = (r) => {
        if (origOnLevel) origOnLevel(r);
        if (r >= 0.009) {
          heardVoice = true;
          lastVoiceAt = performance.now();
        }
      };
      await new Promise((resolve) => {
        let done = false;
        const end = () => {
          if (done) return;
          done = true;
          clearInterval(timer);
          resolve();
        };
        const timer = setInterval(() => {
          const now = performance.now();
          if (ctrl.aborted || ctrl.stopped || now - t0 >= maxDur) end();
          else if (heardVoice && now - lastVoiceAt >= silenceStopMs) end();
        }, 120);
        cancelPromise.then(end);
      });
      meterPeak = meter.maxRms;
      const frames = meter.stop();
      if (activeCtrl === ctrl) activeCtrl = null;
      return {
        alts: [],
        conf: null,
        err: ctrl.aborted ? "aborted" : undefined,
        frames,
        measureError: null,
        meterPeak,
        hadAudio: meterPeak >= 0.006,
        elapsed: (performance.now() - t0) / 1000,
        limited: false,
      };
    }

    const wantMeter = o.measureAudio === false ? false : !state.noMeter;
    let meterPending = null;

    // Trên máy tính mở Meter trước để không lỡ âm đầu; trên điện thoại mở SpeechRecognition trước rồi mới bật Meter trong onStart để tránh khóa mic
    if (wantMeter && !mobile) {
      const candidate = new Meter(o.onLevel);
      ctrl.meter = candidate;
      const startTask = candidate
        .start()
        .then(() => ({ ok: true }))
        .catch((e) => ({ err: e }));
      const outcome = await Promise.race([
        startTask,
        cancelPromise.then((mode) => ({ canceled: mode })),
      ]);
      if (outcome.canceled) {
        candidate.stop();
        if (activeCtrl === ctrl) activeCtrl = null;
        return {
          alts: [],
          conf: null,
          err: outcome.canceled === "abort" ? "aborted" : undefined,
          frames: null,
          measureError: null,
          meterPeak: null,
          hadAudio: null,
          elapsed: 0,
          limited: true,
        };
      }
      if (outcome.ok && !candidate.stopped) {
        meter = candidate;
      } else if (outcome.err) {
        measureError = (outcome.err && outcome.err.name) || "unavailable";
        if (measureError !== "NotAllowedError" && measureError !== "PermissionDeniedError") {
          state.noMeter = true;
        }
      }
    }

    if (ctrl.aborted) {
      if (meter) meter.stop();
      if (activeCtrl === ctrl) activeCtrl = null;
      return {
        alts: [],
        conf: null,
        err: "aborted",
        frames: null,
        measureError,
        meterPeak: null,
        hadAudio: null,
        elapsed: 0,
        limited: true,
      };
    }

    const listenOpts = {
      maxMs: o.maxMs,
      silenceMs: o.silenceMs,
      singleShot: o.singleShot,
      onInterim: o.onInterim,
      onStart:
        wantMeter && mobile
          ? () => {
              if (ctrl.aborted || ctrl.stopped || meter || meterPending) return;
              const candidate = new Meter(o.onLevel);
              ctrl.meter = candidate;
              meterPending = candidate
                .start()
                .then(() => {
                  if (ctrl.aborted || ctrl.stopped || candidate.stopped) {
                    candidate.stop();
                    return;
                  }
                  meter = candidate;
                })
                .catch((e) => {
                  measureError = (e && e.name) || "unavailable";
                  if (
                    measureError !== "NotAllowedError" &&
                    measureError !== "PermissionDeniedError"
                  ) {
                    state.noMeter = true;
                  }
                });
            }
          : undefined,
    };
    let res = { alts: [] },
      frames = null;
    ctrl.listening = true;
    try {
      res = await listen(listenOpts);
      if (meterPending) await Promise.race([meterPending, sleep(250)]);
      if (meter) meterPeak = meter.maxRms;
      const meterHeardOrLocked = meter && (meter.maxRms >= 0.012 || meter.maxRms === 0);
      const shouldRetryWithoutMeter =
        !ctrl.aborted &&
        !res.stoppedByUser &&
        meter &&
        (["audio-capture", "service-not-allowed"].includes(res.err) ||
          (res.err === "no-speech" && meterHeardOrLocked) ||
          (!res.err && !(res.alts && res.alts.length)));

      if (shouldRetryWithoutMeter) {
        meter.stop();
        meter = null;
        ctrl.meter = null;
        if (mobile || res.err === "audio-capture") state.noMeter = true;
        await sleep(180);
        if (!ctrl.aborted) {
          if (o.onRetry) o.onRetry(res.err || "empty");
          const retryOpts = Object.assign({}, listenOpts, { onStart: undefined });
          res = await listen(retryOpts);
        }
      }
    } finally {
      if (meter) {
        if (!ctrl.aborted && !ctrl.stopped) await sleep(150);
        meterPeak = meter.maxRms;
        frames = meter.stop();
      }
      if (activeCtrl === ctrl) activeCtrl = null;
    }
    const hadAudio = meterPeak == null ? null : meterPeak >= 0.008;
    return {
      alts: res.alts || [],
      conf: res.conf != null ? res.conf : null,
      err: res.err,
      frames,
      measureError,
      meterPeak,
      hadAudio,
      elapsed: (performance.now() - t0) / 1000,
      limited: state.noMeter || !frames,
    };
  }
  function stop() {
    if (activeCtrl) activeCtrl.cancel("stop");
    else Listen.stop();
  }
  function abort() {
    if (activeCtrl) activeCtrl.cancel("abort");
    else Listen.abort();
  }
  function active() {
    return !!activeCtrl || Listen.active();
  }
  return { capture, stop, abort, active, state, isMobile: () => mobile };
})();
