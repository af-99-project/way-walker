import React, { useEffect, useState } from "react";
import { db, collection, getDocs } from "@/firbase";
import { query, orderBy } from "firebase/firestore";
import AOS from "aos";
import "aos/dist/aos.css";

export default function PrayerLead() {
  const [list, setList] = useState([]);

  useEffect(() => {
    const fetchPrayerSchedule = async () => {
      const qSnapshot = await getDocs(
        query(collection(db, "prayerSchedule"), orderBy("id"))
      );

      const today = new Date();
      today.setHours(0, 0, 0, 0); // 오늘 00:00 기준

      const data = qSnapshot.docs
        .map((doc) => doc.data())
        .filter((item) => {
          const date = new Date(item.prayerDate);
          return date >= today; // 오늘 이후만
        });

      setList(data);
    };

    fetchPrayerSchedule();
    AOS.init();
  }, []);

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return `${date.getMonth() + 1}월 ${String(date.getDate()).padStart(2, "0")}일`;
  };

  return (
    <section
      data-restyled
      className="prayerLeadWrap px-page-margin py-gutter-xl bg-surface-container-low border-b border-outline-variant flex flex-col items-center gap-gutter-md"
    >
      <h3 className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-secondary-container text-on-secondary-container rounded-xs font-label text-label-sm">
        대표기도
      </h3>

      <ul className="w-full flex flex-col gap-gutter-sm">
        {list.slice(0, 3).map((item, idx) => (
          <li
            key={idx}
            data-aos="fade-up"
            className="bg-surface-container-lowest border border-outline-variant rounded-md px-gutter-lg py-gutter-md flex items-baseline gap-gutter-sm transition-colors duration-state-change ease-state-change hover:border-outline"
          >
            <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums shrink-0">
              {formatDate(item.prayerDate)}
            </span>
            <span className="font-title text-title-md text-on-surface">
              {item.representative} 청년
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
