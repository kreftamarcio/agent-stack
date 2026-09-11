const fs=require("fs");const path=require("path");
const p=path.join(__dirname,"..",".env.local");
for (const line of fs.readFileSync(p,"utf8").split(/\r?\n/)){
  if(!line.startsWith("GROQ_API_KEY")) continue;
  const i=line.indexOf("=");const k=line.slice(0,i);let v=line.slice(i+1).trim();
  if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))v=v.slice(1,-1);
  console.log(k,"len",v.length,"starts",v.slice(0,8),"ends",v.slice(-4),"hasSpace",/\s/.test(v));
  fetch("https://api.groq.com/openai/v1/chat/completions",{
    method:"POST",
    headers:{Authorization:"Bearer "+v,"Content-Type":"application/json"},
    body:JSON.stringify({model:"llama-3.1-8b-instant",messages:[{role:"user",content:"ping"}],max_tokens:5})
  }).then(async r=>{const t=await r.text();console.log(k,"chat",r.status,t.slice(0,200));}).catch(e=>console.log(e.message));
}
