# Sudeepta Pal — Data Engineer Portfolio

Animated portfolio built with Vite, React, TypeScript, Tailwind CSS v4 and Framer Motion.

## Edit content
All text lives in `src/data/profile.ts`. Replace `public/resume.pdf` to update the downloadable resume.

## Run locally
```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # outputs dist/
npm run preview
```

## Deploy to Netlify
- **Git:** push to GitHub → Netlify → "Add new site" → "Import from Git" → pick this repo. `netlify.toml` sets build command and publish dir.
- **Drag & drop:** run `npm run build`, then drag the `dist/` folder onto https://app.netlify.com/drop.

Contact form uses Netlify Forms (enable form detection in Site settings → Forms).
