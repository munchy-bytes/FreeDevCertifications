import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const file=path.join(root,"docs/github-stars.json");
const raw=process.argv[2];
if(!/^\d+$/.test(raw||""))throw Error("Expected a nonnegative integer GitHub star count");
const stars=Number(raw);
if(!Number.isSafeInteger(stars))throw Error("Invalid GitHub star count");
let old=null;
if(fs.existsSync(file))old=JSON.parse(fs.readFileSync(file,"utf8"));
if(old?.stars===stars&&typeof old.updated_at==="string"&&Number.isFinite(Date.parse(old.updated_at))){
  console.log("GitHub stars unchanged:",stars);
}else{
  fs.writeFileSync(file,JSON.stringify({stars,updated_at:new Date().toISOString()},null,2)+"\n");
  console.log("GitHub stars snapshot updated:",stars);
}
