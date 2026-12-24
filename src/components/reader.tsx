import React, { useEffect, useState } from "react";
import { db, collection, getDocs } from "@/firbase";
import { query, orderBy } from "firebase/firestore";
import AOS from "aos";
import "aos/dist/aos.css";

export default function LeaderList() {
  const [list, setList] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const qSnapshot = await getDocs(
          query(collection(db, "member"), orderBy("id"))
        );
        const dataList = qSnapshot.docs.map((docSnap) => ({
          docId: docSnap.id,
          id: docSnap.data().id,
          name: docSnap.data().name,
        }));
        setList(dataList);
      } catch (error) {
        console.error("데이터 불러오기 오류:", error);
      }
    };

    fetchData();
    AOS.init();
  }, []);

  return (
    <section
      data-restyled
      className="Leader_Wrap px-page-margin py-gutter-xl bg-surface border-b border-outline-variant flex flex-col items-center gap-gutter-md"
    >
      <h3 className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-secondary-container text-on-secondary-container rounded-xs font-label text-label-sm">
        섬김이
      </h3>

      <ul className="w-full flex flex-wrap justify-center gap-gutter-sm">
        {list.map((item, idx) => (
          <li
            key={idx}
            data-aos="fade-up"
            className="inline-flex items-baseline gap-gutter-xs bg-surface-container-lowest border border-outline-variant rounded-full px-gutter-lg py-gutter-sm transition-colors duration-state-change ease-state-change hover:border-outline"
          >
            <span className="name font-title text-title-md text-on-surface">{item.name}</span>
            <span className="role font-label text-label-sm text-on-surface-variant">청년</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
