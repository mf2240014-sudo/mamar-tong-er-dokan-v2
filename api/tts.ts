import { Buffer } from 'node:buffer';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';

interface TtsRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
}

interface TtsResponse {
  status: (code: number) => TtsResponse;
  setHeader: (name: string, value: string) => void;
  send: (body: Buffer | string) => void;
  json: (body: unknown) => void;
  end: (body?: string) => void;
}

type VoiceRole =
  | 'mama'
  | 'mama_cheerful'
  | 'mama_angry'
  | 'elderly'
  | 'adult'
  | 'kid'
  | 'youth_swagger'
  | 'chadabaz'
  | 'police';

const MAX_CACHE_SIZE = 160;
const MAX_CHUNK_LEN = 160;
const mp3Cache = new Map<string, Buffer>();

const DEFAULT_PROSODY: Record<VoiceRole, { voice: string; rate: string; pitch: string }> = {
  mama: { voice: 'bn-BD-PradeepNeural', rate: '-8%', pitch: '-5%' },
  mama_cheerful: { voice: 'bn-BD-PradeepNeural', rate: '-8%', pitch: '-5%' },
  mama_angry: { voice: 'bn-BD-PradeepNeural', rate: '-2%', pitch: '-22%' },
  elderly: { voice: 'bn-BD-PradeepNeural', rate: '-15%', pitch: '-25%' },
  adult: { voice: 'bn-BD-PradeepNeural', rate: '-8%', pitch: '-6%' },
  kid: { voice: 'bn-BD-PradeepNeural', rate: '+2%', pitch: '+38%' },
  youth_swagger: { voice: 'bn-BD-PradeepNeural', rate: '+2%', pitch: '+15%' },
  chadabaz: { voice: 'bn-BD-PradeepNeural', rate: '-12%', pitch: '-26%' },
  police: { voice: 'bn-BD-PradeepNeural', rate: '-5%', pitch: '-12%' },
};

function getQueryParam(
  query: Record<string, string | string[] | undefined> | undefined,
  key: string
): string {
  const val = query?.[key];
  if (Array.isArray(val)) return val[0] || '';
  return typeof val === 'string' ? val : '';
}

function normalizeRole(raw: string): VoiceRole {
  if (
    raw === 'mama' ||
    raw === 'mama_cheerful' ||
    raw === 'mama_angry' ||
    raw === 'elderly' ||
    raw === 'kid' ||
    raw === 'youth_swagger' ||
    raw === 'chadabaz' ||
    raw === 'police'
  ) {
    return raw;
  }
  return 'adult';
}

function sanitizeRate(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  if (/^[+-]?\d{1,3}%$/.test(trimmed)) {
    return trimmed.startsWith('+') || trimmed.startsWith('-') ? trimmed : `+${trimmed}`;
  }
  const num = Number.parseFloat(trimmed);
  if (Number.isFinite(num) && num >= 0.5 && num <= 1.8) {
    const pct = Math.round((num - 1) * 100);
    return `${pct >= 0 ? '+' : ''}${pct}%`;
  }
  return fallback;
}

function sanitizePitch(raw: string, fallback: string): string {
  const trimmed = raw.trim();
  if (/^[+-]?\d{1,3}Hz$/i.test(trimmed)) {
    const normalized = trimmed.replace(/hz$/i, 'Hz');
    return normalized.startsWith('+') || normalized.startsWith('-')
      ? normalized
      : `+${normalized}`;
  }
  if (/^[+-]?\d{1,3}%$/.test(trimmed)) {
    return trimmed.startsWith('+') || trimmed.startsWith('-') ? trimmed : `+${trimmed}`;
  }
  const num = Number.parseFloat(trimmed);
  if (Number.isFinite(num) && num >= 0.5 && num <= 1.8) {
    const pct = Math.round((num - 1) * 100);
    return `${pct >= 0 ? '+' : ''}${pct}%`;
  }
  return fallback;
}

function normalizeBengaliText(raw: string): string {
  return raw
    .replace(/\.\.\./g, ', ')
    .replace(/—/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function synthesizeEdgeNeuralMp3(
  text: string,
  voiceName: string,
  rate: string,
  pitch: string
): Promise<Buffer | null> {
  const tts = new MsEdgeTTS({
    connectionTimeoutMs: 2500,
    synthesisTimeoutMs: 3200,
  });

  try {
    await tts.setMetadata(voiceName, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(escapeXml(text), { rate, pitch });

    const audioBuffer = await new Promise<Buffer | null>((resolve) => {
      const chunks: Buffer[] = [];
      let settled = false;

      const finish = (buf: Buffer | null) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(buf);
      };

      const timer = setTimeout(() => finish(null), 3000);

      audioStream.on('data', (chunk: Buffer | Uint8Array) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      });
      audioStream.on('end', () => {
        finish(chunks.length > 0 ? Buffer.concat(chunks) : null);
      });
      audioStream.on('close', () => {
        finish(chunks.length > 0 ? Buffer.concat(chunks) : null);
      });
      audioStream.on('error', () => {
        finish(null);
      });
    });

    if (audioBuffer && audioBuffer.length > 0) {
      return audioBuffer;
    }
    return null;
  } catch {
    return null;
  } finally {
    try {
      tts.close();
    } catch {
      // ignore
    }
  }
}

function splitIntoChunks(text: string): string[] {
  if (!text) return [];
  if (text.length <= MAX_CHUNK_LEN) return [text];

  const sentences = text.split(/(?<=[।!?.,;])\s+/);
  const chunks: string[] = [];
  let current = '';

  const pushOversized = (segment: string) => {
    const words = segment.split(/\s+/);
    let line = '';
    for (const word of words) {
      if (!word) continue;
      if (line && line.length + 1 + word.length > MAX_CHUNK_LEN) {
        chunks.push(line);
        line = word;
      } else {
        line = line ? `${line} ${word}` : word;
      }
    }
    if (line) chunks.push(line);
  };

  for (const part of sentences) {
    if (!part) continue;
    if (part.length > MAX_CHUNK_LEN) {
      if (current) {
        chunks.push(current);
        current = '';
      }
      pushOversized(part);
      continue;
    }
    if (current && current.length + 1 + part.length > MAX_CHUNK_LEN) {
      chunks.push(current);
      current = part;
    } else {
      current = current ? `${current} ${part}` : part;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

async function fetchGoogleTranslateChunk(chunk: string): Promise<Buffer | null> {
  const encoded = encodeURIComponent(chunk);
  const endpoints = [
    `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=bn&ttsspeed=0.9&q=${encoded}`,
    `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=bn&ttsspeed=0.9&q=${encoded}`,
  ];

  for (const url of endpoints) {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 2500);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Referer: 'https://translate.google.com/',
          Accept: 'audio/mpeg, audio/*;q=0.9, */*;q=0.8',
        },
      });
      if (!response.ok) continue;
      const arr = await response.arrayBuffer();
      if (arr.byteLength > 0) return Buffer.from(arr);
    } catch {
      // try next
    } finally {
      clearTimeout(tid);
    }
  }
  return null;
}

async function synthesizeGoogleTranslateFallback(text: string): Promise<Buffer | null> {
  const chunks = splitIntoChunks(text);
  const buffers: Buffer[] = [];
  for (const chunk of chunks) {
    const part = await fetchGoogleTranslateChunk(chunk);
    if (!part) return null;
    buffers.push(part);
  }
  return buffers.length > 0 ? Buffer.concat(buffers) : null;
}

export default async function handler(req: TtsRequest, res: TtsResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const body =
    req.body && typeof req.body === 'object'
      ? (req.body as Record<string, unknown>)
      : {};

  const rawText =
    getQueryParam(req.query, 'text') ||
    (typeof body.text === 'string' ? body.text : '');
  const rawRole =
    getQueryParam(req.query, 'role') ||
    (typeof body.role === 'string' ? body.role : 'adult');
  const rawRate =
    getQueryParam(req.query, 'rate') ||
    (typeof body.rate === 'string' || typeof body.rate === 'number'
      ? String(body.rate)
      : '');
  const rawPitch =
    getQueryParam(req.query, 'pitch') ||
    (typeof body.pitch === 'string' || typeof body.pitch === 'number'
      ? String(body.pitch)
      : '');

  const normalized = normalizeBengaliText(rawText);
  if (!normalized || normalized.length > 800) {
    res.status(400).json({ error: 'Missing or invalid Bengali text parameter' });
    return;
  }

  const role = normalizeRole(rawRole);
  const preset = DEFAULT_PROSODY[role];
  const rate = sanitizeRate(rawRate, preset.rate);
  const pitch = sanitizePitch(rawPitch, preset.pitch);

  const cacheKey = `${preset.voice}|${rate}|${pitch}|${normalized}`;
  const cached = mp3Cache.get(cacheKey);
  if (cached) {
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', String(cached.length));
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
    res.status(200).send(cached);
    return;
  }

  let audioBuffer = await synthesizeEdgeNeuralMp3(
    normalized,
    preset.voice,
    rate,
    pitch
  );

  if (!audioBuffer) {
    audioBuffer = await synthesizeGoogleTranslateFallback(normalized);
  }

  if (!audioBuffer) {
    res.status(502).json({ error: 'Failed to synthesize Bengali neural audio' });
    return;
  }

  if (mp3Cache.size >= MAX_CACHE_SIZE) {
    const oldestKey = mp3Cache.keys().next().value;
    if (oldestKey) mp3Cache.delete(oldestKey);
  }
  mp3Cache.set(cacheKey, audioBuffer);

  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Content-Length', String(audioBuffer.length));
  res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=86400');
  res.status(200).send(audioBuffer);
}
