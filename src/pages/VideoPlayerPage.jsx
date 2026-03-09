import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Loader from '../components/Loader';
import { getVideoStreamUrl } from '../services/api';
import '../styles/VideoPlayerPage.css';

function VideoPlayerPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [streamUrl, setStreamUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  const videoUrl = useMemo(() => {
    const queryValue = searchParams.get('url');
    return queryValue ? queryValue.trim() : '';
  }, [searchParams]);

  useEffect(() => {
    let isMounted = true;

    async function loadStreamUrl() {
      if (!videoUrl) {
        setError('Missing video URL. Please go back and select a video.');
        setStreamUrl('');
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError('');

      try {
        const url = await getVideoStreamUrl(videoUrl);

        if (isMounted) {
          setStreamUrl(url);
        }
      } catch (fetchError) {
        if (isMounted) {
          const message = fetchError instanceof Error ? fetchError.message : 'Failed to load the video stream.';
          setError(message);
          setStreamUrl('');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadStreamUrl();

    return () => {
      isMounted = false;
    };
  }, [videoUrl, retryCount]);

  function handleBack() {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate('/');
  }

  function handleRetry() {
    setRetryCount((count) => count + 1);
  }

  return (
    <section className="video-player-page" aria-live="polite">
      <div className="video-player-topbar">
        <button type="button" className="back-button" onClick={handleBack}>
          Back
        </button>
        <Link to="/" className="home-link">
          Categories
        </Link>
      </div>

      <div className="player-shell">
        {isLoading && (
          <div className="loading-shell">
            <Loader />
            <p className="loading-text">Loading video stream...</p>
          </div>
        )}

        {!isLoading && error && (
          <div className="error-box" role="alert">
            <h2 className="error-box__title">Stream unavailable</h2>
            <p>{error}</p>
            <button type="button" className="error-box__retry" onClick={handleRetry}>
              Retry
            </button>
          </div>
        )}

        {!isLoading && !error && streamUrl && (
          <video className="video-element" controls autoPlay>
            <source src={streamUrl} type="video/mp4" />
            Your browser does not support HTML5 video playback.
          </video>
        )}
      </div>
    </section>
  );
}

export default VideoPlayerPage;
