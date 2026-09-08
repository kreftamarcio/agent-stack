const http=require("http");
function get(path){return new Promise((res,rej)=>{
  http.get({host:"127.0.0.1",port:3000,path,headers:{Accept:"text/html"}},r=>{
    let d="";r.setEncoding("utf8");r.on("data",c=>d+=c);r.on("end",()=>res({status:r.statusCode,headers:r.headers,body:d}));
  }).on("error",rej);
});}
(async()=>{
  const s=await get("/sign-in");
  console.log("sign-in",s.status);
  console.log("charset", /charset=utf-8/i.test(s.body)?"yes":"no");
  console.log("html_dark", s.body.includes('class="dark') || s.body.includes(" class=\"dark") || /class=\"[^\"]*\bdark\b/.test(s.body) ? "yes":"no");
  console.log("has_Claro", s.body.includes("Claro"));
  console.log("has_Escuro", s.body.includes("Escuro"));
  console.log("has_theme_toggle", s.body.includes("theme-toggle")||s.body.includes("mc-theme"));
  const d=await get("/dashboard");
  console.log("dashboard",d.status,"loc",d.headers.location||"");
  const i=await get("/inteligencia");
  console.log("inteligencia",i.status);
  console.log("LIVE_count", (i.body.match(/LIVE/g)||[]).length);
  console.log("mojibake", /mÃ|Ã§|confianÃ|menÃ§/.test(s.body+i.body));
  const t=s.body.match(/<title>[^<]+/);
  console.log("title", t?t[0]:"");
})().catch(e=>{console.error(e);process.exit(1);});
