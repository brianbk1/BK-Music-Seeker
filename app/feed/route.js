// RSS feed of the blog, at /feed (and /feed.xml). Sites like thebkcg.com read this to show
// the latest posts automatically. Built from app/content/blog.js, so new posts appear here
// with no extra work.
import { SITE } from "../content/siteInfo";
import { BLOG_POSTS } from "../content/blog";

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const abs = (p) => (/^https?:/.test(p || "") ? p : `${SITE.url}${p || ""}`);
const mime = (p) => (/\.png$/i.test(p) ? "image/png" : /\.webp$/i.test(p) ? "image/webp" : "image/jpeg");

export const dynamic = "force-static";
export const revalidate = 3600;

export function GET() {
  const posts = [...BLOG_POSTS].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 30);
  const items = posts.map((p) => {
    const link = `${SITE.url}/blog/${p.slug}`;
    const img = p.hero ? abs(p.hero) : "";
    const html = `${img ? `<p><img src="${esc(img)}" alt="${esc(p.heroAlt || p.title)}" /></p>` : ""}<p>${esc(p.excerpt)}</p><p><a href="${esc(link)}">Read more on ${esc(SITE.name)}</a></p>`;
    return `    <item>
      <title>${esc(p.title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="true">${esc(link)}</guid>
      <pubDate>${new Date(`${p.date}T12:00:00Z`).toUTCString()}</pubDate>
      <dc:creator>${esc(p.author || SITE.name)}</dc:creator>${p.city ? `\n      <category>${esc(p.city)}</category>` : ""}
      <description>${esc(p.excerpt)}</description>
      <content:encoded><![CDATA[${html}]]></content:encoded>${img ? `\n      <media:content url="${esc(img)}" medium="image" type="${mime(img)}" />\n      <enclosure url="${esc(img)}" type="${mime(img)}" length="0" />` : ""}
    </item>`;
  }).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>${esc(SITE.name)} Blog</title>
    <link>${SITE.url}/blog</link>
    <atom:link href="${SITE.url}/feed" rel="self" type="application/rss+xml" />
    <description>${esc(SITE.tagline)}</description>
    <language>en-us</language>${posts[0] ? `\n    <lastBuildDate>${new Date(`${posts[0].date}T12:00:00Z`).toUTCString()}</lastBuildDate>` : ""}
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=0, s-maxage=3600" } });
}
