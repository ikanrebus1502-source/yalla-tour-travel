'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function MasukPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [roleReg, setRoleReg] = useState<'JEMAAH' | 'AGEN'>('JEMAAH');
  const [identifier, setIdentifier] = useState('');
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [noWa, setNoWa] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload =
        mode === 'login'
          ? { identifier, password }
          : { nama, email, noWa, password, daftarSebagai: roleReg };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Terjadi kesalahan');
        return;
      }
      if (mode === 'register' && roleReg === 'AGEN') {
        setMessage(data.message);
        return;
      }
      router.push(data.redirectTo || '/portal');
      router.refresh();
    } catch {
      setError('Gagal terhubung ke server');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-[#F7F5EE]">
      <div className="w-full max-w-md rounded-2xl bg-white border border-black/10 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <div className="text-xs font-mono text-[#094A34]">PPIU PT.DPW : SK 912015012055</div>
          <h1 className="text-2xl font-semibold text-[#13241B] mt-1">
            {mode === 'login' ? 'Masuk ke Yalla Tour & Travel' : 'Daftar Akun Baru'}
          </h1>
        </div>

        <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#F4F4F5] text-xs font-medium">
          <button type="button" onClick={() => setMode('login')} className={`h-8 rounded-md ${mode === 'login' ? 'bg-white text-[#13241B] shadow-xs' : 'text-[#525252]'}`}>
            Masuk
          </button>
          <button type="button" onClick={() => setMode('register')} className={`h-8 rounded-md ${mode === 'register' ? 'bg-white text-[#13241B] shadow-xs' : 'text-[#525252]'}`}>
            Daftar Akun / Agen
          </button>
        </div>

        {error && <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">{error}</div>}
        {message && <div className="p-3 rounded-lg bg-[#E7F2EC] border border-[#094A34]/20 text-xs text-[#094A34]">{message}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'login' ? (
            <div>
              <label className="block text-xs text-[#525252] mb-1">Email atau Nomor WhatsApp</label>
              <input required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="email@contoh.com atau 0857..." className="w-full h-10 px-3 rounded-lg border border-black/10 text-sm" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <label className="p-2.5 rounded-lg border border-black/10 flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={roleReg === 'JEMAAH'} onChange={() => setRoleReg('JEMAAH')} /> Calon Jemaah
                </label>
                <label className="p-2.5 rounded-lg border border-black/10 flex items-center gap-2 cursor-pointer">
                  <input type="radio" checked={roleReg === 'AGEN'} onChange={() => setRoleReg('AGEN')} /> Calon Agen
                </label>
              </div>
              <div>
                <label className="block text-xs text-[#525252] mb-1">Nama Lengkap</label>
                <input required value={nama} onChange={(e) => setNama(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-black/10 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs text-[#525252] mb-1">Email</label>
                  <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-black/10 text-sm" />
                </div>
                <div>
                  <label className="block text-xs text-[#525252] mb-1">No. WhatsApp</label>
                  <input required value={noWa} onChange={(e) => setNoWa(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-black/10 text-sm" />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs text-[#525252] mb-1">Kata Sandi</label>
            <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full h-10 px-3 rounded-lg border border-black/10 text-sm" />
          </div>

          <button disabled={loading} type="submit" className="w-full h-10 rounded-lg bg-[#094A34] hover:bg-[#146146] text-white text-sm font-medium disabled:opacity-60">
            {loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Buat Akun'}
          </button>
        </form>
      </div>
    </main>
  );
}
