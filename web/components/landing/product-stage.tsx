"use client";

import { useState, type ReactNode } from "react";
import ProductMark from "@/components/product-mark";
import { PRODUCTS, type ProductId } from "@/lib/products";

// A card for each product with the button that starts it, over their windows. Choosing a card, or a window, slides that
// window to the front. The last one waits behind.
export default function ProductStage({ windows, children }: { windows: Record<ProductId, ReactNode>; children?: ReactNode }) {
  const [front, setFront] = useState(0);
  return <div className="stage-area">
    <ul className="stage-cards">
      {PRODUCTS.map((p, i) => <li key={p.id} data-front={i === front || undefined}>
        <button type="button" aria-pressed={i === front} onClick={() => setFront(i)}>
          <ProductMark id={p.id} /><strong>{p.name}</strong><span>{p.job}</span>
        </button>
        <a className="button" href={p.start.href}>{p.start.label}</a>
      </li>)}
    </ul>
    <div className="stage">
      {children}
      {PRODUCTS.map((p, i) => {
        const place = ["front", "right", "behind", "left"][(i - front + PRODUCTS.length) % PRODUCTS.length];
        return <div key={p.id} className={`stage-window ${place}`} aria-hidden="true" onClick={() => setFront(i)}>{windows[p.id]}</div>;
      })}
    </div>
  </div>;
}
