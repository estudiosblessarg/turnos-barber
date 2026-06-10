import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDG3T2HaoExAWVi5_Pm-cI3_48wc5aQNGk",
  authDomain: "turnos-barber-6572c.firebaseapp.com",
  projectId: "turnos-barber-6572c",
  storageBucket: "turnos-barber-6572c.firebasestorage.app",
  messagingSenderId: "672379175885",
  appId: "1:672379175885:web:94cd594b2411ac7c2e7a84"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);