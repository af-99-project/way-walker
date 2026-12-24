import React, { useState, useEffect } from "react";
import { db, collection, getDocs } from "@/firbase";
import {
  fetchVillages,
  getThisWeekSundayYMD,
  shiftWeek,
  toShortLabel,
  Village,
} from "@/lib/attendance";
import "@/styles/Admin.css";

const RANGE_OPTIONS = [
  { label: "최근 8주", weeks: 8 },
  { label: "최근 12주", weeks: 12 },
  { label: "최근 26주", weeks: 26 },
  { label: "최근 52주", weeks: 52 },
];

type WeekRecord = { date: string; present: string[] };

const AttendanceStatsAdmin = () => {
  const [weeks, setWeeks] = useState(12);
  const [villages, setVillages] = useState<Village[]>([]);
  const [records, setRecords] = useState<WeekRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const thisSunday = getThisWeekSundayYMD();
        // 최근 주부터 과거로. weeks - 1 주 전까지.
        const dates = Array.from({ length: weeks }, (_, i) => shiftWeek(thisSunday, -i)).reverse();

        const [villageList, weekRecords] = await Promise.all([
          fetchVillages(),
          Promise.all(
            dates.map(async (date) => {
              const snapshot = await getDocs(collection(db, "attendance", date, "members"));
              return { date, present: snapshot.docs.map((docSnap) => docSnap.id) };
            })
          ),
        ]);

        setVillages(villageList);
        setRecords(weekRecords);
      } catch (error) {
        console.error("통계 불러오기 오류:", error);
        alert("출석 통계를 불러오는 데 실패했습니다.");
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [weeks]);

  const totalCount = villages.reduce((sum, village) => sum + village.names.length, 0);
  const maxPresent = Math.max(1, ...records.map((record) => record.present.length));
  const recordedWeeks = records.filter((record) => record.present.length > 0);

  // 마을별 출석률 = (마을원 출석 연인원) / (마을원 수 × 기록이 있는 주)
  const villageStats = villages.map((village) => {
    const sum = recordedWeeks.reduce(
      (acc, record) => acc + village.names.filter((name) => record.present.includes(name)).length,
      0
    );
    const denominator = village.names.length * recordedWeeks.length;
    return {
      ...village,
      sum,
      rate: denominator ? Math.round((sum / denominator) * 100) : 0,
    };
  });

  // 개인별 출석 횟수 · 최근 출석 주
  const personStats = villages
    .flatMap((village) =>
      village.names.map((name) => {
        const attended = recordedWeeks.filter((record) => record.present.includes(name));
        const last = attended.length ? attended[attended.length - 1].date : "";
        return {
          name,
          villageName: village.villageName,
          count: attended.length,
          rate: recordedWeeks.length
            ? Math.round((attended.length / recordedWeeks.length) * 100)
            : 0,
          last,
        };
      })
    )
    .sort((a, b) => a.count - b.count || a.name.localeCompare(b.name, "ko"));

  if (loading) return <p>Loading...</p>;

  return (
    <div className="admin-container">
      <div className="admin-content">
        <h2 className="admin-title">출석 통계</h2>

        <div className="form-section">
          <h3 className="form-title">기간</h3>
          <div className="button-group">
            {RANGE_OPTIONS.map((option) => (
              <button
                key={option.weeks}
                onClick={() => setWeeks(option.weeks)}
                className={weeks === option.weeks ? "primary-button" : "secondary-button"}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="attendance-summary">
            기록이 있는 주 {recordedWeeks.length}주 · 전체 명단 {totalCount}명
          </p>
        </div>

        {recordedWeeks.length === 0 ? (
          <div className="list-section">
            <p className="text-center text-gray-500 py-8">
              아직 저장된 출석이 없습니다. 「출석 체크」 탭에서 먼저 기록하세요.
            </p>
          </div>
        ) : (
          <>
            <div className="list-section">
              <h3 className="list-title">주별 출석 인원</h3>
              <div className="stats-bars">
                {records.map((record) => (
                  <div key={record.date} className="stats-bar-col" title={record.date}>
                    <span className="stats-bar-value">{record.present.length || ""}</span>
                    <div
                      className="stats-bar"
                      style={{
                        height: `${(record.present.length / maxPresent) * 100}%`,
                      }}
                    />
                    <span className="stats-bar-label">{toShortLabel(record.date)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="list-section">
              <h3 className="list-title">마을별 출석률</h3>
              {villageStats.map((village) => (
                <div key={village.docId} className="stats-row">
                  <span className="stats-row-name">{village.villageName}</span>
                  <span className="stats-row-track">
                    <span className="stats-row-fill" style={{ width: `${village.rate}%` }} />
                  </span>
                  <span className="stats-row-value">
                    {village.rate}% <span className="attendance-count">({village.names.length}명)</span>
                  </span>
                </div>
              ))}
            </div>

            <div className="list-section">
              <h3 className="list-title">개인별 출석</h3>
              <p className="attendance-summary">
                연락·심방 대상을 찾기 위한 자료입니다. 인사·평가 근거가 아닙니다. 출석이 적은
                순서로 정렬했습니다.
              </p>
              <div className="stats-table-wrap">
                <table className="stats-table">
                  <thead>
                    <tr>
                      <th>이름</th>
                      <th className="col-village">마을</th>
                      <th>출석</th>
                      <th>출석률</th>
                      <th>최근 출석</th>
                    </tr>
                  </thead>
                  <tbody>
                    {personStats.map((person) => (
                      <tr key={`${person.villageName}-${person.name}`}>
                        <td>{person.name}</td>
                        <td className="col-village">{person.villageName}</td>
                        <td>
                          {person.count}/{recordedWeeks.length}
                        </td>
                        <td>{person.rate}%</td>
                        <td>{person.last ? toShortLabel(person.last) : "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AttendanceStatsAdmin;
