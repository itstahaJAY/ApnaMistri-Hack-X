/**
 * Support queries of customers and workers. Admin reads a query first, and its chat opens once an
 * admin accepts it: submitted -> accepted.
 */
import { randomUUID } from 'node:crypto';

import { record } from './bookings.mjs';
import { Refused } from './errors.mjs';

const text = (value, name, max) => {
  const clean = typeof value === 'string' ? value.trim() : '';
  if (!clean || clean.length > max) throw new Refused(`${name} is missing or too long`, 400);
  return clean;
};
const say = (query, from, body, extra = {}) =>
  query.messages.push({
    id: `support-${randomUUID()}`,
    from,
    text: body,
    sentAt: Date.now(),
    stage: null,
    ...extra,
  });

export const queriesOf = (store, account) =>
  store.support.filter(({ accountId }) => accountId === account.id);

export function createQuery(store, input, account) {
  const id = text(input?.id, 'ID', 80);
  const existing = store.support.find((query) => query.id === id);
  if (existing) {
    if (existing.accountId !== account.id) throw new Refused('This ID is taken', 400);
    return existing;
  }
  store.supportNumber += 1;
  const query = {
    id,
    referenceId: `SUP-${store.supportNumber}`,
    accountId: account.id,
    role: account.role,
    name: account.name,
    category: text(input.category, 'Category', 60),
    details: typeof input.details === 'string' ? input.details.trim().slice(0, 500) : '',
    status: 'submitted',
    submittedAt: Date.now(),
    messages: [],
  };
  store.support.unshift(query);
  record(store, query, account.role, 'supportSubmitted');
  return query;
}

/** A message of the customer or worker. */
export function writeToSupport(store, id, input, account) {
  const query = queriesOf(store, account).find((item) => item.id === id);
  if (!query) throw new Refused('Query not found', 404);
  if (query.status !== 'accepted') throw new Refused('Admin has not accepted this query yet');
  const body = input?.image ? (input.text ?? '') : text(input?.text, 'Message', 2000);
  say(query, account.role, body, input.image ? { image: input.image } : {});
  record(store, query, account.role, 'supportMessage');
}

/** An admin accepts a query, or answers in its chat. */
export function answerQuery(store, id, input) {
  const query = store.support.find((item) => item.id === id);
  if (!query) throw new Refused('Query not found', 404);
  if (input?.type === 'accept') {
    if (query.status !== 'submitted') throw new Refused('This query was already accepted');
    query.status = 'accepted';
    // The app shows the greeting in its own language.
    say(query, 'admin', '', { greeting: true });
    record(store, query, 'admin', 'supportAccepted');
  } else {
    if (query.status !== 'accepted') throw new Refused('Accept the query first');
    const body = text(input?.text, 'Message', 2000);
    say(query, 'admin', body);
    record(store, query, 'admin', 'supportMessage', { text: body });
  }
  return query;
}
