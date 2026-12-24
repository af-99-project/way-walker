import React, { useState, useEffect } from "react";
import { db, collection, getDocs, doc, deleteDoc, writeBatch } from "@/firbase";
import { getDoc, setDoc } from "firebase/firestore";
import {
  atTime,
  CHURCH,
  fetchVillages,
  formatWindow,
  getSundaysOfYear,
  getThisWeekSundayYMD,
  normalizeToSunday,
  shiftWeek,
  toBounds,
  Village,
} from "@/lib/attendance";
import "@/styles/Admin.css";

const AttendanceAdmin = () => {
  const [sunday, setSunday] = useState(getThisWeekSundayYMD());
  const [window_, setWindow] = useState<{ from: Date; until: Date } | null>(null);
  const [year, setYear] = useState(String(new Date().getFullYear() + 1));
  const [fromTime, setFromTime] = useState("14:00");
  const [untilTime, setUntilTime] = useState("16:00");
  const [lat, setLat] = useState(String(CHURCH.lat));
  const [lng, setLng] = useState(String(CHURCH.lng));
  const [radius, setRadius] = useState("200");
  const [villages, setVillages] = useState<Village[]>([]);
  const [present, setPresent] = useState<string[]>([]);
  const [claims, setClaims] = useState<Record<string, string>>({});
  const [rosterLoading, setRosterLoading] = useState(true);
  const [recordLoading, setRecordLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const fetchBase = async () => {
      try {
        const [villageList, claimSnapshot] = await Promise.all([
          fetchVillages(),
          getDocs(collection(db, "attendance_claims")),
        ]);
        setVillages(villageList);
        const claimMap: Record<string, string> = {};
        claimSnapshot.docs.forEach((docSnap) => {
          claimMap[docSnap.id] = docSnap.data().village || "";
        });
        setClaims(claimMap);
      } catch (error) {
        console.error("명단 불러오기 오류:", error);
        alert("명단을 불러오는 데 실패했습니다.");
      } finally {
        setRosterLoading(false);
      }
    };

    fetchBase();
  }, []);

  // 주가 바뀌면 그 주 출석 문서를 읽어옵니다.
  const fetchRecord = async (date: string) => {
    setRecordLoading(true);
    try {
      const [snapshot, weekSnap] = await Promise.all([
        getDocs(collection(db, "attendance", date, "members")),
        getDoc(doc(db, "attendance", date)),
      ]);
      setPresent(snapshot.docs.map((docSnap) => docSnap.id));
      const data = weekSnap.exists() ? weekSnap.data() : null;
      setWindow(
        data?.openFrom && data?.openUntil
          ? { from: data.openFrom.toDate(), until: data.openUntil.toDate() }
          : null
      );
    } catch (error) {
      console.error("출석 불러오기 오류:", error);
      alert("출석 기록을 불러오는 데 실패했습니다.");
    } finally {
      setRecordLoading(false);
    }
  };

  useEffect(() => {
    fetchRecord(sunday);
  }, [sunday]);

  const isPresent = (name: string) => present.includes(name);

  // 관리자 대리 체크 / 취소. 방문자는 취소할 수 없고 여기서만 됩니다.
  const toggle = async (name: string, village: string) => {
    setBusy(true);
    try {
      const ref = doc(db, "attendance", sunday, "members", name);
      if (isPresent(name)) {
        await deleteDoc(ref);
        setPresent((prev) => prev.filter((item) => item !== name));
      } else {
        // 관리자 대리 체크. 규칙이 좌표를 요구하므로 교회 좌표를 넣습니다.
        await setDoc(ref, {
          name,
          village,
          uid: "admin",
          at: new Date().toISOString(),
          lat: CHURCH.lat,
          lng: CHURCH.lng,
        });
        setPresent((prev) => [...prev, name]);
      }
    } catch (error) {
      console.error("출석 변경 오류:", error);
      alert(`출석 변경 중 오류 발생: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  // 한 해 주일을 한꺼번에 만듭니다. 이미 있는 주의 출석 기록은 건드리지 않습니다.
  const handleGenerateYear = async () => {
    const targetYear = Number(year);
    if (!targetYear || targetYear < 2000) {
      alert("연도를 확인하세요.");
      return;
    }
    const sundays = getSundaysOfYear(targetYear);
    if (
      !window.confirm(
        `${targetYear}년 주일 ${sundays.length}주를 ${fromTime}~${untilTime} 로 엽니다.\n` +
          "이미 만들어진 주는 시간만 바뀌고, 모은 기록은 그대로입니다."
      )
    ) {
      return;
    }
    setBusy(true);
    try {
      // 52주라 배치 1회로 충분합니다(배치 상한 500).
      const batch = writeBatch(db);
      sundays.forEach((date) => {
        batch.set(
          doc(db, "attendance", date),
          { date, openFrom: atTime(date, fromTime), openUntil: atTime(date, untilTime) },
          { merge: true }
        );
      });
      await batch.commit();
      alert(`${targetYear}년 ${sundays.length}주가 설정되었습니다!`);
      fetchRecord(sunday);
    } catch (error) {
      console.error("연간 생성 오류:", error);
      alert(`생성 중 오류 발생: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  // 특별예배 등으로 이 주만 시간을 바꾸거나 닫을 때.
  const handleSaveWeek = async (open: boolean) => {
    setBusy(true);
    try {
      await setDoc(
        doc(db, "attendance", sunday),
        open
          ? { date: sunday, openFrom: atTime(sunday, fromTime), openUntil: atTime(sunday, untilTime) }
          : { date: sunday, openFrom: null, openUntil: null },
        { merge: true }
      );
      setWindow(open ? { from: atTime(sunday, fromTime), until: atTime(sunday, untilTime) } : null);
    } catch (error) {
      console.error("주 설정 오류:", error);
      alert(`저장 중 오류 발생: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  // 교회 위치 범위. 규칙이 이 사각형과 좌표를 대조합니다.
  const handleSaveGeo = async () => {
    const centerLat = Number(lat);
    const centerLng = Number(lng);
    const meters = Number(radius);
    if (!centerLat || !centerLng || !meters) {
      alert("좌표와 반경을 확인하세요.");
      return;
    }
    if (!window.confirm(`교회 중심에서 ${meters}m 범위 안에서만 모을 수 있게 합니다.`)) return;
    setBusy(true);
    try {
      await setDoc(doc(db, "attendance_config", "geo"), toBounds(centerLat, centerLng, meters));
      alert("위치 범위가 저장되었습니다!");
    } catch (error) {
      console.error("위치 저장 오류:", error);
      alert(`저장 중 오류 발생: ${error.message}`);
    } finally {
      setBusy(false);
    }
  };

  // 기기를 바꾼 사람은 선점이 남아 있어 체크를 못 합니다. 여기서 풀어 줍니다.
  const handleReleaseClaim = async (name: string) => {
    if (!window.confirm(`${name}님의 기기 연결을 해제할까요? 다시 이름을 고를 수 있게 됩니다.`)) {
      return;
    }
    try {
      await deleteDoc(doc(db, "attendance_claims", name));
      setClaims((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    } catch (error) {
      console.error("연결 해제 오류:", error);
      alert(`연결 해제 중 오류 발생: ${error.message}`);
    }
  };

  const totalCount = villages.reduce((sum, village) => sum + village.names.length, 0);

  if (rosterLoading) return <p>Loading...</p>;

  return (
    <div className="admin-container">
      <div className="admin-content">
        <h2 className="admin-title">출석 체크</h2>

        <div className="form-section">
          <h3 className="form-title">주 선택</h3>
          <div className="attendance-week">
            <button
              onClick={() => setSunday(shiftWeek(sunday, -1))}
              className="secondary-button btn-sm"
            >
              이전 주
            </button>
            <input
              type="date"
              value={sunday}
              onChange={(e) => setSunday(normalizeToSunday(e.target.value))}
              className="input-field"
            />
            <button
              onClick={() => setSunday(shiftWeek(sunday, 1))}
              className="secondary-button btn-sm"
            >
              다음 주
            </button>
          </div>

          <p className="attendance-summary">
            {recordLoading ? "불러오는 중..." : `출석 ${present.length} / 전체 ${totalCount}명`}
          </p>

          <p className="attendance-summary">
            {window_
              ? `이 주는 ${formatWindow(window_.from, window_.until)} 에 열립니다.`
              : "이 주는 닫혀 있습니다. 공개 페이지에서 아무도 모을 수 없습니다."}
          </p>

          <div className="button-group">
            <button onClick={() => handleSaveWeek(true)} disabled={busy} className="primary-button">
              이 주만 {fromTime}~{untilTime} 로 열기
            </button>
            {window_ && (
              <button
                onClick={() => handleSaveWeek(false)}
                disabled={busy}
                className="secondary-button"
              >
                이 주 닫기
              </button>
            )}
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-title">연간 설정</h3>
          <p className="attendance-summary">
            한 해 주일을 한 번에 엽니다. 매주 따로 열 필요가 없습니다. 시각은 이 브라우저의
            시간대(한국이면 KST) 기준으로 저장됩니다.
          </p>
          <div className="attendance-week">
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="input-field"
              placeholder="연도"
            />
            <input
              type="time"
              value={fromTime}
              onChange={(e) => setFromTime(e.target.value)}
              className="input-field"
            />
            <input
              type="time"
              value={untilTime}
              onChange={(e) => setUntilTime(e.target.value)}
              className="input-field"
            />
          </div>
          <div className="button-group">
            <button onClick={handleGenerateYear} disabled={busy} className="primary-button">
              {busy ? "저장 중..." : `${year}년 주일 전체 열기`}
            </button>
          </div>
        </div>

        <div className="form-section">
          <h3 className="form-title">위치 범위</h3>
          <p className="attendance-summary">
            이 사각형 안에서만 주보를 모을 수 있습니다. 기본값은 지도에 찍힌 교회 좌표입니다.
            실내에서는 위치 오차가 커서 처음엔 넉넉히 잡고, 운영하면서 좁히는 쪽이 안전합니다.
          </p>
          <div className="attendance-week">
            <input
              value={lat}
              onChange={(e) => setLat(e.target.value)}
              className="input-field"
              placeholder="위도"
            />
            <input
              value={lng}
              onChange={(e) => setLng(e.target.value)}
              className="input-field"
              placeholder="경도"
            />
            <input
              value={radius}
              onChange={(e) => setRadius(e.target.value)}
              className="input-field"
              placeholder="반경(m)"
            />
          </div>
          <div className="button-group">
            <button onClick={handleSaveGeo} disabled={busy} className="primary-button">
              위치 범위 저장
            </button>
          </div>
        </div>

        <div className="list-section">
          <h3 className="list-title">명단</h3>
          <p className="attendance-summary">
            여기서 체크하면 본인 대신 출석을 넣거나 뺄 수 있습니다. 방문자는 취소하지 못합니다.
          </p>

          {villages.length === 0 ? (
            <p className="text-center text-gray-500 py-8">
              마을 정보가 없습니다. 「마을」 탭에서 먼저 등록하세요.
            </p>
          ) : (
            villages.map((village) => {
              const checkedCount = village.names.filter((name) => present.includes(name)).length;
              return (
                <div key={village.docId} className="attendance-village">
                  <div className="attendance-village-head">
                    <h4 className="village-title">
                      {village.villageName}
                      <span className="attendance-count">
                        {" "}
                        {checkedCount}/{village.names.length}
                      </span>
                    </h4>
                  </div>

                  <div className="attendance-grid">
                    {village.names.map((name) => (
                      <span key={`${village.docId}-${name}`} className="attendance-row">
                        <button
                          onClick={() => toggle(name, village.villageName)}
                          disabled={busy || recordLoading}
                          className={`attendance-chip ${isPresent(name) ? "checked" : ""}`}
                        >
                          {name}
                        </button>
                        {claims[name] && (
                          <button
                            onClick={() => handleReleaseClaim(name)}
                            className="attendance-release"
                            title="기기 연결 해제"
                          >
                            기기 해제
                          </button>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default AttendanceAdmin;
