# Personal Webpage & Blog

A clean, minimalist personal website and Markdown blog built with plain HTML, CSS, and JavaScript—no build tools or frameworks required.

## Project Structure

- `index.html` — The main webpage structure (header, bio, links, CV section, and blog container).
- `styles.css` — All visual styling, typography, and layout rules.
- `app.js` — Loads blog metadata from `posts/posts.json` and renders Markdown posts into HTML.
- `assets/avatar-placeholder.svg` — Default minimalist black-and-white avatar image.
- `posts/` — Folder containing your blog posts:
  - `posts/_template.md` — A commented Markdown template you can copy for new posts.
  - `posts/posts.json` — The index of all published posts (ordered newest first).
  - `posts/welcome.md` & `posts/how-to-write-posts.md` — Sample blog posts.

---

## How to Customize Your Site

1. **Name & Bio:** Open `index.html` and replace the placeholder name, tagline, and bio text with your own.
2. **Profile Photo:** Save your photo (e.g., `assets/avatar.jpg` or `assets/avatar.png`) into the `assets/` folder, then update the image `src` in `index.html` from `assets/avatar-placeholder.svg` to your new file.
3. **Links (Google Scholar, GitHub, Email):** In `index.html`, update the `href` URLs on the social/academic links to point to your own profiles and `mailto:you@example.com`.
4. **CV:** Place your CV PDF (e.g., `assets/cv.pdf`) in the `assets/` folder and update the CV link in `index.html` to point to `assets/cv.pdf`.

---

## How to Add a New Blog Post

1. Copy `posts/_template.md` and rename it (e.g., `posts/my-first-post.md`).
2. Write your post in Markdown.
3. Open `posts/posts.json` and add a new entry at the **top** of the array:

```json
{
  "slug": "my-first-post",
  "title": "My First Post",
  "date": "2026-11-25",
  "summary": "A short one-sentence summary of the post.",
  "file": "posts/my-first-post.md"
}
```

> **Note:** Make sure there is a comma `,` between objects in `posts/posts.json`, and no trailing comma after the last object.

---

## How to Preview Locally

Because the site loads `posts/posts.json` and `.md` files using `fetch()`, you should preview it through a local web server rather than double-clicking `index.html`.

Open a terminal in this project folder and run one of the following:

- **Using Python 3:**
  ```bash
  python -m http.server 8000
  ```
- **Using Node.js:**
  ```bash
  npx serve .
  ```

Then open `http://localhost:8000` (or the port shown in your terminal) in your browser.

---

## How to Host for Free on GitHub Pages

1. **Initialize Git & commit your files** (run in your project folder):
   ```bash
   git init
   git add .
   git commit -m "Initial personal website"
   ```
2. **Create a GitHub repository:**
   - Go to [github.com/new](https://github.com/new) and create a new public repository (e.g., `my-website` or `<your-username>.github.io`).
3. **Push your code to GitHub:**
   ```bash
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
4. **Enable GitHub Pages:**
   - Open your repository on GitHub and go to **Settings → Pages**.
   - Under **Build and deployment → Source**, select **Deploy from a branch**.
   - Choose the `main` branch and `/ (root)` folder, then click **Save**.
   - After a minute or two, your site will be live at `https://<your-username>.github.io/<your-repo>/` (or `https://<your-username>.github.io/` if you named the repo `<your-username>.github.io`).
