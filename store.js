/**
 * Yalla Tour & Travel — Core Data Store & PRD v1.0 Business Rules
 * Supports: Publik, Jemaah, Agen/Reseller, CS/Ops, Admin
 */
(function (global) {
  const STORAGE_KEY = 'yalla_tour_store_v5';
  const REF_KEY = 'yalla_tour_ref_v1';

  // ===== Identitas resmi Yalla Tour & Travel (sumber: brosur 2026-2027) =====
  const BRAND = {
    nama: 'Yalla Tour & Travel',
    tagline: 'Umrohnya Orang Banten',
    domain: 'https://yallatourtrevel.my.id',
    izin: 'PPIU PT.DPW : SK 912015012055',
    hotline: '0857-1620-1997',
    wa: '6285716201997',
    alamat: 'Link. Curug Sekolah, RT.02/RW.01, Bagendung, Kec. Cilegon, Kota Cilegon, Banten 42419',
    maps: 'https://maps.app.goo.gl/wuKxFHHCYYi6fQ4G9?g_st=ac',
    sosmed: {
      instagram: 'https://www.instagram.com/yalla.tourtravel/',
      tiktok: 'https://www.tiktok.com/@yalla.tourtravel',
      facebook: 'https://www.facebook.com/search/top?q=yalla.tourtravel',
      handle: '@yalla.tourtravel'
    },
    // TODO: ganti dengan nomor rekening resmi perusahaan sebelum dipakai untuk transaksi asli
    rekening: ['Rekening resmi Yalla Tour & Travel (Bank Syariah)', 'Rekening resmi Yalla Tour & Travel (Bank Konvensional)']
  };
  global.YALLA_BRAND = BRAND;

  const INITIAL_STATE = {
    brand: JSON.parse(JSON.stringify(BRAND)),
    currentRole: 'public', // public | jemaah | agen | cs | admin
    currentUser: {
      public: null,
      jemaah: { id: 'u-jemaah', nama: 'Ahmad Fauzi', email: 'ahmad.fauzi@email.com', no_wa: '081234567890', role: 'jemaah' },
      agen: { id: 'u-agen', nama: 'Rina Marlina', email: 'rina.agen@yallatour.id', no_wa: '081298765432', role: 'agen', ref_code: 'RINA01', bank: 'BSI 7120981234 a.n. Rina Marlina' },
      cs: { id: 'u-cs', nama: 'Nadia Operasional', email: 'cs@yallatour.id', no_wa: '085716201997', role: 'cs' },
      admin: { id: 'u-admin', nama: 'H. Yusuf Pratama', email: 'admin@yallatour.id', no_wa: '08110000400', role: 'admin' }
    },
    packages: (function () {
      // Sumber: Brosur resmi "Jadwal Keberangkatan Grup Umroh Yalla Tour & Travel Tahun 2026-2027"
      // Harga per jemaah sesuai brosur (*harga sewaktu-waktu dapat berubah). Harga kamar Triple/Double: konfirmasi Admin.
      const IMG = {
        haram: 'assets/galeri/makkah-masjidil-haram.jpg',
        kiswah: 'assets/galeri/makkah-kiswah-kabah.jpg',
        tower: 'assets/galeri/makkah-abraj-al-bait.jpg',
        thawaf: 'assets/galeri/makkah-thawaf.jpg',
        nabawi: 'assets/galeri/madinah-masjid-nabawi.jpg',
        payung: 'assets/galeri/madinah-payung-nabawi.jpg'
      };
      const TERMASUK = [
        'Tiket pesawat PP sesuai maskapai paket',
        'Visa umroh & asuransi perjalanan',
        'Hotel di Makkah & Madinah sesuai program',
        'Makan 3x sehari menu Indonesia',
        'Muthawif & tour leader pendamping',
        'Manasik umroh sebelum keberangkatan',
        'Perlengkapan umroh & air zamzam'
      ];
      const TIDAK_TERMASUK = ['Pembuatan / perpanjangan paspor', 'Vaksin meningitis', 'Pengeluaran pribadi & kelebihan bagasi'];

      function itinerary(days) {
        const madinahEnd = days >= 14 ? 5 : 4;
        return [
          { hari: 'Hari 1', judul: 'Cilegon / Jakarta – Arab Saudi', detail: 'Berkumpul di bandara, pemeriksaan dokumen bersama tour leader, lalu terbang menuju Tanah Suci.' },
          { hari: `Hari 2–${madinahEnd}`, judul: 'Madinah Al-Munawwarah', detail: 'Sholat berjamaah di Masjid Nabawi, ziarah makam Rasulullah ﷺ, Raudhah (sesuai tasreh), serta ziarah Masjid Quba & Jabal Uhud.' },
          { hari: `Hari ${madinahEnd + 1}`, judul: 'Miqat Bir Ali – Makkah & Umroh', detail: 'Mengambil miqat di Bir Ali, menuju Makkah, lalu melaksanakan thawaf, sa’i, dan tahallul dibimbing muthawif.' },
          { hari: `Hari ${madinahEnd + 2}–${days - 1}`, judul: 'Ibadah di Masjidil Haram & Ziarah Makkah', detail: 'Memperbanyak ibadah di Masjidil Haram, ziarah Jabal Rahmah, Arafah, Muzdalifah, dan Mina.' },
          { hari: `Hari ${days}`, judul: 'Thawaf Wada – Kepulangan', detail: 'Thawaf perpisahan lalu terbang kembali ke tanah air. Itinerary final dikirim Admin menjelang keberangkatan.' }
        ];
      }

      const rows = [
        { id: 'pkg-2607-keluarga', bulan: '2026-07', label: 'JULI', sub: '', bulan_label: 'Juli 2026', judul: 'Umroh Keluarga', hari: 9, maskapai: 'Saudia', mk: 'Rawabi Zamzam', md: 'Arkan Dzahabi', harga: 32500000, img: IMG.haram, status: 'berangkat' },
        { id: 'pkg-2609-keluarga', bulan: '2026-09', label: 'SEP', sub: '', bulan_label: 'September 2026', judul: 'Umroh Keluarga', hari: 9, maskapai: 'Saudia', mk: 'Wahat Ajyad', md: 'D. Salam Andalus', harga: 32500000, img: IMG.nabawi, status: 'berangkat' },
        { id: 'pkg-2611-keluarga', bulan: '2026-11', label: 'NOV', sub: '', bulan_label: 'November 2026', judul: 'Umroh Keluarga', hari: 9, maskapai: 'Oman Air', mk: 'Wahat Ajyad', md: 'Rua Grand Hotel', harga: 32500000, img: IMG.tower, status: 'berangkat' },
        { id: 'pkg-2612a-akhir-tahun', bulan: '2026-12', label: 'DES', sub: 'AWAL', bulan_label: 'Desember 2026 (Awal)', judul: 'Umroh Akhir Tahun', hari: 14, maskapai: 'Saudia', mk: 'Wahat Ajyad', md: 'Mirage Salam', harga: 35000000, img: IMG.kiswah, status: 'aktif' },
        { id: 'pkg-2612b-liburan', bulan: '2026-12', label: 'DES', sub: 'AKHIR', bulan_label: 'Desember 2026 (Akhir)', judul: 'Umroh Liburan Keluarga', hari: 9, maskapai: 'Saudia', mk: 'Maysan Maqom', md: 'Rua Grand Hotel', harga: 32500000, img: IMG.payung, status: 'aktif' },
        { id: 'pkg-2701-awal-tahun', bulan: '2027-01', label: 'JAN', sub: '', bulan_label: 'Januari 2027', judul: 'Umroh Awal Tahun', hari: 9, maskapai: 'Saudia', mk: 'Maysan Maqom', md: 'Rua Grand Hotel', harga: 32500000, img: IMG.thawaf, status: 'aktif' },
        { id: 'pkg-2702-ramadhan', bulan: '2027-02', label: 'FEB', sub: '', bulan_label: 'Februari 2027', judul: 'Umroh Ramadhan', hari: 12, maskapai: 'Saudia', mk: 'Grand Almassa', md: 'Rua Grand Hotel', harga: 33900000, img: IMG.haram, status: 'aktif', unggulan: true },
        { id: 'pkg-2702-akhir-ramadhan', bulan: '2027-02', label: 'FEB', sub: '', bulan_label: 'Februari 2027', judul: 'Umroh Akhir Ramadhan', hari: 17, maskapai: 'Saudia', mk: 'Grand Almassa', md: 'Rua Grand Hotel', harga: 38500000, img: IMG.kiswah, status: 'aktif', unggulan: true },
        { id: 'pkg-2703-keluarga', bulan: '2027-03', label: 'MAR', sub: '', bulan_label: 'Maret 2027', judul: 'Umroh Keluarga', hari: 9, maskapai: 'Saudia', mk: 'Maysan Maqom', md: 'Rua Grand Hotel', harga: 32500000, img: IMG.nabawi, status: 'aktif', unggulan: true }
      ];

      return rows.map((r) => ({
        id: r.id,
        judul: `${r.judul} — Paket ${r.hari} Hari`,
        program: r.judul,
        kategori: 'Umroh',
        sublabel: r.status === 'berangkat' ? 'Sudah Berangkat' : (r.unggulan ? 'Favorit' : 'Grup Reguler'),
        bulan: r.bulan,
        bulan_label: r.bulan_label,
        label_bulan: r.label,
        sub_bulan: r.sub,
        durasi: `${r.hari} Hari`,
        hotel_makkah: r.mk,
        hotel_madinah: r.md,
        maskapai: r.maskapai,
        harga_quad: r.harga,
        harga_triple: null,
        harga_double: null,
        komisi_agen: 1000000,
        status: r.status, // aktif | berangkat | arsip
        unggulan: !!r.unggulan,
        kuota_total: 45,
        kuota_terisi: 0,
        tanggal_berangkat: r.bulan_label,
        jadwal_manasik: 'Dijadwalkan ± 2 minggu sebelum keberangkatan (info via WhatsApp)',
        gambar: r.img,
        deskripsi: `Grup ${r.judul.toLowerCase()} ${r.hari} hari bersama Yalla Tour & Travel. Terbang dengan ${r.maskapai}, menginap di ${r.mk} (Makkah) dan ${r.md} (Madinah).`,
        termasuk: TERMASUK,
        tidak_termasuk: TIDAK_TERMASUK,
        itinerary: itinerary(r.hari)
      }));
    })(),
    bookings: [
      {
        id: 'bk-001',
        kode_booking: 'YLL-2612-001',
        user_id: 'u-jemaah',
        package_id: 'pkg-2702-ramadhan',
        agent_code: 'RINA01',
        tipe_kamar: 'Quad',
        jumlah_jemaah: 2,
        total_harga: 67800000,
        status_booking: 'Seat Terkunci (DP Lunas)', // Menunggu DP | Seat Terkunci (DP Lunas) | Lunas | Kedaluwarsa | Batal
        batas_dp: '2026-12-09T14:00:00+07:00',
        created_at: '05 Des 2026',
        pilgrims: [
          {
            id: 'pil-1',
            nama_lengkap: 'Ahmad Fauzi',
            nik: '3174011205850002',
            no_paspor: 'C 8421889',
            status_visa: 'Diajukan', // Belum | Diajukan | Terbit
            status_perlengkapan: 'Dikirim', // Belum Diambil | Dikirim | Diterima
            documents: {
              KTP: { file: 'ktp_ahmad.jpg', status: 'Valid', catatan: '' },
              KK: { file: 'kk_keluarga_ahmad.pdf', status: 'Valid', catatan: '' },
              Paspor: { file: 'paspor_ahmad.jpg', status: 'Valid', catatan: '' },
              'Pas Foto': { file: 'foto_ahmad.jpg', status: 'Valid', catatan: '' },
              Vaksin: { file: 'vaksin_ahmad.pdf', status: 'Valid', catatan: '' }
            }
          },
          {
            id: 'pil-2',
            nama_lengkap: 'Siti Rahmawati',
            nik: '3273015508880002',
            no_paspor: 'C 8421902',
            status_visa: 'Belum',
            status_perlengkapan: 'Belum Diambil',
            documents: {
              KTP: { file: 'ktp_siti.jpg', status: 'Valid', catatan: '' },
              KK: { file: 'kk_keluarga_ahmad.pdf', status: 'Valid', catatan: '' },
              Paspor: { file: 'paspor_siti_lama.jpg', status: 'Perlu Revisi', catatan: 'Foto paspor agak buram di bagian masa berlaku, mohon unggah ulang lebih jelas.' },
              'Pas Foto': { file: 'foto_siti.jpg', status: 'Valid', catatan: '' },
              Vaksin: { file: '', status: 'Belum Upload', catatan: '' }
            }
          }
        ]
      },
      {
        id: 'bk-002',
        kode_booking: 'YLL-2612-002',
        user_id: 'u-other-1',
        package_id: 'pkg-2701-awal-tahun',
        agent_code: 'RINA01',
        tipe_kamar: 'Quad',
        jumlah_jemaah: 1,
        total_harga: 32500000,
        status_booking: 'Lunas',
        batas_dp: '2026-12-03T12:00:00+07:00',
        created_at: '01 Des 2026',
        pilgrims: [
          {
            id: 'pil-3',
            nama_lengkap: 'Hj. Maryam Hidayat',
            nik: '3171024405650001',
            no_paspor: 'C 7712045',
            status_visa: 'Terbit',
            status_perlengkapan: 'Diterima',
            documents: {
              KTP: { file: 'ktp_maryam.jpg', status: 'Valid', catatan: '' },
              KK: { file: 'kk_maryam.pdf', status: 'Valid', catatan: '' },
              Paspor: { file: 'paspor_maryam.jpg', status: 'Valid', catatan: '' },
              'Pas Foto': { file: 'foto_maryam.jpg', status: 'Valid', catatan: '' },
              Vaksin: { file: 'vaksin_maryam.pdf', status: 'Valid', catatan: '' }
            }
          }
        ]
      }
    ],
    payments: [
      {
        id: 'pay-001',
        booking_id: 'bk-001',
        kode_booking: 'YLL-2612-001',
        nama_jemaah: 'Ahmad Fauzi (2 Pax)',
        jenis_bayar: 'DP',
        nominal: 10000000,
        rekening: BRAND.rekening[0],
        bukti_url: 'struk_dp_ahmad.jpg',
        status_verifikasi: 'Diterima', // Menunggu | Diterima | Ditolak
        catatan: 'Mutasi rekening terverifikasi',
        tanggal: '05 Des 2026'
      },
      {
        id: 'pay-002',
        booking_id: 'bk-001',
        kode_booking: 'YLL-2612-001',
        nama_jemaah: 'Ahmad Fauzi (2 Pax)',
        jenis_bayar: 'Cicilan',
        nominal: 15000000,
        rekening: BRAND.rekening[1],
        bukti_url: 'struk_cicilan1_ahmad.jpg',
        status_verifikasi: 'Menunggu',
        catatan: '',
        tanggal: '07 Des 2026'
      },
      {
        id: 'pay-003',
        booking_id: 'bk-002',
        kode_booking: 'YLL-2612-002',
        nama_jemaah: 'Hj. Maryam Hidayat (1 Pax)',
        jenis_bayar: 'Pelunasan',
        nominal: 32500000,
        rekening: BRAND.rekening[0],
        bukti_url: 'struk_lunas_maryam.jpg',
        status_verifikasi: 'Diterima',
        catatan: 'Lunas penuh',
        tanggal: '02 Des 2026'
      }
    ],
    commissions: [
      { id: 'com-1', agent_code: 'RINA01', booking_id: 'bk-001', kode_booking: 'YLL-2612-001', nama_jemaah: 'Ahmad Fauzi (2 Pax)', paket: 'Umroh Ramadhan — Paket 12 Hari', nominal: 2000000, status_komisi: 'Tertunda' },
      { id: 'com-2', agent_code: 'RINA01', booking_id: 'bk-002', kode_booking: 'YLL-2612-002', nama_jemaah: 'Hj. Maryam Hidayat (1 Pax)', paket: 'Umroh Awal Tahun — Paket 9 Hari', nominal: 1000000, status_komisi: 'Tersedia' }
    ],
    payouts: [
      { id: 'po-1', agent_code: 'RINA01', nama_agen: 'Rina Marlina', nominal: 1000000, info_rekening: 'BSI 7120981234 a.n. Rina Marlina', status: 'Menunggu', tanggal: '06 Des 2026', catatan: '' }
    ],
    managedUsers: [
      { id: 'mu-1', nama: 'Nadia Operasional', email: 'cs@yallatour.id', no_wa: '085716201997', role: 'cs', status_aktif: true },
      { id: 'mu-2', nama: 'Rina Marlina (RINA01)', email: 'rina.agen@yallatour.id', no_wa: '081298765432', role: 'agen', ref_code: 'RINA01', status_aktif: true },
      { id: 'mu-3', nama: 'Fajar Hidayat (FAJAR02)', email: 'fajar.agen@email.com', no_wa: '081355667788', role: 'agen', ref_code: 'FAJAR02', status_aktif: false }
    ],
    gallery: [
      { id: 'gy-10', kategori: 'Makkah', caption: 'Foto Bersama Rombongan Besar Yalla Tour di Depan Ka’bah Malam Hari', img: 'assets/galeri/yalla-rombongan-kabah-malam.jpg' },
      { id: 'gy-11', kategori: 'Jemaah', caption: 'Grup Umroh Yalla Tour & Travel Ziarah di Tanah Suci', img: 'assets/galeri/yalla-grup-umroh-spanduk.jpg' },
      { id: 'gy-12', kategori: 'Jemaah', caption: 'Kedatangan Rombongan Jemaah Yalla Tour di Bandara King Abdulaziz, Jeddah', img: 'assets/galeri/yalla-bandara-jeddah-aquarium.jpg' },
      { id: 'gy-13', kategori: 'Madinah', caption: 'Ibu-ibu Jemaah Yalla Tour Menuju Pelataran Masjid Nabawi, Madinah', img: 'assets/galeri/yalla-ibu-jemaah-madinah.jpg' },
      { id: 'gy-14', kategori: 'Makkah', caption: 'Miqat & Pengambilan Niat Umroh di Masjid Aisyah (Tan’im), Makkah', img: 'assets/galeri/yalla-miqat-masjid-aisyah.jpg' },
      { id: 'gy-15', kategori: 'Makkah', caption: 'Jemaah Pria Yalla Tour Berihram di Pelataran Ka’bah, Masjidil Haram', img: 'assets/galeri/yalla-ihram-kabah-siang.jpg' },
      { id: 'gy-16', kategori: 'Jemaah', caption: 'Pendampingan Khusus Jemaah Lansia dengan Kursi Roda di Masjidil Haram', img: 'assets/galeri/yalla-pendampingan-lansia.jpg' },
      { id: 'g-1', kategori: 'Makkah', caption: 'Masjidil Haram & Menara Zamzam, Makkah', img: 'assets/galeri/makkah-masjidil-haram.jpg' },
      { id: 'g-2', kategori: 'Madinah', caption: 'Kubah Hijau Masjid Nabawi, Madinah', img: 'assets/galeri/madinah-masjid-nabawi.jpg' },
      { id: 'g-3', kategori: 'Makkah', caption: 'Kiswah Ka’bah di tengah lautan jemaah', img: 'assets/galeri/makkah-kiswah-kabah.jpg' },
      { id: 'g-4', kategori: 'Madinah', caption: 'Payung raksasa pelataran Masjid Nabawi', img: 'assets/galeri/madinah-payung-nabawi.jpg' },
      { id: 'g-5', kategori: 'Makkah', caption: 'Suasana thawaf mengelilingi Ka’bah', img: 'assets/galeri/makkah-thawaf.jpg' },
      { id: 'g-6', kategori: 'Ibadah', caption: 'Tilawah Al-Qur’an selama di Tanah Suci', img: 'assets/galeri/ibadah-mushaf.jpg' },
      { id: 'g-7', kategori: 'Makkah', caption: 'Abraj Al-Bait, ikon kota Makkah', img: 'assets/galeri/makkah-abraj-al-bait.jpg' },
      { id: 'g-8', kategori: 'Ibadah', caption: 'Bekal ibadah: mushaf & doa harian', img: 'assets/galeri/ibadah-quran.jpg' },
      { id: 'g-9', kategori: 'Ibadah', caption: 'Manasik & persiapan ruhani sebelum berangkat', img: 'assets/galeri/ibadah-tilawah.jpg' },
      { id: 'g-10', kategori: 'Brosur', caption: 'Brosur Jadwal Keberangkatan Grup 2026–2027', img: 'assets/jadwal-2026-2027.jpg' },
      // Dokumentasi asli jemaah Yalla Tour & Travel ("Umrohnya Orang Banten")
      { id: 'gy-1', kategori: 'Jemaah', caption: 'Keberangkatan Rombongan Jemaah Yalla di Bandara', img: 'assets/galeri/yalla-keberangkatan-bandara.jpg' },
      { id: 'gy-2', kategori: 'Jemaah', caption: 'Ke Tanah Suci Bersama Orang Tercinta — Rombongan Yalla', img: 'assets/galeri/yalla-rombongan-keluarga-tanah-suci.jpg' },
      { id: 'gy-3', kategori: 'Makkah', caption: 'Momen Ihram Jemaah Yalla di Pelataran Ka’bah', img: 'assets/galeri/yalla-ihram-pelataran-kabah.jpg' },
      { id: 'gy-4', kategori: 'Ibadah', caption: 'Doa & Tangis Haru Kesyukuran Jemaah di Hadapan Ka’bah', img: 'assets/galeri/yalla-doa-haru-kesyukuran.jpg' },
      { id: 'gy-5', kategori: 'Jemaah', caption: 'Kebersamaan Jemaah Yalla — Kembali Lagi ke Tanah Suci', img: 'assets/galeri/yalla-kembali-lagi-tanah-suci.jpg' },
      { id: 'gy-6', kategori: 'Jemaah', caption: 'Foto Bersama Jemaah Yalla di Bab Abdullah bin Abbas, Thaif', img: 'assets/galeri/yalla-jemaah-thaif-bab-abbas.jpg' },
      { id: 'gy-7', kategori: 'Manasik', caption: 'Pembekalan & Manasik Keutamaan Umroh Yalla Tour', img: 'assets/galeri/yalla-manasik-keutamaan-umroh.jpg' },
      { id: 'gy-8', kategori: 'Jemaah', caption: 'Ziarah & City Tour Rombongan Jemaah Yalla Tour & Travel', img: 'assets/galeri/yalla-ziarah-city-tour.jpg' },
      { id: 'gy-9', kategori: 'Makkah', caption: 'Momen Bahagia Jemaah Keluarga Yalla di Tanah Suci', img: 'assets/galeri/yalla-momen-bahagia-tanah-suci.jpg' }
    ],
    articles: [
      {
        id: 'art-1',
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
        id: 'art-2',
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
        id: 'art-3',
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
        id: 'art-4',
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
    ]
  };

  function syncBrand(st) {
    if (st && st.brand) {
      Object.assign(BRAND, st.brand);
      if (st.brand.sosmed) BRAND.sosmed = Object.assign({}, BRAND.sosmed, st.brand.sosmed);
      if (Array.isArray(st.brand.rekening)) BRAND.rekening = st.brand.rekening.slice();
    }
    st.brand = JSON.parse(JSON.stringify(BRAND));
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const merged = Object.assign(JSON.parse(JSON.stringify(INITIAL_STATE)), parsed);
        if (Array.isArray(merged.articles)) {
          merged.articles = merged.articles.map((art) => {
            const def = INITIAL_STATE.articles.find((d) => d.id === art.id);
            return def ? Object.assign({}, def, art, { slug: art.slug || def.slug, isi: art.isi || def.isi }) : art;
          });
        }
        syncBrand(merged);
        return merged;
      }
    } catch (e) {}
    const fresh = JSON.parse(JSON.stringify(INITIAL_STATE));
    syncBrand(fresh);
    return fresh;
  }

  function saveState(state) {
    syncBrand(state);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  function resetState() {
    const defBrand = {
      nama: 'Yalla Tour & Travel',
      tagline: 'Umrohnya Orang Banten',
      izin: 'PPIU PT.DPW : SK 912015012055',
      hotline: '0857-1620-1997',
      wa: '6285716201997',
      alamat: 'Link. Curug Sekolah, RT.02/RW.01, Bagendung, Kec. Cilegon, Kota Cilegon, Banten 42419',
      maps: 'https://maps.app.goo.gl/wuKxFHHCYYi6fQ4G9?g_st=ac',
      sosmed: {
        instagram: 'https://www.instagram.com/yalla.tourtravel/',
        tiktok: 'https://www.tiktok.com/@yalla.tourtravel',
        facebook: 'https://www.facebook.com/search/top?q=yalla.tourtravel',
        handle: '@yalla.tourtravel'
      },
      rekening: ['Rekening resmi Yalla Tour & Travel (Bank Syariah)', 'Rekening resmi Yalla Tour & Travel (Bank Konvensional)']
    };
    Object.assign(BRAND, defBrand);
    const fresh = JSON.parse(JSON.stringify(INITIAL_STATE));
    fresh.brand = JSON.parse(JSON.stringify(defBrand));
    saveState(fresh);
    return fresh;
  }

  // Capture ?ref=KODEAGEN for 30 days (PRD 5.1)
  function captureReferral() {
    const params = new URLSearchParams(window.location.search);
    const ref = params.get('ref');
    if (ref) {
      const exp = Date.now() + 30 * 24 * 60 * 60 * 1000;
      try {
        localStorage.setItem(REF_KEY, JSON.stringify({ code: ref.toUpperCase(), expiresAt: exp }));
      } catch (e) {}
    }
  }

  function getActiveReferral() {
    try {
      const raw = localStorage.getItem(REF_KEY);
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (obj.expiresAt > Date.now()) return obj.code;
      localStorage.removeItem(REF_KEY);
    } catch (e) {}
    return null;
  }

  function formatRp(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
  }

  function getBookingPaidTotal(state, bookingId) {
    return state.payments
      .filter((p) => p.booking_id === bookingId && p.status_verifikasi === 'Diterima')
      .reduce((sum, p) => sum + Number(p.nominal || 0), 0);
  }

  function allDocsValid(pilgrim) {
    const req = ['KTP', 'KK', 'Paspor', 'Pas Foto'];
    return req.every((k) => pilgrim.documents[k] && pilgrim.documents[k].status === 'Valid');
  }

  function recalcBookingAndCommission(state, bookingId) {
    const bk = state.bookings.find((b) => b.id === bookingId);
    if (!bk) return;
    const paid = getBookingPaidTotal(state, bookingId);
    if (paid >= bk.total_harga) {
      bk.status_booking = 'Lunas';
    } else if (paid > 0) {
      bk.status_booking = 'Seat Terkunci (DP Lunas)';
    } else {
      bk.status_booking = 'Menunggu DP';
    }
    // Update commission status (PRD 5.5)
    const com = state.commissions.find((c) => c.booking_id === bookingId);
    if (com) {
      if (bk.status_booking === 'Lunas') com.status_komisi = 'Tersedia';
      else if (bk.status_booking === 'Batal') com.status_komisi = 'Dibatalkan';
      else com.status_komisi = 'Tertunda';
    }
  }

  global.YallaStore = {
    loadState,
    saveState,
    resetState,
    captureReferral,
    getActiveReferral,
    formatRp,
    getBookingPaidTotal,
    allDocsValid,
    recalcBookingAndCommission
  };
})(window);
