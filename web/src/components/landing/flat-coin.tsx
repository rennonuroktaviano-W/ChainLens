/** Gambar pengganti koin 3D selama dimuat, atau kalau browser tidak mendukung WebGL. */
export function FlatCoin({ className }: { className?: string }) {
  return (
    <svg viewBox="-110 -110 220 220" aria-hidden="true" className={className}>
      <circle r="104" fill="#C9571D" />
      <circle r="74" fill="#F39A3E" />
      <path
        d="M-48 -50L-18 -36H18L48 -50Q56 -20 54 5C50 38 25 49 0 49S-50 38 -54 5Q-56 -20 -48 -50Z"
        fill="#FFB765"
      />
      <ellipse cx="-22" cy="-2" rx="9" ry="12" fill="#2A1510" />
      <ellipse cx="22" cy="-2" rx="9" ry="12" fill="#2A1510" />
      <path d="M-15 20Q-6 30 0 17Q6 30 15 20" fill="none" stroke="#2A1510" strokeWidth="3" />
    </svg>
  );
}
