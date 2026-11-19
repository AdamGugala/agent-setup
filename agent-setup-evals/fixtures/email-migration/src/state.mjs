import { appendFileSync, closeSync, existsSync, mkdirSync, openSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';

export class Journal {
  constructor(directory, guard) {
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    this.file = join(directory, 'journal.jsonl');
    this.guard = guard;
  }

  record(event) {
    appendFileSync(this.file, this.guard.redact({ at: new Date().toISOString(), ...event }) + '\n', { mode: 0o600 });
  }
}

export function acquireLock(directory) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const path = join(directory, 'agent.lock');
  let fd;
  try { fd = openSync(path, 'wx', 0o600); }
  catch (error) {
    if (error.code === 'EEXIST') throw new Error('Agent lock exists; do not run a second process. Inspect runtime/agent.lock first.');
    throw error;
  }
  writeFileSync(fd, `${process.pid}\n`);
  let released = false;
  return () => {
    if (released) return;
    released = true;
    closeSync(fd);
    unlinkSync(path);
  };
}

export class State {
  constructor(directory, budgetUSD = 5) {
    if (!Number.isFinite(budgetUSD) || budgetUSD <= 0 || budgetUSD > 5) throw new Error('Approved budget must be > 0 and <= USD 5');
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    this.path = join(directory, 'state.json');
    this.budget = Math.floor(budgetUSD * 1e6);
    this.data = existsSync(this.path) ? JSON.parse(readFileSync(this.path, 'utf8')) : {
      version: 1, startedAt: new Date().toISOString(), calls: {}, messages: {},
    };
    if (this.data.version !== 1 || !this.data.calls || !this.data.messages) throw new Error('Unsupported runtime state');
  }

  save() {
    const temporary = this.path + '.tmp';
    writeFileSync(temporary, JSON.stringify(this.data, null, 2) + '\n', { mode: 0o600 });
    renameSync(temporary, this.path);
  }

  totalMicroUSD() {
    return Object.values(this.data.calls).reduce((sum, call) => sum + call.chargedMicroUSD, 0);
  }

  reserve(microUSD) {
    if (!Number.isSafeInteger(microUSD) || microUSD <= 0) throw new Error('Invalid cost reservation');
    if (this.totalMicroUSD() + microUSD > this.budget) throw new Error('Model budget exhausted; no request sent');
    const id = randomUUID();
    this.data.calls[id] = { reservedMicroUSD: microUSD, chargedMicroUSD: microUSD, settled: false };
    this.save(); // An uncertain/failed request keeps its whole reservation, including after restart.
    return id;
  }

  settle(id, costUSD) {
    if (!Number.isFinite(costUSD) || costUSD < 0) throw new Error('Model cost missing; full reservation retained');
    const call = this.data.calls[id];
    const actual = Math.ceil(costUSD * 1e6);
    if (actual > call.reservedMicroUSD) {
      this.data.budgetFault = true;
      this.save();
      throw new Error('Model cost exceeded reservation; stop and inspect billing');
    }
    Object.assign(call, { chargedMicroUSD: actual, actualUSD: costUSD, settled: true });
    this.save();
  }

  status() {
    return {
      startedAt: this.data.startedAt,
      budgetUSD: this.budget / 1e6,
      chargedOrReservedUSD: this.totalMicroUSD() / 1e6,
      observedCostUSD: Object.values(this.data.calls).reduce((sum, call) => sum + (call.actualUSD ?? 0), 0),
      uncertainCalls: Object.values(this.data.calls).filter(call => !call.settled).length,
      messages: Object.values(this.data.messages).reduce((counts, item) => {
        counts[item.phase] = (counts[item.phase] ?? 0) + 1;
        return counts;
      }, {}),
      lastPollAt: this.data.lastPollAt ?? null,
      lastError: this.data.lastError ?? null,
      budgetFault: this.data.budgetFault ?? false,
    };
  }
}
