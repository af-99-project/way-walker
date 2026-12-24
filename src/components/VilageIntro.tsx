import React, {useEffect, useState} from 'react';
import { db } from "../firbase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import AOS from "aos";
import Icon from "./common/Icon";

type Props = {
  elementRef?: React.RefObject<HTMLElement>;
};

const villages = [
  {
    name: '등그라 마을',
    members: '김동혁(김),1팀, 김재후, 임미준, 강대욱, 이가을, 이은교, 김다리',
    color: 'blue'
  },
  {
    name: '주흥 마을',
    members: '김주흥,정유아, 김입홍, 전승근, 최미사, 유인혜, 김다혜, 최승근',
    color: 'purple'
  },
  {
    name: '모두와 마을',
    members: '박연지,김나현, 명복을, 염느원, 박민경, 김다혜, 박지선, 정가을, 김다은(D6)',
    color: 'green'
  },
  {
    name: '체리로 6길 마을',
    members: '채희라,김다은(D5), 김준희, 송기완, 방정호, 유민서, 황새별',
    color: 'orange'
  },
  {
    name: '하지 마을',
    members: '이석이,이가람, 정은덕, 우수진, 배재홍',
    color: 'pink'
  }
];

export function VillageIntro({ elementRef }: Props) {
  const [teamInfoData, setTeamInfoData] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const q = query(collection(db, "team"), orderBy("id"));
        const querySnapshot = await getDocs(q);
        const data = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTeamInfoData(data);
        console.log('data',data );
        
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
      className="px-page-margin py-section bg-surface-container-low border-b border-outline-variant flex flex-col gap-gutter-xl"
    >
      <div className="flex flex-col items-center text-center gap-gutter-sm">
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container rounded-xs font-label text-label-sm">
          <Icon name="groups" className="text-label-sm" />
          마을
        </span>
        <h2 className="font-headline text-headline-lg text-on-surface">마을을 소개합니다</h2>
        <p className="font-body text-body-md text-on-surface-variant">
          함께 믿음으로 세워가는 우리의 공동체
        </p>
      </div>

      <div className="flex flex-col gap-gutter-md">
        {teamInfoData.map((village, index) => (
          <article
            key={index}
            data-aos="fade-up"
            className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-sm transition-colors duration-state-change ease-state-change hover:border-outline"
          >
            <span className="self-start inline-flex items-center px-gutter-sm py-gutter-xs bg-secondary-container text-on-secondary-container rounded-xs font-label text-label-sm">
              {village.villageName}
            </span>

            <p className="font-body text-body-md text-on-surface-variant leading-relaxed word-break">
              <span className="font-title text-title-md text-on-surface word-break">
                {village.chief}
                {", "}
              </span>
              <span>{village.members}</span>
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
