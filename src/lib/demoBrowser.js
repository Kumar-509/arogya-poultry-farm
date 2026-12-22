import { createDemoQuery } from '@/lib/demoQuery';

async function post(path, body) {
  try {
    const res = await fetch(path, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body), credentials: 'same-origin',
    });
    const result = await res.json();
    return result;
  } catch {
    return { data: null, error: { message: 'Demo server unavailable.' } };
  }
}

export const demoBrowserClient = {
  from: (table) => createDemoQuery(table, (query) => post('/api/demo/query', query)),
  auth: Object.fromEntries(
    ['getUser', 'signUp', 'signInWithPassword', 'signOut', 'updateUser'].map(
      (action) => [action, (body = {}) => post('/api/demo/auth', { action, body })]
    )
  ),
};
