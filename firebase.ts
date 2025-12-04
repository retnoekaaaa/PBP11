import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
} from "firebase/auth";

import firebaseConfig from "./firebaseConfig";

// --------------------------------------------------
// Initialize Firebase App
// --------------------------------------------------
const app = initializeApp(firebaseConfig);

// --------------------------------------------------
// EXPORT INSTANCES (AUTH + FIRESTORE)
// --------------------------------------------------
export const auth = getAuth(app);
export const db = getFirestore(app);

// Firestore Collection Reference
export const messagesCollection = collection(db, "messages");

// --------------------------------------------------
// EXPORT FIREBASE HELPERS (NO STORAGE)
// --------------------------------------------------
export {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut
};
