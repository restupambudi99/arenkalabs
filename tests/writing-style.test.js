import {test} from 'node:test';import assert from 'node:assert/strict';
import {applyWritingStyle} from '../src/writing-style.js';
test('gaya lokal menerapkan sapaan dan larangan literal tanpa mengubah draft asal',()=>{
  const draft={hooks:['Merek+ produk AMPUH'],caption:'Merek+ botol ✨',sections:[{text:'Merek+ botol ampuh ✨',visual:'Tampilkan Merek+ botol'}]};
  const result=applyWritingStyle(draft,{greeting:'Teman',banned:'ampuh',emoji:'Tanpa'},'Merek+');
  assert.equal(result.sections[0].text,'Teman, botol');assert.equal(result.caption,'Teman, botol');assert.equal(result.hooks[0],'produk');
  assert.match(draft.caption,/Merek\+/);assert.equal(result.sections[0].visual,'Tampilkan botol');
});
