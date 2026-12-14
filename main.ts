// Twin-table top-10 word frequency (revised after timing the practice
// test): single byte scan, open-addressing hash table
// over typed arrays (no per-word string allocation), then rank distinct.
const fs=require('fs');
const name=fs.readdirSync('/input')[0];
const buf=fs.readFileSync('/input/'+name);
const n=buf.length;
let cap=1024;while(cap<n/4)cap<<=1;
const mask=cap-1;
const starts=new Int32Array(cap).fill(-1);
const lens=new Int32Array(cap);
const counts=new Int32Array(cap);
const hashes=new Int32Array(cap);
let i=0;
while(i<n){
  let b=buf[i];
  if(b<97||b>122){i++;continue}
  const start=i;let h=2166136261;
  while(i<n&&(b=buf[i])>=97&&b<=122){h^=b;h=Math.imul(h,16777619);i++}
  const len=i-start;
  let slot=(h^(h>>>13))&mask;
  for(;;){
    const s=starts[slot];
    if(s<0){starts[slot]=start;lens[slot]=len;counts[slot]=1;hashes[slot]=h;break}
    if(hashes[slot]===h&&lens[slot]===len){
      let same=true;
      for(let k=0;k<len;k++)if(buf[s+k]!==buf[start+k]){same=false;break}
      if(same){counts[slot]++;break}
    }
    slot=(slot+1)&mask;
  }
}
const entries=[];
for(let s=0;s<cap;s++)if(starts[s]>=0)entries.push(s);
entries.sort((a,b)=>counts[b]-counts[a]||0);
// resolve ties lexicographically only where counts can reach top 10
let out='';
if(entries.length){
  const cut=entries.length>10?counts[entries[9]]:0;
  const cand=entries.filter(s=>counts[s]>=cut);
  const words=cand.map(s=>[buf.toString('latin1',starts[s],starts[s]+lens[s]),counts[s]]);
  words.sort((a,b)=>b[1]-a[1]||(a[0]<b[0]?-1:1));
  out=words.slice(0,10).map(w=>w[0]+' '+w[1]).join('\n')+'\n';
}
fs.mkdirSync('/output',{recursive:true});
fs.writeFileSync('/output/'+name.slice(0,-2)+'out',out);
