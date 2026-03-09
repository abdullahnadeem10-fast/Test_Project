# Minecraft Video App

## Project Overview

Minecraft Video App is a React single-page application for browsing curated Minecraft video categories, opening videos inside each category, and playing a resolved stream in the browser. The app uses external APIs for category data and stream URL resolution, then presents the content through a responsive interface with loading, retry, and error states.

## Features

- Browse Minecraft categories in a responsive grid layout
- Open a category to view its video collection
- Play selected videos in an HTML5 video player
- Navigate between pages with client-side routing
- Show loading indicators during data and stream requests
- Display friendly error messages with retry actions
- Use fallback thumbnails when remote images fail to load
- Adapt the layout for desktop, tablet, and mobile screens

## Tech Stack

- React 18 for the UI layer
- Vite 5 for local development and production builds
- React Router DOM 6 for client-side routing
- JavaScript ES modules for application code
- Fetch API with AbortController for HTTP requests and request timeouts
- HTML5 video element for media playback
- Plain CSS for styling, transitions, and responsive layouts

## Prerequisites

- Node.js 18.x LTS or 20+.
- npm, which is included with Node.js.

This project uses Vite 5, whose installed engine requirement in this workspace is `^18.0.0 || >=20.0.0`.

## Installation

1. Clone or download the repository.
2. Open a terminal in the project root.
3. Install dependencies with npm.

```bash
npm install
```

If you are not already in the project directory, change into it first:

```bash
cd Test_Project
```

No environment variables are required for the current setup. The external API endpoints are defined directly in `src/services/api.js`.

## Running the App

Start the development server:

```bash
npm run dev
```

Vite will start a local server, typically at `http://localhost:5173`.

Create a production build:

```bash
npm run build
```

The production output is generated in the `dist/` directory.

Optional: preview the production build locally:

```bash
npm run preview
```

## Project Structure

```text
Test_Project/
|-- index.html                # Root HTML entry used by Vite
|-- package.json              # Project metadata and npm scripts
|-- vite.config.js            # Vite configuration
`-- src/
    |-- App.jsx               # App routing and route transition wrapper
    |-- main.jsx              # React application entry point
    |-- components/
    |   |-- CategoryCard.jsx  # Category card UI with image fallback behavior
    |   |-- Loader.jsx        # Shared loading indicator
    |   `-- VideoCard.jsx     # Video card UI with player navigation
    |-- pages/
    |   |-- CategoriesPage.jsx      # Category grid page
    |   |-- CategoryDetailPage.jsx  # Video list page for a selected category
    |   `-- VideoPlayerPage.jsx     # Video player page
    |-- services/
    |   `-- api.js            # External API requests and timeout/error handling
    `-- styles/
        |-- App.css                # Global styles, tokens, loader, shared states
        |-- CategoriesPage.css     # Category grid and card styling
        |-- CategoryDetailPage.css # Video list page styling
        `-- VideoPlayerPage.css    # Video player page styling
```

## API Details

### Data Source

- Endpoint: `https://d37oz74k5exkdg.cloudfront.net/minecraft_videos.json`
- Purpose: provides the Minecraft category and video data used by the app
- Usage: called by `fetchCategories()` in `src/services/api.js`
- Data handling: the UI accepts multiple payload shapes and will read from:
  - a root array
  - `categories`
  - `channels`

### Video Streaming API

- Base endpoint: `http://16.170.165.189:8001/api/youtube/best-audio?url=`
- Purpose: converts a YouTube video URL into a streamable media URL for playback
- Usage: called by `getVideoStreamUrl(youtubeUrl)` in `src/services/api.js`
- Expected response: a JSON object containing a `url` field

Example request format:

```text
http://16.170.165.189:8001/api/youtube/best-audio?url=<encoded-youtube-url>
```

### Request Behavior

- Category requests use a 10 second timeout
- Stream requests use a 15 second timeout
- Network, timeout, and malformed-response failures are converted into user-friendly error messages
- The current frontend does not use authentication or environment-based API configuration

## Features Implemented

- Category grid display for browsing available Minecraft channels or categories
- Video listing per category on a dedicated detail page
- Video playback with an HTML5 player on the player page
- Error handling and loading states for category and stream requests
- Responsive design with breakpoints for desktop, tablet, and mobile layouts

## Troubleshooting

### `npm install` fails or Vite does not start

Make sure you are using a supported Node.js version. Node.js 18.x LTS or 20+ is recommended for this project. After updating Node.js, run `npm install` again.

### Categories do not load

Check your internet connection and verify that the JSON data source is reachable. If the external endpoint is temporarily unavailable, use the retry button in the UI.

### A video does not play

The stream API may be unavailable, the upstream YouTube URL may be invalid, or the API may not return the expected `url` field. Retry the request and verify the external service is online.

### Browser blocks the stream request in production

The current stream API uses `http://`, not `https://`. If you deploy the frontend over HTTPS, browsers may block the request as mixed content. In that case, serve the API over HTTPS or proxy the request through a secure backend.

### Built files do not work when opened directly

Do not open the generated files with `file://`. Use a web server such as `npm run preview` to test the production build locally.

### Thumbnails are missing

If remote thumbnails fail to load, the app will fall back to generated placeholder artwork. This usually indicates an upstream image issue rather than a frontend failure.