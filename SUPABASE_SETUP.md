# 🔧 Supabase Setup Instructions

Sebelum menggunakan aplikasi, Anda perlu melakukan setup di Supabase terlebih dahulu.

## 1. Buat Tabel `absensi`

Buka **SQL Editor** di Supabase Dashboard dan jalankan query berikut:

```sql
-- Buat tabel absensi
CREATE TABLE absensi (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  nama_lengkap TEXT NOT NULL,
  tanggal_absen DATE NOT NULL,
  mode_kerja TEXT NOT NULL,
  jenis_absen TEXT NOT NULL,
  foto_kehadiran TEXT NOT NULL,
  keterangan TEXT,
  waktu_absen TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Buat index untuk performa lebih baik
CREATE INDEX idx_absensi_user_id ON absensi(user_id);
CREATE INDEX idx_absensi_tanggal ON absensi(tanggal_absen);
CREATE INDEX idx_absensi_waktu ON absensi(waktu_absen DESC);

-- Enable Row Level Security (RLS)
ALTER TABLE absensi ENABLE ROW LEVEL SECURITY;

-- Policy: User bisa membaca data mereka sendiri
CREATE POLICY "Users can read own absensi"
  ON absensi FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: User bisa insert data mereka sendiri
CREATE POLICY "Users can insert own absensi"
  ON absensi FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: User bisa membaca semua data (untuk halaman admin)
CREATE POLICY "Users can read all absensi"
  ON absensi FOR SELECT
  USING (true);
```

## 2. Buat Storage Bucket `foto-kehadiran`

### Step 2.1: Buat Bucket
1. Buka menu **Storage** di Supabase Dashboard
2. Klik tombol **New bucket**
3. Nama bucket: `foto-kehadiran`
4. **Public bucket**: Centang ✅ (agar foto bisa diakses publik)
5. Klik **Create bucket**

### Step 2.2: Atur Policy Storage
Jalankan query berikut di SQL Editor:

```sql
-- Policy: Semua user bisa upload file
CREATE POLICY "Users can upload files"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'foto-kehadiran' AND auth.role() = 'authenticated');

-- Policy: Semua orang bisa melihat file (karena public)
CREATE POLICY "Public can view files"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'foto-kehadiran');

-- Policy: User bisa hapus file mereka sendiri
CREATE POLICY "Users can delete own files"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'foto-kehadiran' AND auth.uid()::text = (storage.foldername(name))[1]);
```

## 3. Enable Email Auth

1. Buka menu **Authentication** → **Providers**
2. Pastikan **Email** provider sudah enabled ✅
3. Anda bisa disable **Confirm email** jika ingin development lebih cepat (opsional)

## 4. Verifikasi Setup

Setelah setup selesai, coba:

1. ✅ Register user baru di `/register`
2. ✅ Login dengan user tersebut di `/login`
3. ✅ Submit form absensi di `/absen`
4. ✅ Cek riwayat di `/riwayat`
5. ✅ Lihat dashboard admin di `/admin`

## 🎯 Kredensial Supabase

**URL**: `https://ucqpseuqmcxpjimsidwg.supabase.co`

**Anon Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVjcXBzZXVxbWN4cGppbXNpZHdnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5OTg4MjMsImV4cCI6MjA3ODU3NDgyM30.zhifNQqYBSHh2eaZBhUssulCweQaRmFMvj55D7IUWbM`

---

## 📝 Troubleshooting

### Error: "new row violates row-level security policy"
- Pastikan RLS policies sudah dibuat dengan benar
- Cek apakah user sudah login (auth.uid() harus ada)

### Error: "Storage bucket not found"
- Pastikan nama bucket benar: `foto-kehadiran`
- Pastikan bucket sudah dibuat dan diset public

### Foto tidak muncul
- Cek apakah bucket public sudah dicentang
- Pastikan storage policies sudah dibuat

### Tidak bisa register
- Pastikan Email Auth sudah enabled di Authentication settings
