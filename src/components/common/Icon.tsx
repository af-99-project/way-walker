type Props = {
  /** Material Symbols 아이콘 이름. index.html 의 icon_names 목록에 있어야 합니다. */
  name: string;
  className?: string;
};

/** Material Symbols 아이콘. 크기는 폰트 크기를 따르므로 text-* 로 조절합니다. */
export default function Icon({ name, className = "" }: Props) {
  return (
    <span className={`material-symbols-outlined ${className}`} aria-hidden="true">
      {name}
    </span>
  );
}
