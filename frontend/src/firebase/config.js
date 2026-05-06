import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInAnonymously, signOut } from "firebase/auth";
import { getFirestore, collection, doc, setDoc, getDoc, getDocs, deleteDoc, query, where, orderBy, serverTimestamp } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCi3e_enjSTzC0WCImqoHFlYpJZDH6DM1Y",
  authDomain: "mv-arol.firebaseapp.com",
  databaseURL: "https://mv-arol-default-rtdb.firebaseio.com",
  projectId: "mv-arol",
  storageBucket: "mv-arol.firebasestorage.app",
  messagingSenderId: "17411658539",
  appId: "1:17411658539:web:71a91d972f85077d5eab6e"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();

// Auth helpers
export const signInGoogle = () => signInWithPopup(auth, googleProvider);
export const signInEmail = (email, pass) => signInWithEmailAndPassword(auth, email, pass);
export const signUpEmail = (email, pass) => createUserWithEmailAndPassword(auth, email, pass);
export const signInAnon = () => signInAnonymously(auth);
export const logout = () => signOut(auth);

// Firestore helpers
export const saveDraft = async (userId, draftId, data) => {
  const ref = doc(db, "users", userId, "drafts", draftId);
  await setDoc(ref, { ...data, updatedAt: serverTimestamp() }, { merge: true });
  return draftId;
};

export const getDraft = async (userId, draftId) => {
  const ref = doc(db, "users", userId, "drafts", draftId);
  const snap = await getDoc(ref);
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const getAllDrafts = async (userId) => {
  const ref = collection(db, "users", userId, "drafts");
  const q = query(ref, orderBy("updatedAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const deleteDraft = async (userId, draftId) => {
  await deleteDoc(doc(db, "users", userId, "drafts", draftId));
};
