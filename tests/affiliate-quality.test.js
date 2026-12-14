import {test} from 'node:test';
import assert from 'node:assert/strict';
import {evaluateAffiliate} from '../src/affiliate-quality.js';
test('skor struktur membedakan kelengkapan teks tanpa menjanjikan performa',()=>{
  const good=evaluateAffiliate({platform:'Threads',sections:[{text:'Apa yang perlu kamu cek sebelum memilih botol?\nSesuaikan kapasitas dengan kebutuhan harianmu.'},{text:'Tautan affiliate: https://shopee.co.id/contoh. Saya dapat menerima komisi.'}]});
  const poor=evaluateAffiliate({platform:'Threads',sections:[{text:'Dijamin viral! '.repeat(60)}]});
  assert.ok(good.score>poor.score); assert.ok(poor.reasons.includes('Panjang post sesuai'));
  assert.ok(poor.reasons.includes('Tidak menjanjikan hasil pasti'));
  assert.ok(good.score<=100 && poor.score>=0); assert.match(good.note,/bukan prediksi/);
});
