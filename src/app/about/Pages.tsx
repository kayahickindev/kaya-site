"use client";

import { Children, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

// Fit whole paragraphs to the remaining space, including after a font change
// or rotation. Off-page blocks keep their width for measurement, but are
// inert, outside the reading order and never part of the scrollable area.
export function Pages({ children, className }: { children: ReactNode; className: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const controls = useRef<HTMLDivElement>(null);
  const blocks = Children.toArray(children);
  const [starts, setStarts] = useState([0]);
  const [selection, setSelection] = useState(0);
  const page = starts.findLastIndex((index) => index <= selection);
  const start = starts[page];
  const end = starts[page + 1] ?? blocks.length;

  useLayoutEffect(() => {
    const box = frame.current!;
    const content = body.current!;
    const pager = controls.current!;
    const parts = Array.from(content.children);
    function measure() {
      if (!box.clientHeight) {
        setSelection(0);
        return;
      }
      const gap = parseFloat(getComputedStyle(content).rowGap);
      const heights = parts.map((el) => el.getBoundingClientRect().height);
      const total = heights.reduce((sum, h) => sum + h + gap, -gap);
      const breaks = [0];
      if (total > box.clientHeight) {
        const room = box.clientHeight - pager.offsetHeight;
        let used = 0;
        for (const [i, height] of heights.entries()) {
          if (used && used + height > room) {
            breaks.push(i);
            used = 0;
          }
          used += height + gap;
        }
      }
      // Keep the closing page from being just one short sentence or link.
      const last = breaks.length - 1;
      if (last > 0 && breaks[last] === heights.length - 1 && breaks[last] - breaks[last - 1] > 1) {
        const pair = heights.at(-1)! + gap + heights.at(-2)!;
        if (pair + pager.offsetHeight <= box.clientHeight) breaks[last]--;
      }
      setStarts((prev) => (prev.join() === breaks.join() ? prev : breaks));
    }
    measure();
    const observer = new ResizeObserver(measure);
    for (const element of [box, pager, ...parts]) observer.observe(element);
    return () => observer.disconnect();
  }, [blocks.length]);

  return (
    <div className={"reading " + className} ref={frame} data-pages={starts.length}>
      <div className="passages" ref={body}>
        {blocks.map((block, i) => (
          <div key={i} className="passage" inert={i < start || i >= end}>
            {block}
          </div>
        ))}
      </div>
      <div className="pager" ref={controls} inert={starts.length === 1}>
        <button
          type="button"
          aria-label="Previous page"
          aria-disabled={!page}
          onClick={() => page > 0 && setSelection(starts[page - 1])}
        >
          <ArrowLeft aria-hidden /> Back
        </button>
        <span aria-live="polite">
          Page {page + 1} of {starts.length}
        </span>
        <button
          type="button"
          aria-label="Next page"
          aria-disabled={page + 1 === starts.length}
          onClick={() => page + 1 < starts.length && setSelection(starts[page + 1])}
        >
          Next <ArrowRight aria-hidden />
        </button>
      </div>
    </div>
  );
}
