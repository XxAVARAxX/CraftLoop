// Meko coin: an M crossed by two vertical lines, like a dollar sign.
export default function CoinIcon({ size = 20, stroke = 2, className, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke}
      strokeLinecap="round" strokeLinejoin="round" className={className} style={style} aria-hidden="true">
      <path d="M5 18.5V6l7 7.5L19 6v12.5" />
      <path d="M9.5 2.5v19M14.5 2.5v19" />
    </svg>
  );
}

export const usd = coins => `$${(coins / 10).toFixed(coins % 10 ? 2 : 0)}`;
