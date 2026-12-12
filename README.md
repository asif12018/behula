# ও বেহুলা (O Behula)

An interactive, animated retelling of the Bengali Behula and Lakhindar folklore, built with React, Vite, and Three.js.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with:

```bash
npm run build
```

Vite writes the production site to `dist/`.

## Deploy

This is a Vite frontend and can be deployed to a static hosting service such as Vercel. Import the GitHub repository and use:

- Build command: `npm run build`
- Output directory: `dist`

## Music and rights

The project includes **“Behula,” performed by the Bangladeshi band [Shunno](https://en.wikipedia.org/wiki/Shunno)**, at `public/audio/sunnoh-behula.mp3`.

The project does not claim ownership of the song or recording, and this credit does not imply endorsement by Shunno. Before publishing the site, confirm that you have permission or a license from the relevant rights holders to include and publicly stream this recording. If you cannot confirm permission, remove the audio file and its reference from `src/data/timeline.json` before deployment.

Attribution does not grant a license or prevent copyright claims. Rights to the music, recording, and any other third-party materials remain with their respective owners and are subject to their licenses. This README is not legal advice.
