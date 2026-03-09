import { useEffect, useState } from 'react';
import CategoryCard from '../components/CategoryCard';
import Loader from '../components/Loader';
import { fetchCategories } from '../services/api';
import '../styles/CategoriesPage.css';

function getErrorDetails(error) {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
      cause: error.cause,
    };
  }

  return {
    name: error?.name,
    message: error?.message,
    stack: error?.stack,
    value: error,
  };
}

function describeCategoriesPayload(data, extractedChannels) {
  if (Array.isArray(data)) {
    return {
      shape: 'root-array',
      topLevelLength: data.length,
      channelsReceived: extractedChannels.length,
    };
  }

  if (data && typeof data === 'object') {
    return {
      shape: Array.isArray(data.categories)
        ? 'categories-property'
        : Array.isArray(data.channels)
          ? 'channels-property'
          : 'object-without-known-channel-array',
      topLevelKeys: Object.keys(data),
      channelsReceived: extractedChannels.length,
    };
  }

  return {
    shape: typeof data,
    channelsReceived: extractedChannels.length,
  };
}

function CategoriesPage() {
  const [channels, setChannels] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    console.log(
      retryCount === 0
        ? '[CategoriesPage] Component mounted. Starting initial categories fetch.'
        : '[CategoriesPage] Retry dependency changed. Starting categories fetch again.',
      {
        timestamp: new Date().toISOString(),
        retryCount,
      }
    );

    async function loadCategories() {
      try {
        setIsLoading(true);
        setError('');

        console.log('[CategoriesPage] Calling fetchCategories().', {
          timestamp: new Date().toISOString(),
          retryCount,
        });

        const data = await fetchCategories();

        const extractedChannels = Array.isArray(data)
          ? data
          : Array.isArray(data?.categories)
            ? data.categories
            : Array.isArray(data?.channels)
              ? data.channels
              : [];

        console.log('[CategoriesPage] Categories data received successfully.', {
          timestamp: new Date().toISOString(),
          retryCount,
          ...describeCategoriesPayload(data, extractedChannels),
        });

        if (!isMounted) {
          console.log('[CategoriesPage] Ignoring categories response because the component is no longer mounted.', {
            timestamp: new Date().toISOString(),
            retryCount,
          });

          return;
        }

        setChannels(extractedChannels);
      } catch (err) {
        console.log('[CategoriesPage] Failed to load categories.', {
          timestamp: new Date().toISOString(),
          retryCount,
          error: getErrorDetails(err),
        });

        if (!isMounted) {
          console.log('[CategoriesPage] Ignoring categories error because the component is no longer mounted.', {
            timestamp: new Date().toISOString(),
            retryCount,
          });

          return;
        }

        setError(err instanceof Error ? err.message : 'Failed to load categories.');
      } finally {
        if (!isMounted) {
          console.log('[CategoriesPage] Skipping loading-state reset because the component is no longer mounted.', {
            timestamp: new Date().toISOString(),
            retryCount,
          });

          return;
        }

        setIsLoading(false);
      }
    }

    loadCategories();

    return () => {
      console.log('[CategoriesPage] Cleaning up categories fetch effect.', {
        timestamp: new Date().toISOString(),
        retryCount,
      });

      isMounted = false;
    };
  }, [retryCount]);

  function handleRetry() {
    console.log('[CategoriesPage] Retry requested by user.', {
      timestamp: new Date().toISOString(),
      currentRetryCount: retryCount,
      nextRetryCount: retryCount + 1,
    });

    setRetryCount((count) => count + 1);
  }

  if (isLoading) {
    return <Loader />;
  }

  if (error) {
    return (
      <main className="categories-page">
        <section className="status-card" role="alert">
          <h2 className="status-card__title">Could not load categories</h2>
          <p className="status-card__message">{error}</p>
          <button type="button" className="status-card__action" onClick={handleRetry}>
            Retry
          </button>
        </section>
      </main>
    );
  }

  if (!channels.length) {
    return (
      <main className="categories-page">
        <header className="categories-page__header">
          <h1>Categories</h1>
        </header>
        <section className="status-card">
          <h2 className="status-card__title">No categories available</h2>
          <p className="status-card__message">We could not find any channels right now.</p>
          <button type="button" className="status-card__action" onClick={handleRetry}>
            Reload
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="categories-page">
      <header className="categories-page__header">
        <h1>Categories</h1>
      </header>

      <section className="categories-page__grid" aria-label="Minecraft categories">
        {channels.map((channel, index) => (
          <CategoryCard key={`${channel?.title ?? 'category'}-${index}`} channel={channel} index={index} />
        ))}
      </section>
    </main>
  );
}

export default CategoriesPage;
