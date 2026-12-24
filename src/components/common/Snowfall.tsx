import { useMemo } from "react";

type Props = {
  /** 눈송이 개수. 모바일 부담을 생각해 기본값은 넉넉하지 않게 잡았습니다. */
  count?: number;
};

/**
 * 히어로 위에 눈을 내립니다.
 *
 * 바깥 span 이 아래로 떨어지고, 안쪽 i 가 좌우로 흔들려 자연스러운 궤적을 만듭니다.
 * transform 만 쓰므로 GPU 합성으로 처리되고, prefers-reduced-motion 에서는 숨깁니다.
 */
export default function Snowfall({ count = 45 }: Props) {
  // 한 번만 뽑아두고 리렌더에도 유지합니다.
  const flakes = useMemo(
    () =>
      Array.from({ length: count }, () => ({
        left: Math.random() * 100,
        size: 2 + Math.random() * 5,
        opacity: 0.35 + Math.random() * 0.5,
        fall: 9 + Math.random() * 11,
        delay: -Math.random() * 20,
        sway: 2.5 + Math.random() * 3,
        drift: 6 + Math.random() * 14,
        blur: Math.random() < 0.25 ? 1 : 0,
      })),
    [count]
  );

  return (
    <div className="snowfall" aria-hidden="true">
      {flakes.map((f, i) => (
        <span
          key={i}
          className="snow-flake"
          style={{
            left: `${f.left}%`,
            animationDuration: `${f.fall}s`,
            animationDelay: `${f.delay}s`,
          }}
        >
          <i
            style={{
              width: `${f.size}px`,
              height: `${f.size}px`,
              opacity: f.opacity,
              animationDuration: `${f.sway}s`,
              filter: f.blur ? `blur(${f.blur}px)` : undefined,
              ["--snow-drift" as string]: `${f.drift}px`,
            }}
          />
        </span>
      ))}
    </div>
  );
}
