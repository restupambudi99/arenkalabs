import {test} from 'node:test';
import assert from 'node:assert/strict';
import {generate, affiliateDrafts, requestAI, safeState, readProductText, planContent, kinds, summarizeProduct, parseProductPrice} from '../src/engine.js';
test('jumlah adegan dan durasi serta panjang format mengikuti kontrol', () => {
  for (const [duration,count] of [[15,4],[30,6],[60,8]]) {
    const r = generate({topic:'Botol',duration,points:'A\nB\nC\nD\nE\nF\nG\nH'}); assert.equal(r.sections.length,count);
    assert.match(r.sections[0].title,/0–3/); assert.match(r.sections.at(-1).title,new RegExp(`${duration} dtk`));
  }
  for (const format of ['ig_carousel','th_carousel','fb_album']) for (const n of [5,7,10]) assert.equal(generate({topic:'Botol',format,slides:n,points:'A\nB\nC\nD\nE\nF\nG\nH'}).sections.length,n);
  assert.equal(generate({topic:'Botol',format:'ig_carousel',slides:10,points:'Baja\nAnti bocor'}).sections.length,4);
  for (const n of [4,6,8]) { const r=generate({topic:'Botol',format:'th_utas',posts:n,points:'A\nB\nC\nD\nE\nF'}); assert.equal(r.sections.length,n); assert.ok(r.sections.every(s=>s.text.length<=500)); }
  assert.equal(generate({topic:'Botol',format:'ig_story'}).sections.length,4);
});
test('angle khusus tiga versi, utas empat post dan link utama dipertahankan', () => {
  const input={topic:'Botol',link:'https://s.shopee.co.id/example',points:'Baja',experience:'Catatan pribadi'};
  assert.equal(affiliateDrafts({...input,mode:'auto'}).length,5);
  const manual=affiliateDrafts({...input,mode:'manual'}); assert.equal(manual.length,8);assert.equal(new Set(manual.map(r=>r.sections[0].text)).size,8);
  const r=affiliateDrafts({...input,angle:'Review jujur'}); assert.equal(r.length,3); assert.match(r[0].sections[0].text,/Catatan pribadi/);
  assert.equal(affiliateDrafts({...input,angle:'Utas 4 post'})[0].sections.length,5);
  assert.match(affiliateDrafts({...input,place:'post'})[0].sections[0].text,/https:/);
});
test('request AI memakai kontrak backend dan menyamarkan kredensial pada respons', async () => {
  const apiKey='test-private-value'; let sent;
  const response=await requestAI({apiKey,action:'affiliate',input:{description:'Baja',writingStyle:{emoji:'Tanpa'}}},async(url,init)=>{
    assert.equal(url,'/api/ai');sent=JSON.parse(init.body);return new Response(JSON.stringify({result:`Hasil ${apiKey}`}));
  });
  assert.equal(sent.model,'gemini-2.5-flash'); assert.equal(sent.input.writingStyle.emoji,'Tanpa'); assert.ok(!response.result.includes(apiKey));
  await assert.rejects(requestAI({apiKey,action:'test'},async()=>new Response('<html>offline</html>')),/JSON/);
  assert.deepEqual(safeState({apiKey,products:[{name:'Botol',gemini_key:apiKey}]}),{products:[{name:'Botol'}]});
});
test('parser teks tidak memerlukan AI dan planner campuran 7 hari adalah 4:3', () => {
  const p=readProductText('Botol Baja Rp89.000 https://shopee.co.id/Botol-Baja-i.123.456'); assert.match(p.title,/Botol/); assert.equal(p.price,'Rp89.000');
  const plan=planContent({topics:''}); assert.equal(plan.length,7); assert.equal(plan.filter(p=>kinds.indexOf(p.kind)<7).length,4);
});
test('semua formula manual berisi delapan angle berbeda yang berubah menurut seed',()=>{
  const input={topic:'Botol',link:'https://shopee.co.id/contoh',mode:'manual',seed:41};
  const first=affiliateDrafts(input),second=affiliateDrafts({...input,seed:99});
  assert.equal(first.length,8);assert.equal(new Set(first.map(d=>d.title)).size,8);
  assert.notDeepEqual(first.map(d=>d.title),second.map(d=>d.title));
  assert.ok(first.every(d=>!d.title.includes('Hitung harga')&&!d.title.includes('Hemat')));
});

test('ringkasan produk membaca field eksplisit tanpa mengarang detail yang kosong',()=>{
 const summary=summarizeProduct({title:'Botol Baja',url:'https://shopee.co.id/Botol-Baja-i.123.456',description:'Merek: Arenka\nUkuran: 500 ml\nCara pakai: Cuci sebelum digunakan\nHarga Rp89.000\nAnti bocor\nSNI 1234'});
 assert.equal(summary.brand,'Arenka');assert.equal(summary.size,'500 ml');assert.equal(summary.usage,'Cuci sebelum digunakan');assert.equal(summary.price,'Rp89.000');assert.ok(summary.claims.includes('Anti bocor'));assert.ok(summary.legal.includes('SNI 1234'));
 const empty=summarizeProduct({title:'Botol',description:''});assert.equal(empty.brand,'');assert.equal(empty.usage,'');assert.deepEqual(empty.legal,[]);
});
test('Facebook mendukung post lebih panjang hingga 1500; story memiliki visual dan stiker',()=>{
 const input={topic:'Botol',link:'https://s.shopee.co.id/test',points:'Detail '.repeat(140),angle:'Review jujur'};
 assert.ok(affiliateDrafts({...input,platform:'Facebook'})[0].sections[0].text.length>500);
 assert.ok(affiliateDrafts({...input,platform:'Threads'})[0].sections[0].text.length<=500);
 const story=generate({topic:'Botol',format:'ig_story',points:'Baja\n500 ml'});assert.ok(story.sections.every(s=>s.visual && s.sticker?.type));
});
test('planner menghormati tanggal awal dan membatasi rotasi sepuluh topik',()=>{
 const plan=planContent({days:14,startDate:'2026-12-20',topics:Array.from({length:12},(_,i)=>'Produk '+i).join('\n')});
 assert.equal(plan[0].date,'2026-12-20');assert.equal(plan[13].date,'2027-01-02');assert.equal(plan[10].topic,'Produk 0');assert.ok(plan.every(p=>p.idea));
});

test('harga metadata desimal dan rupiah lokal tidak dikalikan seratus',()=>{
 for(const [raw,expected] of [['45000.00','45000'],['Rp45.000','45000'],['Rp45.000,00','45000'],['45,000.00','45000'],['45000,50','45000.5'],[45000,'45000'],['0','0'],['Tidak tersedia',''],['45000-50000',''],['','']]) assert.equal(parseProductPrice(raw),expected);
});
