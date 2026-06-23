export function formatProgressLabel({ loaded, total }) {
  if (total > 0) {
    const percent = Math.max(0, Math.min(100, Math.round((loaded / total) * 100)));
    return `Fetching ${percent}%`;
  }
  return `Fetching ${(loaded / 1024 / 1024).toFixed(1)} MB`;
}
