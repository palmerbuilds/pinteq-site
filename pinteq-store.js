import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getFirestore, doc, getDoc, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, "default");

// A quote is written once and never updated. Its Firestore id is the share id.
export async function saveQuote(docData) {
  const ref = await addDoc(collection(db, "quotes"), {
    schema: 1,
    doc: docData,
    createdAt: serverTimestamp(),
  });
  return ref.id;
}

export async function loadQuote(id) {
  const snap = await getDoc(doc(db, "quotes", id));
  return snap.exists() ? snap.data().doc : null;
}

export async function saveLead(lead) {
  await addDoc(collection(db, "leads"), {
    email: lead.email,
    company: lead.company || "",
    message: lead.message || "",
    source: "site",
    createdAt: serverTimestamp(),
  });
}

export async function saveChangeRequest(req) {
  await addDoc(collection(db, "change_requests"), {
    quoteId: req.quoteId,
    quoteNo: req.quoteNo || "",
    customer: req.customer || "",
    project: req.project || "",
    name: req.name,
    email: req.email,
    message: req.message,
    createdAt: serverTimestamp(),
  });
}

export async function saveAcceptance(a) {
  await addDoc(collection(db, "acceptances"), {
    quoteId: a.quoteId,
    quoteNo: a.quoteNo || "",
    customer: a.customer || "",
    project: a.project || "",
    total: Number(a.total) || 0,
    name: a.name,
    title: a.title || "",
    email: a.email,
    createdAt: serverTimestamp(),
  });
}
