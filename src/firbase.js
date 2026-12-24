import { initializeApp } from "firebase/app";
import { 
  connectFirestoreEmulator,
  getFirestore, 
  collection, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  updateDoc, 
  doc,
  writeBatch,
  query,      // 추가: query 가져오기
  where       // 추가: where 가져오기
} from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
import { connectAuthEmulator, getAuth } from "firebase/auth";

// 로컬 테스트용. `yarn dev:local` 로 띄우면 운영 Firestore 대신
// 에뮬레이터(firebase.json)에 붙습니다. 운영 데이터는 건드리지 않습니다.
const useEmulator = import.meta.env.VITE_USE_EMULATOR === "true";
const EMULATOR_PROJECT = "demo-waywalker";

// Firebase 설정
const firebaseConfig = {
  apiKey: import.meta.env.VITE_APP_APIKEY,
  authDomain: import.meta.env.VITE_APP_AUTHDOMAIN,
  // 에뮬레이터는 scripts/ 와 같은 프로젝트 ID 를 써야 같은 데이터를 봅니다.
  projectId: useEmulator ? EMULATOR_PROJECT : import.meta.env.VITE_APP_PROJECTID,
  storageBucket: import.meta.env.VITE_APP_STORAGEBUCKET,
  messagingSenderId: import.meta.env.VITE_APP_MESSAGINGSENDERID,
  appId: import.meta.env.VITE_APP_APPID,
  measurementId: import.meta.env.VITE_APP_MEASUREMENTID
};

// Firebase 초기화
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

if (useEmulator) {
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
  connectAuthEmulator(getAuth(app), "http://127.0.0.1:9099", { disableWarnings: true });
  console.info("[firbase] 에뮬레이터에 연결했습니다. 운영 데이터가 아닙니다.");
}

// 브라우저 환경에서만 Analytics 실행. 에뮬레이터 모드에서는 띄우지 않습니다.
let analytics;
if (typeof window !== "undefined" && !useEmulator) {
  analytics = getAnalytics(app);
}

export { db, collection, addDoc, getDocs, deleteDoc, updateDoc, doc, writeBatch, query, where };
