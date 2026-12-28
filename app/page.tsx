"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, type SubmitEvent } from "react";
import { restaurants } from "../lib/sample-data.ts";
import { parseQuery, search, WEIGHTS, type Query, type Result } from "../lib/search.ts";

const EXAMPLES = ["birria tacos", "ramen", "pizza", "chicken curry"];
const LEVELS = [
  [1, "Cheap"],
  [2, "Moderate"],
  [3, "Pricey"],
  [4, "Splurge"],
] as const;

export default function Page() {
  return (
    <Suspense fallback={<Finder q={parseQuery({})} />}>
      <FinderFromUrl />
    </Suspense>
  );
}

function showResults() {
  document.getElementById("results")?.scrollIntoView();
}

function FinderFromUrl() {
  const params = useSearchParams();
  // Results render after the browser's and router's own jump, so jump again.
  useEffect(() => {
    if (location.hash === "#results") showResults();
  }, [params]);
  return <Finder q={parseQuery(Object.fromEntries([...params.keys()].map((k) => [k, params.getAll(k)])))} />;
}

function Finder({ q }: { q: Query }) {
  const { results, missed } = search(restaurants, q);

  return (
    <main>
      {/* The key resets the fields when an example link changes the URL. */}
      <SearchCheck key={JSON.stringify(q)} q={q} count={q.food ? results.length : null} />
      <section className="results" id="results" aria-label="Results">
        {q.food && <a className="change" href="#search">Change search</a>}
        {!q.food ? (
          <Start />
        ) : results.length ? (
          <>
            <h2>Best places for {q.food}</h2>
            <ol>
              {results.map((r) => (
                <Place key={r.place.name} r={r} mode={q.mode} />
              ))}
            </ol>
          </>
        ) : (
          <Nothing q={q} missed={missed} />
        )}
        <p className="sample">These restaurants, prices and drive times are made up for testing.</p>
      </section>
    </main>
  );
}

function SearchCheck({ q, count }: { q: Query; count: number | null }) {
  const router = useRouter();
  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = [...new FormData(event.currentTarget)].map(([k, v]) => [k, String(v)]);
    router.push(`?${new URLSearchParams(fields)}#results`, { scroll: false });
    showResults(); // The same search again changes nothing in the URL
  }
  return (
    <form className="check" id="search" role="search" onSubmit={submit}>
      <h1>What are you hungry for?</h1>
      <label className="row">
        <span>Food</span>
        <input name="food" defaultValue={q.food} placeholder="Tacos, ramen, Thai" maxLength={80} enterKeyHint="search" autoComplete="off" required />
      </label>
      <fieldset className="row">
        <legend>How</legend>
        <label><input type="radio" name="mode" value="drive" defaultChecked={q.mode === "drive"} /> I’ll drive</label>
        <label><input type="radio" name="mode" value="delivery" defaultChecked={q.mode === "delivery"} /> Delivery</label>
      </fieldset>
      <label className="row">
        <span>Most minutes</span>
        <input name="min" type="number" inputMode="numeric" min={1} max={120} defaultValue={q.maxMin} required />
      </label>
      <label className="row">
        <span>Most dollars per person</span>
        <input name="dollars" type="number" inputMode="numeric" min={1} max={1000} defaultValue={q.maxDollars ?? ""} placeholder="Any" />
      </label>
      <fieldset className="row">
        <legend>Price level</legend>
        {LEVELS.map(([level, label]) => (
          <label key={level} title={label}>
            <input type="checkbox" name="level" value={level} aria-label={label} defaultChecked={q.levels.includes(level)} />
            {" "}{"$".repeat(level)}
          </label>
        ))}
      </fieldset>
      <button>Find food</button>
      {count !== null && (
        <p className="total">
          <span>Places found</span> <b>{count}</b>
        </p>
      )}
    </form>
  );
}

function Place({ r, mode }: { r: Result; mode: Query["mode"] }) {
  const { place, dish, points } = r;
  const menuNote = !dish
    ? "We couldn’t find a menu, so this is matched on food type only."
    : r.exact ? null : "Close match, not exactly what you asked for.";
  return (
    <li>
      <h3>{place.name}</h3>
      {dish && (
        <p className="dish">
          <span>{dish[0]}</span>
          <i aria-hidden="true" />
          <b>${dish[1]}</b>
        </p>
      )}
      {menuNote && <p className="note">{menuNote}</p>}
      <ul className="facts">
        <li>{mode === "drive" ? `${r.minutes} min drive` : `About ${r.minutes} min delivery (estimate)`}</li>
        <li>{place.rating} stars from {place.reviews.toLocaleString("en-US")} reviews</li>
        <li>
          {"$".repeat(place.level)}, about ${r.dollars} a person{!place.perPerson && " (guess from price level)"}
        </li>
      </ul>
      <details>
        <summary>Why it scored {Math.round(r.score)} out of 100</summary>
        <p>
          Menu match {Math.round(points.menu)} of {WEIGHTS.menu}, reviews {Math.round(points.reviews)} of{" "}
          {WEIGHTS.reviews}, travel time {Math.round(points.time)} of {WEIGHTS.time}.
          {place.reviews < 100 && " With so few reviews, the star rating counts for less."}
        </p>
      </details>
    </li>
  );
}

function Start() {
  return (
    <>
      <h2>Try one of these</h2>
      <ul className="examples">
        {EXAMPLES.map((food) => (
          <li key={food}><Link href={{ query: { food }, hash: "results" }}>{food}</Link></li>
        ))}
      </ul>
    </>
  );
}

function Nothing({ q, missed }: { q: Query; missed: { time: number; price: number; noDelivery: number } }) {
  const places = (n: number) => (n === 1 ? "1 place" : `${n} places`);
  const reasons = [
    missed.time && `${places(missed.time)} would take longer than ${q.maxMin} minutes. Allow more time.`,
    missed.price && `${places(missed.price)} fell outside your price limits. Raise the budget or add a price level.`,
    missed.noDelivery && `${places(missed.noDelivery)} didn’t offer delivery. Switch to driving.`,
  ].filter(Boolean);
  return (
    <>
      <h2>No {q.food} within those limits</h2>
      {reasons.length ? (
        <ul className="reasons">{reasons.map((r) => <li key={r as string}>{r}</li>)}</ul>
      ) : (
        <p>Nobody in the list serves that. Try a broader word, like “noodles” or “Mexican”.</p>
      )}
    </>
  );
}
