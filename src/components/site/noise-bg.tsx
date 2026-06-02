export function NoiseBg() {
  return (
    <svg aria-hidden className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.012]">
      <filter id="paper-noise">
        <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="4" stitchTiles="stitch" />
      </filter>
      <rect width="100%" height="100%" filter="url(#paper-noise)" />
    </svg>
  );
}
