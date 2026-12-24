/**
 * 로컬 테스트용 데이터를 에뮬레이터에 넣습니다. 운영 Firestore 는 건드리지 않습니다.
 *
 *   터미널 A:  yarn emulators
 *   터미널 B:  yarn seed
 *   터미널 C:  yarn dev:local      → http://localhost:5173
 *
 * 넣는 것
 *  - team 5개 (마을·촌장·마을원)
 *  - 이번 주 일요일 주보 문서. 열린 시간은 "지금부터 ±3시간" 이라 바로 테스트됩니다.
 *  - 위치 범위는 한반도 전체. 집에서 눌러도 통과하게 넓혀 둔 것입니다.
 */

import { initializeApp } from "firebase/app";
import { getFirestore, connectFirestoreEmulator, doc, setDoc } from "firebase/firestore";
import {
  getAuth,
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";

const PROJECT = "demo-waywalker";
const app = initializeApp({ projectId: PROJECT, apiKey: "fake-api-key" });
const db = getFirestore(app);
const auth = getAuth(app);
connectFirestoreEmulator(db, "127.0.0.1", 8080);
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

const ADMIN = { email: "admin@test.local", password: "test1234" };

// 이전 테스트가 남긴 선점·주보 기록을 지웁니다.
// 이게 없으면 두 번째 실행부터 "이미 다른 기기에서 쓰고 있습니다" 가 납니다.
const resetEmulator = async () => {
  const targets = [
    `http://127.0.0.1:8080/emulator/v1/projects/${PROJECT}/databases/(default)/documents`,
    `http://127.0.0.1:9099/emulator/v1/projects/${PROJECT}/accounts`,
  ];
  for (const url of targets) {
    const res = await fetch(url, { method: "DELETE" });
    if (!res.ok) throw new Error(`초기화 실패 (${res.status}) ${url}`);
  }
};

const toYMD = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

const thisSunday = () => {
  const now = new Date();
  const sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  sunday.setDate(sunday.getDate() - sunday.getDay());
  return toYMD(sunday);
};

const VILLAGES = [
  { id: 1, villageName: "가나 마을", chief: "김촌장", members: "이하나, 박두리, 최세별, 정네모" },
  { id: 2, villageName: "다라 마을", chief: "이촌장", members: "강다섯, 윤여섯, 임일곱" },
  { id: 3, villageName: "마바 마을", chief: "박촌장", members: "홍여덟, 서아홉, 문열" },
];

const run = async () => {
  await resetEmulator();

  try {
    await createUserWithEmailAndPassword(auth, ADMIN.email, ADMIN.password);
  } catch {
    await signInWithEmailAndPassword(auth, ADMIN.email, ADMIN.password);
  }

  for (const village of VILLAGES) {
    await setDoc(doc(db, "team", `t${village.id}`), village);
  }

  const date = thisSunday();
  await setDoc(doc(db, "attendance", date), {
    date,
    openFrom: new Date(Date.now() - 3 * 3600_000),
    openUntil: new Date(Date.now() + 3 * 3600_000),
  });

  // 집에서도 테스트되도록 한반도 전체를 덮는 범위입니다.
  // 운영에는 교회 반경 200m 가 들어가 있습니다.
  await setDoc(doc(db, "attendance_config", "geo"), {
    minLat: 33.0,
    maxLat: 39.0,
    minLng: 124.0,
    maxLng: 132.0,
  });

  console.log(`✅ 에뮬레이터 초기화 + 준비 완료
  마을 ${VILLAGES.length}개 / 명단 ${VILLAGES.reduce((n, v) => n + 1 + v.members.split(",").length, 0)}명
  주보 문서: ${date} (지금부터 ±3시간 열림)
  위치 범위: 한반도 전체 (집에서도 통과)
  관리자 계정: ${ADMIN.email} / ${ADMIN.password}

  이제  yarn dev:local  로 띄우세요.`);
  process.exit(0);
};

run().catch((error) => {
  console.error("\n시드 실패:", error.message);
  console.error("에뮬레이터가 켜져 있는지 확인하세요 (yarn emulators)\n");
  process.exit(1);
});
