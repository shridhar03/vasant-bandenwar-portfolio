/** Splits text into inline-block words so they can be revealed one by one. */
export default function Words({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(" ");
  return (
    <>
      {parts.map((w, i) => (
        <span key={i} className={`word ${className}`}>
          {w}
          {i < parts.length - 1 ? " " : ""}
        </span>
      ))}
    </>
  );
}
