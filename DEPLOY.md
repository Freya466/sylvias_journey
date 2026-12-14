# Putting Sylvia’s Journey online (free)

The whole book is the `site` folder: plain files, no server code. Any static host can serve it.

## Recommended: GitHub Pages

Free, and needs nothing installed. Free GitHub accounts can only use Pages with a **public** repository, so anyone can
see the files, including the name in the passport.

1. Sign in at github.com and click **New repository**. Name it, for example `sylvias-journey`. Choose **Public**, then
   **Create repository**.
2. On the new repository's page, click **uploading an existing file**.
3. Open the `site` folder on your computer and select **everything inside it**: `index.html`, `README.md`,
   `DEPLOY.md`, `.nojekyll`, and the folders `assets`, `baked`, `css`, `js`, `lib`, `screenshots`. Drag them all onto
   the upload page. Upload the folder's contents, not the `site` folder itself. The README then shows on the
   repository's front page.
   - The browser upload takes up to 100 files at a time. If it complains, upload the `baked` folder first, then the rest.
   - `.nojekyll` is hidden on some computers. If you can't see it, skip it: the site still works.
4. Click **Commit changes**.
5. Go to **Settings → Pages**. Under **Build and deployment → Source**, choose **Deploy from a branch**. Pick the
   `main` branch and the `/ (root)` folder, then click **Save**.
6. After a minute or two, the page shows the address: `https://YOUR-NAME.github.io/sylvias-journey/`. Open it on your
   phone, tablet or PC.

To update the book later, upload the changed files the same way. GitHub replaces files that have the same name.

## Alternative: Cloudflare Pages (the code can stay private)

1. Sign in at dash.cloudflare.com, then go to **Workers & Pages → Create → Pages → Upload assets**.
2. Name the project and drag the `site` folder in.
3. Click **Deploy**. You get an address like `https://sylvias-journey.pages.dev`.

Netlify Drop (app.netlify.com/drop) works the same way: drag the `site` folder onto the page.

## Notes

- The paper textures are pre-drawn into `site/baked/`. After changing any city, prop or piece, run
  `python tools/bake.py` (in the project folder, next to `site`; it isn't uploaded) before uploading. If you forget, the book still shows the right pieces, but it loads slowly
  while it draws the changed ones itself.
- The book keeps itself for offline use (`sw.js`). Code changes reach visitors on their next visit with internet. After
  re-drawing the textures (or changing anything in `assets/` or `icons/`), also change `VERSION` at the top of `sw.js`,
  or devices that already saved the book keep the old pictures.
- Phones get half-size textures automatically. Every device lowers its rendering resolution if the frame rate drops.
- Opening `index.html` directly from your disk doesn't work: browsers block modules from `file://` pages. Use the hosted
  address, or `tools/test.ps1` locally.
