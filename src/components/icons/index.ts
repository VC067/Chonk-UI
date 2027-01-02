export { ChonkIcon } from "./ChonkIcon";
export type { ChonkIconProps, ChonkIconBaseProps, ChonkIconMeta } from "./ChonkIcon";

export { Liked, LIKED_DEFAULT_COLOR, LIKED_DURATION_MS } from "./Liked";
export { Saved, SAVED_DEFAULT_COLOR, SAVED_DURATION_MS } from "./Saved";
export { Sent, SENT_DEFAULT_COLOR, SENT_DURATION_MS } from "./Sent";
export { Copied, COPIED_DEFAULT_COLOR, COPIED_DURATION_MS } from "./Copied";
export { Deleted, DELETED_DEFAULT_COLOR, DELETED_DURATION_MS } from "./Deleted";
export { Downloaded, DOWNLOADED_DEFAULT_COLOR, DOWNLOADED_DURATION_MS } from "./Downloaded";
export { Starred, STARRED_DEFAULT_COLOR, STARRED_DURATION_MS } from "./Starred";
export { Locked, LOCKED_DEFAULT_COLOR, LOCKED_DURATION_MS } from "./Locked";
export { Muted, MUTED_DEFAULT_COLOR, MUTED_DURATION_MS } from "./Muted";
export { Refreshed, REFRESHED_DEFAULT_COLOR, REFRESHED_DURATION_MS } from "./Refreshed";
export { Checked, CHECKED_DEFAULT_COLOR, CHECKED_DURATION_MS } from "./Checked";
export { Notified, NOTIFIED_DEFAULT_COLOR, NOTIFIED_DURATION_MS } from "./Notified";

import type { ChonkIconMeta, ChonkIconProps } from "./ChonkIcon";
import { Liked, LIKED_DEFAULT_COLOR, LIKED_DURATION_MS } from "./Liked";
import { Saved, SAVED_DEFAULT_COLOR, SAVED_DURATION_MS } from "./Saved";
import { Sent, SENT_DEFAULT_COLOR, SENT_DURATION_MS } from "./Sent";
import { Copied, COPIED_DEFAULT_COLOR, COPIED_DURATION_MS } from "./Copied";
import { Deleted, DELETED_DEFAULT_COLOR, DELETED_DURATION_MS } from "./Deleted";
import { Downloaded, DOWNLOADED_DEFAULT_COLOR, DOWNLOADED_DURATION_MS } from "./Downloaded";
import { Starred, STARRED_DEFAULT_COLOR, STARRED_DURATION_MS } from "./Starred";
import { Locked, LOCKED_DEFAULT_COLOR, LOCKED_DURATION_MS } from "./Locked";
import { Muted, MUTED_DEFAULT_COLOR, MUTED_DURATION_MS } from "./Muted";
import { Refreshed, REFRESHED_DEFAULT_COLOR, REFRESHED_DURATION_MS } from "./Refreshed";
import { Checked, CHECKED_DEFAULT_COLOR, CHECKED_DURATION_MS } from "./Checked";
import { Notified, NOTIFIED_DEFAULT_COLOR, NOTIFIED_DURATION_MS } from "./Notified";

export interface ChonkIconEntry extends ChonkIconMeta {
  Component: React.ComponentType<ChonkIconProps>;
}

export const CHONK_ICONS: readonly ChonkIconEntry[] = [
  {
    name: "liked",
    label: "Liked",
    defaultColor: LIKED_DEFAULT_COLOR,
    durationMs: LIKED_DURATION_MS,
    story: "Squishes down, leaps up with a tilt, and bursts four tiny sparks.",
    usage: `import { Liked } from "./components/icons";\n\n<Liked size={40} />`,
    Component: Liked,
  },
  {
    name: "saved",
    label: "Saved",
    defaultColor: SAVED_DEFAULT_COLOR,
    durationMs: SAVED_DURATION_MS,
    story: "Lifts up, drops like a weighted ribbon, and tucks its pip into place.",
    usage: `import { Saved } from "./components/icons";\n\n<Saved size={40} />`,
    Component: Saved,
  },
  {
    name: "sent",
    label: "Sent",
    defaultColor: SENT_DEFAULT_COLOR,
    durationMs: SENT_DURATION_MS,
    story: "Pulls back, launches off-corner with puff dots, and glides back home.",
    usage: `import { Sent } from "./components/icons";\n\n<Sent size={40} />`,
    Component: Sent,
  },
  {
    name: "copied",
    label: "Copied",
    defaultColor: COPIED_DEFAULT_COLOR,
    durationMs: COPIED_DURATION_MS,
    story: "Deals the top sheet out while lines shimmer, then snaps it flush.",
    usage: `import { Copied } from "./components/icons";\n\n<Copied size={40} />`,
    Component: Copied,
  },
  {
    name: "deleted",
    label: "Deleted",
    defaultColor: DELETED_DEFAULT_COLOR,
    durationMs: DELETED_DURATION_MS,
    story: "Flips open on its hinge, swallows a scrap, and chomps shut.",
    usage: `import { Deleted } from "./components/icons";\n\n<Deleted size={40} />`,
    Component: Deleted,
  },
  {
    name: "downloaded",
    label: "Downloaded",
    defaultColor: DOWNLOADED_DEFAULT_COLOR,
    durationMs: DOWNLOADED_DURATION_MS,
    story: "Hops up, dives into the tray, squashes it wide, and rebounds.",
    usage: `import { Downloaded } from "./components/icons";\n\n<Downloaded size={40} />`,
    Component: Downloaded,
  },
  {
    name: "starred",
    label: "Starred",
    defaultColor: STARRED_DEFAULT_COLOR,
    durationMs: STARRED_DURATION_MS,
    story: "Crouches back, spins a full point, and twinkles at the tips.",
    usage: `import { Starred } from "./components/icons";\n\n<Starred size={40} />`,
    Component: Starred,
  },
  {
    name: "locked",
    label: "Locked",
    defaultColor: LOCKED_DEFAULT_COLOR,
    durationMs: LOCKED_DURATION_MS,
    story: "Springs the shackle open, slams it shut, and shakes to test the latch.",
    usage: `import { Locked } from "./components/icons";\n\n<Locked size={40} />`,
    Component: Locked,
  },
  {
    name: "muted",
    label: "Muted",
    defaultColor: MUTED_DEFAULT_COLOR,
    durationMs: MUTED_DURATION_MS,
    story: "Zips a bold slash across the speaker and puffs the soundwaves away.",
    usage: `import { Muted } from "./components/icons";\n\n<Muted size={40} />`,
    Component: Muted,
  },
  {
    name: "refreshed",
    label: "Refreshed",
    defaultColor: REFRESHED_DEFAULT_COLOR,
    durationMs: REFRESHED_DURATION_MS,
    story: "Winds back slightly, whips a full turn, and overshoots to settle.",
    usage: `import { Refreshed } from "./components/icons";\n\n<Refreshed size={40} />`,
    Component: Refreshed,
  },
  {
    name: "checked",
    label: "Checked",
    defaultColor: CHECKED_DEFAULT_COLOR,
    durationMs: CHECKED_DURATION_MS,
    story: "Stamps the squircle flat, then pops the chunky check up with bounce.",
    usage: `import { Checked } from "./components/icons";\n\n<Checked size={40} />`,
    Component: Checked,
  },
  {
    name: "notified",
    label: "Notified",
    defaultColor: NOTIFIED_DEFAULT_COLOR,
    durationMs: NOTIFIED_DURATION_MS,
    story: "Swings from the crown with clapper lag and pops a notification dot.",
    usage: `import { Notified } from "./components/icons";\n\n<Notified size={40} />`,
    Component: Notified,
  },
];
