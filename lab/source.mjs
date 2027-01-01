import {readFileSync} from 'node:fs';
import {documents, synonyms} from '../web/records.mjs';
import {retrieve} from '../web/chat-search.mjs';

const {queries} = JSON.parse(readFileSync(0, 'utf8'));
const rows = documents.map(({id, title, text, url, section}) => ({
  id, title, text, url, section, keywords: synonyms[id] ?? ''
}));
// Preserve the existing abstention path before ranking any guidance.
const results = queries.map(q => {
  const {hits} = retrieve(q);
  return {baseline: hits.map(h => h.id)};
});
console.log(JSON.stringify({rows, results}));
