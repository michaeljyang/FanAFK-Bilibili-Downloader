export async function fetchItemAsDataUrl(fetchImpl, item, onProgress = () => {}) {
  const response = await fetchImpl(item.url, {
    credentials: 'omit',
    cache: 'no-store',
    headers: {
      accept: '*/*'
    }
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status} while fetching ${item.filename}`);
  }

  const contentType = response.headers.get('content-type') || guessContentType(item.filename);
  const buffer = await readResponseBuffer(response, item, onProgress);
  return {
    url: `data:${contentType};base64,${arrayBufferToBase64(buffer)}`,
    filename: item.filename
  };
}

async function readResponseBuffer(response, item, onProgress) {
  const total = Number(response.headers.get('content-length')) || 0;
  const reader = response.body?.getReader?.();
  if (!reader) {
    const buffer = await response.arrayBuffer();
    onProgress({ filename: item.filename, loaded: buffer.byteLength, total });
    return buffer;
  }

  const chunks = [];
  let loaded = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.byteLength;
    onProgress({ filename: item.filename, loaded, total });
  }

  const bytes = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes.buffer;
}

function guessContentType(filename) {
  if (filename.endsWith('.mp4')) return 'video/mp4';
  if (filename.endsWith('.m4s')) return 'application/octet-stream';
  return 'application/octet-stream';
}

function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }

  if (typeof btoa === 'function') return btoa(binary);
  return Buffer.from(binary, 'binary').toString('base64');
}
