import Link from "next/link";

const PENTA = "M510 195 L1420 195 L1865 975 L985 1740 L52 1000 Z";
const PENTA_IN = "M568 300 L1358 288 L1752 952 L976 1628 L196 968 Z";
const Z_PATH =
  "M612 800 C605 720 640 682 700 642 C712 634 724 632 744 632 L1125 630 L625 1142 C608 1122 610 1060 640 1018 L950 690 L746 698 C706 702 690 730 680 755 C665 786 636 800 612 800 Z M1300 552 Q1332 538 1332 572 L1330 626 L995 993 L1190 993 Q1230 993 1256 964 L1310 896 Q1334 874 1334 906 L1331 962 Q1326 1002 1290 1030 L1254 1056 L815 1062 Z";

/** Orange pentagon • white inner line • white Z (no black tile — matches the brand artwork). */
export function LogoMark({ size = 40, className = "" }: { size?: number; bg?: boolean; className?: string }) {
  return (
    <svg data-keep viewBox="20 150 1880 1630" width={size} height={size * 0.867} className={className} role="img" aria-label="Prabhat Printing Zone">
      <path d={PENTA} fill="none" stroke="#F28534" strokeWidth="34" strokeLinejoin="round" />
      <path d={PENTA_IN} fill="#F28534" stroke="#F28534" strokeWidth="60" strokeLinejoin="round" />
      <path d={Z_PATH} fill="#FFFFFF" />
    </svg>
  );
}

/** Full lockup: mark + PRABHAT / PRINTING + vertical ZONE + CMYK bars. `h` = height in px. */
export function LogoLockup({ h = 44, light = false, className = "" }: { h?: number; light?: boolean; className?: string }) {
  const c = light ? "text-white" : "text-[#1f1d1d]";
  return (
    <span className={`inline-flex items-center ${className}`} style={{ height: h, gap: h * 0.12 }} aria-label="Prabhat Printing Zone">
      <LogoMark size={h * 1.05} />
      <span className={`font-logo flex flex-col justify-center leading-[0.86] ${c}`}>
        <span style={{ fontSize: h * 0.56, letterSpacing: "0.01em" }}>PRABHAT</span>
        <span className="flex items-end" style={{ gap: h * 0.05 }}>
          <span style={{ fontSize: h * 0.4 }}>PRINTING</span>
          <span className="text-[#F28534]" style={{ fontSize: h * 0.17, writingMode: "vertical-rl", transform: "rotate(180deg)", lineHeight: 1 }}>ZONE</span>
          <span data-keep className="flex" style={{ gap: h * 0.03, height: h * 0.34 }}>
            <i className="block h-full bg-[#00AEEF]" style={{ width: h * 0.08 }} />
            <i className="block h-full bg-[#EC008C]" style={{ width: h * 0.06 }} />
            <i className="block h-full bg-[#FFF200]" style={{ width: h * 0.045 }} />
          </span>
        </span>
      </span>
    </span>
  );
}

export function Logo({ size = 40, light = false }: { size?: number; light?: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center">
      <LogoLockup h={size} light={light} />
    </Link>
  );
}
