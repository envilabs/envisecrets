import type { ProductId } from "@/lib/products";

const EMBER = ["#ff5a1f", "#ff9b3d", "#ffc07a"];

// Each product moves the same bar and three dots of the Envi logo. They share one 36-unit square.
const MARKS: Record<ProductId, { bar: string; dots: [number, number][] }> = {
  secrets: { bar: "M5 10.5H31", dots: [[5, 25.5], [18, 25.5], [31, 25.5]] },
  // A ring: the bar bends over the top and the dots close it.
  authenticator: { bar: "M6.742 11.5A13 13 0 0 1 29.258 11.5", dots: [[6.742, 24.5], [18, 31], [29.258, 24.5]] },
  // A corner: the bar folds around the dots.
  vault: { bar: "M5 5H22A9 9 0 0 1 31 14V31", dots: [[5, 18], [18, 18], [18, 31]] },
  // An arrow: the dots point ahead and the bar carries them on.
  send: { bar: "M18.79 5 31.79 18 18.79 31", dots: [[4.21, 8.81], [13.4, 18], [4.21, 27.19]] },
};

/** `plain` draws the mark in one colour, for use on ember. */
export default function ProductMark({ id, plain = false }: { id: ProductId; plain?: boolean }) {
  const { bar, dots } = MARKS[id];
  return <svg className="product-mark" viewBox="0 0 36 36" aria-hidden="true">
    <path d={bar} fill="none" stroke="currentColor" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
    {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill={plain ? "currentColor" : EMBER[i]} />)}
  </svg>;
}
