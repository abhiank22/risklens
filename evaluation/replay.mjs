// Call the browser's chat functions locally. Each case starts with empty history.
import { readFileSync } from 'node:fs';
import { init, respond } from '../web/risk-chat.mjs';
import { documents } from '../web/hybrid.mjs';

const conversations = JSON.parse(readFileSync(0, 'utf8'));
const replies = conversations.map(turns => {
  const state = init('all');
  return turns.map(question => respond(question, state)).at(-1);
});
const links = Object.fromEntries(documents.map(doc => [doc.id, doc.url]));
process.stdout.write(JSON.stringify({ replies, links }));
