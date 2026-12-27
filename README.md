# Commons frontend

Commons is a community feed for sharing updates and photos, and for liking and
commenting on posts. This repository contains the React frontend; it connects
to a separate API service for authentication and feed data.

## Features

- Browse a paginated feed of recent posts.
- Create an account, sign in, and sign out.
- Publish text posts and JPEG, PNG, or WebP photos (up to 5 MB).
- Like posts and read or add comments.
- Responsive layouts and accessible loading and error states.

## Requirements

- Node.js 22.12 or newer
- npm
- A running Commons API service

## Getting started

Install dependencies and start the Vite development server:

```sh
npm install
npm run dev
```

By default, the frontend sends API requests to `http://localhost:4000/api`.
To use a different API base URL, set `VITE_API_URL` before starting the dev
server or building the app. For example, in PowerShell:

```powershell
$env:VITE_API_URL = "https://api.example.com/api"
npm run dev
```

The API base URL is embedded in the frontend at build time. Configure it in the
environment used for `npm run build` when building for deployment.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server at `http://127.0.0.1:5173`. |
| `npm run build` | Create the production bundle in `dist/`. |
| `npm run preview` | Preview the production bundle locally. |

## Routes

- `/` - community feed
- `/login` - sign in
- `/signup` - create an account
- `/compose` - create a post

The Vercel configuration includes a rewrite to serve the frontend app for
client-side routes.
