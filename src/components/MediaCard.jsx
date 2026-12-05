import { Pause, Play } from "lucide-react";

export default function MediaCard({
  title,
  subtitle,
  cover,
  isCircular = false,
  isPlaying = false,
  onClick,
  onPlay,
}) {
  return (
    <div
      className="sp-media-card"
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
    >
      <div className={`sp-media-art-wrap ${isCircular ? "circular" : ""}`}>
        <img src={cover} alt={title} loading="lazy" decoding="async" />
        {onPlay && (
          <button
            type="button"
            className={`sp-card-play-btn ${isPlaying ? "playing" : ""}`}
            aria-label={isPlaying ? `Pause ${title}` : `Play ${title}`}
            onClick={(e) => {
              e.stopPropagation();
              onPlay();
            }}
          >
            {isPlaying ? (
              <Pause size={20} fill="currentColor" />
            ) : (
              <Play size={20} fill="currentColor" style={{ marginLeft: 2 }} />
            )}
          </button>
        )}
      </div>
      <h4 className="sp-card-title">{title}</h4>
      <p className="sp-card-subtitle">{subtitle}</p>
    </div>
  );
}
