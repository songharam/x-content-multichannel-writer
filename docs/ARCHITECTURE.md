# Architecture

The app has a deliberately small architecture.

## Browser

`index.html`, `script.js`, and `styles.css` render the public workflow:

1. User enters one content topic or short memo.
2. Browser calls `/api/blog-package` with `seedText`, `clientId`, and date.
3. Results are rendered as separate Naver, Google, and Threads blocks.
4. Copy buttons use the clipboard API with a fallback copy path.

The browser never receives the OpenAI API key.

## API Core

`lib/app-api.js` contains the shared server logic used by both local Node and Netlify Functions.

Important entry points:

- `createHealthResult`
- `createBlogPackageResult`
- `createTopicIdeasResult`
- `createNewsResult`
- `createImageAssetsResult`

The current public workflow uses `createBlogPackageResult` with `seedText`.

## Local Server

`server.js` serves static files and maps `/api/*` routes to the shared API functions.

## Netlify

`netlify/functions/*.js` are thin wrappers around `lib/app-api.js`.

`netlify.toml` maps friendly `/api/*` routes to Netlify Functions.

## Testing

Tests live in `content-system/scripts/*.test.mjs`.

They cover:

- content expansion API shape
- fallback behavior
- server-side key handling
- UI structure and copy controls
- Netlify packaging
