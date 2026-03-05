// src/firebase.js
// ─────────────────────────────────────────────────────────────
// STEP 1: Replace the values below with YOUR Firebase project config.
// Go to: Firebase Console → Project Settings → Your Apps → SDK setup
// ─────────────────────────────────────────────────────────────
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  const firebaseConfig = {
  apiKey: "AIzaSyCIH2peyGbVOqHADGoNCukjC_EJzxC6Ocs",
  authDomain: "get-yolked-b21c8.firebaseapp.com",
  projectId: "get-yolked-b21c8",
  storageBucket: "get-yolked-b21c8.firebasestorage.app",
  messagingSenderId: "535469303916",
  appId: "1:535469303916:web:306b8705a00e8c372d1049"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
