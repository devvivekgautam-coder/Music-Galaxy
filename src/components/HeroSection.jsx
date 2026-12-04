import { useMemo } from "react";
import { getUniqueArtistCount, songs } from "../data/songs";
import { useGalaxy } from "../context/GalaxyContext";

export default function HeroSection() {
  const { scrollToMain, shufflePlay } = useGalaxy();
  const artistCount = useMemo(() => getUniqueArtistCount(), []);

  return (
    <section className="hero-section" id="top">
      <div className="hero-content">
        <div className="hero-badge">
          <i className="fa-solid fa-satellite" />
          &nbsp; Live in the Cosmos
        </div>
        <h1 className="hero-title">
          Tune Into Your
          <br />
          <span className="hero-gradient-text">Music Galaxy</span>
        </h1>
        <p className="hero-desc">
          Millions of desi beats. Zero limits.
          <br />
          Ek click mein apni duniya mein kho jao.
        </p>
        <div className="hero-actions">
          <button
            className="hero-btn-primary"
            type="button"
            onClick={scrollToMain}
          >
            <i className="fa-solid fa-play" /> Abhi Sunao
          </button>
          <button
            className="hero-btn-secondary"
            type="button"
            onClick={shufflePlay}
          >
            <i className="fa-solid fa-shuffle" /> Shuffle Play
          </button>
        </div>
        <div className="hero-stats">
          <div className="stat">
            <span className="stat-num">{songs.length}</span>
            <span className="stat-label">Songs</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-num">{artistCount}+</span>
            <span className="stat-label">Artists</span>
          </div>
          <div className="stat-divider" />
          <div className="stat">
            <span className="stat-num">∞</span>
            <span className="stat-label">Vibes</span>
          </div>
        </div>
      </div>

      <div className="hero-visual" aria-hidden="true">
        <div className="orbit orbit-3" />
        <div className="orbit orbit-2" />
        <div className="orbit orbit-1" />
        <div className="hero-disc">
          <div className="hero-disc-inner">
            <i className="fa-solid fa-music" />
          </div>
        </div>
        <div className="orbit-dot dot-1" />
        <div className="orbit-dot dot-2" />
        <div className="orbit-dot dot-3" />
      </div>

      <a className="scroll-hint" href="#mainGrid" aria-label="Scroll to songs">
        <span>Scroll karo</span>
        <i className="fa-solid fa-chevron-down" />
      </a>
    </section>
  );
}
