# InstaDR Landing Page

This is a [Next.js](https://nextjs.org) project for the InstaDR landing page, featuring custom video landing pages for individual users and campaigns.

## Getting Started

First, run the development server:

```bash
npm run dev
```

Open [http://localhost:3005](http://localhost:3005) with your browser to see the result.

## Project Structure

-   `src/pages/_app.js`: The main application component wrapped with ChakraProvider.
-   `src/pages/index.js`: The home page (currently redirects to 404).
-   `src/pages/landing-page/[id].js`: Dynamic route for custom video landing pages.
-   `src/pages/api/landing-page/[id].js`: API route for fetching landing page data.
-   `src/components/`: Components used in the project.

## Deployment

TBD
