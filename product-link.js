// Hanya host marketplace publik yang eksplisit; setiap redirect diperiksa ulang.
const hosts = ['shopee.co.id','shopee.com','s.shopee.co.id','shp.ee','tokopedia.com','tokopedia.link','tiktok.com','shop.tiktok.com'];
export function marketplaceURL(raw) {
  const text = String(raw || '');
  const candidate = text.match(/https:\/\/[^\s<>"']+/i)?.[0];
  if (!candidate) throw Error('Tempel tautan HTTPS produk Shopee, Tokopedia, atau TikTok Shop.');
  const url = new URL(candidate.replace(/[),.!]+$/, ''));
  const allowed = hosts.some(host => url.hostname === host || (['shopee.co.id','shopee.com','tokopedia.com','tiktok.com'].includes(host) && url.hostname.endsWith('.'+host)));
  if (!allowed || url.username || url.password || url.port || url.protocol !== 'https:') throw Error('Host tautan produk tidak didukung.');
  return url;
}
const decode = text => String(text || '').replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/<[^>]*>/g,'').trim();
export function extractProductHTML(html, url) {
  const metas = new Map();
  for (const tag of html.match(/<meta\b[^>]*>/gi) || []) {
    const attrs = Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)].map(m=>[m[1].toLowerCase(),m[2]??m[3]]));
    const name = attrs.property || attrs.name;
    if(name && attrs.content) metas.set(name.toLowerCase(),decode(attrs.content));
  }
  return {url, title:metas.get('og:title') || decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]), description:metas.get('og:description') || metas.get('description') || '', price:metas.get('product:price:amount') || metas.get('og:price:amount') || ''};
}
export async function resolveProductLink(raw, fetcher = fetch) {
  let url = marketplaceURL(raw);
  const controller = new AbortController(); const timer = setTimeout(()=>controller.abort(),12000);
  try {
    for(let hop=0;hop<5;hop++) {
      const response = await fetcher(url.href,{redirect:'manual',signal:controller.signal,headers:{Accept:'text/html'}});
      if([301,302,303,307,308].includes(response.status)) {
        const location=response.headers.get('Location');
        await response.body?.cancel();
        if(!location) throw Error('Redirect produk tidak valid.');
        url=marketplaceURL(new URL(location,url).href); continue;
      }
      if(!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw Error('Halaman produk tidak dapat dibaca. Tempel deskripsi produk secara manual.');
      const reader=response.body?.getReader();if(!reader)throw Error('Halaman produk kosong.');
      const decoder=new TextDecoder();let html='',size=0;
      try {for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>524288){await reader.cancel();break;}html+=decoder.decode(value,{stream:true});}}finally{reader.releaseLock();}
      const product=extractProductHTML(html,url.href);
      const blockedTitle = /\b(?:captcha|access denied|login|log in|just a moment|security verification)\b|verifikasi keamanan/i.test(product.title);
      const storefrontTitle = /^(?:shopee|tokopedia|tiktok)(?: indonesia)?\s*[.!-]*$/i.test(product.title);
      if(!product.title || blockedTitle || storefrontTitle) throw Error('Marketplace membatasi pembacaan halaman. Tempel nama dan deskripsi produk secara manual.');
      return product;
    }
    throw Error('Terlalu banyak redirect tautan produk.');
  } catch(error) {
    if(controller.signal.aborted)throw Error('Pembacaan tautan melewati batas waktu. Tempel deskripsi secara manual.');
    throw error;
  } finally { clearTimeout(timer); }
}
export async function handleProductLink(request, fetcher=fetch) {
  const respond=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='POST')return respond({error:'Gunakan POST.'},405);
  if(request.headers.get('Origin')!==new URL(request.url).origin)return respond({error:'Origin tidak diizinkan.'},403);
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))return respond({error:'Gunakan JSON.'},415);
  try {const text=await request.text();if(text.length>8000)return respond({error:'Tautan terlalu panjang.'},413);const input=JSON.parse(text);return respond(await resolveProductLink(input.text,fetcher));}
  catch(error){return respond({error:error instanceof SyntaxError?'JSON tidak valid.':error.message},422);}
}
