const THUMBNAILS = [
  "https://images.unsplash.com/photo-1555099962-4199c345e5dd?auto=format&fit=crop&q=80&w=1000",
  "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&q=80&w=1000",
  "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=1000",
  "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=1000",
  "https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&q=80&w=1000",
];

export function courseThumbnail(id: string) {
  let hash = 0;
  for (const char of id) hash = (hash + char.charCodeAt(0)) % THUMBNAILS.length;
  return THUMBNAILS[hash];
}

export function courseDescription(title: string) {
  return `Master ${title.toLowerCase()} with production-ready patterns, elegant architecture, and guidance from industry instructors.`;
}

export function toEmbedUrl(url?: string | null) {
  if (!url) return null;
  if (url.includes("/embed/")) return url;
  const watch = url.match(/[?&]v=([^&]+)/);
  if (watch) return `https://www.youtube.com/embed/${watch[1]}`;
  const short = url.match(/youtu\.be\/([^?]+)/);
  if (short) return `https://www.youtube.com/embed/${short[1]}`;
  if (/^[\w-]{11}$/.test(url)) return `https://www.youtube.com/embed/${url}`;
  return url;
}

export function formatPrice(price: string | number) {
  const value = Number(price);
  return Number.isNaN(value) ? String(price) : value.toFixed(value % 1 === 0 ? 0 : 2);
}
