export default function SunLogo({ size = 32, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Surfer Grill sun logo"
    >
      {/* Rays */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
        <line
          key={i}
          x1="32"
          y1="32"
          x2={32 + 26 * Math.cos((deg * Math.PI) / 180)}
          y2={32 + 26 * Math.sin((deg * Math.PI) / 180)}
          stroke="#F97316"
          strokeWidth="4"
          strokeLinecap="round"
        />
      ))}
      {/* Core circle */}
      <circle cx="32" cy="32" r="14" fill="#F97316" />
      {/* Inner highlight */}
      <circle cx="27" cy="27" r="4" fill="#FED7AA" opacity="0.5" />
    </svg>
  );
}
