'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import Link from 'next/link'
import { LogOut, History, Users } from 'lucide-react'

export default function AbsenPage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [modeKerja, setModeKerja] = useState('WFO')
  const [jenisAbsen, setJenisAbsen] = useState('Masuk')
  const [keterangan, setKeterangan] = useState('')
  const [foto, setFoto] = useState(null)
  const [message, setMessage] = useState({ type: '', text: '' })
  const router = useRouter()

  useEffect(() => {
    checkUser()
  }, [])

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
    } else {
      setUser(user)
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setMessage({ type: 'error', text: 'Ukuran file maksimal 5MB' })
        e.target.value = ''
        return
      }
      if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
        setMessage({ type: 'error', text: 'Format file harus JPG atau PNG' })
        e.target.value = ''
        return
      }
      setFoto(file)
      setMessage({ type: '', text: '' })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!foto) {
      setMessage({ type: 'error', text: 'Foto kehadiran wajib diupload' })
      return
    }

    setSubmitting(true)
    setMessage({ type: '', text: '' })

    try {
      const namaLengkap = user.user_metadata?.full_name || user.email
      const tanggalAbsen = new Date().toISOString().split('T')[0]

      // Check if already submitted today for this type
      const { data: existing } = await supabase
      .from('absensi')
      .select('*')
      .eq('user_id', user.id)
      .eq('tanggal_absen', tanggalAbsen)
      .eq('jenis_absen', jenisAbsen)

      if (existing && existing.length > 0) {
        setMessage({ type: 'error', text: `Anda sudah absen ${jenisAbsen} hari ini` })
        setSubmitting(false)
        return
      }

      // Upload foto
      const fileName = `${user.id}_${Date.now()}_${foto.name}`
      const { error: uploadError } = await supabase.storage
      .from('foto-kehadiran')
      .upload(fileName, foto)

      if (uploadError) {
        throw new Error('Gagal upload foto: ' + uploadError.message)
      }

      // Get public URL
      const { data: urlData } = supabase.storage
      .from('foto-kehadiran')
      .getPublicUrl(fileName)

      const fotoKehadiran = urlData.publicUrl

      // Save to database
      const { error: insertError } = await supabase.from('absensi').insert([
        {
          user_id: user.id,
          nama_lengkap: namaLengkap,
          tanggal_absen: tanggalAbsen,
          mode_kerja: modeKerja,
          jenis_absen: jenisAbsen,
          foto_kehadiran: fotoKehadiran,
          keterangan: keterangan || null,
          waktu_absen: new Date().toISOString(),
        },
      ])

      if (insertError) {
        throw new Error('Gagal menyimpan data: ' + insertError.message)
      }

      setMessage({ type: 'success', text: 'Absen berhasil dikirim!' })
      // Reset form
      setKeterangan('')
      setFoto(null)
      document.getElementById('foto-input').value = ''
      
      setTimeout(() => {
        router.push('/riwayat')
      }, 1500)
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-green-100">
      <div className="text-[#16A34A] text-xl">Loading...</div>
    </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      {/* Header */}
    <header className="bg-white shadow-md w-full">
    <div className="w-full max-w-md mx-auto px-4 py-4">

    {/* Judul */}
    <h1 className="text-2xl font-bold text-[#16A34A] mb-3 text-center">
    Visbiz Absensi
    </h1>

  {/* Tombol-tombol */}
  <div className="grid grid-cols-3 gap-2">

  <Link href="/riwayat">
  <Button
  variant="outline"
  className="w-full border-[#16A34A] text-[#16A34A] hover:bg-[#16A34A] hover:text-white text-xs py-2"
  >
  <History className="w-3 h-3 mr-1" /> Riwayat
  </Button>
</Link>

<Link href="/admin">
<Button
variant="outline"
className="w-full border-[#16A34A] text-[#16A34A] hover:bg-[#16A34A] hover:text-white text-xs py-2"
>
<Users className="w-3 h-3 mr-1" /> Admin
</Button>
</Link>

<Button
onClick={handleLogout}
variant="outline"
className="w-full border-red-500 text-red-500 hover:bg-red-500 hover:text-white text-xs py-2"
>
<LogOut className="w-3 h-3 mr-1" /> Logout
</Button>

</div>

</div>
</header>


      {/* Main Content */}
<div className="container mx-auto px-4 py-8">
<Card className="max-w-2xl mx-auto shadow-xl">
<CardHeader>
<CardTitle className="text-2xl text-[#16A34A]">Form Absensi Harian</CardTitle>
<CardDescription>Selamat datang, {user?.user_metadata?.full_name || user?.email}</CardDescription>
</CardHeader>
<CardContent>
<form onSubmit={handleSubmit} className="space-y-6">
{/* Nama Lengkap (read-only) */}
<div className="space-y-2">
<Label>Nama Lengkap</Label>
<Input
type="text"
value={user?.user_metadata?.full_name || user?.email}
disabled
className="bg-gray-100"
/>
</div>

{/* Tanggal Absen (auto-filled) */}
<div className="space-y-2">
<Label>Tanggal Absen</Label>
<Input
type="date"
value={new Date().toISOString().split('T')[0]}
disabled
className="bg-gray-100"
/>
</div>

{/* Mode Kerja */}
<div className="space-y-2">
<Label>Mode Kerja</Label>
<Select value={modeKerja} onValueChange={setModeKerja}>
<SelectTrigger className="border-gray-300 focus:border-[#16A34A] focus:ring-[#16A34A]">
<SelectValue placeholder="Pilih mode kerja" />
</SelectTrigger>
<SelectContent>
<SelectItem value="WFO">WFO (Work From Office)</SelectItem>
<SelectItem value="WFH">WFH (Work From Home)</SelectItem>
<SelectItem value="Client Visit">Client Visit</SelectItem>
<SelectItem value="Lainnya">Lainnya</SelectItem>
</SelectContent>
</Select>
</div>

              {/* Jenis Absen */}
<div className="space-y-2">
<Label>Jenis Absen</Label>
<RadioGroup value={jenisAbsen} onValueChange={setJenisAbsen} className="flex flex-wrap gap-4">
<div className="flex items-center space-x-2">
<RadioGroupItem value="Masuk" id="masuk" className="border-[#16A34A] text-[#16A34A]" />
<Label htmlFor="masuk" className="cursor-pointer">Masuk</Label>
</div>
<div className="flex items-center space-x-2">
<RadioGroupItem value="Pulang" id="pulang" className="border-[#16A34A] text-[#16A34A]" />
<Label htmlFor="pulang" className="cursor-pointer">Pulang</Label>
</div>
<div className="flex items-center space-x-2">
<RadioGroupItem value="Izin" id="izin" className="border-[#16A34A] text-[#16A34A]" />
<Label htmlFor="izin" className="cursor-pointer">Izin</Label>
</div>
<div className="flex items-center space-x-2">
<RadioGroupItem value="Sakit" id="sakit" className="border-[#16A34A] text-[#16A34A]" />
<Label htmlFor="sakit" className="cursor-pointer">Sakit</Label>
</div>
</RadioGroup>
</div>

              {/* Foto Kehadiran */}
<div className="space-y-2">
<Label htmlFor="foto-input">Foto Kehadiran <span className="text-red-500">*</span></Label>
<Input
  id="foto-input"
  type="file"
  accept="image/*"
  capture="environment"
  onChange={handleFileChange}
  required
  className="border-gray-300 focus:border-[#16A34A] focus:ring-[#16A34A]"
/>
<p className="text-xs text-gray-500">Format: JPG/PNG, Max 5MB</p>
</div>

              {/* Keterangan */}
<div className="space-y-2">
<Label htmlFor="keterangan">Keterangan (Opsional)</Label>
<Textarea
id="keterangan"
placeholder="Tambahkan catatan jika diperlukan..."
value={keterangan}
onChange={(e) => setKeterangan(e.target.value)}
className="border-gray-300 focus:border-[#16A34A] focus:ring-[#16A34A] min-h-[100px]"
/>
</div>

{/* Message */}
{message.text && (
  <div className={`text-sm p-3 rounded-md ${
    message.type === 'error' 
    ? 'text-red-600 bg-red-50' 
    : 'text-green-600 bg-green-50'
    }`}>
    {message.text}
    </div>
    )}

  {/* Submit Button */}
  <Button
  type="submit"
  disabled={submitting}
  className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold py-6 text-lg"
  >
  {submitting ? 'Mengirim...' : 'Kirim Absensi'}
</Button>
</form>
</CardContent>
</Card>
</div>
</div>
)
}
