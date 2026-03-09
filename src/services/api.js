const CATEGORIES_URL = '/api/categories';
const BEST_AUDIO_API_BASE = '/api/youtube/best-audio';
const REMOTE_CATEGORIES_SOURCE = 'https://d37oz74k5exkdg.cloudfront.net/minecraft_videos.json';
const REMOTE_BEST_AUDIO_SOURCE = 'http://16.170.165.189:8001/api/youtube/best-audio';
const DEFAULT_TIMEOUT_MS = 10000;

function logApiEvent(contextLabel, message, details) {
  const timestamp = new Date().toISOString();
  const prefix = `[API][${contextLabel}] ${timestamp} ${message}`;

  if (details === undefined) {
    console.log(prefix);
    return;
  }

  console.log(prefix, details);
}

function createRequestId(contextLabel) {
  return `${contextLabel.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}`;
}

function getHeadersSnapshot(headers) {
  return Object.fromEntries(headers.entries());
}

function summarizeJsonPayload(data) {
  if (Array.isArray(data)) {
    const firstItem = data[0];

    return {
      type: 'array',
      length: data.length,
      firstItemKeys: firstItem && typeof firstItem === 'object' && !Array.isArray(firstItem)
        ? Object.keys(firstItem)
        : null,
    };
  }

  if (data && typeof data === 'object') {
    return {
      type: 'object',
      keys: Object.keys(data),
      arrayFields: Object.entries(data)
        .filter(([, value]) => Array.isArray(value))
        .map(([key, value]) => ({ key, length: value.length })),
    };
  }

  return {
    type: typeof data,
    value: data,
  };
}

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

function extractChannels(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.categories)) {
    return data.categories;
  }

  if (Array.isArray(data?.channels)) {
    return data.channels;
  }

  return [];
}

function normalizeVideo(video, index) {
  const url = typeof video?.url === 'string'
    ? video.url
    : typeof video?.videoUrl === 'string'
      ? video.videoUrl
      : '';

  const thumbnail = typeof video?.thumbnail === 'string'
    ? video.thumbnail
    : typeof video?.videoThumbnail === 'string'
      ? video.videoThumbnail
      : '';

  const title = typeof video?.title === 'string' && video.title.trim()
    ? video.title.trim()
    : `Video ${index + 1}`;

  return {
    ...video,
    title,
    url,
    thumbnail,
  };
}

function normalizeChannel(channel, index) {
  const title = typeof channel?.title === 'string' && channel.title.trim()
    ? channel.title.trim()
    : typeof channel?.channelTitle === 'string' && channel.channelTitle.trim()
      ? channel.channelTitle.trim()
      : typeof channel?.name === 'string' && channel.name.trim()
        ? channel.name.trim()
        : `Category ${index + 1}`;

  const thumbnail = typeof channel?.thumbnail === 'string'
    ? channel.thumbnail
    : typeof channel?.channelThumbnail === 'string'
      ? channel.channelThumbnail
      : '';

  const videos = Array.isArray(channel?.videos)
    ? channel.videos.map((video, videoIndex) => normalizeVideo(video, videoIndex))
    : [];

  return {
    ...channel,
    title,
    thumbnail,
    videos,
  };
}

function normalizeCategoriesPayload(data) {
  const normalizedChannels = extractChannels(data).map((channel, index) => normalizeChannel(channel, index));

  if (data && typeof data === 'object' && !Array.isArray(data)) {
    return {
      ...data,
      channels: normalizedChannels,
    };
  }

  return {
    channels: normalizedChannels,
  };
}

function createTimeoutSignal(contextLabel, url, requestId, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();

  const timeoutId = setTimeout(() => {
    logApiEvent(contextLabel, 'Request timed out before fetch completed.', {
      requestId,
      url,
      timeoutMs,
    });

    controller.abort();
  }, timeoutMs);

  return { signal: controller.signal, timeoutId };
}

function mapNetworkError(error, contextLabel) {
  if (error?.name === 'AbortError') {
    return `${contextLabel} request timed out. Check your connection and try again.`;
  }

  if (error instanceof TypeError) {
    return `${contextLabel} request failed. Please check your network connection.`;
  }

  return `${contextLabel} failed: ${error?.message || 'Unknown error'}`;
}

async function fetchJson(url, contextLabel, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const requestId = createRequestId(contextLabel);
  const startedAt = Date.now();

  logApiEvent(contextLabel, 'Starting fetch request.', {
    requestId,
    url,
    timeoutMs,
  });

  const { signal, timeoutId } = createTimeoutSignal(contextLabel, url, requestId, timeoutMs);

  try {
    const response = await fetch(url, { signal });

    logApiEvent(contextLabel, 'Received raw response object.', {
      requestId,
      url,
      status: response.status,
      statusText: response.statusText,
      ok: response.ok,
      type: response.type,
      redirected: response.redirected,
      headers: getHeadersSnapshot(response.headers),
    });

    logApiEvent(contextLabel, 'Response.ok evaluated.', {
      requestId,
      url,
      ok: response.ok,
    });

    if (!response.ok) {
      throw new Error(`${contextLabel} failed with HTTP ${response.status} ${response.statusText}`.trim());
    }

    const contentType = response.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    logApiEvent(contextLabel, 'Checked response content type.', {
      requestId,
      url,
      contentType,
      isJson,
    });

    if (!isJson) {
      throw new Error(`${contextLabel} returned an unexpected response format`);
    }

    const data = await response.json();

    logApiEvent(contextLabel, 'Parsed JSON response payload.', {
      requestId,
      url,
      summary: summarizeJsonPayload(data),
    });

    logApiEvent(contextLabel, 'Fetch request completed successfully.', {
      requestId,
      url,
      elapsedMs: Date.now() - startedAt,
    });

    return data;
  } catch (error) {
    logApiEvent(contextLabel, 'Fetch request failed.', {
      requestId,
      url,
      elapsedMs: Date.now() - startedAt,
      error: getErrorDetails(error),
    });

    throw new Error(mapNetworkError(error, contextLabel));
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Fetches the Minecraft video categories payload.
 * @returns {Promise<any>} Full JSON response from the categories endpoint.
 */
export async function fetchCategories() {
  logApiEvent('Categories', 'fetchCategories() invoked.', {
    url: CATEGORIES_URL,
    source: REMOTE_CATEGORIES_SOURCE,
  });

  const data = await fetchJson(CATEGORIES_URL, 'Categories');

  if (!data || typeof data !== 'object') {
    logApiEvent('Categories', 'Categories payload validation failed.', {
      url: CATEGORIES_URL,
      summary: summarizeJsonPayload(data),
    });

    throw new Error('Categories response is empty or malformed');
  }

  const normalizedData = normalizeCategoriesPayload(data);

  logApiEvent('Categories', 'Categories payload validation passed.', {
    url: CATEGORIES_URL,
    source: REMOTE_CATEGORIES_SOURCE,
    summary: summarizeJsonPayload(normalizedData),
  });

  return normalizedData;
}

/**
 * Gets a streamable audio/video URL for a given YouTube URL.
 * @param {string} youtubeUrl
 * @returns {Promise<string>} Streamable URL extracted from the API response.
 */
export async function getVideoStreamUrl(youtubeUrl) {
  try {
    if (!youtubeUrl || typeof youtubeUrl !== 'string') {
      throw new Error('A valid YouTube URL is required');
    }

    const endpoint = `${BEST_AUDIO_API_BASE}?url=${encodeURIComponent(youtubeUrl)}`;
    logApiEvent('Video stream', 'getVideoStreamUrl() invoked.', {
      url: endpoint,
      source: REMOTE_BEST_AUDIO_SOURCE,
      youtubeUrl,
    });

    const data = await fetchJson(endpoint, 'Video stream', 30000);

    if (!data?.url || typeof data.url !== 'string') {
      throw new Error('Invalid API response: missing "url" field');
    }

    return data.url;
  } catch (error) {
    throw new Error(`Unable to get stream URL: ${error?.message || 'Unknown error'}`);
  }
}
