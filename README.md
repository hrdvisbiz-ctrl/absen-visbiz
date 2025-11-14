# 🟢 Visbiz Absensi - Sistem Absensi Karyawan

Aplikasi web responsif untuk absensi harian karyawan Visbiz yang terhubung dengan Supabase.

![Visbiz Theme](https://img.shields.io/badge/Theme-16A34A-green)
![Next.js](https://img.shields.io/badge/Next.js-14.2.3-black)
![Supabase](https://img.shields.io/badge/Supabase-Connected-green)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4-blue)

## ✨ Fitur Utama

### 🔐 Autentikasi
- **Login** - Masuk dengan email & password
- **Register** - Daftar akun baru dengan nama lengkap
- **Protected Routes** - Halaman absen hanya bisa diakses user login

### 📝 Form Absensi
- **Nama Lengkap** - Otomatis dari data user Supabase
- **Tanggal Absen** - Otomatis terisi tanggal hari ini
- **Mode Kerja** - Pilihan: WFO, WFH, Client Visit, Lainnya
- **Jenis Absen** - Radio: Masuk, Pulang, Izin, Sakit
- **Upload Foto** - Upload foto kehadiran (JPG/PNG, max 5MB)
- **Keterangan** - Field opsional untuk catatan tambahan

### 📊 Riwayat Absensi
- Menampilkan semua absensi user login
- Tabel dengan kolom: Tanggal | Mode | Jenis | Foto | Keterangan | Waktu
- Sorting dari data terbaru
- Foto bisa di-preview dengan klik

### 👔 Dashboard Admin
- Menampilkan seluruh data absensi (semua user)
- Filter berdasarkan nama karyawan
- Filter berdasarkan tanggal
- Statistics cards: Total, Masuk, Pulang, Izin/Sakit
- Desain dashboard profesional

## 🎨 Design System

- **Warna Utama**: `#16A34A` (Hijau Visbiz)
- **Font**: Poppins (400, 500, 600, 700)
- **Framework UI**: TailwindCSS + shadcn/ui
- **Style**: Card dengan rounded-xl, shadow-md
- **Responsif**: Mobile-first layout

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd /app
yarn install
```

### 2. Setup Supabase
Ikuti instruksi lengkap di **[SUPABASE_SETUP.md](./SUPABASE_SETUP.md)**

**Summary:**
1. Buat tabel `absensi` di SQL Editor
2. Buat storage bucket `foto-kehadiran` (public)
3. Enable Email Auth di Authentication
4. Atur RLS policies untuk security

### 3. Run Development Server
```bash
yarn dev
```

App akan berjalan di: **http://localhost:3000**

## 📁 Struktur Folder

```
/app
├── app/
│   ├── login/page.js          # Halaman login
│   ├── register/page.js       # Halaman registrasi
│   ├── absen/page.js          # Form absensi utama
│   ├── riwayat/page.js        # Riwayat absensi user
│   ├── admin/page.js          # Dashboard admin
│   ├── page.js                # Landing page (redirect ke login)
│   ├── layout.js              # Root layout dengan Poppins font
│   └── globals.css            # Global styles
├── lib/
│   ├── supabaseClient.js      # Supabase client setup
│   └── utils.js               # Utility functions
├── components/
│   └── ui/                    # shadcn/ui components
└── SUPABASE_SETUP.md          # Setup instructions
```

## 🔄 User Flow

```
1. User Register → Buat akun baru dengan email, password, nama lengkap
2. User Login → Masuk dengan kredensial
3. Form Absen → Isi form absensi harian + upload foto
4. Submit → Data tersimpan ke Supabase
5. Riwayat → Lihat history absensi pribadi
6. Admin Dashboard → Lihat semua absensi karyawan
```

## 🛡️ Validasi & Security

### Form Validasi
- ✅ Semua field wajib diisi (kecuali keterangan)
- ✅ File foto maksimal 5MB
- ✅ Format foto: JPG/PNG only
- ✅ Cek duplikasi: User tidak bisa absen 2x untuk jenis yang sama di hari yang sama

### Supabase Security
- ✅ Row Level Security (RLS) enabled
- ✅ User hanya bisa insert data mereka sendiri
- ✅ User bisa read data mereka sendiri + semua data (untuk admin)
- ✅ Storage policies untuk upload & view foto

## 📦 Tech Stack

| Technology | Version | Usage |
|------------|---------|-------|
| Next.js | 14.2.3 | React framework |
| React | 18 | UI library |
| Supabase | 2.39.0 | Backend & Auth |
| TailwindCSS | 3.4.1 | Styling |
| shadcn/ui | Latest | UI components |
| Lucide React | 0.516.0 | Icons |

## 🔌 Supabase Configuration

**Project URL**: `https://ucqpseuqmcxpjimsidwg.supabase.co`

**Anon Key**: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`

File konfigurasi: `/app/lib/supabaseClient.js`

## 🎯 Pages Overview

### `/login` - Login Page
- Form email & password
- Link ke register page
- Redirect ke `/absen` setelah login

### `/register` - Register Page
- Form: nama lengkap, email, password
- Simpan nama di user metadata
- Redirect ke login setelah sukses

### `/absen` - Form Absensi
- Protected route (must login)
- Form lengkap dengan upload foto
- Submit data ke Supabase
- Navigation: Riwayat, Admin, Logout

### `/riwayat` - Riwayat User
- Tampilkan absensi user login saja
- Table responsive dengan foto preview
- Filter & sorting otomatis

### `/admin` - Dashboard Admin
- Tampilkan SEMUA absensi (all users)
- Search by nama
- Filter by tanggal
- Statistics cards

## 💾 Database Schema

### Table: `absensi`
```sql
- id: UUID (Primary Key)
- user_id: UUID (FK to auth.users)
- nama_lengkap: TEXT
- tanggal_absen: DATE
- mode_kerja: TEXT (WFO/WFH/Client Visit/Lainnya)
- jenis_absen: TEXT (Masuk/Pulang/Izin/Sakit)
- foto_kehadiran: TEXT (URL dari Supabase Storage)
- keterangan: TEXT (Optional)
- waktu_absen: TIMESTAMP
- created_at: TIMESTAMP
```

### Storage: `foto-kehadiran`
- Public bucket
- Stores attendance photos
- File naming: `{user_id}_{timestamp}_{filename}`

## 🎨 Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| Visbiz Green | `#16A34A` | Primary buttons, headers, branding |
| Dark Green | `#15803D` | Hover states |
| Green Light | `#16A34A` with opacity | Backgrounds |
| Red | `#EF4444` | Logout button, error states |
| Blue | `#3B82F6` | Mode kerja badges |
| Yellow | `#EAB308` | Pulang badges |
| Orange | `#F97316` | Izin badges |

## 🚨 Error Handling

- **Upload Error**: "Gagal upload foto: {error message}"
- **Insert Error**: "Gagal menyimpan data: {error message}"
- **Duplicate Error**: "Anda sudah absen {jenis} hari ini"
- **File Size Error**: "Ukuran file maksimal 5MB"
- **File Type Error**: "Format file harus JPG atau PNG"

## 📱 Responsive Design

- ✅ Mobile-first approach
- ✅ Breakpoints: sm, md, lg, xl
- ✅ Flexible grid layouts
- ✅ Touch-friendly buttons
- ✅ Scrollable tables on mobile

## 🔮 Enhancement Ideas (Future)

- [ ] GPS Location tracking saat absen
- [ ] Push notifications
- [ ] Export data ke Excel/PDF
- [ ] Real-time updates dengan Supabase Realtime
- [ ] Kamera langsung untuk foto (tidak upload)
- [ ] Dark mode toggle
- [ ] Multi-language support
- [ ] Dashboard analytics dengan charts
- [ ] Email notifications untuk admin
- [ ] Biometric authentication

## 🐛 Known Issues

- None at the moment! 🎉

## 📄 License

MIT License - Free to use and modify

## 👨‍💻 Developer

Built with ❤️ for Visbiz

---

**Need Help?** Check [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) for detailed setup instructions.
