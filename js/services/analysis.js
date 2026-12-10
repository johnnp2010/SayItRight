// Phân tích âm thanh (cao độ, năng lượng, nhịp) để ước lượng ngữ điệu, trọng âm và nhịp điệu
const Ana = (() => {
  const pct = (a, p) => {
    if (!a.length) return 0;
    const s = a.slice().sort((x, y) => x - y);
    return s[Math.min(s.length - 1, Math.floor(p * (s.length - 1) + 0.5))];
  };
  const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const sd = (a) => {
    const m = mean(a);
    return Math.sqrt(mean(a.map((x) => (x - m) * (x - m))));
  };
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  function rms(b) {
    let s = 0;
    for (let i = 0; i < b.length; i++) s += b[i] * b[i];
    return Math.sqrt(s / b.length);
  }
  // Cao độ bằng tự tương quan, trả về Hz hoặc 0 nếu không có âm hữu thanh
  function pitch(raw, sr) {
    const d = Math.max(1, Math.floor(sr / 16000)),
      n = Math.floor(raw.length / d),
      buf = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (let k = 0; k < d; k++) s += raw[i * d + k];
      buf[i] = s / d;
    }
    const fs = sr / d,
      minL = Math.floor(fs / 400),
      maxL = Math.min(Math.floor(fs / 70), n - 2),
      lim = n - maxL;
    if (lim < maxL) return 0;
    let e0 = 0;
    for (let i = 0; i < lim; i++) e0 += buf[i] * buf[i];
    if (e0 < 1e-9) return 0;
    const c = new Float32Array(maxL + 2);
    let mx = 0;
    for (let l = minL; l <= maxL; l++) {
      let s = 0,
        e1 = 0;
      for (let i = 0; i < lim; i++) {
        const y = buf[i + l];
        s += buf[i] * y;
        e1 += y * y;
      }
      c[l] = s / Math.sqrt(e0 * e1 + 1e-12);
      if (c[l] > mx) mx = c[l];
    }
    if (mx < 0.5) return 0;
    let bl = 0;
    for (let l = minL + 1; l < maxL; l++) {
      if (c[l] >= 0.9 * mx && c[l] >= c[l - 1] && c[l] >= c[l + 1]) {
        bl = l;
        break;
      }
    }
    if (!bl) return 0;
    const a = c[bl - 1],
      b = c[bl],
      e = c[bl + 1],
      den = a - 2 * b + e,
      off = den ? (0.5 * (a - e)) / den : 0;
    return fs / (bl + off);
  }
  function smooth(a, w) {
    const h = Math.floor(w / 2);
    return a.map((_, i) => {
      let s = 0,
        n = 0;
      for (let k = Math.max(0, i - h); k <= Math.min(a.length - 1, i + h); k++) {
        s += a[k];
        n++;
      }
      return s / n;
    });
  }
  function median5(a) {
    return a.map((_, i) => {
      const w = a.slice(Math.max(0, i - 2), i + 3).sort((x, y) => x - y);
      return w[Math.floor(w.length / 2)];
    });
  }
  // frames: [{t(giây), rms, f0}]
  function analyze(fr) {
    if (!fr || fr.length < 20) return null;
    const rm = fr.map((f) => f.rms),
      p95 = pct(rm, 0.95),
      nf = pct(rm, 0.1),
      thr = Math.max(0.003, nf * (p95 > nf * 1.8 ? 0.85 : 1.15), 0.08 * p95);
    const dtm = (fr[fr.length - 1].t - fr[0].t) / (fr.length - 1) || 0.025;
    const act = rm.map((r) => r > thr),
      gapN = Math.max(1, Math.round(0.1 / dtm));
    // lấp khoảng lặng ngắn (<=100ms)
    for (let i = 0; i < act.length; i++) {
      if (!act[i]) {
        let j = i;
        while (j < act.length && !act[j]) j++;
        if (i > 0 && j < act.length && j - i <= gapN) for (let k = i; k < j; k++) act[k] = true;
        i = j;
      }
    }
    const first = act.indexOf(true),
      last = act.lastIndexOf(true);
    if (first < 0 || last - first < 8) return null;
    const T0 = fr[first].t,
      T1 = fr[last].t,
      dur = T1 - T0;
    if (dur < 0.25) return null;
    // ngắt nghỉ giữa câu >= 250ms (dùng ngưỡng nghỉ riêng, không lấp)
    let pauses = 0,
      pauseTotal = 0;
    {
      const raw = rm.map((r) => r > thr);
      let i = first;
      while (i <= last) {
        if (!raw[i]) {
          let j = i;
          while (j <= last && !raw[j]) j++;
          const len = fr[Math.min(j, last)].t - fr[i].t;
          if (len >= 0.25) {
            pauses++;
            pauseTotal += len;
          }
          i = j;
        } else i++;
      }
    }
    // cao độ (semitone)
    const vi = [],
      st0 = [];
    for (let i = first; i <= last; i++)
      if (act[i] && fr[i].f0 > 60 && fr[i].f0 < 420) {
        vi.push(i);
        st0.push(12 * Math.log2(fr[i].f0 / 100));
      }
    const st = median5(st0),
      voiced = st.length;
    const range = voiced >= 8 ? pct(st, 0.9) - pct(st, 0.1) : 0;
    let endDelta = 0;
    if (voiced >= 8) {
      const late = [],
        mid = [];
      vi.forEach((i, k) => {
        const r = (fr[i].t - T0) / dur;
        if (r >= 0.8) late.push(st[k]);
        else if (r >= 0.45) mid.push(st[k]);
      });
      if (late.length >= 3 && mid.length >= 3) endDelta = mean(late) - mean(mid);
    }
    // đỉnh nhấn (năng lượng + cao độ)
    const sm = smooth(rm.slice(first, last + 1), 5),
      mE = mean(sm),
      sE = sd(sm) || 1e-6;
    const stMap = new Map();
    vi.forEach((i, k) => stMap.set(i - first, st[k]));
    const mS = mean(st),
      sS = sd(st) || 1;
    let best = -1e9,
      bi = 0;
    const lo = Math.floor(sm.length * 0.05),
      hi = Math.ceil(sm.length * 0.95);
    for (let k = lo; k < hi; k++) {
      const z = (sm[k] - mE) / sE + (stMap.has(k) ? (stMap.get(k) - mS) / sS : 0);
      if (z > best) {
        best = z;
        bi = k;
      }
    }
    const peakFrac = clamp((fr[first + bi].t - T0) / dur, 0, 1);
    // hạt nhân âm tiết và nPVI
    const e = smooth(rm.slice(first, last + 1), 3),
      mx = Math.max(...e);
    const pickPeaks = (minRatio, valleyRatio, minGapSec) => {
      const cands = [];
      for (let k = 1; k < e.length - 1; k++)
        if (e[k] > e[k - 1] && e[k] >= e[k + 1] && e[k] > minRatio * mx && e[k] > thr * 1.1)
          cands.push(k);
      const out = [];
      cands.forEach((k) => {
        if (!out.length) {
          out.push(k);
          return;
        }
        const p = out[out.length - 1],
          close = fr[first + k].t - fr[first + p].t < minGapSec;
        let valley = 1e9;
        for (let q = p; q <= k; q++) valley = Math.min(valley, e[q]);
        if (close || valley > valleyRatio * Math.min(e[p], e[k])) {
          if (e[k] > e[p]) out[out.length - 1] = k;
        } else out.push(k);
      });
      return out;
    };
    const keep = pickPeaks(0.25, 0.8, 0.1),
      keepSensitive = pickPeaks(0.11, 0.88, 0.07);
    const tn = keep.map((k) => fr[first + k].t),
      tnSensitive = keepSensitive.map((k) => fr[first + k].t),
      iv = [];
    for (let k = 1; k < tn.length; k++) iv.push(tn[k] - tn[k - 1]);
    let nPVI = 0;
    if (iv.length >= 4) {
      const s = [];
      for (let k = 0; k < iv.length - 1; k++)
        s.push(Math.abs(iv[k] - iv[k + 1]) / ((iv[k] + iv[k + 1]) / 2));
      nPVI = 100 * mean(s);
    }
    // dữ liệu chi tiết: thời gian chỉ tính các khung có tiếng nói (bỏ ngắt nghỉ)
    const actT = [],
      actR = [],
      actF = [];
    for (let i = first; i <= last; i++)
      if (act[i]) {
        actT.push(fr[i].t);
        actR.push(fr[i].rms);
        actF.push(fr[i].f0 > 60 && fr[i].f0 < 420 ? 12 * Math.log2(fr[i].f0 / 100) : null);
      }
    const pauseAt = [],
      gaps = [];
    {
      let cnt = 0,
        i = first;
      while (i <= last) {
        if (act[i]) {
          cnt++;
          i++;
          continue;
        }
        let j = i;
        while (j <= last && rm[j] <= thr) j++;
        const duration = fr[Math.min(j, last)].t - fr[i].t,
          at = actT.length ? cnt / actT.length : 0;
        if (duration >= 0.055) gaps.push({ at, duration });
        if (duration >= 0.25) pauseAt.push(at);
        i = j;
      }
    }
    const env = sm.map((v, k) => ({ t: fr[first + k].t, v: v / (Math.max(...sm) || 1) }));
    const pitchPts = vi.map((i, k) => ({ t: fr[i].t, st: st[k] }));
    return {
      dur,
      T0,
      T1,
      thr,
      pauses,
      pauseTotal,
      pauseAt,
      gaps,
      voiced,
      range,
      endDelta,
      peakFrac,
      nuclei: keep.length,
      elisionNuclei: keepSensitive.length,
      nucT: tn,
      nucTSensitive: tnSensitive,
      nPVI,
      rate: keep.length / dur,
      actT,
      actR,
      actF,
      env,
      pitchPts,
    };
  }
  // ---- chấm điểm 0..1 ----
  function intonation(an, expect) {
    if (!an || an.voiced < 10) return null;
    const dir = an.endDelta >= 1.2 ? "rise" : an.endDelta <= -1.2 ? "fall" : "flat";
    const d = dir === expect ? 1 : dir === "flat" ? 0.35 : 0;
    const r = an.range >= 7 ? 1 : an.range >= 4.5 ? 0.75 : an.range >= 2.5 ? 0.45 : 0.15;
    return 0.65 * d + 0.35 * r;
  }
  function wordStress(an, n, s) {
    if (!an || !Number.isFinite(an.peakFrac)) return null;
    const a = s / n,
      b = (s + 1) / n,
      p = an.peakFrac;
    return p >= a && p <= b ? 1 : p >= a - 0.12 && p <= b + 0.12 ? 0.5 : 0;
  }
  function sentStress(an, weights, key) {
    if (!an || !Number.isFinite(an.peakFrac)) return null;
    const tot = weights.reduce((x, y) => x + y, 0);
    let acc = 0,
      a = 0,
      b = 0;
    weights.forEach((w, i) => {
      if (i === key) {
        a = acc / tot;
        b = (acc + w) / tot;
      }
      acc += w;
    });
    const p = an.peakFrac,
      wA = key > 0 ? weights.slice(0, key - 1).reduce((x, y) => x + y, 0) / tot : 0,
      pad = 0.9 / tot;
    return p >= a && p <= b ? 1 : p >= a - pad && p <= b + pad ? 0.5 : 0;
  }
  function rhythm(an) {
    if (!an) return null;
    const ps = an.pauses === 0 ? 1 : an.pauses === 1 ? 0.7 : an.pauses === 2 ? 0.4 : 0.15;
    if (an.nuclei < 5) return 0.4 * ps + 0.2;
    const nv =
      an.nPVI >= 55 ? 1 : an.nPVI >= 45 ? 0.8 : an.nPVI >= 35 ? 0.55 : an.nPVI >= 25 ? 0.3 : 0.1;
    const rt = an.rate >= 3.5 && an.rate <= 6.5 ? 1 : an.rate >= 2.5 && an.rate <= 8 ? 0.6 : 0.3;
    let s = 0.5 * nv + 0.3 * ps + 0.2 * rt;
    if (an.nPVI < 30) s *= 0.75;
    return s;
  }
  function compare(ref, said, words, linkPairs = []) {
    if (!ref || !said || !words || words.length < 2) return null;
    const refWords = profile(ref, words),
      saidWords = profile(said, words);
    if (!refWords || !saidWords) return null;
    const zscore = (a) => {
      const valid = a.filter(Number.isFinite),
        m = mean(valid),
        s = sd(valid);
      return a.map((v) => (Number.isFinite(v) ? (v - m) / (s || 1) : null));
    };
    const similarity = (a, b, scale = 1.5) => {
      const pairs = a
        .map((v, i) => [v, b[i]])
        .filter(
          (x) => x[0] != null && x[1] != null && Number.isFinite(x[0]) && Number.isFinite(x[1]),
        );
      return pairs.length
        ? 100 * mean(pairs.map((x) => Math.exp(-Math.abs(x[0] - x[1]) / scale)))
        : null;
    };
    const energyRef = zscore(refWords.map((w) => Math.log(w.peak + 1e-5)));
    const energySaid = zscore(saidWords.map((w) => Math.log(w.peak + 1e-5)));
    const pitchRef = zscore(refWords.map((w) => w.stMax));
    const pitchSaid = zscore(saidWords.map((w) => w.stMax));
    const energy = similarity(energyRef, energySaid);
    const wordPitch = similarity(pitchRef, pitchSaid);
    const syllables =
      100 *
      mean(
        refWords.map((w, i) =>
          w.nuc === saidWords[i].nuc ? 1 : 1 / (1 + Math.abs(w.nuc - saidWords[i].nuc)),
        ),
      );
    const stress =
      energy != null && wordPitch != null
        ? 0.5 * energy + 0.35 * wordPitch + 0.15 * syllables
        : energy != null
          ? 0.75 * energy + 0.25 * syllables
          : wordPitch != null
            ? 0.7 * wordPitch + 0.3 * syllables
            : syllables;
    const contour = (an) => {
      const points = an.pitchPts
        .map((p) => ({ x: (p.t - an.T0) / an.dur, y: p.st }))
        .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y));
      if (points.length < 8) return null;
      const values = Array.from({ length: 20 }, (_, i) => {
        const x = i / 19;
        let lo = points[0],
          hi = points[points.length - 1];
        for (let k = 1; k < points.length; k++)
          if (points[k].x >= x) {
            lo = points[k - 1];
            hi = points[k];
            break;
          }
        if (x < points[0].x || x > points[points.length - 1].x || hi.x - lo.x > 0.22) return null;
        const span = hi.x - lo.x;
        return span ? lo.y + ((hi.y - lo.y) * (x - lo.x)) / span : lo.y;
      });
      const z = zscore(values);
      return z;
    };
    const a = contour(ref),
      b = contour(said);
    let intonation = null;
    if (a && b) {
      const pairs = a.map((v, i) => [v, b[i]]).filter((x) => x[0] != null && x[1] != null);
      if (pairs.length >= 8) {
        const ma = mean(pairs.map((x) => x[0])),
          mb = mean(pairs.map((x) => x[1]));
        const va = sd(pairs.map((x) => x[0])),
          vb = sd(pairs.map((x) => x[1]));
        const corr = va && vb ? mean(pairs.map((x) => (x[0] - ma) * (x[1] - mb))) / (va * vb) : 0;
        intonation = clamp((corr + 1) * 50, 0, 100);
      }
    }
    const pauses = (x, y) => {
      const aa = x.pauseAt || [],
        bb = y.pauseAt || [];
      if (!aa.length && !bb.length) return 100;
      if (!aa.length || !bb.length) return 0;
      const used = new Set();
      let matched = 0;
      aa.forEach((p) => {
        let best = -1,
          distance = 0.12;
        bb.forEach((q, i) => {
          const d = Math.abs(p - q);
          if (!used.has(i) && d <= distance) {
            best = i;
            distance = d;
          }
        });
        if (best >= 0) {
          used.add(best);
          matched++;
        }
      });
      return (100 * 2 * matched) / (aa.length + bb.length);
    };
    const pauseScore = pauses(ref, said);
    const tempo = 100 * Math.exp(-0.65 * Math.abs(Math.log((said.dur || 1) / (ref.dur || 1))));
    let linking = null;
    if (linkPairs.length) {
      const total = words.reduce((sum, w) => sum + w.syl, 0);
      const refGaps = ref.gaps || [],
        saidGaps = said.gaps || [],
        scores = [];
      linkPairs.forEach((index) => {
        const boundary = words.slice(0, index + 1).reduce((sum, w) => sum + w.syl, 0) / total;
        const gapAt = (gaps) => {
          let closest = null,
            distance = 0.08;
          gaps.forEach((g) => {
            const d = Math.abs(g.at - boundary);
            if (d <= distance) {
              closest = g;
              distance = d;
            }
          });
          return closest ? closest.duration : 0;
        };
        scores.push(100 * Math.exp(-Math.abs(gapAt(refGaps) - gapAt(saidGaps)) / 0.07));
      });
      linking = mean(scores);
    }
    const parts = [
      [stress, 0.28],
      [intonation, 0.22],
      [pauseScore, 0.15],
      [tempo, 0.1],
      [linking, 0.25],
    ].filter((x) => Number.isFinite(x[0]));
    if (!parts.length) return null;
    const prosody =
      parts.reduce((sum, x) => sum + x[0] * x[1], 0) / parts.reduce((sum, x) => sum + x[1], 0);
    return {
      stress: Math.round(stress),
      intonation: intonation == null ? null : Math.round(intonation),
      pauses: Math.round(pauseScore),
      tempo: Math.round(tempo),
      linking: linking == null ? null : Math.round(linking),
      prosody: Math.round(prosody),
    };
  }
  // chia thời gian nói cho từng từ theo số âm tiết
  function profile(an, words) {
    if (!an || !an.actT.length) return null;
    const N = an.actT.length,
      tot = words.reduce((s, x) => s + x.syl, 0);
    let acc = 0;
    return words.map((x) => {
      const i0 = Math.floor((N * acc) / tot);
      acc += x.syl;
      const i1 = Math.max(i0 + 1, Math.floor((N * acc) / tot));
      const r = an.actR.slice(i0, i1),
        f = an.actF.slice(i0, i1).filter((v) => v != null);
      const t0 = an.actT[i0],
        t1 = an.actT[Math.min(N - 1, i1 - 1)];
      return {
        w: x.w,
        syl: x.syl,
        t0,
        t1,
        rms: r.length ? mean(r) : 0,
        peak: r.length ? Math.max(...r) : 0,
        st: f.length ? mean(f) : null,
        stMax: f.length ? Math.max(...f) : null,
        nuc: an.nucT.filter((t) => t >= t0 && t <= t1).length,
      };
    });
  }
  // Đếm đỉnh âm tiết cục bộ trong khoảng thời gian [t0, t1] của một từ (nhạy với âm /ə/ nhẹ)
  function wordNuclei(an, t0, t1) {
    if (!an || !an.actT || !an.actT.length) return 0;
    const pad = 0.03,
      sub = [];
    for (let i = 0; i < an.actT.length; i++) {
      if (an.actT[i] >= t0 - pad && an.actT[i] <= t1 + pad) {
        sub.push({ t: an.actT[i], r: an.actR[i] });
      }
    }
    if (sub.length < 3) return an.nucTSensitive ? an.nucTSensitive.filter((t) => t >= t0 && t <= t1).length : 0;
    const sm = smooth(
        sub.map((x) => x.r),
        3,
      ),
      localMax = Math.max(...sm);
    if (!localMax) return 0;
    const cands = [];
    for (let k = 1; k < sm.length - 1; k++) {
      if (sm[k] > sm[k - 1] && sm[k] >= sm[k + 1] && sm[k] > 0.14 * localMax && sm[k] > (an.thr || 0.003) * 1.1) {
        cands.push(k);
      }
    }
    const out = [];
    cands.forEach((k) => {
      if (!out.length) {
        out.push(k);
        return;
      }
      const p = out[out.length - 1],
        close = sub[k].t - sub[p].t < 0.065;
      let valley = 1e9;
      for (let q = p; q <= k; q++) valley = Math.min(valley, sm[q]);
      if (close || valley > 0.86 * Math.min(sm[p], sm[k])) {
        if (sm[k] > sm[p]) out[out.length - 1] = k;
      } else out.push(k);
    });
    return out.length || (sm.some((v) => v > (an.thr || 0.003) * 1.1) ? 1 : 0);
  }
  // Kiểm tra có khoảng ngắt / sụt năng lượng tại ranh giới nối âm (frac trong [0..1])
  function linkBreak(an, frac) {
    if (!an || !an.actR || an.actR.length < 6) return false;
    if ((an.gaps || []).some((g) => g.duration >= 0.055 && Math.abs(g.at - frac) <= 0.11))
      return true;
    const N = an.actR.length,
      center = Math.round(clamp(frac, 0.05, 0.95) * (N - 1)),
      win = Math.max(4, Math.round(0.11 * N)),
      lo = Math.max(0, center - win),
      hi = Math.min(N - 1, center + win);
    if (hi - lo < 4) return false;
    let lIdx = lo,
      lPeak = -1,
      rIdx = hi,
      rPeak = -1;
    for (let i = lo; i <= center; i++) {
      if (an.actR[i] > lPeak) {
        lPeak = an.actR[i];
        lIdx = i;
      }
    }
    for (let i = center; i <= hi; i++) {
      if (an.actR[i] > rPeak) {
        rPeak = an.actR[i];
        rIdx = i;
      }
    }
    const minPeak = Math.min(lPeak, rPeak);
    if (minPeak <= 0 || rIdx - lIdx < 2) return false;
    let valley = 1e9,
      dipFrames = 0;
    const dipThr = Math.max((an.thr || 0.003) * 1.15, 0.22 * minPeak);
    for (let i = lIdx; i <= rIdx; i++) {
      const v = an.actR[i];
      if (v < valley) valley = v;
      if (v <= dipThr) dipFrames++;
    }
    return valley < 0.16 * minPeak || dipFrames >= 2;
  }
  const levelOf = (s) => (s >= 0.88 ? 5 : s >= 0.72 ? 4 : s >= 0.52 ? 3 : s >= 0.32 ? 2 : 1);
  return {
    rms,
    pitch,
    analyze,
    compare,
    profile,
    wordNuclei,
    linkBreak,
    intonation,
    wordStress,
    sentStress,
    rhythm,
    levelOf,
    mean,
  };
})();
if (typeof module !== "undefined") module.exports = Ana;
