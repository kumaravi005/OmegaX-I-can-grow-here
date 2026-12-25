export type CareerTrack =
  | "board_excellence"
  | "engineering"
  | "medical"
  | "general_competition"
  | "commerce"
  | "defence"
  | "explorer";

export type ClassBand = "8-9" | "10" | "11-12" | "12";

export interface TrackOption {
  id: CareerTrack;
  label: string;
  shortLabel: string;
  hint: string;
}

export const CAREER_TRACKS: TrackOption[] = [
  {
    id: "board_excellence",
    label: "Board Excellence (10th / 12th)",
    shortLabel: "Boards",
    hint: "CBSE / BSEB topper prep, PYQs & answer writing",
  },
  {
    id: "engineering",
    label: "Engineering & Tech",
    shortLabel: "Engineering",
    hint: "JEE, Coding / AI, B.Tech & Polytechnic",
  },
  {
    id: "medical",
    label: "Medical & Healthcare",
    shortLabel: "Medical",
    hint: "NEET, Nursing, Pharmacy & Paramedical",
  },
  {
    id: "general_competition",
    label: "General Competition & Govt Jobs",
    shortLabel: "Govt Jobs",
    hint: "SSC, Railway, Banking, BPSC & State Exams",
  },
  {
    id: "commerce",
    label: "Commerce & Business",
    shortLabel: "Commerce",
    hint: "CA, CS, Finance, MBA & Entrepreneurship",
  },
  {
    id: "defence",
    label: "Defence & Services",
    shortLabel: "Defence",
    hint: "NDA, Army, Navy, Airforce & Police",
  },
  {
    id: "explorer",
    label: "Explorer (Not Sure Yet)",
    shortLabel: "Explorer",
    hint: "Discovery track to find your best direction",
  },
];

export const CAREER_TRACK_IDS = CAREER_TRACKS.map((t) => t.id) as [
  CareerTrack,
  ...CareerTrack[],
];

const TRACK_MAP = new Map<string, TrackOption>(
  CAREER_TRACKS.map((t) => [t.id, t])
);

export function getTrackMeta(track?: string | null): TrackOption {
  return TRACK_MAP.get(track ?? "explorer") ?? TRACK_MAP.get("explorer")!;
}

/**
 * Class band rule:
 * - Class 8-9 -> "8-9" (Foundation)
 * - Class 10  -> "10" (Dedicated Board Year)
 * - Class 11-12 -> "11-12" (Senior Target) — except Board Excellence splits 12th alone
 */
export function getClassBandForStudent(
  classLevel: number,
  track: CareerTrack
): ClassBand {
  if (classLevel <= 9) return "8-9";
  if (classLevel === 10) return "10";
  if (track === "board_excellence" && classLevel === 12) return "12";
  return "11-12";
}

export function buildCohortSlug(
  classLevel: number,
  track: CareerTrack,
  board?: string | null
): { slug: string; name: string; classBand: ClassBand; boardScope: string | null } {
  const meta = getTrackMeta(track);
  const classBand = getClassBandForStudent(classLevel, track);
  const boardNormalized =
    board === "CBSE" || board === "BSEB" ? board : null;

  if (track === "board_excellence" && boardNormalized) {
    return {
      slug: `class-${classBand}-${track}-${boardNormalized.toLowerCase()}`,
      name: `Class ${classBand} • Board Excellence (${boardNormalized})`,
      classBand,
      boardScope: boardNormalized,
    };
  }

  return {
    slug: `class-${classBand}-${track}`,
    name: `Class ${classBand} • ${meta.shortLabel}`,
    classBand,
    boardScope: null,
  };
}
