import React, { useEffect, useState, useRef } from "react";
import Calendar from "react-calendar";
import { db, collection, getDocs } from "../firbase";
import moment from "moment";
import "react-calendar/dist/Calendar.css";
import Icon from "./common/Icon";

type Props = {
  elementRef?: React.RefObject<HTMLElement>;
};

export function WeeklySchedule({ elementRef }: Props) {
  const [value, setValue] = useState(new Date());
  const [allEvents, setAllEvents] = useState([]);

  const fetchEvents = async () => {
    try {
      const snapshot = await getDocs(collection(db, "calendarEvents"));
      const eventData = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        date: docSnap.data().date,
        text: docSnap.data().text,
      }));
      setAllEvents(eventData);
    } catch (error) {
      console.error("이벤트 불러오기 오류:", error);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const selectedDateEvents = allEvents.filter(
    (event) => event.date === moment(value).format("YYYY-MM-DD")
  );

  return (
    <section
      ref={elementRef}
      data-restyled
      className="px-page-margin py-section bg-surface border-b border-outline-variant flex flex-col items-center gap-gutter-xl"
    >
      <div className="w-full">
        <div className="flex flex-col items-center text-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container rounded-xs font-label text-label-sm">
            <Icon name="calendar_today" className="text-label-sm" />
            일정
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">교회 일정</h2>
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            함께 모여 하나님을 예배하고 교제하는 시간
          </p>
          <div className="calendarWrap w-full mt-gutter-xl flex flex-col gap-gutter-md">
            <Calendar
              locale="ko-KR"
              calendarType="gregory"
              onChange={setValue}
              value={value}
              tileClassName={({ date, view }) => {
                if (view === "month") {
                  const formatted = moment(date).format("YYYY-MM-DD");
                  const hasEvent = allEvents.some((event) => event.date === formatted);
                  const day = date.getDay(); // 0 = 일요일, 6 = 토요일

                  if (hasEvent) {
                    return "calendar-has-event";
                  }

                  if (day === 0) return "calendar-sunday";
                  if (day === 6) return "calendar-saturday";
                  return "calendar-no-event";
                }
              }}
              formatDay={(locale, date) => moment(date).format("D")} // 일 제거 숫자만 보이게
            />
            <div className="scheduleData bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col items-center text-center gap-gutter-xs">
              <h3 className="font-title text-title-md text-on-surface tabular-nums">
                {moment(value).format("YYYY년 MM월 DD일")}
              </h3>

              {selectedDateEvents.length > 0 ? (
                <ul className="w-full list-none p-0 m-0 flex flex-col gap-gutter-xs">
                  {selectedDateEvents.map((event) => (
                    <li
                      key={event.id}
                      className="font-body text-body-md text-on-surface px-gutter-md py-gutter-sm border border-outline-variant rounded-sm bg-surface-container-low transition-colors duration-state-change ease-state-change hover:bg-surface-container"
                    >
                      {event.text}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="font-body text-body-md text-on-surface-variant">
                  일정이 없습니다. 주일 예배에서 만나요~!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
