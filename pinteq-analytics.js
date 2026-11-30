import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig, "analytics");
const db = getFirestore(app, "default");
const sid = (() => {
  try {
    let s = sessionStorage.getItem("pinteq.sid");
    if (!s) {
      s = (crypto.randomUUID && crypto.randomUUID()) || Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem("pinteq.sid", s);
    }
    return s;
  } catch (_) {
    return "anon";
  }
})();
const path = location.pathname;
try {
  if (!sessionStorage.getItem("pv:" + path)) {
    sessionStorage.setItem("pv:" + path, "1");
    addDoc(collection(db, "pageviews"), { path, sid, at: serverTimestamp() }).catch(() => {});
  }
} catch (_) {}

window.addEventListener("error", (e) => {
  addDoc(collection(db, "client_errors"), {
    path,
    message: String(e.message || "").slice(0, 300),
    source: String(e.filename || "").slice(0, 200),
    line: Number(e.lineno) || 0,
    sid,
    at: serverTimestamp(),
  }).catch(() => {});
});
