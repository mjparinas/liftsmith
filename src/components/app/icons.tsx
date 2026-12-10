// One icon set for the app: 24-unit grid, 2px rounded strokes, drawn for Liftsmith (no icon font, no
// emoji in the UI chrome). Icons are decorative (aria-hidden); the control around them carries the label.

const PATHS = {
  today: "M3 12h4l3-8 4 16 3-8h4",
  recovery: "M12 21s-7-4.5-9-9.5C1.6 7.6 4.3 4 7.9 4c1.8 0 3.2 1 4.1 2.3C12.9 5 14.3 4 16.1 4 19.7 4 22.4 7.6 21 11.5 19 16.5 12 21 12 21z",
  progress: "M4 20V11M10 20V5M16 20v-7M21 20H3",
  gym: "M6 6v12M18 6v12M3 9v6M21 9v6M6 12h12",
  settings:
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  pin: "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21zM12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-5M12 8h.01",
  swap: "M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7",
  edit: "M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  share: "M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7",
  print: "M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6z",
  link: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
  heart: "M12 21s-7-4.5-9-9.5C1.6 7.6 4.3 4 7.9 4c1.8 0 3.2 1 4.1 2.3C12.9 5 14.3 4 16.1 4 19.7 4 22.4 7.6 21 11.5 19 16.5 12 21 12 21z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  verified:
    "M12 2.5l2.4 1.8 3-.2.9 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.9 2.9-3-.2L12 21.5l-2.4-1.8-3 .2-.9-2.9-2.4-1.8 1-2.8-1-2.8 2.4-1.8.9-2.9 3 .2zM8.5 12l2.5 2.5 4.5-5",
  chevronLeft: "M15 18l-6-6 6-6",
  chevronRight: "M9 18l6-6-6-6",
  chevronUp: "M6 15l6-6 6 6",
  chevronDown: "M6 9l6 6 6-6",
  play: "M7 4.5v15l12-7.5z",
  // Sonos controls (docs/decisions/sonos.md).
  pause: "M8 5v14M16 5v14",
  skipNext: "M5 5.5v13l9.5-6.5zM19 5v14",
  skipPrev: "M19 5.5v13L9.5 12zM5 5v14",
  volume: "M4 9h4l5-4v14l-5-4H4zM16.5 8.5a5 5 0 0 1 0 7M19.5 5.5a9 9 0 0 1 0 13",
  volumeOff: "M4 9h4l5-4v14l-5-4H4zM16.5 9.5l5 5M21.5 9.5l-5 5",
  speaker: "M6 3h12v18H6zM12 17.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 7h.01",
  plus: "M12 5v14M5 12h14",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.7 3.6 5.7 3.6 9s-1.1 6.3-3.6 9c-2.5-2.7-3.6-5.7-3.6-9S9.5 5.7 12 3z",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 7v5l3 2",
  bolt: "M13 2 4 14h7l-1 8 9-12h-7z",
  smile: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01",
  sticker: "M15.5 3H6a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h7.5L21 13.5V8.5A5.5 5.5 0 0 0 15.5 3zM13.5 21v-4.5a3 3 0 0 1 3-3H21",
  minus: "M5 12h14",
  close: "M6 6l12 12M18 6 6 18",
  leaf: "M5 19c0-8 5-14 15-14 0 10-6 15-14 15M5 19c3-4 6-6 10-8",
  target: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM12 13a1 1 0 1 0 0-2 1 1 0 0 0 0 2z",
  trophy: "M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M9 17h6v4H9z",
  dumbbell: "M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11",
  layers: "M12 3 2 8l10 5 10-5zM2 13l10 5 10-5M2 17.5l10 5 10-5",
  flame: "M12 22c4.4 0 7-3 7-7 0-4.5-4-6.5-4-11-3 2-4 5-4 7-1.2-.7-2-2-2-3.5C6.5 9 5 11.5 5 15c0 4 2.6 7 7 7z",
  quote: "M7 7h4v4c0 3-1.5 5-4 6M15 7h4v4c0 3-1.5 5-4 6",
  bell: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0",
  bellOn: "M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0M3 9a9 9 0 0 1 2.5-5M21 9a9 9 0 0 0-2.5-5",
  moon: "M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z",
  sparkle: "M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6",
  flag: "M5 21V4M5 4h12l-2 4 2 4H5",
  lock: "M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11",
  gift: "M4 10h16v4H4zM5.5 14h13v7h-13zM12 10v11M12 10c-1.5-3.5-6-4-6-1.5S12 10 12 10zM12 10c1.5-3.5 6-4 6-1.5S12 10 12 10z",
  camera: "M3 8h4l2-3h6l2 3h4v11H3zM12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  phone: "M7 3h10v18H7zM11 18h2",
  flip: "M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M20 12a8 8 0 0 1-14 5.3M6 21v-4h4",
  undo: "M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11",
  watch: "M8 7h8v10H8zM9 7l1-4h4l1 4M9 17l1 4h4l1-4M12 10v2.5l1.5 1",
  stretch: "M12 6.5a1.75 1.75 0 1 0 0-3.5 1.75 1.75 0 0 0 0 3.5zM4 7.5l8 2.5 8-2.5M12 10v5M12 15l-4 6M12 15l4 6",
  bandage: "M18.4 11.3 11.3 18.4a4 4 0 0 1-5.7-5.7l7.1-7.1a4 4 0 0 1 5.7 5.7zM10.9 7.4l5.7 5.7M7.4 10.9l5.7 5.7M12 12h.01",
  lightbulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z",
  // Friends (docs/decisions/friends.md)
  people: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.3a3.5 3.5 0 0 1 0 6.4M18 14.5a6.5 6.5 0 0 1 3.5 5.5",
  chat: "M4 5h16v11H9l-5 4z",
  more: "M5 12h.01M12 12h.01M19 12h.01",
  ban: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM5 5l14 14",
  stop: "M7 7h10v10H7z",
  copy: "M8 8h11v11H8zM5 15H4V4h11v1",
  send: "M21 3L10 14M21 3l-7 18-4-7-7-4z",
  mic: "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3M8 21h8",
  // Polish pass 2026-11-12: these replace the emoji that were left in the app chrome (quests, streaks, leagues).
  snowflake: "M12 2v20M4.5 6.5l15 11M19.5 6.5l-15 11M9.5 3.5 12 6l2.5-2.5M9.5 20.5 12 18l2.5 2.5",
  medal: "M8 3h3l1.5 5M16 3h-3l-1.5 5M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM12 12.5v5",
  repeat: "M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4",
  compass: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM15.5 8.5l-2 5-5 2 2-5z",
  hourglass: "M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9",
  image: "M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 6M15.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z",
  // One side, then the other: a midline with an arrow out to each side.
  sides: "M12 3v18M8.5 8 4.5 12l4 4M4.5 12H9M15.5 8l4 4-4 4M19.5 12H15",
  // A bar with two hand marks: grip orientation for the how-to hint (src/lib/grip.ts).
  grip: "M3 12h18M7 9v6M17 9v6",
  // No connection (Friends' offline note, 2026-11-13): a cloud with a line through it.
  offline: "M7 18h10a4 4 0 0 0 .8-7.9A6 6 0 0 0 7.3 8.6 4.7 4.7 0 0 0 7 18zM3 3l18 18",
  eye: "M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  eyeOff:
    "M3 3l18 18M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2",
  // A rating star (coach reviews); drawn filled for the stars given.
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z",
  // The admin panel's sections (AdminChrome.tsx): mail, money, a funnel, a ticket, a server, a list, a switch, a line chart.
  mail: "M3.5 6h17v12h-17zM3.5 7l8.5 6 8.5-6",
  dollar: "M12 3v18M16.5 7.5C15.8 6 14.1 5 12 5 9.5 5 7.5 6.4 7.5 8.3c0 4.3 9 2.4 9 6.9 0 1.9-2 3.3-4.5 3.3-2.2 0-4-1-4.7-2.6",
  funnel: "M3.5 5h17l-6.5 7.5V19l-4 2v-8.5z",
  ticket: "M3.5 7h17v3a2 2 0 0 0 0 4v3h-17v-3a2 2 0 0 0 0-4zM14.5 7v2M14.5 11v2M14.5 15v2",
  server: "M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01",
  list: "M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01",
  toggle: "M8 7h8a5 5 0 0 1 0 10H8A5 5 0 0 1 8 7zM16 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20.5 20.5 16 16",
  chart: "M3.5 20h17M4.5 15.5l4.5-5.5 4 3.5 6.5-7.5",
  // Tools › Breathing: three soft gusts of air.
  wind: "M3 8h11a3 3 0 1 0-2.8-4M3 12h15a3 3 0 1 1-2.8 4M3 16h8a2.5 2.5 0 1 0-2.3-3.5",
  // A secret achievement's badge.
  question: "M9 9a3 3 0 1 1 4.2 2.75c-.75.33-1.2 1.07-1.2 1.88V15M12 19h.01",
  // Ghost mode on the rest card: a domed head, a scalloped hem and two eyes.
  ghost: "M5 20v-9a7 7 0 0 1 14 0v9q-2.33-2.5-4.67 0q-2.33-2.5-4.66 0q-2.34-2.5-4.67 0zM9.5 11h.01M14.5 11h.01",
} as const;

export type IconName = keyof typeof PATHS;
/** The raw path data, for server-drawn pages with no React (the public profile page, src/server/profilePage.ts). */
export const ICON_PATHS: Readonly<Record<IconName, string>> = PATHS;

export function Icon({
  name,
  size = 20,
  className = "",
  strokeWidth = 2,
  filled = false,
}: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  filled?: boolean;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
      aria-hidden
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
