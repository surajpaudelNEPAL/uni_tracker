import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBv1SVyMyXldP_sWZEG6XMK4jce4ekTrHI",
  authDomain: "unitracker-6fbf5.firebaseapp.com",
  projectId: "unitracker-6fbf5",
  storageBucket: "unitracker-6fbf5.firebasestorage.app",
  messagingSenderId: "880623389337",
  appId: "1:880623389337:web:3313903431b691f1a1c608",
  measurementId: "G-0RDJ6NHTPN"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
// We add calendar scope so we can access it later if we use Google Provider.
// Note: In Chrome extensions, we might need a different flow for calendar scopes, 
// but we set it up here as the default.
googleProvider.addScope('https://www.googleapis.com/auth/calendar.events');

export default app;
