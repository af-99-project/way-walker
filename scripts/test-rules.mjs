/**
 * firestore.rules 동작 테스트.
 *
 * 운영 Firestore 를 건드리지 않습니다. 에뮬레이터에만 붙습니다.
 *
 *   1) Java 설치 (한 번만):  brew install --cask temurin
 *   2) 터미널 A:  npx firebase emulators:start --only auth,firestore
 *   3) 터미널 B:  node scripts/test-rules.mjs
 */

import { initializeApp } from "firebase/app";
import {
  getFirestore,
  connectFirestoreEmulator,
  collection,
  doc,
  getDocs,
  setDoc,
  getDoc,
  deleteDoc,
} from "firebase/firestore";
import {
  getAuth,
  connectAuthEmulator,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

const PROJECT = "demo-waywalker";

// 에뮬레이터 데이터를 비웁니다. 앞선 실행이 남긴 문서 때문에
// create 가 거부되어 결과가 달라지는 것을 막습니다.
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

const app = initializeApp({ projectId: PROJECT, apiKey: "fake-api-key" });
const db = getFirestore(app);
const auth = getAuth(app);
connectFirestoreEmulator(db, "127.0.0.1", 8080);
connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });

let pass = 0;
let fail = 0;

const check = async (label, shouldAllow, run) => {
  let allowed = true;
  let detail = "";
  try {
    await run();
  } catch (error) {
    allowed = false;
    detail = error.code || error.message;
  }
  const ok = allowed === shouldAllow;
  if (ok) pass += 1;
  else fail += 1;
  const want = shouldAllow ? "허용" : "거부";
  const got = allowed ? "허용" : `거부(${detail})`;
  console.log(`${ok ? "  ✅" : "  ❌"} ${label} — 기대 ${want} / 실제 ${got}`);
};

const asAdmin = async () => {
  await signOut(auth).catch(() => {});
  try {
    await createUserWithEmailAndPassword(auth, "admin@test.local", "test1234");
  } catch {
    await signInWithEmailAndPassword(auth, "admin@test.local", "test1234");
  }
  return auth.currentUser.uid;
};

const asVisitor = async () => {
  await signOut(auth).catch(() => {});
  const cred = await signInAnonymously(auth);
  return cred.user.uid;
};

const THIS_SUNDAY = "2027-01-03";
const CHURCH = { lat: 37.285376133312, lng: 126.86157093699 };
const FAR = { lat: 37.5665, lng: 126.978 }; // 서울시청
const OPEN_NOW = { from: new Date(Date.now() - 3600_000), until: new Date(Date.now() + 3600_000) };
const CLOSED = { from: new Date(Date.now() - 7200_000), until: new Date(Date.now() - 3600_000) };

const run = async () => {
  await resetEmulator();

  console.log("\n── 관리자 (이메일/비밀번호) ──");
  await asAdmin();

  await check("관리자가 마을을 수정", true, () =>
    setDoc(doc(db, "team", "t1"), { villageName: "테스트 마을", chief: "홍길동", members: "김철수", id: 1 })
  );
  await check("관리자가 기도제목을 읽고 쓰기", true, async () => {
    await setDoc(doc(db, "prayer_requests", "p1"), {
      name: "테스트",
      prayer: "테스트 기도제목",
      anonymous: false,
      createdAt: new Date().toISOString(),
    });
    await getDoc(doc(db, "prayer_requests", "p1"));
  });
  await check("관리자가 위치 범위를 저장", true, () =>
    setDoc(doc(db, "attendance_config", "geo"), {
      minLat: CHURCH.lat - 0.0018,
      maxLat: CHURCH.lat + 0.0018,
      minLng: CHURCH.lng - 0.0023,
      maxLng: CHURCH.lng + 0.0023,
    })
  );
  await check("관리자가 주일 시간 창을 저장", true, () =>
    setDoc(doc(db, "attendance", THIS_SUNDAY), {
      date: THIS_SUNDAY,
      openFrom: OPEN_NOW.from,
      openUntil: OPEN_NOW.until,
    })
  );

  console.log("\n── 방문자 (익명) ──");
  const visitorUid = await asVisitor();

  await check("익명이 마을을 수정 (막혀야 함)", false, () =>
    setDoc(doc(db, "team", "t1"), { villageName: "해킹됨", chief: "x", members: "x", id: 1 })
  );
  await check("익명이 주일 시간 창을 수정 (막혀야 함)", false, () =>
    setDoc(doc(db, "attendance", THIS_SUNDAY), { date: THIS_SUNDAY })
  );
  await check("공개 데이터 읽기", true, () => getDoc(doc(db, "team", "t1")));
  await check("익명이 기도제목을 읽기 (막혀야 함)", false, () =>
    getDoc(doc(db, "prayer_requests", "p1")).then((snap) => {
      if (!snap.exists()) throw new Error("not-found");
    })
  );
  await check("익명이 위치 범위를 읽기 (막혀야 함)", false, () =>
    getDoc(doc(db, "attendance_config", "geo")).then((snap) => {
      if (!snap.exists()) throw new Error("not-found");
    })
  );

  await check("이름 선점", true, () =>
    setDoc(doc(db, "attendance_claims", "홍길동"), {
      uid: visitorUid,
      village: "테스트 마을",
      claimedAt: new Date().toISOString(),
    })
  );
  await check("남의 uid 로 선점 (막혀야 함)", false, () =>
    setDoc(doc(db, "attendance_claims", "김철수"), {
      uid: "someone-else",
      village: "테스트 마을",
      claimedAt: new Date().toISOString(),
    })
  );

  const collect = (name, where = CHURCH, uid = visitorUid) =>
    setDoc(doc(db, "attendance", THIS_SUNDAY, "members", name), {
      name,
      village: "테스트 마을",
      uid,
      at: new Date().toISOString(),
      lat: where.lat,
      lng: where.lng,
    });

  await check("교회에서 내 이름으로 주보 받기", true, () => collect("홍길동"));
  await check("교회 밖(서울시청) 좌표로 받기 (막혀야 함)", false, () =>
    collect("홍길동2", FAR)
  );
  await check("선점하지 않은 이름으로 받기 (막혀야 함)", false, () => collect("김철수"));
  await check("이미 받은 주보를 덮어쓰기 (막혀야 함)", false, () => collect("홍길동"));
  await check("내 주보를 삭제 (막혀야 함)", false, () =>
    deleteDoc(doc(db, "attendance", THIS_SUNDAY, "members", "홍길동"))
  );

  console.log("\n── 시간 창 밖 ──");
  await asAdmin();
  await setDoc(doc(db, "attendance", THIS_SUNDAY), {
    date: THIS_SUNDAY,
    openFrom: CLOSED.from,
    openUntil: CLOSED.until,
  });
  await asVisitor();
  await check("닫힌 시간에 선점", true, () =>
    setDoc(doc(db, "attendance_claims", "이영희"), {
      uid: auth.currentUser.uid,
      village: "테스트 마을",
      claimedAt: new Date().toISOString(),
    })
  );
  await check("닫힌 시간에 교회에서 받기 (막혀야 함)", false, () =>
    setDoc(doc(db, "attendance", THIS_SUNDAY, "members", "이영희"), {
      name: "이영희",
      village: "테스트 마을",
      uid: auth.currentUser.uid,
      at: new Date().toISOString(),
      lat: CHURCH.lat,
      lng: CHURCH.lng,
    })
  );

  console.log("\n── 통계 화면이 쓰는 경로 ──");
  await check("익명이 주보 전체 목록 조회 (막혀야 함)", false, () =>
    getDocs(collection(db, "attendance", THIS_SUNDAY, "members"))
  );
  await check("익명이 내 주보 1건 읽기", true, () =>
    getDoc(doc(db, "attendance", THIS_SUNDAY, "members", "홍길동"))
  );
  await asAdmin();
  await check("관리자가 주보 전체 목록 조회 (통계)", true, () =>
    getDocs(collection(db, "attendance", THIS_SUNDAY, "members"))
  );
  await check("관리자가 선점 목록 조회", true, () => getDocs(collection(db, "attendance_claims")));
  await check("관리자가 대리 체크 / 취소", true, async () => {
    const ref = doc(db, "attendance", THIS_SUNDAY, "members", "대리체크");
    await setDoc(ref, {
      name: "대리체크", village: "테스트 마을", uid: "admin",
      at: new Date().toISOString(), lat: CHURCH.lat, lng: CHURCH.lng,
    });
    await deleteDoc(ref);
  });

  console.log(`\n결과: 통과 ${pass} / 실패 ${fail}\n`);
  process.exit(fail ? 1 : 0);
};

run().catch((error) => {
  console.error("\n테스트를 실행하지 못했습니다:", error.message);
  console.error("에뮬레이터가 켜져 있는지 확인하세요 (npx firebase emulators:start --only auth,firestore)\n");
  process.exit(1);
});
