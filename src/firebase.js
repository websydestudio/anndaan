import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey:            "AIzaSyCfBfY011R-8F_PyAO6DNcusuj_Mi1Z4bE",
  authDomain:        "anndaan-788e6.firebaseapp.com",
  projectId:         "anndaan-788e6",
  storageBucket:     "anndaan-788e6.firebasestorage.app",
  messagingSenderId: "1064946779580",
  appId:             "1:1064946779580:web:90bf05119f90aec91a57b9",
  measurementId:     "G-V56YHX6M55",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db   = getFirestore(app);
export default app;
