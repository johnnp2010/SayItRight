// SayItRight – dấu giải thích ⓘ cho từng phần của app.
// File này chỉ THÊM nút "i" và khung chú thích; không đọc/ghi dữ liệu học,
// không đổi id/class/logic của app.js, test.js, pron.js, talk.js.
(() => {
  "use strict";
  const STORE = "sayitright:guide-seen";
  let seen = {};
  try {
    seen = JSON.parse(localStorage.getItem(STORE) || "{}") || {};
  } catch (e) {}
  const remember = (k) => {
    seen[k] = 1;
    try {
      localStorage.setItem(STORE, JSON.stringify(seen));
    } catch (e) {}
  };
  const $ = (id) => document.getElementById(id);

  // ---------- nội dung giải thích ----------
  const COLORS = [
    ["g", "Xanh: đọc tốt"],
    ["m", "Vàng: tạm được"],
    ["b", "Đỏ: cần luyện thêm"],
  ];
  const testInfo = () => {
    if ($("tstart"))
      return {
        title: "Bài test đầu vào",
        text: "16 câu ngắn (khoảng 6 phút) đo 6 tiêu chí theo thang 5 mức của Ma (2015).",
        list: [
          "Nguyên âm, phụ âm: dựa trên việc máy nhận ra đúng từ.",
          "Ngữ điệu, trọng âm từ, nhịp điệu, trọng âm câu: dựa trên cao độ và năng lượng giọng nói.",
          "Nên dùng tai nghe và ngồi nơi yên tĩnh. Phân tích âm thanh đầy đủ nhất trên Chrome/Edge máy tính.",
        ],
      };
    if ($("tmic"))
      return {
        title: "Làm từng phần của bài test",
        text: "Bấm “Nghe mẫu”, rồi bấm micro và đọc to. Bạn được thử lại tùy ý, điểm tốt nhất của câu được giữ lại.",
        list: [
          "Dòng 💡 cho biết cần chú ý điều gì (âm, trọng âm hay ngữ điệu).",
          "“Bỏ qua phần này” nếu máy không ghi được âm; tiêu chí đó sẽ chưa được tính.",
        ],
      };
    if (document.querySelector("#tbox .crit"))
      return {
        title: "Cách đọc kết quả test",
        text: "Điểm tổng là trung bình các tiêu chí đo được.",
        list: [
          "Mỗi tiêu chí có 5 mức; thanh 5 ô cho thấy bạn đang ở mức nào.",
          "▲ / ▼ là chênh lệch so với lần test trước.",
          "“Nên luyện tiếp” là 2 tiêu chí đang thấp nhất.",
          "Đây là ước lượng tự động, không thay thế đánh giá của giáo viên.",
        ],
      };
    return {
      title: "Bài test phát âm",
      text: "Đánh giá phát âm theo 6 tiêu chí: nguyên âm, phụ âm, ngữ điệu, trọng âm từ, nhịp điệu, trọng âm câu.",
    };
  };

  // Mỗi luật: sel = nơi gắn dấu i; h2 = (tuỳ chọn) chỉ gắn vào thẻ có tiêu đề khớp; out = đặt lệch ra mép ngoài
  const RULES = [
    {
      key: "goal",
      sel: ".goalrow",
      out: 1,
      info: {
        title: "Mục tiêu hôm nay",
        text: "Thanh này đầy dần theo số câu bạn đã luyện trong ngày (mục tiêu là 5 câu).",
        list: [
          "Con số 🔥 ở góc trên là chuỗi ngày học liên tiếp.",
          "Hoàn thành mục tiêu sẽ có dòng “Xong mục tiêu 🎯”.",
        ],
      },
    },
    {
      key: "practice",
      sel: "#v1>.card",
      info: {
        title: "Câu luyện đọc",
        text: "Đây là câu bạn cần đọc to. Chọn nhóm câu ở dải nút phía trên; nhóm “Từ yếu” gom các từ bạn hay đọc sai.",
        list: [
          "Chạm vào từng từ trong câu để nghe riêng từ đó.",
          "Dòng 💡 là mẹo phát âm cho câu này.",
          "“Nghe mẫu” đọc cả câu; nút bên cạnh đổi giữa tốc độ thường và chậm.",
        ],
      },
    },
    {
      key: "mic",
      sel: "#v1 .micwrap",
      out: 1,
      info: {
        title: "Micro và chấm điểm",
        text: "Bấm micro, đọc to câu trên. Bấm lại khi nói xong, hoặc im lặng vài giây để app tự chấm.",
        list: [
          "Thời gian chờ chỉnh ở menu tài khoản: “Chờ khi bạn ngừng nói”.",
          "Kết quả là vòng điểm 0–100; từng từ được gạch chân theo màu:",
          "@colors",
          "Cần Chrome/Edge và cho phép micro khi trình duyệt hỏi.",
        ],
      },
    },
    {
      key: "modes",
      sel: ".seg2",
      out: 1,
      info: {
        title: "Ba chế độ học",
        text: "Chọn Unit ở dải nút phía trên, rồi chọn cách học:",
        list: [
          "💬 Hội thoại: nghe, đóng vai và shadowing hội thoại trong sách.",
          "🔤 Pronunciation: các bài tập phát âm của Unit.",
          "🗣️ Nói tự do: luyện ngoài bài học, trò chuyện và thử thách bằng tiếng Anh.",
        ],
      },
    },
    {
      key: "voice",
      sel: ".vbox>summary",
      out: 1,
      info: {
        title: "Giọng đọc",
        text: "Chọn giọng nữ và giọng nam để máy đọc hội thoại.",
        list: [
          "Bật “Dùng giọng thu âm của sách” để nghe giọng thật (Unit 1–4).",
          "“Kiểm tra âm thanh” giúp tìm lỗi khi không nghe được tiếng.",
        ],
      },
    },
    {
      key: "ctrl",
      sel: "#dlgwrap .ctrl",
      out: 1,
      info: {
        title: "Nghe và shadowing cả bài",
        text: "Shadowing là nghe rồi nói theo từng lượt thoại. App so sánh chữ, nhấn, ngữ điệu và độ liền mạch với giọng mẫu.",
        list: [
          "“Nghe cả bài”: nghe toàn bộ hội thoại.",
          "Chọn vai bạn đóng; các vai còn lại máy đọc.",
          "Điểm nối âm so sánh khoảng ngắt ở chỗ cần nối với mẫu; điểm này đánh giá độ liền mạch, không nhận diện chính xác accent.",
          "“Đạt từ …”: câu được tính đạt khi điểm bằng hoặc hơn ngưỡng này; nối âm dưới 65 thì chưa thể đạt.",
          "Khi đang chạy có thể Tạm dừng, Nói xong, Bỏ qua câu hoặc Kết thúc.",
        ],
      },
    },
    {
      key: "lines",
      sel: "#dlgwrap .task",
      out: 1,
      info: {
        title: "Các câu hội thoại",
        text: "Mỗi dòng có nút nghe và nút đọc thử riêng, điểm hiện ngay bên cạnh.",
        list: ["@colors"],
      },
    },
    {
      key: "pron",
      sel: "#v3>#pron",
      out: 1,
      info: {
        title: "Bài tập Pronunciation",
        text: "Các bài tập phát âm của Unit đang chọn: đọc phần 💡 Remember!, nghe mẫu rồi đọc to để nhận điểm.",
        list: ["Từ được chấm sẽ gạch chân theo màu xanh, vàng, đỏ như ở phần luyện nói."],
      },
    },
    {
      key: "talk",
      sel: "#v3>#talk",
      out: 1,
      info: {
        title: "Nói tự do",
        text: "Luyện ngoài bài học: nhắn hoặc nói bằng tiếng Anh, app đọc lên và chấm cho bạn.",
        list: [
          "Chọn các tab nhỏ phía trên để đổi bài luyện (trò chuyện, Speed Challenge, phản biện…).",
          "Bạn có thể gõ rồi đọc to, hoặc nói thẳng.",
        ],
      },
    },
    { key: "test", sel: "#tbox>.card:first-of-type", info: testInfo },
    {
      key: "shadowhist",
      sel: "#v3 .card",
      h2: /^Lịch sử shadowing/,
      info: {
        title: "Lịch sử shadowing",
        text: "Lưu các lần shadowing gần nhất để bạn so sánh điểm giữa các lần.",
      },
    },
    {
      key: "shadowres",
      sel: "#v3 .card",
      h2: /^Kết quả shadowing/,
      info: {
        title: "Kết quả shadowing",
        text: "Điểm trung bình cả bài (thang 100) và số câu đạt ngưỡng điểm bạn đã chọn.",
      },
    },
    {
      key: "kpi",
      sel: "#v2 .card",
      h2: /^Tổng quan/,
      info: {
        title: "Tổng quan",
        text: "Năm số chính của bạn:",
        list: [
          "Ngày liên tiếp: chuỗi ngày học.",
          "Lượt đọc: số lần bạn đọc và được chấm.",
          "Câu đạt: số câu đạt điểm yêu cầu.",
          "Bài test và điểm trung bình các lần chấm.",
        ],
      },
    },
    {
      key: "heat",
      sel: "#v2 .card",
      h2: /^28 ngày/,
      info: {
        title: "28 ngày gần đây",
        text: "Mỗi ô là một ngày. Ô xanh là ngày bạn có học, ô có viền là hôm nay.",
      },
    },
    {
      key: "bars",
      sel: "#v2 .card",
      h2: /^Điểm trung bình/,
      info: {
        title: "Điểm trung bình 7 ngày",
        text: "Mỗi cột là điểm trung bình của một ngày; cột càng cao thì điểm càng cao.",
      },
    },
    {
      key: "uprog",
      sel: "#v2 .card",
      h2: /^Tiến độ/,
      info: {
        title: "Tiến độ bài học",
        text: "Phần trăm hoàn thành của từng Unit lớp 11. Con số này cũng hiện trên nút chọn Unit ở tab Lớp 11.",
      },
    },
    {
      key: "weak",
      sel: "#v2 .card",
      h2: /^Từ bạn hay đọc sai/,
      info: {
        title: "Từ bạn hay đọc sai",
        text: "Những từ hay bị chấm đỏ. Chọn nhóm “Từ yếu” ở tab Luyện nói để luyện riêng các từ này.",
      },
    },
    {
      key: "log",
      sel: "#v2 .card",
      h2: /^Nhật ký/,
      info: {
        title: "Nhật ký hoạt động",
        text: "25 hoạt động gần nhất: luyện nói, shadowing và bài test.",
      },
    },
    {
      key: "lasttest",
      sel: "#v2 .card",
      h2: /^Kết quả test/,
      info: {
        title: "Kết quả test gần nhất",
        text: "Điểm tổng và mức của 6 tiêu chí ở lần test mới nhất. Mở tab Test để xem chi tiết hoặc làm lại.",
      },
    },
  ];

  // ---------- khung chú thích dùng chung ----------
  const pop = document.createElement("div");
  pop.className = "gdpop";
  pop.hidden = true;
  pop.setAttribute("role", "dialog");
  pop.setAttribute("aria-live", "polite");
  pop.tabIndex = -1;
  let cur = null,
    curKey = "";
  function fill(info) {
    pop.textContent = "";
    const h = document.createElement("h3");
    h.textContent = info.title;
    pop.appendChild(h);
    if (info.text) {
      const p = document.createElement("p");
      p.textContent = info.text;
      pop.appendChild(p);
    }
    if (info.list && info.list.length) {
      const ul = document.createElement("ul");
      info.list.forEach((t) => {
        if (t === "@colors") {
          COLORS.forEach(([c, label]) => {
            const li = document.createElement("li");
            li.style.listStyle = "none";
            li.style.marginLeft = "-18px";
            const sw = document.createElement("span");
            sw.className = "sw " + c;
            li.appendChild(sw);
            li.appendChild(document.createTextNode(label));
            ul.appendChild(li);
          });
          return;
        }
        const li = document.createElement("li");
        li.textContent = t;
        ul.appendChild(li);
      });
      pop.appendChild(ul);
    }
    const x = document.createElement("button");
    x.type = "button";
    x.className = "gdx";
    x.textContent = "Đã hiểu";
    x.onclick = () => close(true);
    pop.appendChild(x);
  }
  function place() {
    if (!cur || !cur.isConnected) {
      close();
      return;
    }
    const r = cur.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) {
      close();
      return;
    }
    const w = Math.min(300, innerWidth - 24);
    pop.style.width = w + "px";
    const h = pop.offsetHeight;
    const left = Math.min(Math.max(12, r.right - w), innerWidth - w - 12);
    const below = r.bottom + 10 + h <= innerHeight - 76;
    const top = below ? r.bottom + 10 : Math.max(12, r.top - h - 10);
    pop.style.left = left + "px";
    pop.style.top = top + "px";
    pop.style.setProperty("--ox", Math.round(r.left + r.width / 2 - left) + "px");
    pop.dataset.side = below ? "b" : "t";
  }
  function open(btn, info) {
    if (cur) cur.setAttribute("aria-expanded", "false");
    cur = btn;
    curKey = btn.dataset.k;
    fill(info);
    pop.hidden = false;
    pop.style.animation = "none";
    void pop.offsetWidth;
    pop.style.animation = "";
    btn.setAttribute("aria-expanded", "true");
    place();
    remember(curKey);
    document
      .querySelectorAll('.gd[data-k="' + curKey + '"]')
      .forEach((b) => b.classList.remove("new"));
    try {
      pop.focus({ preventScroll: true });
    } catch (e) {}
  }
  function close(refocus) {
    if (pop.hidden) return;
    pop.hidden = true;
    if (cur) {
      cur.setAttribute("aria-expanded", "false");
      if (refocus && cur.isConnected)
        try {
          cur.focus({ preventScroll: true });
        } catch (e) {}
    }
    cur = null;
    curKey = "";
  }
  document.addEventListener("click", (e) => {
    if (!pop.hidden && !pop.contains(e.target) && !e.target.closest(".gd")) close();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") close(true);
  });
  addEventListener("resize", place);
  addEventListener(
    "scroll",
    () => {
      if (!pop.hidden) place();
    },
    { passive: true, capture: true },
  );
  // đổi tab/chế độ thì đóng khung chú thích
  document.addEventListener(
    "click",
    (e) => {
      if (e.target.closest(".tabs button,.seg2 button")) close();
    },
    true,
  );

  // ---------- gắn dấu i vào đúng vị trí (chạy lại khi app vẽ lại nội dung) ----------
  function inject(host, rule) {
    if (host.querySelector(':scope > .gd[data-k="' + rule.key + '"]')) return;
    const info = () => (typeof rule.info === "function" ? rule.info() : rule.info);
    const b = document.createElement("button");
    b.type = "button";
    b.dataset.k = rule.key;
    b.className = "gd" + (rule.out ? " out" : "") + (seen[rule.key] ? "" : " new");
    b.setAttribute("aria-expanded", "false");
    b.setAttribute("aria-label", "Giải thích: " + info().title);
    b.textContent = "i";
    b.onclick = (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (cur === b && !pop.hidden) close();
      else open(b, info());
    };
    host.appendChild(b);
  }
  function apply() {
    RULES.forEach((rule) => {
      document.querySelectorAll(rule.sel).forEach((el) => {
        if (rule.h2) {
          const h = el.querySelector("h2");
          if (!h || !rule.h2.test(h.textContent.trim())) return;
        }
        inject(el, rule);
      });
    });
  }
  let queued = false;
  const schedule = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      apply();
    });
  };
  function start() {
    document.body.appendChild(pop);
    apply();
    const main = document.querySelector("main");
    if (main)
      new MutationObserver((m) => {
        if (m.every((x) => x.target.classList && x.target.classList.contains("gd"))) return;
        schedule();
      }).observe(main, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
