export function timeAgo(d) {
  const date = typeof d === 'string' ? new Date(d) : d;
  const diff = (Date.now() - date.getTime()) / 1000;
  if (diff < 45) return "nå nettopp";
  const mins = Math.floor(diff/60);
  if (mins < 60) return `${mins} m siden`;
  const hrs = Math.floor(mins/60);
  if (hrs < 24) return `${hrs} t siden`;
  const days = Math.floor(hrs/24);
  if (days < 7) return `${days} d siden`;
  return date.toLocaleDateString();
}
