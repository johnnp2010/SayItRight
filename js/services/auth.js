// Đăng nhập (Google/Facebook qua Firebase hoặc tài khoản trong máy) + đồng bộ dữ liệu học
const Auth = (() => {
  const cfg = window.FIREBASE_CONFIG;
  let fbAuth = null,
    db = null,
    cb = () => {},
    fbReady = false;
  const enabled = () => !!(cfg && cfg.apiKey && cfg.projectId);
  const CDN = "https://www.gstatic.com/firebasejs/10.12.2/";
  const load = (src, timeoutMs = 8000) =>
    new Promise((res, rej) => {
      const s = document.createElement("script");
      let settled = false;
      const tm = setTimeout(() => {
        if (settled) return;
        settled = true;
        rej(new Error("timeout " + src));
      }, timeoutMs);
      s.src = src;
      s.onload = () => {
        if (settled) return;
        settled = true;
        clearTimeout(tm);
        res();
      };
      s.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(tm);
        rej(new Error("load " + src));
      };
      document.head.appendChild(s);
    });
  const slug = (s) =>
    (s || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "ban";
  function localUser() {
    try {
      return JSON.parse(localStorage.getItem("noichuan:session") || "null");
    } catch (e) {
      return null;
    }
  }
  function toUser(u) {
    const p = (u.providerData && u.providerData[0] && u.providerData[0].providerId) || "";
    return {
      uid: u.uid,
      name: u.displayName || u.email || "Bạn",
      photo: u.photoURL || "",
      provider:
        p.indexOf("google") >= 0 ? "Google" : p.indexOf("facebook") >= 0 ? "Facebook" : "Firebase",
      cloud: true,
    };
  }
  async function init(onChange, onAuthError) {
    cb = onChange;
    if (enabled()) {
      try {
        await load(CDN + "firebase-app-compat.js");
        await load(CDN + "firebase-auth-compat.js");
        await load(CDN + "firebase-firestore-compat.js");
        firebase.initializeApp(cfg);
        fbAuth = firebase.auth();
        db = firebase.firestore();
        fbReady = true;
        fbAuth.getRedirectResult().catch((e) => {
          console.warn("Lỗi đăng nhập redirect:", e);
          if (onAuthError) onAuthError(e);
        });
        fbAuth.onAuthStateChanged((u) => {
          if (u) {
            localStorage.removeItem("noichuan:session");
            cb(toUser(u));
          } else cb(localUser());
        });
        return;
      } catch (e) {
        console.warn("Không tải được Firebase:", e);
      }
    }
    cb(localUser());
  }
  async function signIn(name) {
    if (!fbReady) throw Object.assign(new Error("no-firebase"), { code: "no-firebase" });
    const p =
      name === "google"
        ? new firebase.auth.GoogleAuthProvider()
        : new firebase.auth.FacebookAuthProvider();
    const standalone =
      !!(
        window.navigator.standalone ||
        (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
      );
    try {
      await fbAuth.signInWithPopup(p);
    } catch (e) {
      if (
        !standalone &&
        (e.code === "auth/popup-blocked" ||
          e.code === "auth/operation-not-supported-in-this-environment")
      ) {
        await fbAuth.signInWithRedirect(p);
      } else if (
        standalone &&
        (e.code === "auth/popup-blocked" ||
          e.code === "auth/operation-not-supported-in-this-environment")
      ) {
        throw Object.assign(new Error("standalone-auth-blocked"), {
          code: "standalone-auth-blocked",
        });
      } else throw e;
    }
  }
  async function unit5Debate(payload) {
    const reqHeaders = { "content-type": "application/json" };
    if (fbReady && fbAuth && fbAuth.currentUser) {
      const token = await fbAuth.currentUser.getIdToken();
      reqHeaders.authorization = "Bearer " + token;
    }
    const body = JSON.stringify(payload);
    let response;
    try {
      response = await fetch("/.netlify/functions/unit5Debate", {
        method: "POST",
        headers: reqHeaders,
        body,
      });
      if (response.status === 404) {
        response = await fetch("/api/unit5Debate", {
          method: "POST",
          headers: reqHeaders,
          body,
        });
      }
    } catch (e) {
      throw Object.assign(new Error("Không kết nối được máy chủ. Hãy kiểm tra mạng Internet."), {
        code: "network",
      });
    }
    let result;
    try {
      result = await response.json();
    } catch (e) {
      throw Object.assign(
        new Error(
          response.status === 404
            ? "Backend Mini-debate chưa được deploy trên máy chủ."
            : "Backend trả về dữ liệu không hợp lệ.",
        ),
        { code: response.status === 404 ? "function-not-found" : "invalid-response" },
      );
    }
    if (!response.ok)
      throw Object.assign(new Error((result && result.error) || "Không gọi được dịch vụ Gemini."), {
        code: (result && result.code) || "request-failed",
      });
    if (!result || typeof result.reply !== "string")
      throw Object.assign(new Error("Gemini trả về phản hồi không hợp lệ."), {
        code: "invalid-response",
      });
    return result.reply;
  }
  function signLocal(name) {
    name = (name || "").trim() || "Bạn";
    const u = { uid: "local-" + slug(name), name, photo: "", provider: "Trong máy", cloud: false };
    localStorage.setItem("noichuan:session", JSON.stringify(u));
    cb(u);
  }
  async function signOut() {
    localStorage.removeItem("noichuan:session");
    if (fbReady && fbAuth.currentUser) await fbAuth.signOut();
    else cb(null);
  }
  async function pull(u) {
    if (!u || !u.cloud || !db) return null;
    const d = await db.collection("users").doc(u.uid).get();
    return d.exists ? JSON.parse(d.data().json) : null;
  }
  function push(u, data) {
    if (!u || !u.cloud || !db) return;
    db.collection("users")
      .doc(u.uid)
      .set({ json: JSON.stringify(data), updatedAt: data.updatedAt || Date.now(), name: u.name })
      .catch((e) => console.warn("Không đồng bộ được:", e));
  }
  return {
    init,
    signIn,
    signLocal,
    signOut,
    pull,
    push,
    unit5Debate,
    enabled,
    ready: () => fbReady,
  };
})();
