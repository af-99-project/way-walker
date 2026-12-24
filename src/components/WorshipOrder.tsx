import React, { useState, useEffect } from "react";
import { db } from "../firbase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import AOS from "aos";
import "aos/dist/aos.css";
import Icon from "./common/Icon";

type Props = {
  elementRef?: React.RefObject<HTMLElement>;
};

export function WorshipOrder({ elementRef }: Props) {
  const [worshipData, setWorshipData] = useState<any[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const q = query(collection(db, "worship_info"), orderBy("id"));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setWorshipData(data);
      } catch (error) {
        console.error("Error fetching data: ", error);
      }
    };

    fetchData();
    AOS.init();
  }, []);

  return (
    <section
      ref={elementRef}
      data-restyled
      className="px-page-margin py-section bg-surface border-b border-outline-variant"
    >
      <div className="flex flex-col gap-gutter-xl">
        <header className="flex flex-col items-center text-center gap-gutter-md">
          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container rounded-xs font-label text-label-sm">
            <Icon name="menu_book" className="text-label-sm" />
            예배 순서
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">주일 청년부 예배</h2>
          <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            오후 2:30 - 오후 4:00
          </p>
        </header>

        <div className="worshipItemWrapper relative">
          <div className="line absolute top-0 bottom-0 w-px bg-outline-variant" />

          <ul className="flex flex-col gap-gutter-md">
            {worshipData.map((item: any, index: number) => (
              <li key={index} className="worshipItems relative" data-aos="fade-up">
                <span className="dot absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-surface-container-lowest border-2 border-primary rounded-full z-10" />

                <article className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs transition-colors duration-state-change ease-state-change hover:border-outline">
                  <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>
                  <p
                    className="font-body text-body-md text-on-surface-variant"
                    dangerouslySetInnerHTML={{ __html: item.content }}
                  />
                </article>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
