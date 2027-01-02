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

export { Uploaded, UPLOADED_DEFAULT_COLOR, UPLOADED_DURATION_MS } from "./Uploaded";
export { Shared, SHARED_DEFAULT_COLOR, SHARED_DURATION_MS } from "./Shared";
export { Pinned, PINNED_DEFAULT_COLOR, PINNED_DURATION_MS } from "./Pinned";
export { Searched, SEARCHED_DEFAULT_COLOR, SEARCHED_DURATION_MS } from "./Searched";
export { Edited, EDITED_DEFAULT_COLOR, EDITED_DURATION_MS } from "./Edited";
export { Archived, ARCHIVED_DEFAULT_COLOR, ARCHIVED_DURATION_MS } from "./Archived";
export { Flagged, FLAGGED_DEFAULT_COLOR, FLAGGED_DURATION_MS } from "./Flagged";
export { Commented, COMMENTED_DEFAULT_COLOR, COMMENTED_DURATION_MS } from "./Commented";
export { Hidden, HIDDEN_DEFAULT_COLOR, HIDDEN_DURATION_MS } from "./Hidden";
export { Verified, VERIFIED_DEFAULT_COLOR, VERIFIED_DURATION_MS } from "./Verified";
export { Linked, LINKED_DEFAULT_COLOR, LINKED_DURATION_MS } from "./Linked";
export { Tagged, TAGGED_DEFAULT_COLOR, TAGGED_DURATION_MS } from "./Tagged";
export { Filtered, FILTERED_DEFAULT_COLOR, FILTERED_DURATION_MS } from "./Filtered";
export { Sorted, SORTED_DEFAULT_COLOR, SORTED_DURATION_MS } from "./Sorted";
export { Captured, CAPTURED_DEFAULT_COLOR, CAPTURED_DURATION_MS } from "./Captured";
export { Played, PLAYED_DEFAULT_COLOR, PLAYED_DURATION_MS } from "./Played";
export { Paused, PAUSED_DEFAULT_COLOR, PAUSED_DURATION_MS } from "./Paused";
export { Scheduled, SCHEDULED_DEFAULT_COLOR, SCHEDULED_DURATION_MS } from "./Scheduled";
export { Replied, REPLIED_DEFAULT_COLOR, REPLIED_DURATION_MS } from "./Replied";
export { Zapped, ZAPPED_DEFAULT_COLOR, ZAPPED_DURATION_MS } from "./Zapped";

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

import { Uploaded, UPLOADED_DEFAULT_COLOR, UPLOADED_DURATION_MS } from "./Uploaded";
import { Shared, SHARED_DEFAULT_COLOR, SHARED_DURATION_MS } from "./Shared";
import { Pinned, PINNED_DEFAULT_COLOR, PINNED_DURATION_MS } from "./Pinned";
import { Searched, SEARCHED_DEFAULT_COLOR, SEARCHED_DURATION_MS } from "./Searched";
import { Edited, EDITED_DEFAULT_COLOR, EDITED_DURATION_MS } from "./Edited";
import { Archived, ARCHIVED_DEFAULT_COLOR, ARCHIVED_DURATION_MS } from "./Archived";
import { Flagged, FLAGGED_DEFAULT_COLOR, FLAGGED_DURATION_MS } from "./Flagged";
import { Commented, COMMENTED_DEFAULT_COLOR, COMMENTED_DURATION_MS } from "./Commented";
import { Hidden, HIDDEN_DEFAULT_COLOR, HIDDEN_DURATION_MS } from "./Hidden";
import { Verified, VERIFIED_DEFAULT_COLOR, VERIFIED_DURATION_MS } from "./Verified";
import { Linked, LINKED_DEFAULT_COLOR, LINKED_DURATION_MS } from "./Linked";
import { Tagged, TAGGED_DEFAULT_COLOR, TAGGED_DURATION_MS } from "./Tagged";
import { Filtered, FILTERED_DEFAULT_COLOR, FILTERED_DURATION_MS } from "./Filtered";
import { Sorted, SORTED_DEFAULT_COLOR, SORTED_DURATION_MS } from "./Sorted";
import { Captured, CAPTURED_DEFAULT_COLOR, CAPTURED_DURATION_MS } from "./Captured";
import { Played, PLAYED_DEFAULT_COLOR, PLAYED_DURATION_MS } from "./Played";
import { Paused, PAUSED_DEFAULT_COLOR, PAUSED_DURATION_MS } from "./Paused";
import { Scheduled, SCHEDULED_DEFAULT_COLOR, SCHEDULED_DURATION_MS } from "./Scheduled";
import { Replied, REPLIED_DEFAULT_COLOR, REPLIED_DURATION_MS } from "./Replied";
import { Zapped, ZAPPED_DEFAULT_COLOR, ZAPPED_DURATION_MS } from "./Zapped";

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
  {
    name: "uploaded",
    label: "Uploaded",
    defaultColor: UPLOADED_DEFAULT_COLOR,
    durationMs: UPLOADED_DURATION_MS,
    story: "Crouches the tray, launches the arrow upward with stretch, and settles.",
    usage: `import { Uploaded } from "./components/icons";\n\n<Uploaded size={40} />`,
    Component: Uploaded,
  },
  {
    name: "shared",
    label: "Shared",
    defaultColor: SHARED_DEFAULT_COLOR,
    durationMs: SHARED_DURATION_MS,
    story: "Pops the hub node and springs both branch nodes elastically outward.",
    usage: `import { Shared } from "./components/icons";\n\n<Shared size={40} />`,
    Component: Shared,
  },
  {
    name: "pinned",
    label: "Pinned",
    defaultColor: PINNED_DEFAULT_COLOR,
    durationMs: PINNED_DURATION_MS,
    story: "Lifts high, leans back, drives down onto the dot with a tiny rebound.",
    usage: `import { Pinned } from "./components/icons";\n\n<Pinned size={40} />`,
    Component: Pinned,
  },
  {
    name: "searched",
    label: "Searched",
    defaultColor: SEARCHED_DEFAULT_COLOR,
    durationMs: SEARCHED_DURATION_MS,
    story: "Leans back, sweeps an arc to inspect, and pops a glint inside the lens.",
    usage: `import { Searched } from "./components/icons";\n\n<Searched size={40} />`,
    Component: Searched,
  },
  {
    name: "edited",
    label: "Edited",
    defaultColor: EDITED_DEFAULT_COLOR,
    durationMs: EDITED_DURATION_MS,
    story: "Hops up, scribbles two snappy wiggles, and pulses the baseline underneath.",
    usage: `import { Edited } from "./components/icons";\n\n<Edited size={40} />`,
    Component: Edited,
  },
  {
    name: "archived",
    label: "Archived",
    defaultColor: ARCHIVED_DEFAULT_COLOR,
    durationMs: ARCHIVED_DURATION_MS,
    story: "Pops the lid, tucks a card cleanly inside, and snaps flat with squash.",
    usage: `import { Archived } from "./components/icons";\n\n<Archived size={40} />`,
    Component: Archived,
  },
  {
    name: "flagged",
    label: "Flagged",
    defaultColor: FLAGGED_DEFAULT_COLOR,
    durationMs: FLAGGED_DURATION_MS,
    story: "Taps the pole down, snaps the pennant outward, and waves once to settle.",
    usage: `import { Flagged } from "./components/icons";\n\n<Flagged size={40} />`,
    Component: Flagged,
  },
  {
    name: "commented",
    label: "Commented",
    defaultColor: COMMENTED_DEFAULT_COLOR,
    durationMs: COMMENTED_DURATION_MS,
    story: "Squishes the bubble wide, hops up, and ripples all three dots in turn.",
    usage: `import { Commented } from "./components/icons";\n\n<Commented size={40} />`,
    Component: Commented,
  },
  {
    name: "hidden",
    label: "Hidden",
    defaultColor: HIDDEN_DEFAULT_COLOR,
    durationMs: HIDDEN_DURATION_MS,
    story: "Blinks the eye shut, zips a diagonal slash across, and dims the pupil.",
    usage: `import { Hidden } from "./components/icons";\n\n<Hidden size={40} />`,
    Component: Hidden,
  },
  {
    name: "verified",
    label: "Verified",
    defaultColor: VERIFIED_DEFAULT_COLOR,
    durationMs: VERIFIED_DURATION_MS,
    story: "Winds the shield back, stamps tall with elastic pulse, pops the check in.",
    usage: `import { Verified } from "./components/icons";\n\n<Verified size={40} />`,
    Component: Verified,
  },
  {
    name: "linked",
    label: "Linked",
    defaultColor: LINKED_DEFAULT_COLOR,
    durationMs: LINKED_DURATION_MS,
    story: "Pulls both chain links apart, then snaps them tight with rebound squash.",
    usage: `import { Linked } from "./components/icons";\n\n<Linked size={40} />`,
    Component: Linked,
  },
  {
    name: "tagged",
    label: "Tagged",
    defaultColor: TAGGED_DEFAULT_COLOR,
    durationMs: TAGGED_DURATION_MS,
    story: "Swings from its grommet hole like a damped jelly pendulum and settles.",
    usage: `import { Tagged } from "./components/icons";\n\n<Tagged size={40} />`,
    Component: Tagged,
  },
  {
    name: "filtered",
    label: "Filtered",
    defaultColor: FILTERED_DEFAULT_COLOR,
    durationMs: FILTERED_DURATION_MS,
    story: "Shakes the funnel side to side while two chunky droplets tumble through.",
    usage: `import { Filtered } from "./components/icons";\n\n<Filtered size={40} />`,
    Component: Filtered,
  },
  {
    name: "sorted",
    label: "Sorted",
    defaultColor: SORTED_DEFAULT_COLOR,
    durationMs: SORTED_DURATION_MS,
    story: "Launches opposing vertical arrows past each other with overshoot settle.",
    usage: `import { Sorted } from "./components/icons";\n\n<Sorted size={40} />`,
    Component: Sorted,
  },
  {
    name: "captured",
    label: "Captured",
    defaultColor: CAPTURED_DEFAULT_COLOR,
    durationMs: CAPTURED_DURATION_MS,
    story: "Squishes like a shutter press, blinks the lens dot, and pops a flash.",
    usage: `import { Captured } from "./components/icons";\n\n<Captured size={40} />`,
    Component: Captured,
  },
  {
    name: "played",
    label: "Played",
    defaultColor: PLAYED_DEFAULT_COLOR,
    durationMs: PLAYED_DURATION_MS,
    story: "Tilts back in anticipation, lunges forward with stretch, and settles.",
    usage: `import { Played } from "./components/icons";\n\n<Played size={40} />`,
    Component: Played,
  },
  {
    name: "paused",
    label: "Paused",
    defaultColor: PAUSED_DEFAULT_COLOR,
    durationMs: PAUSED_DURATION_MS,
    story: "Leans both bars outward, stamps them alternately, and locks upright.",
    usage: `import { Paused } from "./components/icons";\n\n<Paused size={40} />`,
    Component: Paused,
  },
  {
    name: "scheduled",
    label: "Scheduled",
    defaultColor: SCHEDULED_DEFAULT_COLOR,
    durationMs: SCHEDULED_DURATION_MS,
    story: "Hops the binder tabs, squashes the body, and pops the date dot into place.",
    usage: `import { Scheduled } from "./components/icons";\n\n<Scheduled size={40} />`,
    Component: Scheduled,
  },
  {
    name: "replied",
    label: "Replied",
    defaultColor: REPLIED_DEFAULT_COLOR,
    durationMs: REPLIED_DURATION_MS,
    story: "Recoils back right, swoops left with springy rebound, and settles crisp.",
    usage: `import { Replied } from "./components/icons";\n\n<Replied size={40} />`,
    Component: Replied,
  },
  {
    name: "zapped",
    label: "Zapped",
    defaultColor: ZAPPED_DEFAULT_COLOR,
    durationMs: ZAPPED_DURATION_MS,
    story: "Winds back with a sharp tilt, strikes down with squash, bursts two sparks.",
    usage: `import { Zapped } from "./components/icons";\n\n<Zapped size={40} />`,
    Component: Zapped,
  },
];
