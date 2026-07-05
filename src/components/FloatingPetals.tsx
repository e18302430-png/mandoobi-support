const PETALS = [
  { left: "4%", size: 18, duration: 13, delay: 0, drift: 40, opacity: 0.7 },
  { left: "14%", size: 12, duration: 9, delay: 2, drift: -30, opacity: 0.5 },
  { left: "24%", size: 22, duration: 16, delay: 4, drift: 60, opacity: 0.6 },
  { left: "36%", size: 14, duration: 11, delay: 1, drift: -50, opacity: 0.55 },
  { left: "48%", size: 20, duration: 15, delay: 6, drift: 30, opacity: 0.65 },
  { left: "60%", size: 16, duration: 10, delay: 3, drift: -40, opacity: 0.5 },
  { left: "70%", size: 24, duration: 17, delay: 5, drift: 50, opacity: 0.6 },
  { left: "80%", size: 13, duration: 12, delay: 2.5, drift: -25, opacity: 0.55 },
  { left: "90%", size: 19, duration: 14, delay: 7, drift: 35, opacity: 0.6 },
  { left: "95%", size: 11, duration: 9.5, delay: 8, drift: -20, opacity: 0.45 },
];

export default function FloatingPetals({ className = "" }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    >
      {PETALS.map((p, i) => (
        <span
          key={i}
          className="animate-petal absolute top-0 block rounded-[60%_40%_60%_40%] bg-gradient-to-br from-rose to-rose-light"
          style={{
            left: p.left,
            width: p.size,
            height: p.size * 0.8,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            opacity: p.opacity,
            ["--drift" as string]: `${p.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
