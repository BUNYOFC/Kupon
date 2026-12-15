/** Visual punch card: filled cups for collected stamps, the last slot is the reward. */
export default function StampGrid({ stamps, required, color }) {
  const current = stamps % required;
  const full = stamps >= required;
  return (
    <div className="stamp-grid" style={{ '--brand': color }}>
      {Array.from({ length: required }, (_, i) => {
        const filled = full || i < current;
        const isReward = i === required - 1;
        return (
          <span key={i} className={`stamp ${filled ? 'filled' : ''} ${isReward ? 'reward' : ''}`}>
            {isReward ? '🎁' : filled ? '☕' : ''}
          </span>
        );
      })}
    </div>
  );
}
