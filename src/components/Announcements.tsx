import React, { useEffect, useState } from 'react';
import { db } from '@/firbase';
import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import AOS from "aos";
import "aos/dist/aos.css";
import Icon from "./common/Icon";

type Props = {
  elementRef?: React.RefObject<HTMLElement>;
};

export function Announcements({ elementRef }: Props) {
  const fallbackAnnouncements = [
    {
      category: '예배',
      title: '이번 주 수요예배',
      description: '수요예배가 오후 7시에 있습니다. 많은 참여 바랍니다.',
      date: '1월 22일',
    },
    {
      category: '행사',
      title: '새가족 환영회',
      description: '예배 후 2층 교육관에서 새가족 환영회가 진행됩니다.',
      date: '1월 19일',
    },
    {
      category: '모임',
      title: '청년부 성경공부',
      description: '매주 금요일 저녁 8시에 청년부 성경공부 모임이 있습니다.',
      date: '매주 금요일',
    },
    {
      category: '봉사',
      title: '애찬 준비',
      description: '다음 주일 애찬(점심식사)이 준비되어 있습니다.',
      date: '1월 26일',
    },
    {
      category: '교육',
      title: '구역예배 인도자 교육',
      description: '토요일 오전 10시에 구역예배 인도자 교육이 있습니다.',
      date: '1월 25일',
    },
  ];

  const [announcements, setAnnouncements] = useState(fallbackAnnouncements);

  useEffect(() => {
    const fetchAds = async () => {
      try {
        const q = query(collection(db, 'ads'), orderBy('id'));
        const snapshot = await getDocs(q);
        const dataList = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            category: '공지',
            title: data.title ?? '공지',
            description: data.content ?? '',
            date: '',
          };
        });

        if (dataList.length > 0) {
          setAnnouncements(dataList);
        }
      } catch (error) {
        console.error('Error fetching ads:', error);
      }
    };

    fetchAds();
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
          <Icon name="campaign" className="text-label-sm" />
          교회 소식
        </span>
        <h2 className="font-headline text-headline-lg text-on-surface">주요 공지사항</h2>
        <p className="font-body text-body-md text-on-surface-variant">
          이번 주에 함께할 소중한 시간들
        </p>
      </div>

      <div className="flex flex-col gap-gutter-md">
        {announcements.map((item, index) => (
          <article
            key={index}
            data-aos="fade-up"
            className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-sm transition-colors duration-state-change ease-state-change hover:border-outline"
          >
            <header className="flex items-center justify-between gap-gutter-sm">
              <span className="inline-flex items-center px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container rounded-xs font-label text-label-sm">
                {item.category}
              </span>
              {item.date && (
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {item.date}
                </span>
              )}
            </header>

            <h3 className="font-title text-title-md text-on-surface">{item.title}</h3>

            <p
              className="font-body text-body-md text-on-surface-variant text-balance"
              style={{ whiteSpace: "pre-wrap", wordBreak: "break-word" }}
            >
              {item.description}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
