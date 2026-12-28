import { test } from "node:test";
import assert from "node:assert/strict";
import { restaurants } from "./sample-data.ts";
import { artFor } from "./dish-art.ts";
import { parseQuery, search, trustedRating } from "./search.ts";

const names = (params: Record<string, string | string[]>) =>
  search(restaurants, parseQuery(params)).results.map((r) => r.place.name);

test("many good reviews beat a few perfect ones", () => {
  assert.ok(trustedRating(4.7, 2000) > trustedRating(4.9, 12));
  assert.equal(names({ food: "birria tacos" })[0], "Tía Lupe's");
});

test("the exact dish beats a close match", () => {
  const { results } = search(restaurants, parseQuery({ food: "birria tacos" }));
  const firstClose = results.findIndex((r) => !r.exact);
  assert.ok(firstClose > 0 && results.slice(firstClose).every((r) => !r.exact));
});

test("time, dollars and $ scale remove places", () => {
  assert.ok(!names({ food: "mexican", min: "20" }).includes("Casa Marisol"));
  assert.ok(names({ food: "mexican", min: "30" }).includes("Casa Marisol"));
  assert.ok(!names({ food: "mexican", min: "30", dollars: "20" }).includes("Casa Marisol"));
  assert.deepEqual(names({ food: "mexican", min: "30", level: ["3", "4"] }), ["Casa Marisol"]);
});

test("delivery drops places that don't deliver and adds time", () => {
  const { results, missed } = search(restaurants, parseQuery({ food: "pizza", mode: "delivery" }));
  assert.deepEqual(results.map((r) => [r.place.name, r.minutes]), [["Slice Theory", 34]]);
  assert.equal(missed.noDelivery, 1);
});

test("a missing price falls back to the $ scale", () => {
  const { results } = search(restaurants, parseQuery({ food: "vegan" }));
  assert.equal(results[0].dollars, 24);
});

test("plurals, accents and unrelated dishes", () => {
  assert.deepEqual(names({ food: "pho" }), ["Pho Hoa Mai"]);
  assert.ok(names({ food: "sandwiches" }).includes("Patty & Sons"));
  assert.ok(!names({ food: "chicken curry" }).includes("Patty & Sons"));
});

test("bad input is made safe", () => {
  const q = parseQuery({ food: ["  ramen ", "x"], min: "-5", dollars: "abc", level: "9", mode: "?" });
  assert.deepEqual(q, { food: "ramen", mode: "drive", maxMin: 5, maxDollars: null, levels: [] });
});

test("no food typed shows every place, and half a word already matches", () => {
  assert.equal(names({ min: "60" }).length, restaurants.length);
  assert.deepEqual(names({ food: "ram" }), names({ food: "ramen" }));
});

test("dish pictures use the dish first, then the cuisine", () => {
  assert.equal(artFor("Phở tái noodle soup", "Vietnamese"), "pho");
  assert.equal(artFor("Green curry with chicken", "Thai"), "curry");
  assert.equal(artFor("", "Mexican tacos"), "tacos");
  assert.equal(artFor("Mystery"), "plate");
});
