import './HeartButton.css'

export default function HeartButton({
  isFavorite = false,
  onClick,
  label = 'Save to favourites',
  className = '',
  compact = false,
}) {
  return (
    <button
      type="button"
      className={`heart-btn ${isFavorite ? 'is-favorite' : ''} ${compact ? 'is-compact' : ''} ${className}`.trim()}
      onClick={onClick}
      aria-label={isFavorite ? 'Remove from favourites' : label}
      aria-pressed={isFavorite}
      title={isFavorite ? 'Remove from favourites' : label}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  )
}
