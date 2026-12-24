import React, { useEffect, useState } from "react";
import Icon from "./common/Icon";
import Snowfall from "./common/Snowfall";

function TopVisual() {
  const [scroll, setScroll] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScroll(true);
      } else {
        setScroll(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <div className="topVisual relative min-h-[540px] h-dvh flex flex-col items-center justify-center text-center px-page-margin py-section overflow-hidden">
      <img
        src="/img/main_bg.webp"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-inverse-surface/75" />

      <Snowfall />

      <div className="relative z-10 flex flex-col items-center gap-gutter-xl max-w-xs md:max-w-md mx-auto text-inverse-on-surface">
        <h2 className="font-label text-label-sm uppercase tracking-widest">Now and forevermore</h2>

        <strong className="font-display text-display-lg-mobile md:text-display-lg break-keep">
          여호와께서 너의 출입을
          <br />
          지금부터 영원까지
          <br />
          지키시리로다
        </strong>

        <div className="w-8 h-px bg-inverse-on-surface/50" />

        <span className="font-label text-label-lg">시편 121편 8절</span>
      </div>

      <a
        href="#worship"
        aria-label="예배 순서로 이동"
        className={`scroll-cue relative z-10 mt-10 flex flex-col items-center gap-gutter-sm text-inverse-on-surface/85 transition-all duration-state-change ease-state-change hover:text-inverse-on-surface ${
          scroll ? "opacity-0 invisible" : "opacity-100 visible"
        }`}
      >
        <span className="scroll-cue-track">
          <span className="scroll-cue-dot" />
        </span>
        <Icon name="keyboard_arrow_down" className="scroll-cue-arrow text-title-md" />
      </a>
    </div>
  );
}

export default TopVisual;
