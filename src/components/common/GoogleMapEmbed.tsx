type Props = {
  className?: string;
};

/**
 * 구글 지도 임베드 (API 키 불필요).
 *
 * NAVER Maps 키 발급 전까지 쓰는 임시 지도입니다.
 * 키가 준비되면 ContactSection 에서 NaverMap 으로 되돌리면 됩니다.
 *
 * URL 은 `https://www.google.com/maps?q=<위도>,<경도>&hl=ko&z=16&output=embed` 가
 * 301 로 넘겨주는 최종 주소입니다. 원본 주소는 X-Frame-Options: SAMEORIGIN 을 달고
 * 있어서 리다이렉트에 의존하지 않도록 최종 주소를 직접 씁니다.
 * 좌표를 바꾸려면 위 주소를 브라우저에서 열어 바뀐 embed 주소를 가져오세요.
 */
const EMBED_SRC =
  "https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s37.285376133312,126.86157093699!6i16!3m1!1sko!5m1!1sko";

export default function GoogleMapEmbed({ className }: Props) {
  return (
    <iframe
      src={EMBED_SRC}
      title="상록수명륜교회 위치"
      className={className}
      style={{ border: 0 }}
      width="100%"
      height="100%"
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );
}
