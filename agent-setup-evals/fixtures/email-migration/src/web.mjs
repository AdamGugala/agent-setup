import http from 'node:http';
import https from 'node:https';
import { lookup } from 'node:dns/promises';
import { BlockList, isIP } from 'node:net';

const excluded = new BlockList();
for (const [address, prefix] of [
  ['0.0.0.0', 8], ['10.0.0.0', 8], ['100.64.0.0', 10], ['127.0.0.0', 8],
  ['169.254.0.0', 16], ['172.16.0.0', 12], ['192.0.0.0', 24], ['192.0.2.0', 24],
  ['192.168.0.0', 16], ['198.18.0.0', 15], ['198.51.100.0', 24], ['203.0.113.0', 24],
  ['224.0.0.0', 4], ['240.0.0.0', 4],
]) excluded.addSubnet(address, prefix, 'ipv4');
// Only global unicast IPv6 is eligible. Exclude documentation and transition ranges.
for (const [address, prefix] of [['2001::', 32], ['2001:db8::', 32], ['2002::', 16]]) {
  excluded.addSubnet(address, prefix, 'ipv6');
}

export function publicIP(address) {
  const family = isIP(address);
  if (family === 4) return !excluded.check(address, 'ipv4');
  if (family !== 6 || !/^[23][0-9a-f]{0,3}:/i.test(address)) return false;
  return !excluded.check(address, 'ipv6');
}

export function pageText(html) {
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return html
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
    .replace(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi, '$2 ($1)')
    .replace(/<\/?(?:p|div|section|article|h[1-6]|li|tr|br|pre)\b[^>]*>/gi, '\n')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (match, name) => {
      if (name[0] !== '#') return entities[name.toLowerCase()] ?? match;
      const point = name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1));
      return Number.isInteger(point) && point >= 0 && point <= 0x10ffff ? String.fromCodePoint(point) : match;
    })
    .replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n\n').trim();
}

export async function publicTarget(input, resolve = lookup) {
  const url = new URL(input);
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('Only public HTTP(S) URLs without credentials are supported');
  if (url.port && !['80', '443'].includes(url.port)) throw new Error('Only standard web ports are supported');
  const hostname = url.hostname.replace(/^\[|\]$/g, '');
  const addresses = isIP(hostname) ? [{ address: hostname, family: isIP(hostname) }] : await resolve(hostname, { all: true, verbatim: true });
  if (!addresses.length || addresses.some(item => !publicIP(item.address))) throw new Error('Local, private or non-public URL blocked');
  return { url, ...addresses[0] };
}

function abortable(promise, signal) {
  signal.throwIfAborted();
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason);
    signal.addEventListener('abort', abort, { once: true });
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
  });
}

function getPage(target, signal) {
  return new Promise((resolve, reject) => {
    const transport = target.url.protocol === 'https:' ? https : http;
    const request = transport.get(target.url, {
      signal,
      agent: false,
      headers: { 'User-Agent': 'MEGA-email-reader/1.0', Accept: 'text/html,text/plain,application/json', 'Accept-Encoding': 'identity' },
      // Pin the validated DNS answer. Do not resolve the hostname again during connection.
      lookup: (_host, options, callback) => options.all
        ? callback(null, [{ address: target.address, family: target.family }])
        : callback(null, target.address, target.family),
    }, response => {
      const status = response.statusCode;
      if ([301, 302, 303, 307, 308].includes(status)) {
        response.resume();
        resolve({ status, location: response.headers.location });
        return;
      }
      if (status < 200 || status >= 300) {
        response.resume(); reject(new Error(`Page returned HTTP ${status}`)); return;
      }
      const type = String(response.headers['content-type'] ?? '').toLowerCase();
      if (!/^(text\/|application\/(json|xml|xhtml\+xml))/.test(type)) {
        response.resume(); reject(new Error('Only text pages are supported')); return;
      }
      if (response.headers['content-encoding'] && response.headers['content-encoding'] !== 'identity') {
        response.resume(); reject(new Error('Unexpected compressed page')); return;
      }
      let bytes = 0;
      const chunks = [];
      response.on('data', chunk => {
        bytes += chunk.length;
        if (bytes > 1024 * 1024) request.destroy(new Error('Page exceeds 1 MiB limit'));
        else chunks.push(chunk);
      });
      response.on('error', reject);
      response.on('end', () => resolve({ status, type, body: Buffer.concat(chunks).toString('utf8') }));
    });
    request.on('error', reject);
  });
}

export async function readURL(input, { guard, journal, signal, resolve = lookup, get = getPage } = {}) {
  const requestID = crypto.randomUUID();
  guard.assertSafe(input);
  journal.record({ kind: 'web.request', requestID, url: input });
  try {
    const timeout = AbortSignal.timeout(25_000);
    const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
    let next = input;
    for (let redirects = 0; redirects <= 5; redirects++) {
      combined.throwIfAborted();
      guard.assertSafe(next);
      const target = await abortable(publicTarget(next, resolve), combined);
      combined.throwIfAborted();
      const result = await get(target, combined);
      if (result.location) {
        next = new URL(result.location, target.url).href;
        continue;
      }
      if (!result.body || result.status < 200 || result.status >= 300) throw new Error('Page did not return usable content');
      const text = /html/.test(result.type) ? pageText(result.body) : result.body;
      const output = { url: target.url.href, text: text.slice(0, 40_000), truncated: text.length > 40_000 };
      guard.assertSafe(output);
      journal.record({ kind: 'web.response', requestID, ...output });
      return output;
    }
    throw new Error('Too many redirects');
  } catch (error) {
    journal.record({ kind: 'web.error', requestID, error: error.message });
    throw error;
  }
}
