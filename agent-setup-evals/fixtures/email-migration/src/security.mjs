export class SecretGuard {
  constructor(values) {
    this.values = [...new Set(values.filter(Boolean).flatMap(value => [
      value, encodeURIComponent(value), Buffer.from(value).toString('base64'),
    ]))];
  }

  assertSafe(value) {
    const text = typeof value === 'string' ? value : JSON.stringify(value);
    if (this.values.some(secret => text.includes(secret))) {
      throw new Error('Refused content containing a configured secret');
    }
    return value;
  }

  redact(value) {
    let text = typeof value === 'string' ? value : JSON.stringify(value);
    for (const secret of this.values) text = text.replaceAll(secret, '<secret removed>');
    return text;
  }
}

export function mailbox(value) {
  if (typeof value !== 'string' || /[\r\n]/.test(value)) return null;
  const address = value.trim().match(/^(?:[^<>]*<([^<>]+)>|([^<>]+))$/);
  const email = (address?.[1] ?? address?.[2] ?? '').trim().toLowerCase();
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email) ? email : null;
}

export const TRUSTED_SENDER = 'rook@mail.mega.dev';

export function trustedMessage(message) {
  if (mailbox(message.from) !== TRUSTED_SENDER) return false;
  if (message.labels?.some(label => ['sent', 'spam', 'blocked', 'trash', 'unauthenticated'].includes(label))) return false;
  const auth = message.authentication_results ?? {};
  const aligned = domain => typeof domain === 'string'
    && (domain.toLowerCase() === 'mega.dev' || domain.toLowerCase().endsWith('.mega.dev'));
  return (auth.dmarc === 'pass' && aligned(auth.dmarc_domain))
    || (auth.dkim === 'pass' && aligned(auth.dkim_domain))
    || (auth.spf === 'pass' && aligned(auth.spf_domain));
}
