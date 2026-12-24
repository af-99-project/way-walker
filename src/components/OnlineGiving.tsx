import React from 'react';
import { usePrayerTopics } from '@/hook/usePrayerTopics';
import Icon from './common/Icon';

export function OnlineGiving() {
  const { data: prayerTopics } = usePrayerTopics();

  const copyAccount = (account: string) => {
    navigator.clipboard.writeText(account);
    alert("계좌번호가 복사되었습니다.");
  };

  return (
    <section
      data-restyled
      className="px-page-margin py-section bg-surface border-b border-outline-variant flex flex-col gap-gutter-xl"
    >
      <div className="flex flex-col items-center text-center gap-gutter-sm">
        <span className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs bg-primary-container text-on-primary-container rounded-xs font-label text-label-sm">
          <Icon name="account_balance_wallet" className="text-label-sm" />
          온라인 헌금
        </span>
        <h2 className="font-headline text-headline-lg text-on-surface">헌금 안내</h2>
        <p className="font-body text-body-md text-on-surface-variant">
          온라인으로 편리하게 헌금하실 수 있습니다
        </p>
      </div>

      <article className="w-full bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col gap-gutter-md">
        <header className="flex items-start gap-gutter-md">
          <div className="inline-flex items-center justify-center w-9 h-9 rounded-sm bg-primary-container text-on-primary-container shrink-0">
            <Icon name="info" className="text-title-md" />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-title text-title-lg text-on-surface">계좌 정보</h3>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              아래 계좌로 헌금을 보내주실 수 있습니다
            </p>
          </div>
        </header>

        {prayerTopics?.account && (
          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs word-break">
            <span className="font-label text-label-sm text-on-surface-variant">
              온라인 계좌 정보
            </span>
            <p className="font-body text-body-md text-on-surface whitespace-pre-wrap">
              온라인 헌금 계좌 : {prayerTopics.account}
            </p>
            <button
              type="button"
              className="self-start font-label text-label-sm text-primary hover:underline"
              onClick={() => copyAccount(prayerTopics.account)}
            >
              계좌번호 복사
            </button>
          </div>
        )}

        {prayerTopics?.account2 && (
          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs word-break">
            <span className="font-label text-label-sm text-on-surface-variant">
              청년 교육후원 계좌 정보
            </span>
            <p className="font-body text-body-md text-on-surface whitespace-pre-wrap">
              청년 교육후원 계좌 : {prayerTopics.account2}
            </p>
            <button
              type="button"
              className="self-start font-label text-label-sm text-primary hover:underline"
              onClick={() => copyAccount(prayerTopics.account2)}
            >
              계좌번호 복사
            </button>
          </div>
        )}

        {!prayerTopics?.account && !prayerTopics?.account2 && (
          <div className="bg-surface-container-low border border-outline-variant rounded p-gutter-lg flex flex-col gap-gutter-xs word-break">
            <span className="font-label text-label-sm text-on-surface-variant">계좌 정보</span>
            <p className="font-body text-body-md text-on-surface">등록된 계좌 정보가 없습니다.</p>
          </div>
        )}

        <footer className="bg-primary-container/40 border border-outline-variant rounded p-gutter-md flex items-start gap-gutter-sm">
          <Icon name="lightbulb" className="text-body-md text-primary shrink-0 mt-0.5" />
          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            입금 시 입금자명에 헌금 종류를 함께 적어주시면 감사하겠습니다. (예: 홍길동-십일조,
            김은혜-감사)
          </p>
        </footer>
      </article>
    </section>
  );
}
