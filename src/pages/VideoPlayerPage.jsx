import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getVideoStreamUrl } from '../services/api';
import '../styles/VideoPlayerPage.css';

function VideoPlayerPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [streamUrl, setStreamUrl] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const videoUrl = useMemo(() => {
    const queryValue = searchParams.get('url');
    return queryValue ? queryValue.trim() : '';
  }, [searchParams]);

  useEffect(() => {
    let isMounted = true;

    async function loadStreamUrl() {
      if (!videoUrl) {
        setError('Missing video URL. Please go back and select a video.');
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
  }, [videoUrl]);

  function handleBack() {
    navigate(-1);
  }

  return (
    <section className="video-player-page" aria-live="polite">
      <button type="button" className="back-button" onClick={handleBack}>
        Back
      </button>

      <div className="player-shell">
        {isLoading && <p className="loading-text">Loading video stream...</p>}

        {!isLoading && error && (
          <div className="error-box" role="alert">
            <p>{error}</p>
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
