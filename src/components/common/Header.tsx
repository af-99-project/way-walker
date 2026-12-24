import React, { useEffect, useState } from "react";

function Header() {
  const [showBg, setShowBg] = useState(false);

  useEffect(() => {
    const handleShowBg = () => {
      if (window.scrollY > 50) {
        setShowBg(true);
      } else {
        setShowBg(false);
      }
    };

    window.addEventListener("scroll", handleShowBg);
    return () => {
      window.removeEventListener("scroll", handleShowBg);
    };
  }, []);

  return (
    <header
      id="header"
      className={`fixed top-0 left-0 right-0 z-50 pt-[env(safe-area-inset-top)] h-[calc(59px+env(safe-area-inset-top))] px-page-margin flex items-center justify-center transition-all duration-state-change ease-state-change ${
        showBg
          ? "opacity-100 bg-surface/80 backdrop-blur-xl shadow-sm"
          : "opacity-0 pointer-events-none bg-transparent"
      }`}
    >
      <h1 className="logo">
        <a href="#" aria-label="청년여호수아 홈">
          <img
            src="/img/logo.svg"
            alt="청년여호수아"
            width={128}
            height={32}
            className="block w-32 h-8"
          />
        </a>
      </h1>
    </header>
  );
}

export default Header;
