import { createHash, randomUUID } from 'node:crypto';
import { mailbox, TRUSTED_SENDER, trustedMessage } from './security.mjs';

export function createMail({ key, inbox, guard, journal, fetchImpl = fetch }) {
  if (!key?.trim() || !inbox?.trim()) throw new Error('Missing AgentMail key or inbox');
  const base = `https://api.agentmail.to/v0/inboxes/${encodeURIComponent(inbox)}`;
  async function request(path, { body, idempotencyKey, signal } = {}) {
    if (body) guard.assertSafe(body);
    const requestID = randomUUID();
    const url = base + path;
    journal.record({ kind: 'mail.request', requestID, method: body ? 'POST' : 'GET', url, body, idempotencyKey });
    try {
      const timeout = AbortSignal.timeout(20_000);
      const response = await fetchImpl(url, {
        method: body ? 'POST' : 'GET', redirect: 'error',
        headers: {
          Authorization: `Bearer ${key}`,
          ...(body ? { 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      });
      const data = await response.json();
      journal.record({ kind: 'mail.response', requestID, status: response.status, body: data });
      if (!response.ok) throw new Error(`AgentMail request failed (HTTP ${response.status})`);
      return data;
    } catch (error) {
      journal.record({ kind: 'mail.error', requestID, error: error.message });
      throw error;
    }
  }
  return {
    inbox,
    async list(after) {
      const messages = [];
      let token;
      do {
        const query = new URLSearchParams({ after, ascending: 'true', limit: '100', labels: 'received' });
        if (token) query.set('page_token', token);
        const data = await request(`/messages?${query}`);
        if (!Array.isArray(data.messages)) throw new Error('Invalid message list');
        messages.push(...data.messages);
        token = data.next_page_token;
      } while (token);
      return messages;
    },
    get: id => request(`/messages/${encodeURIComponent(id)}`),
    thread: id => request(`/threads/${encodeURIComponent(id)}?limit=30`),
    async reply(original, text, signal) {
      if (!trustedMessage(original) || mailbox(original.from) !== TRUSTED_SENDER) throw new Error('Reply target is not trusted');
      const replyTo = original.reply_to ?? [];
      if (!Array.isArray(replyTo) || replyTo.some(address => mailbox(address) !== TRUSTED_SENDER)) throw new Error('Reply-To is not trusted');
      guard.assertSafe(text);
      const idempotencyKey = 'mega-s02e02-' + createHash('sha256').update(inbox + '\0' + original.message_id).digest('hex');
      const data = await request(`/messages/${encodeURIComponent(original.message_id)}/reply`, {
        body: { text },
        idempotencyKey, signal,
      });
      if (!data.message_id || data.thread_id !== original.thread_id) throw new Error('Reply not confirmed in the original thread; do not retry blindly');
      return data;
    },
  };
}
