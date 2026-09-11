const fs=require("fs");
const t=fs.readFileSync(".env.local","utf8");
const keys=["DRIVE_ENABLED","DRIVE_STRICT_MODE","DRIVE_ALLOWED_EMAILS","DRIVE_FULL_ACCESS","GOOGLE_CLIENT_ID","GOOGLE_CLIENT_SECRET","GOOGLE_DRIVE_REDIRECT_URI"];
for (const k of keys) {
  const m=t.match(new RegExp("^"+k+"=(.*)$","m"));
  if(!m){console.log(k,"MISSING");continue;}
  let v=m[1].trim();
  if((v.startsWith('"')&&v.endsWith('"'))||(v.startsWith("'")&&v.endsWith("'")))v=v.slice(1,-1);
  const hide=k.includes("SECRET")||k.includes("CLIENT");
  console.log(k, hide?("set len="+v.length):("="+v));
}
