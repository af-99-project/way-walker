import React, { useEffect, useState } from "react";
import { db, collection, getDocs } from "@/firbase";
import { query, orderBy } from "firebase/firestore";
import AOS from "aos";
import "aos/dist/aos.css";

type Servant = {
  key: string;
  name: string;
  caption: string;
};

export default function LeaderList() {
  const [officers, setOfficers] = useState<Servant[]>([]);
  const [chiefs, setChiefs] = useState<Servant[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // 임원은 member, 촌장은 team 의 chief 필드에서 가져옵니다.
        const [memberSnapshot, teamSnapshot] = await Promise.all([
          getDocs(query(collection(db, "member"), orderBy("id"))),
          getDocs(query(collection(db, "team"), orderBy("id"))),
        ]);

        setOfficers(
          memberSnapshot.docs.map((docSnap) => ({
            key: docSnap.id,
            name: docSnap.data().name,
            caption: "청년",
          }))
        );

        setChiefs(
          teamSnapshot.docs
            .filter((docSnap) => docSnap.data().chief)
            .map((docSnap) => ({
              key: docSnap.id,
              name: docSnap.data().chief,
              caption: docSnap.data().villageName,
            }))
        );
      } catch (error) {
        console.error("데이터 불러오기 오류:", error);
      }
    };

    fetchData();
    AOS.init();
  }, []);

  const groups = [
    { title: "임원", list: officers },
    { title: "촌장", list: chiefs },
  ];

  return (
    <section
      data-restyled
      className="Leader_Wrap px-page-margin py-gutter-xl bg-surface border-b border-outline-variant flex flex-col items-center gap-gutter-lg"
    >
      <h3 className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-secondary-container text-on-secondary-container rounded-xs font-label text-label-sm">
        섬김이
      </h3>

      {groups.map((group) =>
        group.list.length === 0 ? null : (
          <div key={group.title} className="w-full flex flex-col items-center gap-gutter-md">
            <h4 className="font-title text-title-md text-on-surface-variant">{group.title}</h4>

            <ul className="w-full flex flex-wrap justify-center gap-gutter-sm">
              {group.list.map((item) => (
                <li
                  key={item.key}
                  data-aos="fade-up"
                  className="inline-flex items-baseline gap-gutter-xs bg-surface-container-lowest border border-outline-variant rounded-full px-gutter-lg py-gutter-sm transition-colors duration-state-change ease-state-change hover:border-outline"
                >
                  <span className="name font-title text-title-md text-on-surface">{item.name}</span>
                  <span className="role font-label text-label-sm text-on-surface-variant">
                    {item.caption}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )
      )}
    </section>
  );
}
