# AthleteOS — Basketball Tracker

This is a static single-page app (HTML/CSS/JS) that tracks shooting workouts, shows streaks, rankings (simulated), and a performance graph.

Quick deploy to Netlify

1. Create a Git repository and push the project:

```bash
cd /path/to/athleteos
git init
git add .
git commit -m "Initial commit: AthleteOS"
gh repo create your-username/athleteos --public --source=. --remote=origin
git push -u origin main
```

2. On Netlify:
- Login to Netlify and click **New site > Import from Git**.
- Connect your Git provider (GitHub) and pick the `athleteos` repo.
- Set the build command blank and the publish directory to `/` (root), then deploy.

3. Add custom domain `www.athleteos.com` in Netlify Site settings → Domain management → Add custom domain.
   - Netlify will show DNS instructions: either add a `CNAME` for `www` pointing to your Netlify subdomain (example.netlify.app) or use Netlify DNS nameservers.
   - Netlify provisions HTTPS automatically via Let's Encrypt.

Alternative: Drag-and-drop deploy

- Go to Netlify app → Sites → Drag & Drop your site folder to deploy instantly (good for quick testing).

Notes
- The project already includes `netlify.toml` and a `CNAME` file for Git-based deploys.
- For a real leaderboard or synchronized user accounts, you'll need a backend (Netlify Functions, Supabase, or Firebase).
# AthleticOS
