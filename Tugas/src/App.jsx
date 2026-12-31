import { useEffect, useState } from 'react';
import { Pencil, Trash2, X } from 'lucide-react';

const daftarStatus = ['Applied', 'Interview', 'Accepted', 'Rejected'];
const formKosong = {
  company: '',
  position: '',
  status: 'Applied',
  application_date: new Date().toISOString().slice(0, 10),
  notes: '',
};

function HalamanLogin({ onLogin }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pesan, setPesan] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setPesan('');
    setLoading(true);

    try {
      const res = await fetch(`/api/auth.php?action=${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setPesan(data.error || 'Terjadi kesalahan.');
      } else if (mode === 'register') {
        setPesan(data.message);
        setMode('login');
        setPassword('');
      } else {
        onLogin(data.user);
      }
    } catch {
      setPesan('Gagal terhubung ke server PHP/MySQL.');
    }

    setLoading(false);
  }

  return (
    <main className="auth-wrap">
      <section className="auth-card">
        <div className="auth-top-bar">Job Tracker</div>
        <div className="auth-body">
          <h1>{mode === 'login' ? 'Selamat datang' : 'Buat akun baru'}</h1>
          <div className="title-accent" />
          <p className="muted">
            {mode === 'login' ? 'Login untuk mengelola lamaran pekerjaanmu.' : 'Mulai catat dan pantau lamaran pekerjaanmu.'}
          </p>
          {pesan && <div className="notice">{pesan}</div>}

          <form onSubmit={handleSubmit} className="auth-form">
            <label>
              {mode === 'login' ? 'Username atau Email' : 'Username'}
              <input required value={username} onChange={e => setUsername(e.target.value)} placeholder={mode === 'login' ? 'Masukkan username atau email' : 'Buat username'} />
            </label>
            {mode === 'register' && (
              <label>
                Email
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="nama@email.com" />
              </label>
            )}
            <label>
              Password
              <input type="password" required minLength={mode === 'register' ? 8 : undefined} value={password} onChange={e => setPassword(e.target.value)} placeholder="Masukkan password" />
            </label>
            <button className="primary full" type="submit" disabled={loading}>
              {loading ? 'Memproses...' : mode === 'login' ? 'Login' : 'Daftar'}
            </button>
          </form>

          <p className="switch-auth">
            {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
            <button type="button" className="text-button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setPesan(''); }}>
              {mode === 'login' ? 'Daftar sekarang' : 'Login di sini'}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(formKosong);
  const [editId, setEditId] = useState(null);
  const [bukaForm, setBukaForm] = useState(false);
  const [cari, setCari] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [notif, setNotif] = useState('');

  useEffect(() => {
    if (!user) return;
    fetch(`/api/jobs.php?user_id=${user.id}`)
      .then(res => res.json())
      .then(data => setJobs(data.jobs || []))
      .catch(() => setNotif('Gagal mengambil data dari database.'));
  }, [user]);

  const hasilFilter = jobs.filter(job => {
    const cocokCari = job.company.toLowerCase().includes(cari.toLowerCase()) || job.position.toLowerCase().includes(cari.toLowerCase());
    const cocokStatus = !filterStatus || job.status === filterStatus;
    return cocokCari && cocokStatus;
  });

  const total = jobs.length;
  const jumlahPerStatus = status => jobs.filter(j => j.status === status).length;
  const successRate = total ? Math.round((jumlahPerStatus('Accepted') / total) * 100) : 0;

  function ubahInput(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function bukaTambah() {
    setEditId(null);
    setForm(formKosong);
    setBukaForm(true);
  }

  function mulaiEdit(job) {
    setEditId(job.id);
    setForm({
      company: job.company,
      position: job.position,
      status: job.status,
      application_date: job.application_date,
      notes: job.notes || '',
    });
    setBukaForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function simpanData(e) {
    e.preventDefault();
    try {
      const res = await fetch('/api/jobs.php', {
        method: editId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, id: editId, user_id: user.id }),
      });
      const data = await res.json();
      if (!res.ok) return setNotif(data.error || 'Gagal menyimpan data.');

      if (editId) {
        setJobs(jobs.map(j => (j.id === editId ? data.job : j)));
        setNotif('Data lamaran berhasil diperbarui.');
      } else {
        setJobs([data.job, ...jobs]);
        setNotif('Lamaran berhasil ditambahkan.');
      }
      setForm(formKosong);
      setEditId(null);
      setBukaForm(false);
    } catch {
      setNotif('Gagal terhubung ke server.');
    }
  }

  async function hapusData(id) {
    if (!window.confirm('Yakin ingin menghapus data lamaran ini?')) return;
    try {
      const res = await fetch(`/api/jobs.php?id=${id}&user_id=${user.id}`, { method: 'DELETE' });
      if (!res.ok) return setNotif('Gagal menghapus data.');
      setJobs(jobs.filter(j => j.id !== id));
      setNotif('Data lamaran berhasil dihapus.');
    } catch {
      setNotif('Gagal terhubung ke server.');
    }
  }

  function logout() {
    setUser(null);
    setJobs([]);
    setCari('');
    setFilterStatus('');
    setBukaForm(false);
    setNotif('');
  }

  if (!user) return <HalamanLogin onLogin={setUser} />;

  return (
    <div className="page-wrap">
      <div className="app-sheet">
        <header className="topbar">
          <nav className="top-nav">
            <button type="button" className="nav-item active" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Dashboard</button>
            <button type="button" className="nav-item" onClick={() => document.getElementById('daftar-lamaran')?.scrollIntoView({ behavior: 'smooth' })}>Daftar Lamaran</button>
            <button type="button" className="nav-item" onClick={bukaTambah}>+ Tambah Lamaran</button>
          </nav>
          <div className="top-actions">
            <span className="welcome">Login sebagai: <b>{user.username}</b></span>
            <button type="button" className="logout-btn" onClick={logout}>Logout</button>
          </div>
        </header>

        <section className="hero-band">
          <div>
            <div className="eyebrow">JOB SEARCH | APPLICATION TRACKER</div>
            <h1>JOB TRACKER</h1>
            <div className="title-accent" />
            <p className="muted">Progres dan daftar lamaran pekerjaan.</p>
            <div className="hero-actions">
              <button type="button" className="primary" onClick={() => document.getElementById('daftar-lamaran')?.scrollIntoView({ behavior: 'smooth' })}>Lihat Daftar Lamaran →</button>
              <button type="button" className="secondary" onClick={bukaTambah}>+ Tambah Lamaran Baru</button>
            </div>
          </div>
        </section>

        <main className="content-body">
          {notif && (
            <div className="notice success-notice">
              <span>{notif}</span>
              <button type="button" onClick={() => setNotif('')}><X size={16} /></button>
            </div>
          )}

          <div className="overview-grid">
            <section className="card">
              <div className="card-header-light">APPLICATION SUMMARY</div>
              <div className="card-body">
                <div className="summary-list">
                  <div className="summary-row"><span>Total Applications:</span><span className="count-pill">{total}</span></div>
                  {daftarStatus.map(s => (
                    <div className="summary-row" key={s}><span>{s}:</span><span className="count-pill">{jumlahPerStatus(s)}</span></div>
                  ))}
                </div>
              </div>
            </section>

            <section className="card">
              <div className="card-header-navy">
                <h2>RINGKASAN PROGRESS LAMARAN</h2>
                <span className="header-badge">{successRate}% SUCCESS RATE</span>
              </div>
              <div className="card-body">
                <div className="progress-list">
                  {daftarStatus.map(s => {
                    const persen = total ? Math.round((jumlahPerStatus(s) / total) * 100) : 0;
                    return (
                      <div key={s}>
                        <div className="progress-label"><span>{s}</span><b>{jumlahPerStatus(s)} <small>({persen}%)</small></b></div>
                        <div className="track"><div className={`fill ${s.toLowerCase()}`} style={{ width: `${persen}%` }} /></div>
                      </div>
                    );
                  })}
                </div>
                <div className="legend-row">
                  <span className="legend-pill"><b>APP</b> = Applied</span>
                  <span className="legend-pill"><b>INT</b> = Interview</span>
                  <span className="legend-pill"><b>ACC</b> = Accepted</span>
                  <span className="legend-pill"><b>REJ</b> = Rejected</span>
                </div>
              </div>
            </section>
          </div>

          {bukaForm && (
            <section className="card">
              <div className="card-header-navy">
                <h2>{editId ? 'EDIT LAMARAN' : 'TAMBAH LAMARAN BARU'}</h2>
                <button type="button" className="icon-btn" onClick={() => setBukaForm(false)}><X size={15} /></button>
              </div>
              <div className="card-body">
                <form className="job-form" onSubmit={simpanData}>
                  <label>Nama Perusahaan<input name="company" value={form.company} onChange={ubahInput} placeholder="Contoh: PT Teknologi Indonesia" required /></label>
                  <label>Posisi Pekerjaan<input name="position" value={form.position} onChange={ubahInput} placeholder="Contoh: Frontend Developer" required /></label>
                  <label>Tanggal Melamar<input type="date" name="application_date" value={form.application_date} onChange={ubahInput} required /></label>
                  <label>Status<select name="status" value={form.status} onChange={ubahInput}>{daftarStatus.map(s => <option key={s}>{s}</option>)}</select></label>
                  <label className="notes-field">Catatan<textarea name="notes" value={form.notes} onChange={ubahInput} rows="3" placeholder="Tambahkan catatan (opsional)..." /></label>
                  <div className="form-actions">
                    <button type="button" className="secondary" onClick={() => { setBukaForm(false); setEditId(null); }}>Batal</button>
                    <button type="submit" className="primary">{editId ? 'Simpan Perubahan' : 'Simpan Lamaran'}</button>
                  </div>
                </form>
              </div>
            </section>
          )}

          <section className="card" id="daftar-lamaran">
            <div className="card-header-navy">
              <h2>DAFTAR LAMARAN</h2>
              <span className="header-badge">{hasilFilter.length} DATA</span>
            </div>
            <div className="card-body">
              <div className="filters">
                <div className="search-box"><input value={cari} onChange={e => setCari(e.target.value)} placeholder="Cari perusahaan atau posisi..." /></div>
                <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                  <option value="">Semua Status</option>
                  {daftarStatus.map(s => <option key={s}>{s}</option>)}
                </select>
                <button type="button" className="secondary" onClick={() => { setCari(''); setFilterStatus(''); }}>Reset</button>
              </div>

              <div className="table-wrap">
                <table>
                  <thead><tr><th>Perusahaan</th><th>Posisi</th><th>Tanggal</th><th>Status</th><th>Catatan</th><th>Aksi</th></tr></thead>
                  <tbody>
                    {hasilFilter.length ? hasilFilter.map(job => (
                      <tr key={job.id}>
                        <td className="company-cell">{job.company}</td>
                        <td>{job.position}</td>
                        <td>{job.application_date}</td>
                        <td><span className={`status-badge ${job.status.toLowerCase()}`}>{job.status}</span></td>
                        <td className="notes-cell">{job.notes || '-'}</td>
                        <td>
                          <div className="row-actions">
                            <button type="button" className="edit-btn" onClick={() => mulaiEdit(job)} title="Edit"><Pencil size={14} /></button>
                            <button type="button" className="delete-btn" onClick={() => hapusData(job.id)} title="Hapus"><Trash2 size={14} /></button>
                          </div>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan="6" className="empty-state"><b>Belum ada data lamaran</b><span>{cari || filterStatus ? 'Coba ubah kata kunci atau filter.' : 'Klik Tambah Lamaran Baru untuk memasukkan data pertamamu.'}</span></td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>

        <footer className="sheet-footer">DREAM &nbsp;|&nbsp; APPLY &nbsp;|&nbsp; TRACK &nbsp;|&nbsp; GET HIRED</footer>
      </div>
    </div>
  );
}
