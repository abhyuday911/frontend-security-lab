/**
 * A pretend database that lives in server memory. It resets when the server restarts.
 * Real apps use a real database; this keeps the lab to zero setup.
 */

function createFakeDb() {
  return {
    // The "bank balance" the CSRF lesson tries to steal from.
    balance: 1000,
    transfers: [] as { amount: number; to: string; via: string; at: string }[],

    // Every CSP violation the browser reported (the CSP lesson shows these).
    cspReports: [] as { blocked: string; directive: string; page: string; at: string }[],

    // How many times the "Delete account" button was clicked (the clickjacking lesson).
    deleteClicks: 0,
  };
}

// Next.js bundles pages/server actions and API routes separately, so a plain module-level object
// would exist twice (the server action would change a different copy than the API route reads).
// Keeping it on globalThis gives the whole server process one copy.
const globalStore = globalThis as { __labFakeDb?: ReturnType<typeof createFakeDb> };
export const fakeDb = (globalStore.__labFakeDb ??= createFakeDb());

export function recordTransfer(amount: number, to: string, via: string) {
  fakeDb.balance -= amount;
  fakeDb.transfers.unshift({ amount, to, via, at: new Date().toISOString() });
  fakeDb.transfers = fakeDb.transfers.slice(0, 10);
}
