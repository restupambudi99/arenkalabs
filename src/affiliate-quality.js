// Pemeriksaan struktur lokal; bukan prediksi jangkauan, komisi, atau viralitas.
export function evaluateAffiliate(draft) {
  const sections = draft.sections || [];
  const post = String(sections[0]?.text || '');
  const combined = sections.map(s => String(s.text || '')).join('\n');
  const limit = draft.platform === 'Facebook' ? 1500 : 500;
  const checks = [
    {label: 'Pembuka ringkas', pass: post.split('\n')[0].length > 0 && post.split('\n')[0].length <= 120},
    {label: 'Panjang post sesuai', pass: post.length >= 40 && post.length <= limit},
    {label: 'Paragraf mudah dipindai', pass: post.includes('\n') && post.split('\n').every(line => line.length <= 300)},
    {label: 'Ada pertanyaan untuk pembaca', pass: post.includes('?')},
    {label: 'Tautan HTTPS tersedia', pass: /https:\/\/\S+/.test(combined)},
    {label: 'Pengungkapan afiliasi tersedia', pass: /affiliate|afiliasi|komisi/i.test(combined)},
    {label: 'Tag tidak berlebihan', pass: (post.match(/#[\p{L}\p{N}_]+/gu) || []).length <= (draft.platform === 'Facebook' ? 3 : 1)},
    {label: 'Tidak menjanjikan hasil pasti', pass: !/pasti (?:viral|laris|sembuh)|dijamin (?:viral|laris|sembuh)|100% (?:berhasil|ampuh)/i.test(combined)},
  ];
  const score = Math.round(checks.filter(c => c.pass).length / checks.length * 100);
  return {score, label: 'Skor struktur lokal', checks,
    reasons: checks.filter(c => !c.pass).map(c => c.label),
    note: 'Heuristik penulisan, bukan prediksi performa platform. Fakta produk tetap perlu diperiksa.'};
}
