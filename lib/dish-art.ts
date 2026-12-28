// First match wins, so the more specific foods come first.
const RULES = [
  ["tacos", /taco|birria|enchilada|mexican/],
  ["ramen", /ramen|udon/],
  ["pizza", /pizza/],
  ["sushi", /sushi|nigiri|japanese/],
  ["curry", /curr(y|ies)|masala|vindaloo|biryani|indian/],
  ["burger", /burger|sandwich|fries|american/],
  ["pho", /\bpho\b|noodle|vietnamese|thai/],
  ["pasta", /pasta|spaghetti|rigatoni|italian/],
  ["salad", /salad|vegan|vegetarian|falafel|hummus|mediterranean/],
  ["grill", /steak|brisket|\bribs?\b|barbecue|bbq|pork|shawarma|chicken/],
] as const;

export type Art = (typeof RULES)[number][0] | "plate";

export function artFor(...texts: string[]): Art {
  for (const text of texts) {
    const plain = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
    const rule = RULES.find(([, pattern]) => pattern.test(plain));
    if (rule) return rule[0];
  }
  return "plate";
}
