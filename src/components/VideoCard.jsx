import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

function escapeSvgText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function VideoCard({ video }) {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);
  const videoTitle = video?.title || 'Untitled Video';
  const videoThumbnail = video?.thumbnail || '';
  const videoUrl = video?.url || '';

  const fallbackThumbnail = useMemo(
    () =>
      `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
          <defs>
            <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#0b1220"/>
              <stop offset="1" stop-color="#2563eb"/>
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#bg)"/>
          <circle cx="320" cy="180" r="42" fill="#e2e8f0" opacity="0.95"/>
          <polygon points="306,155 306,205 345,180" fill="#1e293b"/>
          <text x="50%" y="82%" fill="#e2e8f0" font-family="Segoe UI, Arial, sans-serif" font-size="22" text-anchor="middle">${escapeSvgText(videoTitle)}</text>
        </svg>
      `)}`,
    [videoTitle]
  );

  const imageSource = !hasImageError && videoThumbnail ? videoThumbnail : fallbackThumbnail;

  const targetPath = videoUrl
    ? `/player?url=${encodeURIComponent(videoUrl)}`
    : '/player';

  return (
    <Link className="video-card" to={targetPath} aria-label={`Open video: ${videoTitle}`}>
      <div className="video-card-thumbnail-wrapper">
        {!isImageLoaded && <div className="video-card-thumbnail-skeleton" aria-hidden="true" />}
        <img
          src={imageSource}
          alt={videoTitle}
          className="video-card-thumbnail"
          loading="lazy"
          onLoad={() => setIsImageLoaded(true)}
          onError={() => {
            setHasImageError(true);
            setIsImageLoaded(true);
          }}
        />
      </div>
      <h2 className="video-card-title">{videoTitle}</h2>
    </Link>
  );
}

export default VideoCard;
