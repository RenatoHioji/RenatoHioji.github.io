# Renato Hioji Okamoto Odake — Engineering Portfolio

Bilingual (**EN / PT-BR**) Software Engineering portfolio showcasing high-throughput financial architectures, interactive evidence-backed skills matrix, production STAR case studies, and downloadable CVs.

## Stack
- **React 18 + TypeScript + Vite**
- **Lucide Icons** + custom Fintech Dark/Light CSS variable design system
- **GitHub Actions** workflow included for 1-click **GitHub Pages** deployment (also zero-config compatible with **Vercel** and **Cloudflare Pages**)

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages (Free)
1. Create a repository on GitHub (e.g. `RenatoHioji.github.io` or `portfolio`).
2. Push this folder to the `main` branch.
3. In GitHub **Settings → Pages**, set **Source** to **GitHub Actions** — `.github/workflows/deploy.yml` will build and publish automatically on every push.
