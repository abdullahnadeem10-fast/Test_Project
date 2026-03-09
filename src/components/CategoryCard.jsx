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

function CategoryCard({ channel, index }) {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [hasImageError, setHasImageError] = useState(false);
  const categoryTitle = channel?.title ?? 'Untitled Category';

  const fallbackThumbnail = useMemo(
    () =>
      `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
          <defs>
            <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#0f172a"/>
              <stop offset="1" stop-color="#1d4ed8"/>
            </linearGradient>
          </defs>
          <rect width="640" height="360" fill="url(#bg)"/>
          <text x="50%" y="50%" fill="#e2e8f0" font-family="Segoe UI, Arial, sans-serif" font-size="30" text-anchor="middle" dominant-baseline="middle">${escapeSvgText(categoryTitle)}</text>
        </svg>
      `)}`,
    [categoryTitle]
  );

  const imageSource = !hasImageError && channel?.thumbnail ? channel.thumbnail : fallbackThumbnail;

  return (
    <Link className="category-card" to={`/category/${index}`} aria-label={`Open ${channel?.title ?? 'category'}`}>
      <div className="category-card__image-wrap">
        {!isImageLoaded && <div className="category-card__image-skeleton" aria-hidden="true" />}
        <img
          className="category-card__image"
          src={imageSource}
          alt={categoryTitle}
          loading="lazy"
          onLoad={() => setIsImageLoaded(true)}
          onError={() => {
            setHasImageError(true);
            setIsImageLoaded(true);
          }}
        />
      </div>
      <h2 className="category-card__title">{categoryTitle}</h2>
    </Link>
  );
}

export default CategoryCard;
