const QUALITY_ORDER = new Map([
  [127, 127],
  [126, 126],
  [120, 120],
  [116, 116],
  [112, 112],
  [80, 80],
  [74, 74],
  [64, 64],
  [32, 32],
  [16, 16]
]);

export function parseBvidFromUrl(url) {
  const match = String(url).match(/\/video\/(BV[0-9A-Za-z]+)/);
  return match ? match[1] : null;
}

export function sanitizeFileName(name) {
  return String(name || 'Bilibili Video')
    .replace(/[<>:"/\\|?*]/g, ' ')
    .replace(/[\u0000-\u001f]/g, ' ')
    .trim()
    .slice(0, 140) || 'Bilibili Video';
}

export function normalizePlayInfo({ title, bvid, playurl }) {
  const data = playurl?.data || {};
  const supportFormats = Array.isArray(data.support_formats) ? data.support_formats : [];
  const labelByQuality = new Map(
    supportFormats.map((format) => [
      Number(format.quality),
      format.new_description || format.display_desc || String(format.quality)
    ])
  );

  const streams = [];

  if (Array.isArray(data.durl) && data.durl.length > 0) {
    streams.push({
      kind: 'mp4',
      quality: Number(data.quality),
      label: labelByQuality.get(Number(data.quality)) || data.format || 'MP4',
      title,
      bvid,
      url: data.durl[0].url,
      size: data.durl[0].size || null
    });
  }

  const audio = chooseBestAudio(data.dash?.audio);
  if (Array.isArray(data.dash?.video)) {
    for (const video of data.dash.video) {
      const quality = Number(video.id);
      const url = video.baseUrl || video.base_url;
      if (!url) continue;
      streams.push({
        kind: 'dash',
        quality,
        label: labelByQuality.get(quality) || `${video.height || quality}P`,
        title,
        bvid,
        url,
        audio,
        width: video.width || null,
        height: video.height || null,
        bandwidth: video.bandwidth || null,
        codecs: video.codecs || ''
      });
    }
  }

  streams.sort((a, b) => qualityRank(b.quality) - qualityRank(a.quality));
  const availableQualities = new Set(streams.map((stream) => stream.quality));
  const unavailable = supportFormats
    .filter((format) => !availableQualities.has(Number(format.quality)))
    .map((format) => ({
      quality: Number(format.quality),
      label: format.new_description || format.display_desc || String(format.quality)
    }))
    .sort((a, b) => qualityRank(b.quality) - qualityRank(a.quality));

  return { title, bvid, streams, audio: audio ? [audio] : [], unavailable };
}

export function buildDownloadItems(stream) {
  const safeTitle = sanitizeFileName(stream.title);
  const safeLabel = sanitizeFileName(stream.label);
  const prefix = `${safeTitle} [${stream.bvid}] [${safeLabel}]`;

  if (stream.kind === 'dash') {
    const items = [{ url: stream.url, filename: `${prefix} video.m4s` }];
    if (stream.audio?.url) {
      items.push({ url: stream.audio.url, filename: `${prefix} audio.m4s` });
    }
    return items;
  }

  return [{ url: stream.url, filename: `${prefix}.mp4` }];
}

function chooseBestAudio(audioStreams) {
  if (!Array.isArray(audioStreams) || audioStreams.length === 0) return null;
  const sorted = [...audioStreams]
    .map((audio) => ({
      id: audio.id || null,
      url: audio.baseUrl || audio.base_url,
      bandwidth: audio.bandwidth || 0,
      codecs: audio.codecs || ''
    }))
    .filter((audio) => audio.url)
    .sort((a, b) => b.bandwidth - a.bandwidth);
  return sorted[0] || null;
}

function qualityRank(quality) {
  return QUALITY_ORDER.get(Number(quality)) || Number(quality) || 0;
}
