import React, { useEffect, useState } from "react";
import { db, doc } from "@/firbase";
import { getDoc, setDoc } from "firebase/firestore";
import { getAuth, signInAnonymously, onAuthStateChanged } from "firebase/auth";
import Icon from "./common/Icon";
import {
  fetchVillages,
  formatWindow,
  getPosition,
  getThisWeekSundayYMD,
  shiftWeek,
  toLocalDate,
  Village,
} from "@/lib/attendance";

// Firestore 컬렉션 이름은 관리자 화면과 공유하는 `attendance` 입니다.
// 화면에서만 "주보"로 부릅니다.

const STORAGE_KEY = "attendance.identity";
const RANGE_STEPS = [12, 26, 52];

type Identity = { name: string; village: string };

const readIdentity = (): Identity | null => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const formatSunday = (yyyyMMdd: string) => {
  const date = toLocalDate(yyyyMMdd);
  return `${date.getMonth() + 1}월 ${date.getDate()}일`;
};

const shortLabel = (yyyyMMdd: string) => {
  const date = toLocalDate(yyyyMMdd);
  return `${date.getMonth() + 1}/${date.getDate()}`;
};

export default function Bulletin() {
  const [uid, setUid] = useState("");
  const [authFailed, setAuthFailed] = useState(false);
  const thisSunday = getThisWeekSundayYMD();
  const [window_, setWindow] = useState<{ from: Date; until: Date } | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [showDone, setShowDone] = useState(false);
  const [villages, setVillages] = useState<Village[]>([]);
  const [identity, setIdentity] = useState<Identity | null>(readIdentity);
  const [pickedVillage, setPickedVillage] = useState("");
  const [pickedName, setPickedName] = useState("");
  const [weeks, setWeeks] = useState(RANGE_STEPS[0]);
  const [collected, setCollected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [boardLoading, setBoardLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  // 주보를 모으려면 계정이 있어야 합니다. 방문자는 익명으로 로그인합니다.
  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUid(user.uid);
      } else {
        signInAnonymously(auth).catch((error) => {
          // 버튼을 누를 때만 안내합니다.
          console.error("익명 로그인 오류:", error);
          setAuthFailed(true);
        });
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    const fetchBase = async () => {
      try {
        const [weekSnap, villageList] = await Promise.all([
          getDoc(doc(db, "attendance", thisSunday)),
          fetchVillages(),
        ]);
        if (weekSnap.exists()) {
          const data = weekSnap.data();
          if (data.openFrom && data.openUntil) {
            setWindow({ from: data.openFrom.toDate(), until: data.openUntil.toDate() });
          }
        }
        setVillages(villageList);
      } catch (error) {
        console.error("주보 정보 불러오기 오류:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchBase();
  }, []);

  // 최근 주부터 과거로. 내 기록만 주당 1개씩 읽습니다.
  const sundays = Array.from({ length: weeks }, (_, i) => shiftWeek(getThisWeekSundayYMD(), -i));

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const fetchBoard = async (name: string, dates: string[]) => {
    setBoardLoading(true);
    try {
      const results = await Promise.all(
        dates.map(async (date) => {
          const snapshot = await getDoc(doc(db, "attendance", date, "members", name));
          return snapshot.exists() ? date : "";
        })
      );
      setCollected(results.filter(Boolean));
    } catch (error) {
      console.error("수집판 불러오기 오류:", error);
    } finally {
      setBoardLoading(false);
    }
  };

  useEffect(() => {
    if (!identity) {
      setCollected([]);
      return;
    }
    fetchBoard(identity.name, sundays);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [identity, weeks]);

  // 지금 열려 있는지. 최종 판정은 보안 규칙이 서버 시각으로 다시 합니다.
  const isOpenNow = Boolean(window_ && now >= window_.from && now <= window_.until);

  // 이 기기에서 쓸 이름을 정합니다. 먼저 고른 기기가 그 이름의 주인이 됩니다.
  const handleClaim = async () => {
    if (!pickedVillage || !pickedName) {
      setMessage("마을과 이름을 모두 선택해 주세요.");
      return;
    }
    if (!uid) {
      setMessage(
        authFailed
          ? "주보 모으기를 준비하지 못했습니다. 관리자에게 알려 주세요."
          : "잠시 후 다시 시도해 주세요."
      );
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      const claimRef = doc(db, "attendance_claims", pickedName);
      const existing = await getDoc(claimRef);

      if (existing.exists()) {
        if (existing.data().uid !== uid) {
          setMessage(
            `${pickedName}님은 이미 다른 기기에서 쓰고 있습니다. 본인이 맞다면 관리자에게 해제를 요청해 주세요.`
          );
          return;
        }
      } else {
        await setDoc(claimRef, {
          uid,
          village: pickedVillage,
          claimedAt: new Date().toISOString(),
        });
      }

      const next = { name: pickedName, village: pickedVillage };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setIdentity(next);
    } catch (error) {
      console.error("이름 등록 오류:", error);
      setMessage("이름을 등록하지 못했습니다. 잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
    }
  };

  const handleCollect = async () => {
    if (!identity || !isOpenNow) return;
    if (!uid) {
      setMessage(
        authFailed
          ? "주보 모으기를 준비하지 못했습니다. 관리자에게 알려 주세요."
          : "잠시 후 다시 시도해 주세요."
      );
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      // 좌표는 서버 규칙이 교회 범위와 대조합니다. 범위 밖이면 permission-denied 가 납니다.
      const { lat, lng } = await getPosition();
      await setDoc(doc(db, "attendance", thisSunday, "members", identity.name), {
        name: identity.name,
        village: identity.village,
        uid,
        at: new Date().toISOString(),
        lat,
        lng,
      });
      setCollected((prev) => [...new Set([...prev, thisSunday])]);
      setShowDone(true);
    } catch (error) {
      console.error("주보 받기 오류:", error);
      if (error.code === "permission-denied") {
        setMessage("교회 근처에서만 모을 수 있습니다. 교회에서 다시 눌러 주세요.");
      } else {
        setMessage(error.message || "주보를 모으지 못했습니다. 잠시 후 다시 시도해 주세요.");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleReset = () => {
    // 기기에 저장한 이름만 지웁니다. 모은 주보는 그대로 남습니다.
    localStorage.removeItem(STORAGE_KEY);
    setIdentity(null);
    setPickedVillage("");
    setPickedName("");
    setMessage("");
  };

  if (loading) return null;

  const nameOptions = villages.find((v) => v.villageName === pickedVillage)?.names ?? [];
  const gotThisWeek = collected.includes(thisSunday);

  // 최근 주부터 연속으로 몇 주 모았는지.
  // 이번 주는 아직 안 끝났으니, 안 받았어도 연속이 끊기지 않습니다.
  let streak = 0;
  for (let i = 0; i < sundays.length; i += 1) {
    if (collected.includes(sundays[i])) {
      streak += 1;
    } else if (i === 0) {
      continue;
    } else {
      break;
    }
  }

  return (
    <section
      data-restyled
      className="px-page-margin py-section bg-surface-container-low border-b border-outline-variant flex flex-col items-center gap-gutter-xl"
    >
      <div className="flex flex-col items-center text-center gap-gutter-sm">
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container rounded-xs font-label text-label-sm">
          <Icon name="menu_book" className="text-label-sm" />
          주보 모으기
        </span>
        {/* 제목은 Paperlogy. 이름 같은 동적 데이터는 빈 글리프 위험이 있어
            Pretendard(font-title)로 따로 씁니다. */}
        <h2 className="font-headline text-headline-lg text-on-surface">내 주보</h2>
        {identity && (
          <p className="font-title text-title-md text-on-surface-variant">
            {identity.name} · {identity.village}
          </p>
        )}
      </div>

      {!identity ? (
        // 이 기기를 처음 쓰는 경우: 마을 → 이름을 한 번만 고르면 다음부터 기억합니다.
        <div className="w-full max-w-680px flex flex-col gap-gutter-md">
          <p className="font-body text-body-md text-on-surface-variant text-center">
            이름을 한 번만 고르면 이 기기에 기억됩니다.
          </p>

          <select
            value={pickedVillage}
            onChange={(e) => {
              setPickedVillage(e.target.value);
              setPickedName("");
            }}
            className="w-full px-gutter-lg py-gutter-md bg-surface-container-lowest border border-outline-variant rounded-md font-body text-body-lg text-on-surface"
          >
            <option value="">마을을 선택하세요</option>
            {villages.map((village) => (
              <option key={village.docId} value={village.villageName}>
                {village.villageName}
              </option>
            ))}
          </select>

          <select
            value={pickedName}
            onChange={(e) => setPickedName(e.target.value)}
            disabled={!pickedVillage}
            className="w-full px-gutter-lg py-gutter-md bg-surface-container-lowest border border-outline-variant rounded-md font-body text-body-lg text-on-surface disabled:opacity-50"
          >
            <option value="">이름을 선택하세요</option>
            {nameOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <button
            onClick={handleClaim}
            disabled={busy}
            className="w-full px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change disabled:opacity-50"
          >
            {busy ? "확인 중..." : "이 이름으로 시작하기"}
          </button>
        </div>
      ) : (
        <>
          {/* 모은 개수 · 연속 주 */}
          <div className="w-full max-w-680px flex justify-center gap-gutter-xl">
            <div className="flex flex-col items-center gap-gutter-xs">
              <span className="font-mono text-display-lg text-on-surface tabular-nums">
                {collected.length}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">
                모은 주보 (최근 {weeks}주)
              </span>
            </div>
            <div className="flex flex-col items-center gap-gutter-xs">
              <span className="font-mono text-display-lg text-on-surface tabular-nums">
                {streak}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">연속</span>
            </div>
          </div>

          {/* 이번 주 주보 */}
          {!isOpenNow && !gotThisWeek ? (
            <div className="w-full max-w-680px flex flex-col items-center gap-gutter-xs text-center">
              <p className="font-title text-title-md text-on-surface">
                지금은 주보를 모을 수 없습니다
              </p>
              <p className="font-body text-body-md text-on-surface-variant">
                {window_
                  ? `주일 ${formatWindow(window_.from, window_.until)} 에만 열립니다`
                  : "이번 주는 열리지 않습니다"}
              </p>
            </div>
          ) : gotThisWeek ? (
            <p className="inline-flex items-center gap-gutter-xs font-title text-title-lg text-on-surface">
              <Icon name="check_circle" className="text-title-lg" />
              {formatSunday(thisSunday)} 주보를 모았어요
            </p>
          ) : (
            <div className="w-full max-w-680px flex flex-col items-center gap-gutter-sm">
              <button
                onClick={handleCollect}
                disabled={busy}
                className="w-full px-gutter-lg py-gutter-lg bg-primary text-on-primary rounded-full font-label text-label-lg transition-colors duration-state-change ease-state-change disabled:opacity-50"
              >
                {busy ? "확인 중..." : `${formatSunday(thisSunday)} 주보 받기`}
              </button>
              <p className="font-body text-body-md text-on-surface-variant text-center">
                교회에서만 모을 수 있어요. 위치 확인을 허용해 주세요.
              </p>
            </div>
          )}

          {/* 수집판 */}
          <ul className="w-full max-w-680px grid grid-cols-4 gap-gutter-sm">
            {sundays.map((date) => {
              const got = collected.includes(date);
              return (
                <li
                  key={date}
                  className={`aspect-square flex flex-col items-center justify-center gap-gutter-xs rounded-md border transition-colors duration-state-change ease-state-change ${
                    got
                      ? "bg-primary-container border-outline text-on-primary-container"
                      : "bg-surface-container-lowest border-outline-variant border-dashed text-on-surface-variant"
                  }`}
                >
                  <Icon
                    name="menu_book"
                    className={`text-title-lg ${got ? "" : "opacity-20"}`}
                  />
                  <span className="font-mono text-mono-sm tabular-nums">{shortLabel(date)}</span>
                </li>
              );
            })}
          </ul>

          {boardLoading && (
            <p className="font-body text-body-md text-on-surface-variant">불러오는 중...</p>
          )}

          <div className="flex items-center gap-gutter-md">
            {RANGE_STEPS.map((step) => (
              <button
                key={step}
                onClick={() => setWeeks(step)}
                className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors duration-state-change ease-state-change ${
                  weeks === step
                    ? "bg-secondary-container text-on-secondary-container"
                    : "text-on-surface-variant"
                }`}
              >
                최근 {step}주
              </button>
            ))}
          </div>
        </>
      )}

      {message && (
        <p className="font-body text-body-md text-error text-center word-break">{message}</p>
      )}

      {identity && (
        <button
          onClick={handleReset}
          className="font-label text-label-sm text-on-surface-variant underline"
        >
          내가 아니에요 (이름 다시 고르기)
        </button>
      )}

      {showDone && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowDone(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/60 px-page-margin"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-680px flex flex-col items-center gap-gutter-md bg-surface-container-lowest rounded-lg p-gutter-xl text-center"
          >
            <Icon name="check_circle" className="text-display-lg text-primary" />
            <h3 className="font-headline text-headline-md text-on-surface">
              이번 주 주보를 모았어요!
            </h3>
            <p className="font-body text-body-lg text-on-surface-variant">
              다음 주 주보도 모아 주세요 🙂
            </p>
            <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              모은 주보 {collected.length}개 · 연속 {streak}주
            </p>
            <button
              onClick={() => setShowDone(false)}
              className="w-full px-gutter-lg py-gutter-md bg-primary text-on-primary rounded-full font-label text-label-lg"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
