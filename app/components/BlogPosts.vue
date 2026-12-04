<script setup lang="ts">
// The three newest diary entries from blog.jok3r.win, fetched on the server
// (see server/api/blog-posts.get.ts). If the blog can't be reached the list
// is empty and only the link to the diary shows.
const blogUrl = 'https://blog.jok3r.win'

const { data: posts } = await useFetch('/api/blog-posts', {
  key: 'blog-posts',
  default: () => [],
})

const formatDate = (iso: string) => iso
  ? new Date(iso).toLocaleDateString('en-ZA', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  : ''
</script>

<template>
  <section id="diary" class="dy blk blk-gold">
    <div class="wrap">
      <h2 class="sec-title">From the diary</h2>
      <p class="sec-sub">Notes from behind the curtain.</p>

      <ul v-if="posts.length" class="dy-list">
        <li v-for="post in posts" :key="post.url" class="dy-entry stock">
          <time v-if="post.date" :datetime="post.date" class="dy-date">{{ formatDate(post.date) }}</time>
          <h3 class="dy-title">
            <a :href="post.url" target="_blank" rel="noopener" class="dy-link">{{ post.title }}</a>
          </h3>
          <p v-if="post.summary" class="dy-summary">{{ post.summary }}</p>
          <ul v-if="post.tags.length" class="dy-tags" aria-label="Tags">
            <li v-for="t in post.tags" :key="t">#{{ t }}</li>
          </ul>
        </li>
      </ul>
      <p v-else class="dy-empty">The diary is open, but its pages wouldn't load just now.</p>

      <p class="dy-more">
        <a :href="blogUrl" target="_blank" rel="noopener" class="btn">
          Read the diary
          <Icon name="lucide:arrow-up-right" class="size-5" />
        </a>
      </p>
    </div>
  </section>
</template>

<style>
.dy-list {
  display: grid;
  gap: 2rem 1.75rem;
  margin-top: 3rem;
  align-items: start;
}
@media (min-width: 768px) {
  .dy-list { grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: 3.5rem; }
}

/* Each entry is a torn-out page: paper, ink outline, hard shadow, tilted by hand */
.dy-entry {
  position: relative;
  display: grid;
  gap: 0.6rem;
  padding: 1.5rem 1.4rem 1.6rem;
  border-radius: 4px;
  rotate: -1.5deg;
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.dy-entry:nth-child(even) { rotate: 1.5deg; }
.dy-entry:hover {
  transform: translate(-2px, -2px);
  box-shadow: 9px 9px 0 var(--blk-drop, var(--color-ink));
}
@media (prefers-reduced-motion: reduce) {
  .dy-entry { transition: none; }
}
.dy-date {
  font-family: var(--font-serif);
  font-style: italic;
  font-size: 1rem;
  color: var(--color-primary);
}
.dy-title {
  font-family: var(--font-serif);
  font-weight: 400;
  font-size: 1.75rem;
  line-height: 1.15;
  text-wrap: balance;
}
/* The whole page is the link target */
.dy-link::after {
  content: "";
  position: absolute;
  inset: 0;
}
.dy-link:focus-visible { outline: none; }
.dy-entry:has(.dy-link:focus-visible) {
  outline: 3px solid var(--color-ink);
  outline-offset: 4px;
}
.dy-summary {
  font-size: 1rem;
  line-height: 1.55;
}
.dy-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 0.8rem;
  font-weight: 700;
  font-size: 0.875rem;
}
.dy-empty {
  margin-top: 2.5rem;
  font-size: 1.0625rem;
}
.dy-more { margin-top: 3rem; }
</style>
