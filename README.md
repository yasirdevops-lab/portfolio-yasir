# Ghulam Yasir — DevOps & Cloud Engineer Portfolio

A professional dark-themed portfolio with a Three.js animated particle background, 3D card tilt effects, and scroll animations. Built with Vite for fast development and optimized production builds.

## Tech Stack

- **Vite** — dev server + production bundler
- **Three.js** — 3D animated particle field with orbiting point lights in the hero
- **VanillaTilt** — 3D perspective tilt on cards
- **HTML + CSS + Vanilla JS** — no framework overhead

## Project Structure

```
Portfolio/
├── src/
│   ├── index.html       Main page (Hero, About, Skills, Experience, Projects)
│   ├── contact.html     Contact page with form
│   ├── main.js          Entry point — imports CSS, Three.js bg, tilt, all logic
│   ├── style.css        Dark theme styles + animations
│   ├── three-bg.js      Three.js particle field + orbiting lights + mouse parallax
│   └── tilt.js          VanillaTilt 3D card hover effect
├── public/
│   └── img/
│       └── profile.jpg  Profile photo (served as static asset)
├── package.json
├── vite.config.js
├── vercel.json          Vercel build config + routing + security headers
└── README.md
```

## Local Development

```bash
npm install
npm run dev
```

Opens at http://localhost:5173

## Production Build

```bash
npm run build
```

Output goes to `dist/`. Preview the build locally:

```bash
npm run preview
```

## Deploying to Vercel

### Option 1 — Vercel CLI

```bash
npm install -g vercel
vercel
```

Follow the prompts. Vercel reads `vercel.json` automatically — no manual build settings needed.

### Option 2 — GitHub + Vercel Dashboard (recommended for auto-deploy)

1. Push the `Portfolio` folder to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio"
   git remote add origin https://github.com/YOUR_USERNAME/portfolio.git
   git push -u origin main
   ```

2. Go to [vercel.com](https://vercel.com) and click **Add New Project**
3. Import the GitHub repository
4. Vercel auto-detects the `vercel.json` config — click **Deploy**
5. Every future `git push` to `main` triggers a redeploy automatically

### Option 3 — Vercel Dashboard drag & drop

1. Run `npm run build` locally
2. Go to [vercel.com](https://vercel.com) and drag the `dist/` folder onto the dashboard

## Updating Project GitHub Links

The project cards in `src/index.html` have `href="#"` on the GitHub icon links. Replace these with your actual repository URLs when ready.

## Notes

- The Three.js canvas only runs on the hero section and pauses when scrolled out of view for performance
- VanillaTilt is disabled automatically on touch devices and when `prefers-reduced-motion` is set
- The contact form opens the default email client with the message pre-filled (no backend needed)
