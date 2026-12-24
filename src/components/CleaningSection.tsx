import React, { useEffect, useState } from "react";
import { db } from "@/firbase";
import { collection, getDocs } from "firebase/firestore";
import Icon from "./common/Icon";

type CleaningData = {
  thisMonth?: string;
  nextMonth?: string;
};

export function CleaningSection() {
  const [cleaningData, setCleaningData] = useState<CleaningData | null>(null);

  useEffect(() => {
    const fetchCleaningData = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "cleaning"));
        if (!querySnapshot.empty) {
          const docData = querySnapshot.docs[0].data() as CleaningData;
          setCleaningData(docData);
        }
      } catch (error) {
        console.error("청소 데이터 가져오기 오류:", error);
      }
    };

    fetchCleaningData();
  }, []);

  const fallbackData: CleaningData = {
    thisMonth: "이번 달 청소 섬김 일정이 준비 중입니다.",
    nextMonth: "다음 달 청소 섬김 일정이 준비 중입니다.",
  };

  const data = cleaningData ?? fallbackData;

  return (
    <section
      data-restyled
      className="px-page-margin py-section bg-surface border-b border-outline-variant flex flex-col gap-gutter-xl"
    >
      <div className="flex flex-col items-center text-center gap-gutter-sm">
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container rounded-xs font-label text-label-sm">
          <Icon name="cleaning_services" className="text-label-sm" />
          청소 섬김
        </span>
        <h2 className="font-headline text-headline-lg text-on-surface">정리 섬김 마을</h2>
        <p className="font-body text-body-md text-on-surface-variant">
          함께 섬기는 귀한 손길을 기억합니다
        </p>
      </div>

      <div className="flex flex-col gap-gutter-md">
        <article className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-xs">
          <h3 className="font-title text-title-lg text-on-surface">이번 달</h3>
          <p className="font-body text-body-md text-on-surface-variant whitespace-pre-wrap">
            {data.thisMonth}
          </p>
        </article>

        <article className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col items-center text-center gap-gutter-xs">
          <h3 className="font-title text-title-lg text-on-surface">다음 달</h3>
          <p className="font-body text-body-md text-on-surface-variant whitespace-pre-wrap">
            {data.nextMonth}
          </p>
        </article>
      </div>
    </section>
  );
}
