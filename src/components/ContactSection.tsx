import React from "react";
// NaverMap 은 키 발급 후 복귀용으로 남겨둡니다 (src/components/common/NaverMap.tsx)
import GoogleMapEmbed from "./common/GoogleMapEmbed";
import Icon from "./common/Icon";

export function ContactSection() {
  return (
    <section
      data-restyled
      className="px-page-margin py-section bg-surface-container-low flex flex-col gap-gutter-xl"
    >
      <div className="flex flex-col gap-gutter-xl">
        <div className="flex flex-col items-center text-center gap-gutter-sm">
          <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container rounded-xs font-label text-label-sm">
            <Icon name="location_on" className="text-label-sm" />
            오시는 길
          </span>
          <h2 className="font-headline text-headline-lg text-on-surface">찾아오시는 길</h2>
          <p className="font-body text-body-md text-on-surface-variant">상록수명륜교회 방문해 주세요</p>
        </div>

        <div className="flex flex-col gap-gutter-xl">
          <div className="relative h-56 bg-surface-container-lowest border border-outline-variant rounded-md overflow-hidden">
            <GoogleMapEmbed className="absolute inset-0 w-full h-full" />

            <button
              className="absolute bottom-gutter-md right-gutter-md inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm bg-surface-container-lowest text-on-surface border border-outline-variant rounded-sm font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-surface-container-low"
              onClick={() =>
                window.open(
                  "https://map.naver.com/p/entry/place/11829151?c=15.00,0,0,0,dh&placePath=/photo&fromPanelNum=1&additionalHeight=76&timestamp=202602071328&locale=ko&svcName=map_pcv5",
                  "_blank",
                  "noopener,noreferrer"
                )
              }
            >
              <Icon name="near_me" className="text-body-md text-primary" />
              <span>길찾기</span>
            </button>
          </div>

          {/* Contact Info */}
          <div className="flex flex-col gap-gutter-md">
            <div className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg">
              <h3 className="font-title text-title-lg text-on-surface border-b border-outline-variant pb-gutter-sm">연락처 정보</h3>

              <div className="flex flex-col gap-gutter-md">
                <div className="flex items-start gap-gutter-md">
                  <div className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-primary-container text-on-primary-container shrink-0">
                    <Icon name="location_on" className="text-title-md" />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface-variant">주소</span>
                    <p className="font-body text-body-md text-on-surface">경기 안산시 상록구 세류로 16</p>
                  </div>
                </div>

                <div className="flex items-start gap-gutter-md">
                  <div className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-primary-container text-on-primary-container shrink-0">
                    <Icon name="call" className="text-title-md" />
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-sm text-on-surface-variant">전화번호</span>
                    <p className="font-body text-body-md text-on-surface">대표: 031-419-0091</p>
                  </div>
                </div>

                {/* <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 mb-1">이메일</div>
                    <div className="text-gray-600">
                      grace@church.kr
                      <br />
                      info@gracechurch.kr
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <div className="font-medium text-gray-900 mb-1">사무실 운영시간</div>
                    <div className="text-gray-600">
                      평일: 오전 9시 - 오후 6시
                      <br />
                      토요일: 오전 9시 - 오후 1시
                      <br />
                      주일 및 공휴일 휴무
                    </div>
                  </div>
                </div> */}
              </div>
            </div>

            {/* Transportation */}
            <div className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-lg">
              <h4 className="font-title text-title-lg text-on-surface border-b border-outline-variant pb-gutter-sm">대중교통 이용</h4>
              <div className="flex flex-col gap-gutter-md">
                <div className="flex gap-gutter-sm">
                  <div className="h-fit shrink-0 px-gutter-sm py-gutter-xs bg-primary text-on-primary rounded-xs font-label text-label-sm">
                    지하철
                  </div>
                  <div className="flex-1 font-body text-body-md text-on-surface-variant">
                    4호선 상록수역 1번 출구로 나와 사리운동장행 101버스 환승
                  </div>
                </div>
                <div className="flex gap-gutter-sm">
                  <div className="h-fit shrink-0 px-gutter-sm py-gutter-xs bg-secondary text-on-secondary rounded-xs font-label text-label-sm">
                    버스
                  </div>
                  <div className="flex-1 font-body text-body-md text-on-surface-variant">
                    · 22 (본오교회 정거장 하차 후 본오1동주민센터방향으로 400m 도보/6분소요)
                    <br />
                    ​·​ 101 (이호초등학교 정거장 하차 후 후문방향으로 200m 도보/3분 소요)
                  </div>
                </div>
                <div className="flex gap-gutter-sm">
                  <div className="h-fit shrink-0 px-gutter-sm py-gutter-xs bg-tertiary text-on-tertiary rounded-xs font-label text-label-sm">
                    주차
                  </div>
                  <div className="flex-1 font-body text-body-md text-on-surface-variant">
                    교회 내에는 장애인 주차를 할 수 있습니다. 이외의 차량은 교회 주변으로 주민차량에
                    방해가 되지 않도록 주차해 주시고, 아래의 지도에 표기된 본오1동 주차장을
                    이용해주시기 바랍니다.{" "}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
