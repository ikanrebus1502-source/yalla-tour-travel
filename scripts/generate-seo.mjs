#!/usr/bin/env node
/**
 * Yalla Tour & Travel — Static Multi-Page SEO & Domain Sync Generator
 *
 * Usage:
 *   node scripts/generate-seo.mjs
 *   node scripts/generate-seo.mjs https://yallatourtravel.my.id
 *
 * Automatically updates:
 *   - CNAME, store.js, app.js, index.html (when a new domain argument is passed)
 *   - 11 crawlable static HTML sub-pages with unique Title, Meta, Canonical, JSON-LD & visible semantic HTML
 *   - 404.html, robots.txt, and sitemap.xml (12 indexable URLs)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TODAY = '2026-12-25';

const currentCname = fs.existsSync(path.join(ROOT, 'CNAME'))
  ? fs.readFileSync(path.join(ROOT, 'CNAME'), 'utf8').trim()
  : 'yallatourtrevel.my.id';

const rawArg = (process.argv[2] || '').trim();
const ORIGIN = (rawArg ? (rawArg.startsWith('http') ? rawArg : `https://${rawArg}`) : `https://${currentCname}`)
  .replace(/\/+$/, '');
const HOSTNAME = new URL(ORIGIN).hostname;

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// 1. Sync CNAME, store.js, app.js, and index.html if domain changed
fs.writeFileSync(path.join(ROOT, 'CNAME'), `${HOSTNAME}\n`, 'utf8');

for (const relFile of ['store.js', 'app.js', 'index.html']) {
  const fp = path.join(ROOT, relFile);
  let content = fs.readFileSync(fp, 'utf8');
  content = content.replace(/https:\/\/yallatourtr[ae]vel\.my\.id/g, ORIGIN);
  if (relFile === 'store.js') {
    content = content.replace(/domain:\s*'https:\/\/[^']+'/, `domain: '${ORIGIN}'`);
  } else if (relFile === 'app.js') {
    content = content.replace(/\|\|\s*'https:\/\/[^']+'/, `|| '${ORIGIN}'`);
  }
  fs.writeFileSync(fp, content, 'utf8');
}

const masterHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const HEAD_RE = /<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/;
const MAIN_RE = /<!-- SEO_MAIN_START -->[\s\S]*?<!-- SEO_MAIN_END -->/;

if (!HEAD_RE.test(masterHtml) || !MAIN_RE.test(masterHtml)) {
  throw new Error('index.html is missing SEO_HEAD_START/END or SEO_MAIN_START/END markers.');
}

const ARTICLES = [
  {
    slug: 'checklist-dokumen-umroh',
    tanggal: '04 Des 2026',
    isoDate: '2026-12-04',
    judul: 'Checklist Dokumen Sebelum Berangkat Umroh',
    ringkasan: 'Paspor minimal berlaku 6 bulan, KTP, KK, pas foto latar putih, dan buku vaksin meningitis — siapkan sejak awal agar visa lancar.',
    gambar: 'assets/galeri/ibadah-tilawah.jpg',
    isi: [
      'Persiapan dokumen administrasi merupakan langkah paling krusial agar proses penerbitan visa umroh berjalan tepat waktu tanpa kendala menjelang jadwal keberangkatan kloter.',
      'Pastikan paspor Anda memiliki masa berlaku minimal 6 (enam) bulan dihitung dari tanggal rencana keberangkatan serta memuat nama lengkap yang jelas sesuai KTP dan Kartu Keluarga (KK). Bagi calon jemaah di Cilegon, Serang, Pandeglang, Lebak, maupun Tangerang yang belum memiliki paspor atau masa berlakunya hampir habis, tim CS Yalla Tour & Travel siap menerbitkan surat rekomendasi resmi PPIU untuk pengurusan di Kantor Imigrasi.',
      'Selain paspor, siapkan scan atau foto jelas KTP, Kartu Keluarga, buku nikah bagi pasangan suami-istri, akta kelahiran bagi anak yang berangkat bersama orang tua, pas foto terbaru berlatar belakang putih (fokus wajah 80%), serta sertifikat vaksinasi sesuai ketentuan kesehatan penerbangan internasional terbaru.'
    ]
  },
  {
    slug: 'memilih-program-umroh',
    tanggal: '29 Nov 2026',
    isoDate: '2026-11-29',
    judul: 'Memilih Program: Keluarga, Ramadhan, atau Akhir Tahun?',
    ringkasan: 'Bandingkan durasi 9, 12, 14, dan 17 hari agar sesuai jadwal cuti, liburan sekolah anak, dan target ibadah keluarga.',
    gambar: 'assets/galeri/makkah-abraj-al-bait.jpg',
    isi: [
      'Setiap keluarga memiliki kebutuhan waktu dan ritme ibadah yang berbeda. Memilih durasi serta musim keberangkatan yang tepat akan membuat perjalanan ke Tanah Suci terasa jauh lebih tenang bagi orang tua, lansia, maupun anak-anak.',
      'Program Umroh Keluarga 9 Hari (mulai Rp 32,5 juta bersama Saudia atau Oman Air) sangat ideal bagi pekerja dan keluarga yang menginginkan jadwal ringkas namun tetap khusyuk di Madinah dan Makkah. Sementara itu, Umroh Akhir Tahun 14 Hari (Rp 35 juta) cocok memanfaatkan momen libur panjang sekolah dan cuti akhir tahun dengan waktu iktikaf yang lebih leluasa.',
      'Bagi jemaah yang merindukan suasana buka puasa, tarawih, dan qiyamullail di Masjidil Haram serta Masjid Nabawi, tersedia pilihan Umroh Ramadhan 12 Hari (Rp 33,9 juta) dan Umroh Akhir Ramadhan 17 Hari (Rp 38,5 juta) untuk mengejar kemuliaan sepuluh malam terakhir.'
    ]
  },
  {
    slug: 'keutamaan-umroh-ramadhan',
    tanggal: '21 Nov 2026',
    isoDate: '2026-11-21',
    judul: 'Keutamaan Umroh di Bulan Ramadhan',
    ringkasan: 'Umroh di bulan Ramadhan pahalanya setara haji. Simak persiapan fisik dan ruhani agar ibadah lebih khusyuk.',
    gambar: 'assets/galeri/makkah-thawaf.jpg',
    isi: [
      'Dalam hadits shahih riwayat Bukhari dan Muslim disebutkan bahwa menunaikan ibadah umroh di bulan suci Ramadhan memiliki keutamaan pahala yang setara dengan berhaji bersama Rasulullah ﷺ (meskipun tidak menggugurkan kewajiban haji fardhu).',
      'Karena tingginya antusiasme umat Islam dari seluruh dunia pada bulan Ramadhan, kepadatan pelataran Masjidil Haram dan Masjid Nabawi meningkat signifikan. Oleh sebab itu, persiapan stamina fisik dengan rutin berjalan kaki 30–45 menit setiap hari sejak 1–2 bulan sebelum keberangkatan sangat dianjurkan.',
      'Selain fisik, jaga pola hidrasi saat berbuka hingga sahur, ikuti bimbingan manasik bersama muthawif Yalla Tour & Travel, dan kunci kuota seat lebih awal (cukup dengan DP mulai Rp 5 juta) mengingat tiket maskapai Saudia Airlines untuk musim Ramadhan selalu cepat penuh.'
    ]
  },
  {
    slug: 'doa-pendek-sebelum-umroh',
    tanggal: '15 Nov 2026',
    isoDate: '2026-11-15',
    judul: 'Doa-doa Pendek yang Perlu Dihafal Sebelum Umroh',
    ringkasan: 'Talbiyah, doa memasuki Masjidil Haram, doa di antara Rukun Yamani dan Hajar Aswad — latih bersama keluarga sejak di rumah.',
    gambar: 'assets/galeri/ibadah-mushaf.jpg',
    isi: [
      'Menghafal dan memahami arti doa-doa inti sebelum berangkat membantu hati lebih hadir saat menatap Ka’bah untuk pertama kalinya, tanpa terlalu sibuk membolak-balik lembaran buku di tengah keramaian thawaf.',
      'Mulailah dari bacaan niat ihram umroh saat di miqat (seperti Bir Ali), kalimat Talbiyah ("Labbaikallahumma labbaik..."), doa memasuki masjid dan doa ketika melihat Ka’bah, serta doa sapu jagat ("Rabbana atina fid-dunya hasanah...") yang disunnahkan dibaca di antara Rukun Yamani dan Hajar Aswad pada setiap putaran thawaf.',
      'Jangan khawatir bila belum hafal seluruh doa panjang: dalam pelaksanaan ibadah di Tanah Suci, seluruh jemaah Yalla Tour & Travel dibekali buku panduan doa saku serta dibimbing langsung langkah demi langkah oleh muthawif berpengalaman.'
    ]
  }
];

function buildHead({ title, description, routePath, ogType = 'website', ogImage = 'assets/galeri/hero-masjidil-haram.jpg', jsonLd, robots = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1' }) {
  const fullUrl = `${ORIGIN}${routePath}`;
  const fullImg = `${ORIGIN}/${ogImage.replace(/^\/+/, '')}`;
  return `<!-- SEO_HEAD_START -->
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="keywords" content="travel umroh cilegon, travel umroh banten, yalla tour travel, yallatourtravel, paket umroh 2026 2027, biaya umroh cilegon serang, ppiu resmi kemenag banten, umrohnya orang banten" />
  <meta name="author" content="Yalla Tour &amp; Travel" />
  <meta name="robots" content="${robots}" />
  <meta name="googlebot" content="${robots}" />
  <meta name="geo.region" content="ID-BT" />
  <meta name="geo.placename" content="Kota Cilegon, Banten" />
  <meta name="theme-color" content="#094A34" />
  <link rel="canonical" href="${fullUrl}" />
  <link rel="alternate" hreflang="id-ID" href="${fullUrl}" />
  <link rel="sitemap" type="application/xml" title="Sitemap" href="${ORIGIN}/sitemap.xml" />
  <link rel="icon" type="image/png" href="assets/favicon.png" />
  <link rel="apple-touch-icon" href="assets/favicon.png" />

  <meta property="og:type" content="${ogType}" />
  <meta property="og:locale" content="id_ID" />
  <meta property="og:url" content="${fullUrl}" />
  <meta property="og:site_name" content="Yalla Tour &amp; Travel" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:image" content="${fullImg}" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${fullImg}" />

  ${jsonLd ? `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n  </script>` : ''}
  <!-- SEO_HEAD_END -->`;
}

function breadcrumbSchema(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: it.name,
      item: `${ORIGIN}${it.path}`
    }))
  };
}

const PAGES = [
  {
    routePath: '/paket-umroh/',
    priority: '0.95',
    changefreq: 'weekly',
    title: 'Paket & Biaya Umroh 2026–2027 Cilegon Banten | Yalla Tour & Travel',
    description: 'Daftar harga & jadwal paket umroh 2026–2027 resmi Kemenag RI dari Cilegon & Banten. 9 kloter Umroh Keluarga, Ramadhan, dan Akhir Tahun mulai Rp 32,5 juta (DP Rp 5 juta).',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        breadcrumbSchema([
          { name: 'Beranda', path: '/' },
          { name: 'Paket & Biaya Umroh 2026–2027', path: '/paket-umroh/' }
        ]),
        {
          '@type': 'OfferCatalog',
          name: 'Katalog Paket & Jadwal Umroh 2026–2027 Yalla Tour & Travel Cilegon',
          url: `${ORIGIN}/paket-umroh/`,
          itemListElement: [
            { '@type': 'Offer', name: 'Umroh Keluarga 9 Hari (Juli/Sep/Nov/Des 2026 & Jan/Mar 2027)', price: '32500000', priceCurrency: 'IDR', availability: 'https://schema.org/InStock' },
            { '@type': 'Offer', name: 'Umroh Akhir Tahun 14 Hari (Desember 2026 — Saudia Airlines)', price: '35000000', priceCurrency: 'IDR', availability: 'https://schema.org/InStock' },
            { '@type': 'Offer', name: 'Umroh Ramadhan 12 Hari (Februari 2027 — Saudia Airlines)', price: '33900000', priceCurrency: 'IDR', availability: 'https://schema.org/InStock' },
            { '@type': 'Offer', name: 'Umroh Akhir Ramadhan 17 Hari (Februari 2027 — Saudia Airlines)', price: '38500000', priceCurrency: 'IDR', availability: 'https://schema.org/InStock' }
          ]
        }
      ]
    },
    mainHtml: `
    <section class="bg-[#052017] text-white pt-28 pb-20 px-5 sm:px-8">
      <div class="max-w-5xl mx-auto space-y-8">
        <div class="space-y-3">
          <div class="text-xs font-mono text-[#F5D378]">PPIU PT.DPW : SK 912015012055 · Kota Cilegon, Banten</div>
          <h1 class="font-display font-extrabold text-3xl sm:text-5xl">Paket &amp; Biaya Umroh 2026–2027 Resmi Kemenag RI</h1>
          <p class="text-sm sm:text-base text-white/80 max-w-3xl">Daftar lengkap 9 kloter keberangkatan grup umroh Yalla Tour &amp; Travel dari Banten bersama maskapai Saudia Airlines &amp; Oman Air. Kunci kuota seat cukup dengan DP Rp 5.000.000/jemaah dan sisa biaya dapat dicicil bertahap.</p>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-white/15 bg-white/[0.04]">
          <table class="w-full text-left text-xs sm:text-sm">
            <thead class="bg-white/10 text-[#F5D378]">
              <tr><th class="p-3.5">Jadwal Kloter</th><th class="p-3.5">Program &amp; Durasi</th><th class="p-3.5">Maskapai</th><th class="p-3.5">Hotel Makkah &amp; Madinah</th><th class="p-3.5">Biaya Quad</th></tr>
            </thead>
            <tbody class="divide-y divide-white/10 text-white/90">
              <tr><td class="p-3.5">Juli 2026</td><td class="p-3.5">Umroh Keluarga · 9 Hari</td><td class="p-3.5">Saudia</td><td class="p-3.5">Rawabi Zamzam / Arkan Dzahabi</td><td class="p-3.5 font-mono font-bold">Rp 32.500.000</td></tr>
              <tr><td class="p-3.5">September 2026</td><td class="p-3.5">Umroh Keluarga · 9 Hari</td><td class="p-3.5">Saudia</td><td class="p-3.5">Wahat Ajyad / D. Salam Andalus</td><td class="p-3.5 font-mono font-bold">Rp 32.500.000</td></tr>
              <tr><td class="p-3.5">November 2026</td><td class="p-3.5">Umroh Keluarga · 9 Hari</td><td class="p-3.5">Oman Air</td><td class="p-3.5">Wahat Ajyad / Rua Grand Hotel</td><td class="p-3.5 font-mono font-bold">Rp 32.500.000</td></tr>
              <tr><td class="p-3.5">Desember 2026 (Awal)</td><td class="p-3.5">Umroh Akhir Tahun · 14 Hari</td><td class="p-3.5">Saudia</td><td class="p-3.5">Wahat Ajyad / Mirage Salam</td><td class="p-3.5 font-mono font-bold">Rp 35.000.000</td></tr>
              <tr><td class="p-3.5">Desember 2026 (Akhir)</td><td class="p-3.5">Umroh Liburan Keluarga · 9 Hari</td><td class="p-3.5">Saudia</td><td class="p-3.5">Maysan Maqom / Rua Grand Hotel</td><td class="p-3.5 font-mono font-bold">Rp 32.500.000</td></tr>
              <tr><td class="p-3.5">Januari 2027</td><td class="p-3.5">Umroh Awal Tahun · 9 Hari</td><td class="p-3.5">Saudia</td><td class="p-3.5">Maysan Maqom / Rua Grand Hotel</td><td class="p-3.5 font-mono font-bold">Rp 32.500.000</td></tr>
              <tr><td class="p-3.5">Februari 2027</td><td class="p-3.5">Umroh Ramadhan · 12 Hari</td><td class="p-3.5">Saudia</td><td class="p-3.5">Grand Almassa / Rua Grand Hotel</td><td class="p-3.5 font-mono font-bold">Rp 33.900.000</td></tr>
              <tr><td class="p-3.5">Februari 2027</td><td class="p-3.5">Umroh Akhir Ramadhan · 17 Hari</td><td class="p-3.5">Saudia</td><td class="p-3.5">Grand Almassa / Rua Grand Hotel</td><td class="p-3.5 font-mono font-bold">Rp 38.500.000</td></tr>
              <tr><td class="p-3.5">Maret 2027</td><td class="p-3.5">Umroh Keluarga · 9 Hari</td><td class="p-3.5">Saudia</td><td class="p-3.5">Maysan Maqom / Rua Grand Hotel</td><td class="p-3.5 font-mono font-bold">Rp 32.500.000</td></tr>
            </tbody>
          </table>
        </div>
        <p class="text-xs text-white/75">Harga sudah termasuk tiket pesawat PP, visa umroh &amp; asuransi, hotel Makkah &amp; Madinah, makan 3x sehari menu Indonesia, muthawif &amp; tour leader, manasik umroh di Cilegon, perlengkapan lengkap, serta air zamzam.</p>
      </div>
    </section>`
  },
  {
    routePath: '/galeri/',
    priority: '0.80',
    changefreq: 'monthly',
    title: 'Galeri & Dokumentasi Jemaah Umroh Banten | Yalla Tour & Travel',
    description: 'Galeri foto keberangkatan, manasik, dan dokumentasi asli rombongan jemaah umroh Yalla Tour & Travel (Umrohnya Orang Banten) di Makkah, Madinah, dan Thaif.',
    ogImage: 'assets/galeri/yalla-rombongan-keluarga-tanah-suci.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        breadcrumbSchema([
          { name: 'Beranda', path: '/' },
          { name: 'Galeri Dokumentasi Jemaah', path: '/galeri/' }
        ]),
        {
          '@type': 'CollectionPage',
          name: 'Galeri & Dokumentasi Jemaah Yalla Tour & Travel',
          url: `${ORIGIN}/galeri/`,
          description: 'Dokumentasi perjalanan ibadah umroh keluarga dari Cilegon, Serang, dan Banten ke Masjidil Haram, Masjid Nabawi, serta Thaif.'
        }
      ]
    },
    mainHtml: `
    <section class="bg-[#052017] text-white pt-28 pb-20 px-5 sm:px-8">
      <div class="max-w-4xl mx-auto space-y-6">
        <h1 class="font-display font-extrabold text-3xl sm:text-5xl">Galeri &amp; Dokumentasi Jemaah Yalla Tour &amp; Travel</h1>
        <p class="text-sm sm:text-base text-white/80">Dokumentasi asli keberangkatan rombongan jemaah Yalla Tour &amp; Travel (Umrohnya Orang Banten) mulai dari pembekalan manasik di Kota Cilegon, keberangkatan bandara, ibadah di pelataran Ka’bah Masjidil Haram, Masjid Nabawi Madinah, ziarah Kota Thaif, hingga pendampingan khusus kursi roda bagi jemaah lansia.</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-white/80">
          <div class="rounded-2xl bg-white/[0.06] border border-white/10 p-4">Foto Bersama Rombongan Besar Yalla Tour di Depan Ka’bah &amp; Pelataran Masjidil Haram</div>
          <div class="rounded-2xl bg-white/[0.06] border border-white/10 p-4">Pendampingan Khusus Jemaah Lansia &amp; Keluarga dari Banten di Tanah Suci</div>
          <div class="rounded-2xl bg-white/[0.06] border border-white/10 p-4">Ziarah Rombongan Jemaah di Masjid Nabawi Madinah &amp; Bab Abdullah bin Abbas Thaif</div>
          <div class="rounded-2xl bg-white/[0.06] border border-white/10 p-4">Pembekalan Manasik Umroh Tatap Muka sebelum Keberangkatan Kloter</div>
        </div>
      </div>
    </section>`
  },
  {
    routePath: '/artikel/',
    priority: '0.85',
    changefreq: 'weekly',
    title: 'Panduan & Artikel Persiapan Umroh Banten | Yalla Tour & Travel',
    description: 'Kumpulan panduan persiapan ibadah umroh, syarat paspor & dokumen visa, tips umroh Ramadhan, serta doa-doa manasik bersama Yalla Tour & Travel Cilegon.',
    ogImage: 'assets/galeri/ibadah-tilawah.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        breadcrumbSchema([
          { name: 'Beranda', path: '/' },
          { name: 'Artikel Panduan Umroh', path: '/artikel/' }
        ]),
        {
          '@type': 'CollectionPage',
          name: 'Panduan & Artikel Persiapan Umroh Yalla Tour & Travel',
          url: `${ORIGIN}/artikel/`,
          hasPart: ARTICLES.map((a) => ({
            '@type': 'Article',
            headline: a.judul,
            url: `${ORIGIN}/artikel/${a.slug}/`,
            datePublished: a.isoDate
          }))
        }
      ]
    },
    mainHtml: `
    <section class="bg-[#052017] text-white pt-28 pb-20 px-5 sm:px-8">
      <div class="max-w-4xl mx-auto space-y-8">
        <div class="space-y-3">
          <h1 class="font-display font-extrabold text-3xl sm:text-5xl">Panduan &amp; Artikel Persiapan Umroh</h1>
          <p class="text-sm sm:text-base text-white/80">Rangkuman panduan praktis persiapan dokumen paspor &amp; visa, pemilihan jadwal kloter keluarga, tips fisik umroh Ramadhan, dan doa manasik dari tim pembimbing Yalla Tour &amp; Travel Cilegon.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
          ${ARTICLES.map((a) => `
            <article class="rounded-2xl bg-white/[0.06] border border-white/10 p-5 space-y-2">
              <div class="text-[11px] font-mono text-[#F5D378]">${esc(a.tanggal)}</div>
              <h2 class="font-display font-bold text-lg text-white"><a href="artikel/${a.slug}/" class="hover:underline">${esc(a.judul)}</a></h2>
              <p class="text-xs text-white/75 leading-relaxed">${esc(a.ringkasan)}</p>
            </article>
          `).join('')}
        </div>
      </div>
    </section>`
  },
  ...ARTICLES.map((art) => ({
    routePath: `/artikel/${art.slug}/`,
    priority: '0.80',
    changefreq: 'monthly',
    ogType: 'article',
    ogImage: art.gambar,
    title: `${art.judul} | Panduan Umroh Yalla Tour & Travel`,
    description: art.ringkasan,
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        breadcrumbSchema([
          { name: 'Beranda', path: '/' },
          { name: 'Artikel Panduan Umroh', path: '/artikel/' },
          { name: art.judul, path: `/artikel/${art.slug}/` }
        ]),
        {
          '@type': 'Article',
          headline: art.judul,
          description: art.ringkasan,
          image: `${ORIGIN}/${art.gambar}`,
          datePublished: art.isoDate,
          dateModified: TODAY,
          inLanguage: 'id-ID',
          author: { '@type': 'Organization', name: 'Yalla Tour & Travel', url: `${ORIGIN}/` },
          publisher: {
            '@type': 'Organization',
            name: 'Yalla Tour & Travel',
            logo: { '@type': 'ImageObject', url: `${ORIGIN}/assets/logo-yalla-transparent.png` }
          },
          mainEntityOfPage: `${ORIGIN}/artikel/${art.slug}/`
        }
      ]
    },
    mainHtml: `
    <article class="bg-[#052017] text-white pt-28 pb-20 px-5 sm:px-8">
      <div class="max-w-3xl mx-auto space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-[#F5D378] flex gap-2">
          <a href="./" class="underline">Beranda</a><span>/</span><a href="artikel/" class="underline">Artikel Panduan</a>
        </nav>
        <div class="text-xs font-mono text-white/70">${esc(art.tanggal)} · Panduan Umroh Yalla Tour &amp; Travel</div>
        <h1 class="font-display font-extrabold text-3xl sm:text-5xl leading-tight">${esc(art.judul)}</h1>
        <p class="text-base text-[#F5D378] font-medium">${esc(art.ringkasan)}</p>
        <div class="space-y-4 text-sm sm:text-base text-white/85 leading-relaxed">
          ${art.isi.map((p) => `<p>${esc(p)}</p>`).join('')}
        </div>
        <div class="pt-4 border-t border-white/15 flex flex-wrap gap-4 text-xs">
          <a href="paket-umroh/" class="px-5 py-2.5 rounded-full bg-[#D9AA34] text-[#052017] font-bold">Lihat Jadwal &amp; Biaya Umroh 2026–2027</a>
          <a href="artikel/" class="px-5 py-2.5 rounded-full bg-white/10 text-white font-semibold">Lihat Panduan Lainnya</a>
        </div>
      </div>
    </article>`
  })),
  {
    routePath: '/tentang-kami/',
    priority: '0.85',
    changefreq: 'monthly',
    title: 'Tentang Kami & Legalitas PPIU Kemenag RI | Yalla Tour & Travel Cilegon',
    description: 'Profil resmi & izin Kemenag RI Yalla Tour & Travel (PPIU PT.DPW : SK 912015012055). Kantor layanan langsung di Bagendung, Kota Cilegon, Banten.',
    ogImage: 'assets/galeri/yalla-rombongan-keluarga-tanah-suci.jpg',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        breadcrumbSchema([
          { name: 'Beranda', path: '/' },
          { name: 'Tentang Kami & Legalitas', path: '/tentang-kami/' }
        ]),
        {
          '@type': 'AboutPage',
          name: 'Tentang Yalla Tour & Travel — Umrohnya Orang Banten',
          url: `${ORIGIN}/tentang-kami/`,
          description: 'Travel umroh resmi berizin PPIU PT.DPW : SK 912015012055 di Kota Cilegon, Banten.'
        }
      ]
    },
    mainHtml: `
    <section class="bg-[#052017] text-white pt-28 pb-20 px-5 sm:px-8">
      <div class="max-w-4xl mx-auto space-y-6">
        <div class="text-xs font-mono text-[#F5D378]">PPIU PT.DPW : SK 912015012055 · Terdaftar SISKOPATUH Kemenag RI</div>
        <h1 class="font-display font-extrabold text-3xl sm:text-5xl">Tentang Yalla Tour &amp; Travel — Umrohnya Orang Banten</h1>
        <p class="text-sm sm:text-base text-white/85 leading-relaxed">Yalla Tour &amp; Travel adalah penyelenggara perjalanan ibadah umroh resmi di Kota Cilegon, Banten yang hadir dengan rincian biaya transparan, pelayanan amanah, dan pembimbingan ibadah sesuai sunnah dari pendaftaran hingga kembali ke tanah air.</p>
        <p class="text-sm sm:text-base text-white/85 leading-relaxed">Kami beroperasi resmi di bawah izin <strong>PPIU PT.DPW : SK 912015012055</strong> dengan kantor pelayanan langsung di <strong>Link. Curug Sekolah, RT.02/RW.01, Bagendung, Kec. Cilegon, Kota Cilegon, Banten 42419</strong> (Hotline/WhatsApp: <strong>0857-1620-1997</strong>).</p>
      </div>
    </section>`
  },
  {
    routePath: '/faq/',
    priority: '0.85',
    changefreq: 'monthly',
    title: 'FAQ Layanan, Cicilan & Syarat Umroh Banten | Yalla Tour & Travel',
    description: 'Pertanyaan umum seputar izin PPIU Kemenag, DP kunci seat Rp 5 juta, cicilan umroh bertahap, pengurusan paspor di Cilegon, jadwal manasik, dan perlengkapan.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        breadcrumbSchema([
          { name: 'Beranda', path: '/' },
          { name: 'FAQ Pertanyaan Umum', path: '/faq/' }
        ]),
        {
          '@type': 'FAQPage',
          mainEntity: [
            { '@type': 'Question', name: 'Apakah Yalla Tour & Travel berizin resmi Kemenag RI?', acceptedAnswer: { '@type': 'Answer', text: 'Ya, kami beroperasi dengan izin resmi PPIU PT.DPW : SK 912015012055 dan terdaftar dalam sistem pengawasan SISKOPATUH Kementerian Agama RI.' } },
            { '@type': 'Question', name: 'Berapa minimal DP untuk mengunci seat keberangkatan?', acceptedAnswer: { '@type': 'Answer', text: 'DP kunci seat mulai Rp 5.000.000 per jemaah dengan batas waktu unggah bukti DP 48 jam.' } },
            { '@type': 'Question', name: 'Apakah biaya paket umroh bisa dicicil sebelum keberangkatan?', acceptedAnswer: { '@type': 'Answer', text: 'Bisa. Seluruh cicilan tercatat rapi dengan kuitansi resmi dan pelunasan maksimal H-30 sebelum keberangkatan.' } },
            { '@type': 'Question', name: 'Apa saja dokumen utama yang wajib disiapkan untuk umroh?', acceptedAnswer: { '@type': 'Answer', text: 'Paspor aktif minimal 6 bulan sebelum keberangkatan, KTP, Kartu Keluarga (KK), buku nikah bagi suami-istri, dan pas foto latar putih.' } },
            { '@type': 'Question', name: 'Perlengkapan apa saja yang sudah termasuk dalam paket?', acceptedAnswer: { '@type': 'Answer', text: 'Koper bagasi, koper kabin, tas selempang, kain ihram atau mukena, syal identitas Yalla, buku panduan doa, dan air zamzam.' } }
          ]
        }
      ]
    },
    mainHtml: `
    <section class="bg-[#052017] text-white pt-28 pb-20 px-5 sm:px-8">
      <div class="max-w-4xl mx-auto space-y-6">
        <h1 class="font-display font-extrabold text-3xl sm:text-5xl">Pertanyaan Umum (FAQ) Layanan &amp; Syarat Umroh</h1>
        <div class="space-y-4 text-sm text-white/85">
          <div class="rounded-2xl bg-white/[0.06] border border-white/10 p-5"><h2 class="font-bold text-white mb-1">Apakah Yalla Tour &amp; Travel berizin resmi Kemenag RI?</h2><p>Ya, beroperasi resmi di bawah izin PPIU PT.DPW : SK 912015012055 dan terdaftar di SISKOPATUH Kementerian Agama RI.</p></div>
          <div class="rounded-2xl bg-white/[0.06] border border-white/10 p-5"><h2 class="font-bold text-white mb-1">Berapa minimal DP kunci seat dan apakah bisa dicicil?</h2><p>DP mulai Rp 5.000.000/jemaah. Sisa biaya dapat dicicil bertahap dengan kuitansi resmi hingga pelunasan H-30 keberangkatan.</p></div>
          <div class="rounded-2xl bg-white/[0.06] border border-white/10 p-5"><h2 class="font-bold text-white mb-1">Apa saja syarat dokumen dan apakah dibantu urus paspor?</h2><p>Paspor berlaku minimal 6 bulan, KTP, KK, buku nikah, dan pas foto latar putih. Tim kami di Cilegon siap membantu surat rekomendasi pembuatan/perpanjangan paspor.</p></div>
          <div class="rounded-2xl bg-white/[0.06] border border-white/10 p-5"><h2 class="font-bold text-white mb-1">Di mana lokasi manasik umroh dilaksanakan?</h2><p>Manasik tatap muka dilaksanakan di kantor resmi kami di Bagendung, Kota Cilegon, Banten serta tersedia sesi daring bagi jemaah luar kota.</p></div>
        </div>
      </div>
    </section>`
  },
  {
    routePath: '/yalla-miles/',
    priority: '0.75',
    changefreq: 'monthly',
    title: 'Yalla Miles & Program Komisi Alumni Umroh | Yalla Tour & Travel',
    description: 'Program Yalla Miles & kemitraan alumni jemaah umroh Banten. Ajak keluarga atau kerabat berangkat umroh, dapatkan komisi tunai atau tabungan miles.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        breadcrumbSchema([
          { name: 'Beranda', path: '/' },
          { name: 'Yalla Miles & Alumni', path: '/yalla-miles/' }
        ])
      ]
    },
    mainHtml: `
    <section class="bg-[#052017] text-white pt-28 pb-20 px-5 sm:px-8">
      <div class="max-w-4xl mx-auto space-y-5">
        <h1 class="font-display font-extrabold text-3xl sm:text-5xl">Program Yalla Miles &amp; Kemitraan Alumni Umroh Banten</h1>
        <p class="text-sm sm:text-base text-white/85 leading-relaxed">Ajak keluarga, sahabat, atau kerabat menunaikan ibadah umroh bersama Yalla Tour &amp; Travel. Alumni jemaah dan mitra syiar di Banten berhak memperoleh reward transparan berupa Komisi Tunai per jemaah atau Tabungan Miles untuk keberangkatan umroh berikutnya.</p>
      </div>
    </section>`
  },
  {
    routePath: '/kerjasama/',
    priority: '0.70',
    changefreq: 'monthly',
    title: 'Kerjasama & Procurement Vendor Perlengkapan Umroh | Yalla Tour & Travel',
    description: 'Informasi kerjasama B2B dan procurement vendor perlengkapan jemaah umroh (koper, kain ihram, batik, percetakan buku doa, dan operasional) Yalla Tour & Travel.',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        breadcrumbSchema([
          { name: 'Beranda', path: '/' },
          { name: 'Kerjasama & Procurement', path: '/kerjasama/' }
        ])
      ]
    },
    mainHtml: `
    <section class="bg-[#052017] text-white pt-28 pb-20 px-5 sm:px-8">
      <div class="max-w-4xl mx-auto space-y-5">
        <h1 class="font-display font-extrabold text-3xl sm:text-5xl">Kerjasama B2B &amp; Procurement Vendor Perlengkapan Umroh</h1>
        <p class="text-sm sm:text-base text-white/85 leading-relaxed">Yalla Tour &amp; Travel membuka pengajuan penawaran bagi produsen, konveksi, percetakan, dan distributor perlengkapan jemaah umroh di Banten maupun nasional — meliputi koper bagasi/kabin, kain ihram, mukena, seragam batik, buku panduan doa, serta mitra operasional.</p>
      </div>
    </section>`
  }
];

for (const pg of PAGES) {
  const relDir = pg.routePath.replace(/^\/+|\/+$/g, '');
  const outDir = path.join(ROOT, relDir);
  fs.mkdirSync(outDir, { recursive: true });
  const html = masterHtml
    .replace(HEAD_RE, buildHead(pg))
    .replace(MAIN_RE, `<!-- SEO_MAIN_START -->${pg.mainHtml}\n    <!-- SEO_MAIN_END -->`);
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

// Generate clean 404.html (noindex so broken URLs never pollute Google index)
const html404 = masterHtml
  .replace(
    HEAD_RE,
    buildHead({
      title: 'Halaman Tidak Ditemukan | Yalla Tour & Travel',
      description: 'Halaman yang Anda cari tidak ditemukan. Kembali ke beranda resmi Yalla Tour & Travel Cilegon Banten.',
      routePath: '/',
      robots: 'noindex, follow'
    })
  )
  .replace(
    MAIN_RE,
    `<!-- SEO_MAIN_START -->
    <section class="bg-[#052017] text-white pt-32 pb-24 px-5 text-center">
      <div class="max-w-xl mx-auto space-y-5">
        <div class="text-xs font-mono text-[#F5D378]">404 · Halaman Tidak Ditemukan</div>
        <h1 class="font-display font-extrabold text-3xl sm:text-4xl">Halaman Tidak Ditemukan</h1>
        <p class="text-sm text-white/75">Tautan yang Anda buka mungkin telah berpindah. Silakan kembali ke beranda atau lihat jadwal paket umroh resmi 2026–2027.</p>
        <div class="flex flex-wrap justify-center gap-3 pt-2">
          <a href="./" class="h-11 px-6 rounded-full bg-[#D9AA34] text-[#052017] text-xs font-extrabold inline-flex items-center">Ke Beranda</a>
          <a href="paket-umroh/" class="h-11 px-6 rounded-full bg-white/10 border border-white/20 text-white text-xs font-semibold inline-flex items-center">Lihat Paket Umroh</a>
        </div>
      </div>
    </section>
    <!-- SEO_MAIN_END -->`
  );
fs.writeFileSync(path.join(ROOT, '404.html'), html404, 'utf8');

// Generate robots.txt
const robotsTxt = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /ops/
Disallow: /api/

Sitemap: ${ORIGIN}/sitemap.xml
`;
fs.writeFileSync(path.join(ROOT, 'robots.txt'), robotsTxt, 'utf8');

// Generate comprehensive sitemap.xml (12 URLs)
const sitemapEntries = [
  { loc: `${ORIGIN}/`, lastmod: TODAY, changefreq: 'weekly', priority: '1.0' },
  ...PAGES.map((p) => ({
    loc: `${ORIGIN}${p.routePath}`,
    lastmod: TODAY,
    changefreq: p.changefreq,
    priority: p.priority
  }))
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), sitemapXml, 'utf8');

console.log(`Generated SEO pages, robots.txt, and sitemap.xml (${sitemapEntries.length} URLs) for ${ORIGIN}`);
