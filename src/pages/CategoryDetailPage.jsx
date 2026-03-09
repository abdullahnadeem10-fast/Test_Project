import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Loader from '../components/Loader';
import VideoCard from '../components/VideoCard';
import { fetchCategories } from '../services/api';
import '../styles/CategoryDetailPage.css';

function CategoryDetailPage() {
  const { channelIndex } = useParams();
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function loadChannels() {
      setLoading(true);
      setError('');

      try {
        const data = await fetchCategories();

        // Accept multiple API shapes while keeping the page resilient.
        const extractedChannels = Array.isArray(data)
          ? data
          : Array.isArray(data?.categories)
            ? data.categories
            : Array.isArray(data?.channels)
              ? data.channels
              : [];

        if (!isMounted) {
          return;
        }

        setChannels(extractedChannels);
      } catch (err) {
        if (!isMounted) {
          return;
        }

        setError(err instanceof Error ? err.message : 'Failed to load category details');
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadChannels();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  function handleRetry() {
    setRetryCount((count) => count + 1);
  }

  const selectedChannel = useMemo(() => {
    const parsedIndex = Number.parseInt(channelIndex ?? '', 10);

    if (Number.isNaN(parsedIndex) || parsedIndex < 0) {
      return null;
    }

    return channels[parsedIndex] ?? null;
  }, [channelIndex, channels]);

  if (loading) {
    return <Loader />;
  }

  if (error) {
    return (
      <main className="category-detail-page">
        <Link to="/" className="back-button">
          Back to Categories
        </Link>
        <section className="status-card" role="alert">
          <h2 className="status-card__title">Could not load channel videos</h2>
          <p className="status-card__message status-card__message-error">{error}</p>
          <button type="button" className="status-card__action" onClick={handleRetry}>
            Retry
          </button>
        </section>
      </main>
    );
  }

  if (!selectedChannel) {
    return (
      <main className="category-detail-page">
        <Link to="/" className="back-button">
          Back to Categories
        </Link>
        <section className="status-card" role="alert">
          <h2 className="status-card__title">Channel not found</h2>
          <p className="status-card__message status-card__message-error">
            The selected category is invalid or no longer exists.
          </p>
        </section>
      </main>
    );
  }

  const channelTitle = selectedChannel.title || selectedChannel.name || 'Channel Videos';
  const videos = Array.isArray(selectedChannel.videos) ? selectedChannel.videos : [];

  return (
    <main className="category-detail-page">
      <header className="category-detail-header">
        <Link to="/" className="back-button">
          Back to Categories
        </Link>
        <h1 className="category-detail-title">{channelTitle}</h1>
      </header>

      {videos.length > 0 ? (
        <section className="video-grid" aria-label={`${channelTitle} videos`}>
          {videos.map((video, index) => (
            <VideoCard key={`${video.url ?? 'video'}-${index}`} video={video} />
          ))}
        </section>
      ) : (
        <section className="status-card">
          <h2 className="status-card__title">No videos in this category yet</h2>
          <p className="status-card__message">Try another category or refresh to check for updates.</p>
          <button type="button" className="status-card__action" onClick={handleRetry}>
            Refresh
          </button>
        </section>
      )}
    </main>
  );
}

export default CategoryDetailPage;
