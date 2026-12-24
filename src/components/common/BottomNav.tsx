import { useEffect, useState } from "react";
import Icon from "./Icon";

const ITEMS = [
  { section: "worship", icon: "menu_book", label: "예배 순서" },
  { section: "calendar", icon: "calendar_today", label: "캘린더" },
  { section: "team", icon: "groups", label: "마을 소개" },
  { section: "ad", icon: "campaign", label: "광고" },
];

function BottomNav({ sectionRefs }) {
  const onMoveToForm = (section) => {
    if (sectionRefs[section]?.current) {
      const element = sectionRefs[section].current;
      const offsetTop = element.getBoundingClientRect().top + window.scrollY - 60;

      window.scrollTo({ top: offsetTop, behavior: "smooth" });
    }
  };

  const [showNavbar, setShowNavbar] = useState(false);

  useEffect(() => {
    const handleShowNavbar = () => {
      if (window.scrollY > 50) {
        setShowNavbar(true);
      } else {
        setShowNavbar(false);
      }
    };

    window.addEventListener("scroll", handleShowNavbar);
    return () => {
      window.removeEventListener("scroll", handleShowNavbar);
    };
  }, []);

  return (
    <nav
      aria-label="주보 바로가기"
      className={`bottomNavbar fixed bottom-0 left-1/2 -translate-x-1/2 w-full z-40 bg-surface-container-lowest border-t border-outline-variant pb-[env(safe-area-inset-bottom)] transition-transform duration-surface-enter ease-state-change ${
        showNavbar ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <ul className="grid grid-cols-4">
        {ITEMS.map((item) => (
          <li key={item.section}>
            <button
              type="button"
              onClick={() => onMoveToForm(item.section)}
              className="w-full flex flex-col items-center justify-center gap-gutter-xs py-gutter-sm text-on-surface-variant hover:text-on-surface font-label text-label-sm transition-colors duration-state-change ease-state-change"
            >
              <Icon name={item.icon} className="text-title-md" />
              <span>{item.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default BottomNav;
