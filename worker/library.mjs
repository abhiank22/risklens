import {documents} from '../web/records.mjs';
export const library={kind:'risk',records:documents.map(({id,title,section,text})=>({id,title,text:section+' — '+text}))};
