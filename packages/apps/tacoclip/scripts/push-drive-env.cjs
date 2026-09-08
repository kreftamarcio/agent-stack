const fs=require("fs");
const {execSync}=require("child_process");
const t=fs.readFileSync(".env.local","utf8");
const map={};
for(const line of t.split(/\r?\n/)){
  if(!line||line.trim().startsWith("#")||!line.includes("=")) continue;
  const i=line.indexOf("=");
  let k=line.slice(0,i).trim();
  let v=line.slice(i+1).trim();
  if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'"))) v=v.slice(1,-1);
  map[k]=v;
}
// force production truth
map.DRIVE_ENABLED="true";
map.DRIVE_STRICT_MODE="true";
map.DRIVE_ALLOWED_EMAILS="tacoassessoria@gmail.com";
map.DRIVE_FULL_ACCESS="false";
map.GOOGLE_GMAIL_ENABLED="false";
map.BETTER_AUTH_URL="https://tacoclip1.vercel.app";
map.GOOGLE_DRIVE_REDIRECT_URI="https://tacoclip1.vercel.app/api/drive/callback";
const keys=["GOOGLE_CLIENT_ID","GOOGLE_CLIENT_SECRET","DRIVE_ENABLED","DRIVE_STRICT_MODE","DRIVE_ALLOWED_EMAILS","DRIVE_FULL_ACCESS","GOOGLE_GMAIL_ENABLED","GOOGLE_DRIVE_REDIRECT_URI","BETTER_AUTH_URL","BETTER_AUTH_SECRET","DATABASE_URL"];
for(const k of keys){
  const v=map[k];
  if(!v){console.log("skip",k);continue;}
  try{
    execSync(`npx vercel env add ${k} production --force`,{input:v,stdio:["pipe","pipe","pipe"]});
    console.log("ok",k);
  }catch(e){
    console.log("fail",k, String(e.stderr||e.message).slice(0,80));
  }
}
