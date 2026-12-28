import type { ReactNode } from "react";
import type { Art } from "../lib/dish-art.ts";

// Every dish is drawn from above in a 200 x 200 box, like plates on a table.

// Rounded so the server and every browser print identical numbers.
const n = (v: number) => Math.round(v * 10) / 10;
const polar = (deg: number, r: number) =>
  [n(100 + r * Math.cos((deg * Math.PI) / 180)), n(100 + r * Math.sin((deg * Math.PI) / 180))] as const;
const times = (count: number, draw: (i: number) => ReactNode) => Array.from({ length: count }, (_, i) => draw(i));
const scatter = (count: number, r: number, draw: (x: number, y: number, i: number) => ReactNode) =>
  times(count, (i) => draw(...polar(i * 137.5, r * Math.sqrt((i + 0.5) / count)), i));

const Plate = ({ rim = "#fff", well = "#f0f3ec" }) => (
  <>
    <circle cx="100" cy="100" r="98" fill={rim} />
    <circle cx="100" cy="100" r="76" fill={well} />
  </>
);
const Bowl = ({ rim, inside, soup }: { rim: string; inside: string; soup: string }) => (
  <>
    <circle cx="100" cy="100" r="98" fill={rim} />
    <circle cx="100" cy="100" r="89" fill={inside} />
    <circle cx="100" cy="103" r="80" fill={soup} />
  </>
);
const Leaf = ({ x, y, turn, size = 1, fill = "#2f9e4f" }: { x: number; y: number; turn: number; size?: number; fill?: string }) => (
  <g transform={`translate(${x} ${y}) rotate(${n(turn)}) scale(${size})`}>
    <path d="M0-14C10-8 10 6 0 14C-10 6-10-8 0-14Z" fill={fill} />
    <path d="M0-10V11" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" />
  </g>
);
const Lime = ({ x, y, turn = 0 }: { x: number; y: number; turn?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path d="M-17 0A17 17 0 0 1 17 0Z" fill="#4fae3a" />
    <path d="M-13.5-1.5A13.5 13.5 0 0 1 13.5-1.5Z" fill="#d9f08a" />
    <path d="M0-1.5V-14M0-1.5L-9.5-11M0-1.5L9.5-11" stroke="#8fcf4f" strokeWidth="1.5" />
  </g>
);
const Noodles = ({ color, shade }: { color: string; shade: string }) => (
  <g fill="none" strokeLinecap="round">
    {times(9, (i) => {
      const d = `M${38 + (i % 3) * 5} ${62 + i * 10}q16-15 32 0t32 0t32 0t${18 - (i % 3) * 4}-3`;
      return (
        <g key={i}>
          <path d={d} stroke={shade} strokeWidth="8" />
          <path d={d} stroke={color} strokeWidth="5" />
        </g>
      );
    })}
  </g>
);
const Scallion = ({ x, y }: { x: number; y: number }) => (
  <circle cx={x} cy={y} r="4" fill="#dcf5b5" stroke="#3da447" strokeWidth="2.5" />
);

const ART: Record<Art, () => ReactNode> = {
  tacos: () => (
    <>
      <Plate rim="#2f7fd1" well="#e8f3ff" />
      <g transform="rotate(-18 100 100)">
        {[80, 114, 148].map((y) => (
          <g key={y} transform={`translate(100 ${y})`}>
            <path d="M-54 3A54 54 0 0 1 54 3Z" fill="#0b2e20" opacity=".14" />
            {times(13, (i) => {
              const a = ((188 + i * 13.7) * Math.PI) / 180;
              return (
                <circle key={i} cx={n(48 * Math.cos(a))} cy={n(46 * Math.sin(a))} r={i % 3 ? 8 : 7}
                  fill={["#8f3a1b", "#57b34a", "#b64f22", "#f79ab8"][i % 4]} />
              );
            })}
            <path d="M-50 0A50 45 0 0 1 50 0Q0 9-50 0Z" fill="#f4b63f" />
            <path d="M-42-4A42 36 0 0 1 42-4" fill="none" stroke="#ffd77c" strokeWidth="4" strokeLinecap="round" />
            {[[-24, -13], [-6, -26], [14, -12], [27, -20], [4, -8]].map(([x, dy]) => (
              <circle key={x} cx={x} cy={dy} r="2.8" fill="#d28a22" />
            ))}
          </g>
        ))}
      </g>
      <Lime x={158} y={140} turn={-40} />
    </>
  ),
  ramen: () => (
    <>
      <Bowl rim="#c92f22" inside="#7d1a14" soup="#e8993a" />
      <Noodles color="#ffe6a3" shade="#d9a24a" />
      <path d="M118 28L164 48L146 88L102 70Z" fill="#17382c" />
      <path d="M124 36L154 49M119 47L149 60M114 58L144 71" stroke="#2b5a48" strokeWidth="2" />
      <circle cx="66" cy="72" r="25" fill="#c9705a" />
      <circle cx="66" cy="72" r="19" fill="#eba68f" />
      <path d="M66 72m-12 0a12 12 0 1 1 12 12a7 7 0 1 1 4-13" fill="none" stroke="#fff0e6" strokeWidth="4" strokeLinecap="round" />
      <g transform="rotate(24 126 124)">
        <ellipse cx="126" cy="124" rx="23" ry="28" fill="#fffaf0" />
        <circle cx="126" cy="127" r="14" fill="#f58a1f" />
        <circle cx="122" cy="122" r="4.5" fill="#ffc46b" />
      </g>
      {[[70, 122], [82, 136], [61, 138], [88, 112], [76, 152], [97, 150]].map(([x, y]) => <Scallion key={x} x={x} y={y} />)}
    </>
  ),
  pizza: () => (
    <>
      <circle cx="100" cy="100" r="98" fill="#c9782b" />
      <circle cx="100" cy="100" r="94" fill="#e9a44b" />
      <circle cx="100" cy="100" r="82" fill="#d63a22" />
      <circle cx="100" cy="100" r="78" fill="#ffcd55" />
      {scatter(16, 70, (x, y, i) => <circle key={i} cx={x} cy={y} r={7 + (i % 3) * 3} fill="#ffe28f" />)}
      {[10, 62, 118, 170, 226, 290].map((a) => {
        const [x, y] = polar(a, 54);
        return (
          <g key={a}>
            <circle cx={x} cy={y} r="15" fill="#a82015" />
            <circle cx={x} cy={y} r="12.5" fill="#d8402b" />
            <circle cx={x - 4} cy={y - 4} r="2.5" fill="#f08672" />
            <circle cx={x + 4} cy={y + 3} r="2" fill="#a82015" />
          </g>
        );
      })}
      <circle cx="98" cy="97" r="14" fill="#d8402b" stroke="#a82015" strokeWidth="2.5" />
      <Leaf x={126} y={76} turn={50} /><Leaf x={72} y={118} turn={-30} /><Leaf x={110} y={134} turn={100} /><Leaf x={78} y={64} turn={140} size={0.8} />
      <path d="M100 4V196M17 52L183 148M17 148L183 52" stroke="#a8601d" strokeWidth="2.5" opacity=".55" />
    </>
  ),
  salad: () => (
    <>
      <Bowl rim="#a8652f" inside="#7c4519" soup="#2c7a3a" />
      {scatter(34, 76, (x, y, i) => (
        <Leaf key={i} x={x} y={y} turn={i * 71} size={1.7} fill={["#3f9e46", "#79c24a", "#2c8241", "#a5d65a"][i % 4]} />
      ))}
      {[[66, 72], [136, 80], [92, 142], [146, 128]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="15" fill="#d92f25" />
          <circle cx={x} cy={y} r="11" fill="#f4644f" />
          <path d={`M${x - 9} ${y}H${x + 9}M${x} ${y - 9}V${y + 9}`} stroke="#ffc4a8" strokeWidth="3" />
        </g>
      ))}
      {[[104, 58], [58, 116], [116, 108]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="16" fill="#3c9446" />
          <circle cx={x} cy={y} r="13" fill="#e2f6bd" />
          {times(6, (i) => {
            const a = (i * Math.PI) / 3;
            return <circle key={i} cx={n(x + 6.5 * Math.cos(a))} cy={n(y + 6.5 * Math.sin(a))} r="1.7" fill="#a9d477" />;
          })}
        </g>
      ))}
      {[[84, 92], [126, 146], [152, 102]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" fill="#ffd6e4" stroke="#4b2350" strokeWidth="5" />
      ))}
    </>
  ),
  sushi: () => (
    <>
      <Plate rim="#26344d" well="#1b2740" />
      {[[62, 66], [100, 52], [138, 66]].map(([x, y], i) => (
        <g key={x}>
          <circle cx={x} cy={y} r="20" fill="#0d1512" />
          <circle cx={x} cy={y} r="16.5" fill="#fffdf6" />
          <circle cx={x} cy={y} r="9" fill={["#ff7f50", "#7cc653", "#ff5d6c"][i]} />
          <circle cx={x - 3} cy={y + 2} r="4" fill={["#ffd9c7", "#d8f2b8", "#ffd0d4"][i]} />
        </g>
      ))}
      {[[62, "#ff8551", "#ffc3a3"], [100, "#e8384a", "#ff8d97"], [138, "#ff8551", "#ffc3a3"]].map(([x, fish, fat]) => (
        <g key={x} transform={`translate(${x} 116) rotate(12)`}>
          <rect x="-16" y="-31" width="32" height="64" rx="15" fill="#fffdf6" />
          <rect x="-14" y="-28" width="28" height="58" rx="13" fill={fish as string} />
          <path d="M-12-12L12-20M-13 2L13-6M-13 16L13 8" stroke={fat as string} strokeWidth="3.5" strokeLinecap="round" />
        </g>
      ))}
      <circle cx="84" cy="163" r="8" fill="#9ccc4e" /><circle cx="90" cy="159" r="6" fill="#b5de69" />
      <path d="M106 166q6-14 14-3q8-12 12 0q-12 10-26 3Z" fill="#ffb3c4" />
    </>
  ),
  burger: () => (
    <>
      <Plate rim="#ffcf4d" well="#fff6dc" />
      <g strokeLinecap="round" strokeWidth="11">
        {[[138, 52, 164, 92], [150, 62, 134, 104], [160, 78, 142, 128], [130, 62, 158, 116], [168, 100, 140, 146], [148, 110, 164, 134]].map(([a, b, c, d], i) => (
          <path key={i} d={`M${a} ${b}L${c} ${d}`} stroke={i % 2 ? "#ffd65c" : "#f5b52e"} />
        ))}
      </g>
      {times(16, (i) => {
        const a = (i * Math.PI) / 8;
        return <circle key={i} cx={n(80 + 50 * Math.cos(a))} cy={n(98 + 50 * Math.sin(a))} r="11" fill={i % 2 ? "#5fb846" : "#83cf55"} />;
      })}
      <rect x="34" y="52" width="92" height="92" rx="5" fill="#ffb81f" transform="rotate(20 80 98)" />
      <circle cx="80" cy="98" r="49" fill="#b8651d" />
      <circle cx="80" cy="96" r="47" fill="#dc8a34" />
      <circle cx="74" cy="88" r="32" fill="#eda550" />
      {[[60, 72], [82, 64], [102, 80], [56, 94], [78, 88], [100, 104], [70, 112], [90, 124], [50, 114], [112, 94]].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx="4.5" ry="2.7" fill="#fff1cc" transform={`rotate(${i * 47} ${x} ${y})`} />
      ))}
      <circle cx="126" cy="156" r="13" fill="#fff" /><circle cx="126" cy="156" r="10" fill="#d92f25" />
    </>
  ),
  pho: () => (
    <>
      <Bowl rim="#f7fbff" inside="#2f6fc4" soup="#c98a45" />
      <Noodles color="#fffaf0" shade="#ddb98a" />
      {[[70, 66, -20], [104, 56, 12], [86, 88, 30]].map(([x, y, turn]) => (
        <g key={x} transform={`translate(${x} ${y}) rotate(${turn})`}>
          <path d="M-25-6Q-8-19 14-13T25 6Q8 17-10 13T-25-6Z" fill="#b85c50" />
          <path d="M-16-3Q0-10 15 0M-13 5Q0-1 13 7" stroke="#eeb3a3" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      ))}
      <Leaf x={134} y={92} turn={30} size={1.4} /><Leaf x={146} y={110} turn={80} size={1.3} fill="#4bb35c" /><Leaf x={126} y={114} turn={-20} size={1.3} fill="#218343" />
      {[[74, 132], [92, 142], [60, 118]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" fill="#ffe3b0" stroke="#e03324" strokeWidth="4" />
      ))}
      {[[106, 128], [116, 144], [82, 114]].map(([x, y]) => <Scallion key={x} x={x} y={y} />)}
      <Lime x={134} y={156} turn={-25} />
    </>
  ),
  curry: () => (
    <>
      <Bowl rim="#7a3fa0" inside="#552577" soup="#ee7d1b" />
      <path d="M100 23A80 80 0 0 0 100 183Q66 142 92 104T100 23Z" fill="#fffaf0" />
      {scatter(40, 74, (x, y, i) => x < 74 && <ellipse key={i} cx={x} cy={y} rx="5" ry="2" fill="#e6dcc6" transform={`rotate(${i * 53} ${x} ${y})`} />)}
      {[[124, 62], [146, 88], [118, 102], [142, 124], [114, 142]].map(([x, y], i) => (
        <g key={i} transform={`rotate(${i * 38} ${x} ${y})`}>
          <rect x={x - 14} y={y - 11} width="28" height="23" rx="9" fill="#b34a0d" />
          <rect x={x - 11} y={y - 9} width="21" height="14" rx="7" fill="#d9691f" />
        </g>
      ))}
      <path d="M106 80q20 8 28-4M126 146q18 0 26-14" stroke="#ffe5bd" strokeWidth="4" fill="none" strokeLinecap="round" />
      <Leaf x={106} y={120} turn={60} /><Leaf x={132} y={106} turn={-15} /><Leaf x={126} y={82} turn={110} size={0.8} />
    </>
  ),
  pasta: () => (
    <>
      <Plate rim="#ff9d85" well="#fff3ec" />
      <circle cx="100" cy="100" r="66" fill="#e0a63a" />
      <g fill="none" stroke="#ffdc80" strokeWidth="5">
        {times(6, (i) => <ellipse key={i} cx={100 + (i % 2) * 4} cy="100" rx={14 + i * 10} ry={11 + i * 10} transform={`rotate(${i * 33} 100 100)`} />)}
      </g>
      <path d="M66 82Q82 54 112 64T140 98Q142 134 108 136T62 116Q56 98 66 82Z" fill="#d63a22" />
      {[[84, 88], [116, 86], [100, 114]].map(([x, y]) => (
        <g key={x}><circle cx={x} cy={y} r="17" fill="#7b3516" /><circle cx={x - 3} cy={y - 4} r="10" fill="#9c4b22" /></g>
      ))}
      <Leaf x={104} y={74} turn={60} /><Leaf x={122} y={112} turn={-30} />
    </>
  ),
  grill: () => (
    <>
      <Plate rim="#3d4a44" well="#2c3732" />
      <path d="M40 92Q44 50 92 48T156 78Q168 116 128 124T78 142Q36 136 40 92Z" fill="#5e2612" />
      <path d="M46 90Q52 56 92 54T150 80Q158 108 124 116T80 134Q44 126 46 90Z" fill="#96451f" />
      <path d="M62 116L98 58M84 126L120 62M110 118L140 70" stroke="#4a1b0b" strokeWidth="6" strokeLinecap="round" />
      <Leaf x={136} y={138} turn={50} size={1.3} /><Leaf x={120} y={148} turn={95} size={1.2} fill="#57b34a" />
      <Lime x={74} y={160} turn={15} />
    </>
  ),
  plate: () => (
    <>
      <Plate />
      <g stroke="#7f9489" strokeWidth="6" strokeLinecap="round" fill="none">
        <path d="M80 60V84Q80 94 72 94T64 84V60M72 60V142" />
        <path d="M126 142V60Q142 74 138 104H126" />
      </g>
    </>
  ),
};

export function Dish({ art }: { art: Art }) {
  return <svg className="dish-art" viewBox="0 0 200 200" aria-hidden="true">{ART[art]()}</svg>;
}
