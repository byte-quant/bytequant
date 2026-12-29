// Run only after JSON.parse fails. Browser messages vary, and some builds
// omit positions for missing values or incomplete documents.
export function jsonErrorOffset(source:string, message:string): number|null {
  const offset=/\bposition (\d+)\b/iu.exec(message);
  if(offset)return Math.min(source.length, Number(offset[1]));
  const location=/line (\d+)(?:\s+|, )column (\d+)/iu.exec(message);
  if(location){
    const line=Number(location[1]),column=Number(location[2]);
    const rows=source.split("\n");
    if(line>0 && column>0 && line<=rows.length)
      return Math.min(source.length,rows.slice(0,line-1).reduce((n,row)=>n+row.length+1,0)+column-1);
  }
  let previous="", quoted=false;
  for(let i=0;i<source.length;i++){
    const char=source[i];
    if(quoted){
      if(char==="\\")i++;
      else if(char==='"')quoted=false;
      else if(char<" ")return i;
      continue;
    }
    if(/\s/u.test(char))continue;
    if(char==='"')quoted=true;
    if((char==="," && ["",":",",","[","{"].includes(previous))
      || ((char==="}"||char==="]") && (previous===":"||previous===","))
      || (previous==="{" && char!=="}" && char!=='"'))return i;
    previous=char;
  }
  return quoted || /unexpected end|unterminated/iu.test(message)?source.length:null;
}
