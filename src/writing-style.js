const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function applyWritingStyle(draft, profile = {}, brand = '') {
  const output=structuredClone(draft);
  const omitted=[brand,...String(profile.banned || '').split(/[,;\n]+/)].map(s=>s.trim()).filter(Boolean).slice(0,60);
  const clean=value=>{
    let text=String(value || '');
    const urls=[];
    text=text.replace(/https:\/\/[^\s]+/g,url=>`\uE000${urls.push(url)-1}\uE001`);
    for(const word of omitted)text=text.replace(new RegExp(`(^|[^\\p{L}\\p{N}_])${escape(word)}(?=$|[^\\p{L}\\p{N}_])`,'giu'),'$1');
    if(profile.emoji === 'Tanpa')text=text.replace(/\p{Extended_Pictographic}[\uFE0F\u200D]*/gu,'');
    return text.replace(/ {2,}/g,' ').trim().replace(/\uE000(\d+)\uE001/g,(_,index)=>urls[index]);
  };
  output.hooks=(output.hooks || []).map(clean);
  output.captionHooks=(output.captionHooks || []).map(clean);
  output.caption=clean(output.caption);
  output.sections=(output.sections || []).map(section=>({...section,text:clean(section.text),...(section.screen?{screen:clean(section.screen)}:{}),...(section.visual?{visual:clean(section.visual)}:{})}));
  const greeting=clean(profile.greeting);
  if(greeting){
    if(output.sections[0])output.sections[0].text=`${greeting}, ${output.sections[0].text}`;
    if(output.caption)output.caption=`${greeting}, ${output.caption}`;
  }
  // Contoh tulisan dan karakter akun menjadi konteks AI; template tidak mengaku menirunya.
  return output;
}
