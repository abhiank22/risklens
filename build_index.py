"""Generate non-reversible topic vectors and word frequencies from page-indexed text."""
import json, re, subprocess, sys, pathlib
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer,ENGLISH_STOP_WORDS
from sklearn.decomposition import TruncatedSVD
from sklearn.preprocessing import normalize
folder=pathlib.Path(sys.argv[1])
notes,aliases=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {documents,synonyms} from './web/records.mjs';console.log(JSON.stringify([documents,synonyms]))"""]))
rows=[]; keys=[]
for k,first,last in [('F',1,14),('G',5,57),('R',6,47)]:
    pages=json.load(open(folder/(k+'.json')))
    for p in range(first,last+1):
        body=' '.join(pages[str(p)])
        body=re.sub(r'https?://\S+|\bPage \d+\b|This publication is available free of charge from:',' ',body)
        words=body.split()
        if len(words)<12:continue
        for j in range(0,len(words),100):
            if j and len(words)-j<=24:break
            rows.append(' '.join(words[j:j+124]))
            keys.append([k,p,j])
def text(d):return ' '.join([d['title']]*2+[d['text'],aliases[d['id']]])
labels=[text(n) for n in notes]
stop=sorted(set(ENGLISH_STOP_WORDS)|set("ai model models risk risks management systems system nist organizations organization gai may including rmf use used using related different examples appropriate consider relevant information data".split()))
v=TfidfVectorizer(token_pattern=r'[a-z]{3,}',stop_words=stop,sublinear_tf=True,max_features=3600)
X=v.fit_transform(rows+labels*3)
svd=TruncatedSVD(n_components=64,random_state=17,n_iter=8).fit(X)
Z=normalize(svd.transform(X))
def quant(x):return (x*10000).round().astype(int).tolist()
V={w:[round(v.idf_[j],4),quant(svd.components_[:,j])] for w,j in v.vocabulary_.items()}
chunks=[]
for i,key in enumerate(keys):
    z=X.getrow(i)
    terms=[str(v.get_feature_names_out()[j]) for j in z.indices[z.data.argsort()[::-1][:9]]]
    chunks.append([*key,terms,quant(Z[i])])
out=dict(terms=V,chunks=chunks,notes={d['id']:quant(Z[len(rows)+j]) for j,d in enumerate(notes)},pages=len(set((k,p) for k,p,j in keys)))
open('web/index-data.mjs','w').write('export default '+json.dumps(out,separators=(',',':'))+';')
print(len(V),len(keys),out['pages'],len(labels))
