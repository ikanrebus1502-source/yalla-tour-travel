'use client';

import { useEffect, useState } from 'react';
import { formatRupiah } from '@yalla/core';

interface PkgItem {
  id: string;
  judul: string;
  program: string;
  maskapai: string;
  hotelMakkah: string;
  hotelMadinah: string;
  hargaQuad: number;
  komisiAgen: number;
  status: string;
}

export default function AdminPaketPage() {
  const [packages, setPackages] = useState<PkgItem[]>([]);
  const [prices, setPrices] = useState<Record<string, number>>({});
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  async function loadPackages() {
    const res = await fetch('/api/packages');
    const data = await res.json();
    const list: PkgItem[] = data.packages || [];
    setPackages(list);
    const map: Record<string, number> = {};
    list.forEach((p) => { map[p.id] = p.hargaQuad; });
    setPrices(map);
  }

  useEffect(() => { loadPackages(); }, []);

  async function savePrice(id: string) {
    setStatusMsg(null);
    const res = await fetch(`/api/packages/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hargaQuad: prices[id] }),
    });
    if (res.ok) {
      setStatusMsg(`Harga paket diperbarui ke ${formatRupiah(prices[id])}`);
      loadPackages();
    } else {
      const err = await res.json();
      setStatusMsg(err.error || 'Gagal menyimpan harga');
    }
  }

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-[#171717] p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <div className="text-xs text-[#737373]">Panel Admin · Manajemen Paket &amp; Harga</div>
          <h1 className="text-2xl font-semibold mt-1">Edit Harga &amp; Kloter Keberangkatan</h1>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-lg bg-[#E7F2EC] text-[#094A34] text-xs font-medium">{statusMsg}</div>
        )}

        <div className="bg-white rounded-xl border border-black/10 divide-y divide-black/10">
          {packages.map((p) => (
            <div key={p.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium">{p.judul}</div>
                <div className="text-xs text-[#525252] mt-0.5">
                  {p.maskapai} · Makkah: {p.hotelMakkah} · Madinah: {p.hotelMadinah}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step={100000}
                  value={prices[p.id] ?? p.hargaQuad}
                  onChange={(e) => setPrices({ ...prices, [p.id]: Number(e.target.value) })}
                  className="w-36 h-9 px-3 rounded-lg border border-black/15 font-mono text-xs tabular-nums"
                />
                <button
                  onClick={() => savePrice(p.id)}
                  className="h-9 px-3.5 rounded-lg bg-[#094A34] text-white text-xs font-medium"
                >
                  Simpan Harga
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
