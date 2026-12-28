export type Level = 1 | 2 | 3 | 4;

export type Restaurant = {
  name: string;
  photo?: string;
  cuisine: string;
  rating: number;
  reviews: number;
  driveMin: number;
  delivers: boolean;
  level: Level;
  perPerson: [low: number, high: number] | null;
  menu: [dish: string, price: number][] | null;
};

export type Query = {
  food: string;
  mode: "drive" | "delivery";
  maxMin: number;
  maxDollars: number | null;
  levels: Level[]; // empty means any
};

export type Result = {
  place: Restaurant;
  dish: [string, number] | null;
  exact: boolean;
  minutes: number;
  dollars: number;
  points: { menu: number; reviews: number; time: number };
  score: number;
};

export const WEIGHTS = { menu: 50, reviews: 35, time: 15 };

// Slider ends, also applied to shared links.
export const LIMITS = { minutes: [5, 60], dollars: [5, 100] } as const;

// Used only when a place has no per-person price.
const LEVEL_DOLLARS: Record<Level, number> = { 1: 12, 2: 24, 3: 45, 4: 80 };

// shortcut: flat 25 min for cooking and pickup, replace when a real delivery-time source exists
const DELIVERY_EXTRA_MIN = 25;

const IGNORED = new Set(["food", "and", "with", "the", "a", "or", "some", "good", "best"]);

function words(text: string): string[] {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w && !IGNORED.has(w))
    .map((w) => (w.length < 4 ? w : w.replace(/(ch|sh|x)es$|([^s])s$/, "$1$2")));
}

// Every word found is a full match. Otherwise the last word must match, so
// "birria tacos" can fall back to other tacos but "chicken curry" never to chicken wings.
// shortcut: plain word matching, upgrade when real menus need synonyms or typo handling
function matchFood(place: Restaurant, wanted: string[]) {
  const options = place.menu?.length ? place.menu : [null];
  let best = { share: 0, dish: null as [string, number] | null };
  for (const dish of options) {
    const have = words(`${dish?.[0] ?? ""} ${place.cuisine}`);
    const has = (w: string) => have.some((word) => word.startsWith(w)); // Matches while still typing
    if (!has(wanted[wanted.length - 1])) continue;
    const share = wanted.filter(has).length / wanted.length;
    if (share > best.share) best = { share, dish };
  }
  return best;
}

// Pulls ratings with few reviews toward an average place, so 4.9 from 12 people loses to 4.7 from 2,000.
export function trustedRating(rating: number, reviews: number) {
  return (4.1 * 150 + rating * reviews) / (150 + reviews);
}

export function search(places: Restaurant[], q: Query) {
  const wanted = words(q.food);
  const results: Result[] = [];
  const missed = { time: 0, price: 0, noDelivery: 0 };

  for (const place of places) {
    // No food typed means browsing: every place counts.
    const { share, dish } = wanted.length ? matchFood(place, wanted) : { share: 1, dish: null };
    if (!share) continue;

    if (q.mode === "delivery" && !place.delivers) {
      missed.noDelivery++;
      continue;
    }
    const minutes = place.driveMin + (q.mode === "delivery" ? DELIVERY_EXTRA_MIN : 0);
    if (minutes > q.maxMin) {
      missed.time++;
      continue;
    }
    const dollars = place.perPerson
      ? Math.round((place.perPerson[0] + place.perPerson[1]) / 2)
      : LEVEL_DOLLARS[place.level];
    if (
      (q.maxDollars !== null && dollars > q.maxDollars) ||
      (q.levels.length > 0 && !q.levels.includes(place.level))
    ) {
      missed.price++;
      continue;
    }

    const review = (trustedRating(place.rating, place.reviews) - 3.5) / 1.4;
    const points = {
      // An unseen menu can't confirm the dish, so it earns less.
      menu: WEIGHTS.menu * share * (place.menu ? 1 : 0.8),
      reviews: WEIGHTS.reviews * Math.min(1, Math.max(0, review)),
      time: WEIGHTS.time * (1 - minutes / q.maxMin),
    };
    results.push({
      place, dish, exact: share === 1, minutes, dollars, points,
      score: points.menu + points.reviews + points.time,
    });
  }
  results.sort((a, b) => b.score - a.score);
  return { results, missed };
}

type Params = Record<string, string | string[] | undefined>;

function whole(value: string, min: number, max: number) {
  const n = Math.round(Number(value));
  return value.trim() && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : null;
}

export function parseQuery(params: Params): Query {
  const all = (key: string) => [params[key] ?? []].flat();
  const one = (key: string) => all(key)[0] ?? "";
  return {
    food: one("food").trim().slice(0, 80),
    mode: one("mode") === "delivery" ? "delivery" : "drive",
    maxMin: whole(one("min"), ...LIMITS.minutes) ?? (one("mode") === "delivery" ? 45 : 30),
    maxDollars: whole(one("dollars"), ...LIMITS.dollars),
    levels: ([1, 2, 3, 4] as const).filter((l) => all("level").includes(String(l))),
  };
}
