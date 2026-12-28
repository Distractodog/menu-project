"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { artFor } from "../lib/dish-art.ts";
import { restaurants } from "../lib/sample-data.ts";
import { LIMITS, parseQuery, search, WEIGHTS, type Level, type Query, type Restaurant, type Result } from "../lib/search.ts";
import { Dish } from "./dish.tsx";

const CATEGORIES = ["Tacos", "Pizza", "Burgers", "Ramen", "Sushi", "Curry", "Pho", "Pasta", "Salad", "BBQ"];
const LEVELS: [Level, string][] = [[1, "Cheap"], [2, "Moderate"], [3, "Pricey"], [4, "Splurge"]];
const MINUTES = [10, 15, 20, 30, 45, 60];
const DOLLARS = [10, 15, 20, 30, 50, 100];
const START = parseQuery({});

type Change = (part: Partial<Query>) => void;

export default function Page() {
  return (
    <Suspense fallback={<Finder start={START} />}>
      <FinderFromUrl />
    </Suspense>
  );
}

function FinderFromUrl() {
  const params = useSearchParams();
  const [start] = useState(() => parseQuery(Object.fromEntries([...params.keys()].map((k) => [k, params.getAll(k)]))));
  return <Finder start={start} />;
}

function Finder({ start }: { start: Query }) {
  const [q, setQ] = useState(start);
  const [open, setOpen] = useState<Result | null>(null);
  const change: Change = (part) => setQ((old) => ({ ...old, ...part }));
  const { results, missed } = search(restaurants, q);
  const food = q.food.trim();

  // Keep the link shareable. Delayed because Safari blocks rapid URL changes while typing.
  useEffect(() => {
    if (q === start) return;
    const timer = setTimeout(() => {
      const params = new URLSearchParams({ food: q.food, mode: q.mode, min: String(q.maxMin) });
      if (q.maxDollars) params.set("dollars", String(q.maxDollars));
      q.levels.forEach((l) => params.append("level", String(l)));
      history.replaceState(null, "", `?${params}`);
    }, 400);
    return () => clearTimeout(timer);
  }, [q, start]);

  return (
    <>
      <Header q={q} change={change} />
      <main>
        <Categories q={q} change={change} />
        <Filters q={q} change={change} />
        <div className="heading">
          <h1 aria-live="polite">
            {!results.length ? `No ${food || "places"} within those limits` : !food ? "Places near you" : `${results.length} ${results.length === 1 ? "place" : "places"} for ${food}`}
          </h1>
          {results.length > 0 && <p>Ranked by {food && "menu match, "}reviews and travel time</p>}
        </div>
        {results.length ? (
          <ul className="grid">
            {results.map((r, i) => <Card key={r.place.name} r={r} best={i === 0 && !!food} mode={q.mode} onOpen={() => setOpen(r)} />)}
          </ul>
        ) : (
          <Nothing food={food} missed={missed} change={change} />
        )}
        <footer>Sample restaurants. Names, prices, ratings and drive times are made up while the site is being built.</footer>
      </main>
      {open && <Details r={open} food={food} mode={q.mode} onClose={() => setOpen(null)} />}
    </>
  );
}

function Header({ q, change }: { q: Query; change: Change }) {
  return (
    <header>
      <div className="bar">
        <a className="logo" href="./">Menu Project</a>
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            (document.activeElement as HTMLElement | null)?.blur();
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5L21 21" /></svg>
          <input type="search" aria-label="What do you want to eat?" placeholder="What do you want to eat?" value={q.food}
            maxLength={80} autoComplete="off" enterKeyHint="search" onChange={(e) => change({ food: e.target.value })} />
        </form>
        <fieldset className="switch">
          <legend className="hidden">Drive or delivery</legend>
          <label>
            <input type="radio" name="mode" checked={q.mode === "drive"} onChange={() => change({ mode: "drive" })} />Drive
          </label>
          <label>
            {/* Cooking time counts too, so a short drive limit would hide everything. */}
            <input type="radio" name="mode" checked={q.mode === "delivery"}
              onChange={() => change({ mode: "delivery", maxMin: Math.max(45, q.maxMin) })} />Delivery
          </label>
        </fieldset>
      </div>
    </header>
  );
}

function Categories({ q, change }: { q: Query; change: Change }) {
  return (
    <ul className="categories" aria-label="Popular foods">
      {CATEGORIES.map((name) => {
        const food = name.toLowerCase();
        const on = q.food.trim().toLowerCase() === food;
        return (
          <li key={name}>
            <button aria-pressed={on} onClick={() => change({ food: on ? "" : food })}>
              <Dish art={artFor(food)} />
              {name}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function Filters({ q, change }: { q: Query; change: Change }) {
  // A shared link can hold a number that isn't in the list.
  const withCurrent = (list: number[], now: number | null) =>
    now && !list.includes(now) ? [...list, now].sort((a, b) => a - b) : list;
  return (
    <div className="filters">
      <select aria-label={q.mode === "drive" ? "Longest drive" : "Longest wait"} value={q.maxMin}
        onChange={(e) => change({ maxMin: Number(e.target.value) })}>
        {withCurrent(MINUTES, q.maxMin).map((m) => <option key={m} value={m}>Within {m} min</option>)}
      </select>
      <select aria-label="Most dollars per person" className={q.maxDollars ? "on" : ""} value={q.maxDollars ?? ""}
        onChange={(e) => change({ maxDollars: Number(e.target.value) || null })}>
        <option value="">Any price</option>
        {withCurrent(DOLLARS, q.maxDollars).map((d) => <option key={d} value={d}>Up to ${d} each</option>)}
      </select>
      <fieldset>
        <legend className="hidden">Price level</legend>
        {LEVELS.map(([level, name]) => (
          <label key={level}>
            <input type="checkbox" aria-label={name} checked={q.levels.includes(level)}
              onChange={(e) => change({ levels: e.target.checked ? [...q.levels, level] : q.levels.filter((l) => l !== level) })} />
            {"$".repeat(level)}
          </label>
        ))}
      </fieldset>
      {(q.maxDollars || q.levels.length > 0) && (
        <button onClick={() => change({ maxDollars: null, levels: [] })}>Clear price</button>
      )}
    </div>
  );
}

function Photo({ place, dish }: { place: Restaurant; dish: Result["dish"] }) {
  return (
    <div className="photo">
      {/* Relative, so it works both locally and under /menu-project on GitHub Pages. */}
      {place.photo ? <img src={`photos/${place.photo}.jpg`} alt="" /> : <Dish art={artFor(dish?.[0] ?? "", place.cuisine)} />}
    </div>
  );
}

function Facts({ r, mode }: { r: Result; mode: Query["mode"] }) {
  const { place } = r;
  return (
    <>
      <p>
        <b>{place.rating} <span className="star" aria-label="stars">★</span></b> ({place.reviews.toLocaleString("en-US")})
        {" • "}{mode === "drive" ? `${r.minutes} min drive` : `about ${r.minutes} min`}
      </p>
      <p>{"$".repeat(place.level)} • {place.perPerson ? "" : "roughly "}${r.dollars} per person</p>
    </>
  );
}

function Card({ r, best, mode, onOpen }: { r: Result; best: boolean; mode: Query["mode"]; onOpen: () => void }) {
  return (
    <li className="card">
      <Photo place={r.place} dish={r.dish} />
      {best && <span className="badge">Best match</span>}
      <h2><button onClick={onOpen}>{r.place.name}</button></h2>
      <Facts r={r} mode={mode} />
      {r.dish && <p className="has">{r.dish[0]} ${r.dish[1]}{!r.exact && <span> (close match)</span>}</p>}
      {!r.place.menu && <p>Menu not available</p>}
    </li>
  );
}

function Details({ r, food, mode, onClose }: { r: Result; food: string; mode: Query["mode"]; onClose: () => void }) {
  const { place, points } = r;
  const parts = [
    ["Menu match", points.menu, WEIGHTS.menu],
    ["Reviews", points.reviews, WEIGHTS.reviews],
    ["Travel time", points.time, WEIGHTS.time],
  ] as const;
  return (
    <dialog
      aria-labelledby="place-name"
      ref={(el) => { if (el && !el.open) el.showModal(); }}
      onClose={onClose}
      onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
    >
      <div className="sheet">
        <form method="dialog"><button aria-label="Close">✕</button></form>
        <Photo place={place} dish={r.dish} />
        <div className="body">
          <h2 id="place-name">{place.name}</h2>
          <Facts r={r} mode={mode} />
          <h3>Menu</h3>
          {place.menu ? (
            <ul className="menu">
              {place.menu.map((item) => (
                <li key={item[0]} className={item === r.dish ? "match" : ""}><span>{item[0]}</span><span>${item[1]}</span></li>
              ))}
            </ul>
          ) : (
            <p>We couldn’t find a menu for this place.</p>
          )}
          {food && (
            <>
              <h3>Why it ranks here: {Math.round(r.score)} out of 100</h3>
              <ul className="score">
                {parts.map(([name, got, most]) => (
                  <li key={name}><span>{name}</span><meter value={got} max={most} aria-hidden="true" /><span>{Math.round(got)} of {most}</span></li>
                ))}
              </ul>
              {place.reviews < 100 && <p>With so few reviews, the star rating counts for less.</p>}
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}

function Nothing({ food, missed, change }: { food: string; missed: { time: number; price: number; noDelivery: number }; change: Change }) {
  const longest = LIMITS.minutes[1];
  return (
    <div className="nothing">
      {missed.time + missed.price + missed.noDelivery === 0 && <p>Nobody serves that yet. Try a broader word, like noodles or Mexican.</p>}
      {missed.time > 0 && <p>{missed.time} further away <button onClick={() => change({ maxMin: longest })}>Show up to {longest} min</button></p>}
      {missed.price > 0 && <p>{missed.price} outside your price <button onClick={() => change({ maxDollars: null, levels: [] })}>Show any price</button></p>}
      {missed.noDelivery > 0 && <p>{missed.noDelivery} without delivery <button onClick={() => change({ mode: "drive" })}>Switch to driving</button></p>}
    </div>
  );
}
