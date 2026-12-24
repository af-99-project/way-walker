import { db, collection, getDocs } from "@/firbase";
import { query, orderBy } from "firebase/firestore";

/** =========================
 *  Date Utils (Sunday-based)
 *  IntroAdmin 과 같은 규칙입니다.
 *  ========================= */

// YYYY-MM-DD → local Date (UTC 파싱 이슈 방지)
export const toLocalDate = (yyyyMMdd: string) => {
  const [y, m, d] = yyyyMMdd.split("-").map(Number);
  return new Date(y, m - 1, d);
};

// Date → YYYY-MM-DD
export const toYMD = (date: Date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// 입력 날짜를 그 주 "일요일"로 보정
export const normalizeToSunday = (yyyyMMdd: string) => {
  const date = toLocalDate(yyyyMMdd);
  date.setDate(date.getDate() - date.getDay());
  return toYMD(date);
};

// 이번 주 일요일 YYYY-MM-DD
export const getThisWeekSundayYMD = () => {
  const now = new Date();
  const sunday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  sunday.setDate(sunday.getDate() - sunday.getDay());
  return toYMD(sunday);
};

// 일요일 기준 주 단위 이동
export const shiftWeek = (yyyyMMdd: string, weeks: number) => {
  const date = toLocalDate(yyyyMMdd);
  date.setDate(date.getDate() + weeks * 7);
  return toYMD(date);
};

// "12-27" 같은 짧은 표기
export const toShortLabel = (yyyyMMdd: string) => yyyyMMdd.slice(5);

// 그 해의 모든 주일(일요일) YYYY-MM-DD 목록
export const getSundaysOfYear = (year: number) => {
  const date = new Date(year, 0, 1);
  date.setDate(date.getDate() + ((7 - date.getDay()) % 7)); // 첫 일요일로
  const list: string[] = [];
  while (date.getFullYear() === year) {
    list.push(toYMD(date));
    date.setDate(date.getDate() + 7);
  }
  return list;
};

// "14:00" → 그 날짜의 Date. 브라우저 로컬 시간대 기준입니다.
export const atTime = (yyyyMMdd: string, hhmm: string) => {
  const date = toLocalDate(yyyyMMdd);
  const [h, m] = hhmm.split(":").map(Number);
  date.setHours(h, m, 0, 0);
  return date;
};

export const formatWindow = (from?: Date, until?: Date) => {
  if (!from || !until) return "";
  const hhmm = (d: Date) => `${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  return `${hhmm(from)} ~ ${hhmm(until)}`;
};

/** =========================
 *  위치
 *  ========================= */

// 교회 좌표. components/common/NaverMap.tsx 의 마커와 같은 값입니다.
export const CHURCH = { lat: 37.285376133312, lng: 126.86157093699 };

// 중심 + 반경(m) → 위경도 사각형.
// 보안 규칙에 삼각함수가 없어 원이 아니라 사각형으로 비교합니다.
export const toBounds = (lat: number, lng: number, meters: number) => {
  const latDelta = meters / 111320;
  const lngDelta = meters / (111320 * Math.cos((lat * Math.PI) / 180));
  return {
    minLat: lat - latDelta,
    maxLat: lat + latDelta,
    minLng: lng - lngDelta,
    maxLng: lng + lngDelta,
  };
};

// 브라우저 위치. 실패 사유를 한국어로 돌려줍니다.
export const getPosition = () =>
  new Promise<{ lat: number; lng: number }>((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("이 브라우저는 위치를 지원하지 않습니다."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (error) => {
        const messages = {
          1: "위치 권한이 거부되었습니다. 브라우저 설정에서 허용해 주세요.",
          2: "위치를 확인할 수 없습니다. 잠시 후 다시 시도해 주세요.",
          3: "위치 확인이 너무 오래 걸립니다. 다시 시도해 주세요.",
        };
        reject(new Error(messages[error.code] || "위치를 가져오지 못했습니다."));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  });

/** =========================
 *  명단
 *  ========================= */

export type Village = {
  docId: string;
  villageName: string;
  names: string[];
};

// "김동혁, 김재후, 임미준" → ["김동혁", "김재후", "임미준"]
export const splitNames = (text: string) =>
  (text || "")
    .split(",")
    .map((name) => name.trim())
    .filter(Boolean);

// 명단은 마을(team)에서 만듭니다. 촌장 + 마을원.
export const fetchVillages = async (): Promise<Village[]> => {
  const qSnapshot = await getDocs(query(collection(db, "team"), orderBy("id")));
  return qSnapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    const names = [data.chief, ...splitNames(data.members)]
      .map((name: string) => (name || "").trim())
      .filter(Boolean);
    return {
      docId: docSnap.id,
      villageName: data.villageName,
      names: [...new Set<string>(names)],
    };
  });
};
