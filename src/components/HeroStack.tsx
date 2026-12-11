import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface Item {
  slug: string;
  title: string;
  subtitle: string;
  image: string;
}

// Resting pose for each position in the stack, front card first.
const POSES = [
  { x: 0, y: 0, rotate: -2, scale: 1, opacity: 1 },
  { x: 34, y: -22, rotate: 4, scale: 0.94, opacity: 1 },
  { x: 64, y: -40, rotate: 9, scale: 0.88, opacity: 0.9 },
  { x: 88, y: -54, rotate: 13, scale: 0.82, opacity: 0.6 },
  { x: 104, y: -64, rotate: 16, scale: 0.78, opacity: 0 },
];

export default function HeroStack({ items }: { items: Item[] }) {
  const [order, setOrder] = useState(items.map((_, i) => i));
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce) return;
    const id = setInterval(() => {
      setOrder((o) => [...o.slice(1), o[0]]);
    }, 3200);
    return () => clearInterval(id);
  }, [paused, reduce]);

  const front = items[order[0]];

  return (
    <div
      className="relative w-full max-w-[34rem] mx-auto"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative aspect-[16/10] mt-16 mr-24 sm:mr-28">
        {items.map((item, i) => {
          const pos = order.indexOf(i);
          const pose = POSES[Math.min(pos, POSES.length - 1)];
          const isFront = pos === 0;
          return (
            <motion.a
              key={item.slug}
              href={`/play/${item.slug}`}
              tabIndex={isFront ? 0 : -1}
              aria-hidden={!isFront}
              aria-label={isFront ? `Play ${item.title}` : undefined}
              className="group absolute inset-0 block rounded-xl overflow-hidden bg-surface-raised border border-black/5 shadow-[0_20px_50px_-12px_rgba(45,45,45,0.35)]"
              style={{ zIndex: items.length - pos, pointerEvents: isFront ? "auto" : "none", transformOrigin: "bottom left" }}
              initial={false}
              animate={pose}
              transition={{ type: "spring", stiffness: 140, damping: 20, mass: 0.9 }}
            >
              <img
                src={item.image}
                alt=""
                width={960}
                height={600}
                className="w-full h-full object-cover object-top"
                loading={i === 0 ? "eager" : "lazy"}
              />
              {isFront && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/0 group-hover:bg-black/20 transition-colors">
                  <span className="flex items-center justify-center w-16 h-16 rounded-full bg-white/95 shadow-lg opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 transition-all duration-300">
                    <svg className="w-6 h-6 text-text-primary ml-0.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z" />
                    </svg>
                  </span>
                </span>
              )}
            </motion.a>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-between gap-4 mr-24 sm:mr-28">
        <motion.div
          key={front.slug}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="min-w-0"
        >
          <p className="text-[11px] font-semibold uppercase tracking-widest text-accent">{front.subtitle}</p>
          <p className="font-serif text-xl text-text-primary truncate">{front.title}</p>
        </motion.div>
        <div className="flex gap-1.5 shrink-0" role="tablist" aria-label="Projects">
          {items.map((item, i) => (
            <button
              key={item.slug}
              type="button"
              role="tab"
              aria-selected={order[0] === i}
              aria-label={item.title}
              onClick={() => setOrder([...items.keys()].map((k) => (i + k) % items.length))}
              className={
                "h-1.5 rounded-full transition-all duration-300 cursor-pointer " +
                (order[0] === i ? "w-6 bg-accent" : "w-1.5 bg-text-secondary/30 hover:bg-text-secondary/60")
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}
