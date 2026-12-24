import { ImageWithFallback } from "./figma/ImageWithFallback";
import React from "react";
import { usePrayerTopics } from "@/hook/usePrayerTopics";
import Icon from "./common/Icon";

export function PrayerRequest() {
  const { data: prayerTopics } = usePrayerTopics();

  return (
    <section
      data-restyled
      className="px-page-margin py-section bg-surface-container-low border-b border-outline-variant flex flex-col items-center text-center gap-gutter-xl"
    >
      <div className="flex flex-col items-center gap-gutter-sm">
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-tertiary-container text-on-tertiary-container rounded-xs font-label text-label-sm">
          <Icon name="favorite" className="text-label-sm" />
          기도요청
        </span>
        <h2 className="font-headline text-headline-lg text-on-surface">
          {prayerTopics?.title ?? "함께 기도합니다"}
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          {prayerTopics?.description ?? "여러분의 기도 제목을 나누어 주세요"}
        </p>
      </div>

      <div className="w-full flex flex-col gap-gutter-md">
        <div className="w-full overflow-hidden rounded-md border border-outline-variant">
          <ImageWithFallback
            src="https://images.unsplash.com/photo-1520187044487-b2efb58f0cba?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcmF5ZXIlMjBoYW5kc3xlbnwxfHx8fDE3Njg3MjU0NTJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
            alt="기도하는 손"
            className="w-full h-56 object-cover"
          />
        </div>

        {(prayerTopics?.blessingTitle || prayerTopics?.blessingContent) && (
          <div className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs text-left">
            {prayerTopics?.blessingTitle && (
              <p className="font-title text-title-md text-on-surface">
                {prayerTopics.blessingTitle}
              </p>
            )}
            {prayerTopics?.blessingContent && (
              <p className="font-body text-body-md text-on-surface-variant whitespace-pre-wrap">
                {prayerTopics.blessingContent}
              </p>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
