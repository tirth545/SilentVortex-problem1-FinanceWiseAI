import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  "projectId": "studio-4451220807-39528",
  "appId": "1:311687538093:web:5db470869c8d57d8cfed24",
  "storageBucket": "studio-4451220807-39528.firebasestorage.app",
  "apiKey": "AIzaSyDWgtBU8-bK2KQa-4_z5prsh3tvktm6qP4",
  "authDomain": "studio-4451220807-39528.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "311687538093"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);

export { app, db };
