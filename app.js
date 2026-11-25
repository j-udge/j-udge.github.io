(() => {
  const views = {
    home: document.getElementById("view-home"),
    blogs: document.getElementById("view-blogs"),
    post: document.getElementById("view-post"),
    cv: document.getElementById("view-cv"),
  };

  const navLinks = document.querySelectorAll(".nav-link");
  const recentBlogsList = document.getElementById("recent-blogs-list");
  const allBlogsList = document.getElementById("all-blogs-list");
  const postTitleEl = document.getElementById("post-title");
  const postMetaEl = document.getElementById("post-meta");
  const postBodyEl = document.getElementById("post-body");
  const backToBlogsBtn = document.getElementById("back-to-blogs");
  const footerYearEl = document.getElementById("footer-year");

  if (footerYearEl) {
    footerYearEl.textContent = new Date().getFullYear();
  }

  let cachedPosts = null;

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function sanitizeUrl(url) {
    const trimmed = String(url || "").trim();
    if (/^(javascript|data|vbscript):/i.test(trimmed)) {
      return "#";
    }
    return trimmed || "#";
  }

  function formatInline(text) {
    const codeTokens = [];
    let out = text.replace(/`([^`]+)`/g, (_, code) => {
      const idx = codeTokens.length;
      codeTokens.push(`<code>${escapeHtml(code)}</code>`);
      return `\u0000CODE${idx}\u0000`;
    });

    out = escapeHtml(out);

    // Images: ![alt](src)
    out = out.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
      const safeSrc = escapeHtml(sanitizeUrl(src));
      return `<img src="${safeSrc}" alt="${alt}" class="blog-image" />`;
    });

    // Links: [label](url)
    out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, label, url) => {
      const safeUrl = escapeHtml(sanitizeUrl(url));
      const isExternal = /^https?:/i.test(safeUrl);
      const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${safeUrl}"${attrs}>${label}</a>`;
    });

    // Bold: **text** or __text__
    out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    out = out.replace(/__([^_]+)__/g, "<strong>$1</strong>");

    // Italic: *text* or _text_
    out = out.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    out = out.replace(/(^|[^a-zA-Z0-9])_([^_]+)_([^a-zA-Z0-9]|$)/g, "$1<em>$2</em>$3");

    // Restore inline code
    out = out.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeTokens[Number(idx)]);
    return out;
  }

  function parseMarkdown(md) {
    const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
    const html = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Fenced code block
      const fenceMatch = line.match(/^```(\w*)\s*$/);
      if (fenceMatch) {
        const lang = fenceMatch[1] ? ` class="language-${escapeHtml(fenceMatch[1])}"` : "";
        const codeLines = [];
        i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) {
          codeLines.push(lines[i]);
          i++;
        }
        i++;
        html.push(`<pre><code${lang}>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
        continue;
      }

      // Blank line
      if (/^\s*$/.test(line)) {
        i++;
        continue;
      }

      // Horizontal rule
      if (/^(\*{3,}|-{3,}|_{3,})\s*$/.test(line)) {
        html.push("<hr />");
        i++;
        continue;
      }

      // Headings
      const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        html.push(`<h${level}>${formatInline(headingMatch[2].trim())}</h${level}>`);
        i++;
        continue;
      }

      // Blockquote
      if (/^>\s?/.test(line)) {
        const quoteLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quoteLines.push(lines[i].replace(/^>\s?/, ""));
          i++;
        }
        html.push(`<blockquote><p>${formatInline(quoteLines.join(" "))}</p></blockquote>`);
        continue;
      }

      // Unordered list
      if (/^[-*+]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^[-*+]\s+/.test(lines[i])) {
          items.push(`<li>${formatInline(lines[i].replace(/^[-*+]\s+/, ""))}</li>`);
          i++;
        }
        html.push(`<ul>${items.join("")}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
          items.push(`<li>${formatInline(lines[i].replace(/^\d+\.\s+/, ""))}</li>`);
          i++;
        }
        html.push(`<ol>${items.join("")}</ol>`);
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (
        i < lines.length &&
        !/^\s*$/.test(lines[i]) &&
        !/^```/.test(lines[i]) &&
        !/^(#{1,4})\s+/.test(lines[i]) &&
        !/^>\s?/.test(lines[i]) &&
        !/^[-*+]\s+/.test(lines[i]) &&
        !/^\d+\.\s+/.test(lines[i]) &&
        !/^(\*{3,}|-{3,}|_{3,})\s*$/.test(lines[i])
      ) {
        paraLines.push(lines[i].trim());
        i++;
      }
      if (paraLines.length > 0) {
        html.push(`<p>${formatInline(paraLines.join(" "))}</p>`);
      }
    }

    return html.join("\n");
  }

  async function fetchPosts() {
    if (cachedPosts !== null) {
      return cachedPosts;
    }
    const res = await fetch("posts/posts.json");
    if (!res.ok) {
      throw new Error(`Failed to load posts.json (${res.status})`);
    }
    const data = await res.json();
    const list = Array.isArray(data) ? data : data.posts || [];
    cachedPosts = list
      .slice()
      .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    return cachedPosts;
  }

  function renderPostMeta(post) {
    const parts = [];
    if (post.date) {
      parts.push(`<span>${escapeHtml(post.date)}</span>`);
    }
    if (Array.isArray(post.tags) && post.tags.length > 0) {
      const tagsHtml = post.tags
        .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
        .join("");
      parts.push(tagsHtml);
    }
    return parts.join("");
  }

  function renderRecentNotes(container, posts) {
    if (!posts || posts.length === 0) {
      container.innerHTML = '<div class="note-row"><p class="muted mono">NO POSTS AVAILABLE YET.</p></div>';
      return;
    }
    container.innerHTML = posts
      .map(
        (post) => `
      <article class="note-row">
        <div class="note-row-top">
          <h3 class="note-row-title">
            <a href="#post/${encodeURIComponent(post.slug)}">${escapeHtml(post.title)}</a>
          </h3>
          ${post.date ? `<span class="note-row-date">${escapeHtml(post.date)}</span>` : ""}
        </div>
        ${post.summary ? `<p class="note-row-summary">${escapeHtml(post.summary)}</p>` : ""}
      </article>
    `
      )
      .join("");
  }

  function renderAllBlogs(container, posts) {
    if (!posts || posts.length === 0) {
      container.innerHTML = '<p class="muted mono">NO POSTS AVAILABLE YET.</p>';
      return;
    }
    container.innerHTML = posts
      .map(
        (post) => `
      <article class="blog-entry">
        <div class="blog-entry-meta">${renderPostMeta(post)}</div>
        <h2 class="blog-entry-title">
          <a href="#post/${encodeURIComponent(post.slug)}">${escapeHtml(post.title)}</a>
        </h2>
        ${post.summary ? `<p class="blog-entry-summary">${escapeHtml(post.summary)}</p>` : ""}
        <a href="#post/${encodeURIComponent(post.slug)}" class="read-article-btn">READ ARTICLE &rarr;</a>
      </article>
    `
      )
      .join("");
  }

  async function loadRecentBlogs() {
    try {
      const posts = await fetchPosts();
      renderRecentNotes(recentBlogsList, posts.slice(0, 3));
    } catch (err) {
      recentBlogsList.innerHTML = '<div class="note-row"><p class="muted mono">UNABLE TO LOAD RECENT POSTS.</p></div>';
    }
  }

  async function loadAllBlogs() {
    try {
      const posts = await fetchPosts();
      renderAllBlogs(allBlogsList, posts);
    } catch (err) {
      allBlogsList.innerHTML = '<p class="muted mono">UNABLE TO LOAD POSTS.</p>';
    }
  }

  async function loadPostReader(slug) {
    postTitleEl.textContent = "Loading...";
    postMetaEl.innerHTML = "";
    postBodyEl.innerHTML = "";

    try {
      const posts = await fetchPosts();
      const post = posts.find((p) => p.slug === slug);
      if (!post) {
        postTitleEl.textContent = "Post not found";
        postBodyEl.innerHTML = '<p class="muted">The requested post could not be found.</p>';
        return;
      }

      postTitleEl.textContent = post.title;
      postMetaEl.innerHTML = renderPostMeta(post);

      const filePath = post.file
        ? (post.file.startsWith("posts/") ? post.file : `posts/${post.file}`)
        : `posts/${post.slug}.md`;
      const res = await fetch(filePath);
      if (!res.ok) {
        throw new Error(`Failed to load ${filePath}`);
      }
      const md = await res.text();
      postBodyEl.innerHTML = parseMarkdown(md);
    } catch (err) {
      postTitleEl.textContent = "Error";
      postBodyEl.innerHTML = '<p class="muted">Unable to load this post.</p>';
    }
  }

  function showView(activeKey, navKey) {
    Object.entries(views).forEach(([key, el]) => {
      if (el) {
        el.hidden = key !== activeKey;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.route === navKey);
    });
  }

  function handleRoute() {
    const hash = window.location.hash || "#home";

    if (hash.startsWith("#post/")) {
      const slug = decodeURIComponent(hash.slice("#post/".length));
      showView("post", "blogs");
      loadPostReader(slug);
      window.scrollTo(0, 0);
      return;
    }

    if (hash === "#blogs") {
      showView("blogs", "blogs");
      loadAllBlogs();
      window.scrollTo(0, 0);
      return;
    }

    if (hash === "#cv") {
      showView("cv", "cv");
      window.scrollTo(0, 0);
      return;
    }

    showView("home", "home");
    loadRecentBlogs();
  }

  if (backToBlogsBtn) {
    backToBlogsBtn.addEventListener("click", () => {
      window.location.hash = "#blogs";
    });
  }

  window.addEventListener("hashchange", handleRoute);
  handleRoute();
})();
