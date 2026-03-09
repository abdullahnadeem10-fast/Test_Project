const CATEGORIES_URL = 'https://d37oz74k5exkdg.cloudfront.net/minecraft_videos.json';
const BEST_AUDIO_API_BASE = 'http://16.170.165.189:8001/api/youtube/best-audio';

/**
 * Fetches the Minecraft video categories payload.
 * @returns {Promise<any>} Full JSON response from the categories endpoint.
 */
export async function fetchCategories() {
  try {
    const response = await fetch(CATEGORIES_URL);

    if (!response.ok) {
      throw new Error(`Failed to fetch categories (HTTP ${response.status})`);
    }

    return await response.json();
  } catch (error) {
    throw new Error(`Unable to fetch categories: ${error.message}`);
  }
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
    const response = await fetch(endpoint);

    if (!response.ok) {
      throw new Error(`Failed to fetch stream URL (HTTP ${response.status})`);
    }

    const data = await response.json();

    if (!data?.url || typeof data.url !== 'string') {
      throw new Error('Invalid API response: missing "url" field');
    }

    return data.url;
  } catch (error) {
    throw new Error(`Unable to get stream URL: ${error.message}`);
  }
}
