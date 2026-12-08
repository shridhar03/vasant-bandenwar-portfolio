"use client";

import { useEffect, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%&*+=?/";

function scrambleOnce(word: string, resolved: number) {
  const letters = word.split("");
  return letters
    .map((ch, i) => {
      if (i < resolved || ch === " ") return ch;
      // mostly shuffled real letters (lower-case, like the word itself), some random glyphs
      const r = Math.random();
      if (r < 0.12) return " ";
      if (r < 0.7) return letters[Math.floor(Math.random() * letters.length)];
      const c = CHARS[Math.floor(Math.random() * CHARS.length)];
      return word === word.toLowerCase() ? c.toLowerCase() : c;
    })
    .join("");
}

/**
 * Bracket word whose inner letters keep shuffling and resolving.
 * Brackets stay fixed; the loop is ~2s (scramble → resolve → hold).
 */
export default function Scramble({ word, className = "" }: { word: string; className?: string }) {
  const [text, setText] = useState(word);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const id = window.setInterval(() => {
      frame = (frame + 1) % 40; // 40 × 50ms = 2s
      if (frame < 12) setText(scrambleOnce(word, 0));
      else if (frame < 26) setText(scrambleOnce(word, Math.floor(((frame - 12) / 14) * word.length)));
      else setText(word);
    }, 50);
    return () => window.clearInterval(id);
  }, [word]);

  return (
    <span className={`whitespace-nowrap ${className}`}>
      <span className="sr-only">({word})</span>
      <span aria-hidden="true">
        (<span className="whitespace-pre">{text}</span>)
      </span>
    </span>
  );
}
