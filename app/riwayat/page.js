'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabaseClient'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowLeft, LogOut, Users } from 'lucide-react'

export default function RiwayatPage() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [absensiData, setAbsensiData] = useState([])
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
      fetchAbsensi(user.id)
    }
  }

  const fetchAbsensi = async (userId) => {
    setLoading(true)
    const { data, error } = await supabase
    .from('absensi')
    .select('*')
    .eq('user_id', userId)
    .order('waktu_absen', { ascending: false })

    if (error) {
      console.error('Error fetching absensi:', error)
    } else {
      setAbsensiData(data || [])
    }
    setLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  }

  const formatTime = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleTimeString('id-ID', { 
      hour: '2-digit', 
      minute: '2-digit' 
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-green-100">
      {/* Header */}
    <header className="bg-white shadow-md w-full">
    <div className="w-full max-w-md mx-auto px-4 py-4">
          {/* Judul */}
    <h1 className="text-2xl font-bold text-[#16A34A] mb-3 text-center">
    Riwayat Absensi
    </h1>

  {/* Tombol-tombol */}
  <div className="grid grid-cols-3 gap-2">
  <Link href="/absen">
  <Button
  variant="outline"
  className="w-full border-[#16A34A] text-[#16A34A] hover:bg-[#16A34A] hover:text-white text-xs py-2"
  >
  <ArrowLeft className="w-3 h-3 mr-1" /> Kembali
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
<Card className="shadow-xl">
<CardHeader>
<CardTitle className="text-2xl text-[#16A34A]">Riwayat Absensi Saya</CardTitle>
<CardDescription>Daftar absensi {user?.user_metadata?.full_name || user?.email}</CardDescription>
</CardHeader>
<CardContent>
{loading ? (
  <div className="text-center py-8 text-gray-500">Loading...</div>
  ) : absensiData.length === 0 ? (
  <div className="text-center py-8 text-gray-500">Belum ada data absensi</div>
  ) : (
  <div className="overflow-x-auto">
  <table className="w-full border-collapse sm:table-fixed">
  <thead className="hidden sm:table-header-group bg-[#16A34A] text-white">
  <tr>
  <th className="p-3 text-left">Tanggal</th>
  <th className="p-3 text-left">Mode Kerja</th>
  <th className="p-3 text-left">Jenis</th>
  <th className="p-3 text-left">Foto</th>
  <th className="p-3 text-left">Keterangan</th>
  <th className="p-3 text-left">Waktu</th>
  </tr>
  </thead>
  <tbody className="block sm:table-row-group">
  {absensiData.map((item) => (
    <tr key={item.id} className="block mb-4 border border-gray-200 rounded-lg p-3 sm:table-row sm:border-none sm:rounded-none sm:p-0 hover:bg-green-50">
    <td data-label="Tanggal" className="flex justify-between sm:table-cell p-2 sm:p-3 font-medium">
    <span className="sm:hidden font-semibold">Tanggal:</span> {formatDate(item.tanggal_absen)}
    </td>
    <td data-label="Mode Kerja" className="flex justify-between sm:table-cell p-2 sm:p-3">
    <span className="sm:hidden font-semibold">Mode Kerja:</span>
    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">{item.mode_kerja}</span>
    </td>
    <td data-label="Jenis" className="flex justify-between sm:table-cell p-2 sm:p-3">
    <span className="sm:hidden font-semibold">Jenis:</span>
    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
      item.jenis_absen === 'Masuk' ? 'bg-green-100 text-green-700' :
      item.jenis_absen === 'Pulang' ? 'bg-yellow-100 text-yellow-700' :
      item.jenis_absen === 'Izin' ? 'bg-orange-100 text-orange-700' :
      'bg-red-100 text-red-700'
      }`}>{item.jenis_absen}</span>
      </td>
      <td data-label="Foto" className="flex justify-between sm:table-cell p-2 sm:p-3">
      <span className="sm:hidden font-semibold">Foto:</span>
      <a href={item.foto_kehadiran} target="_blank" rel="noopener noreferrer">
      <img 
      src={item.foto_kehadiran} 
      alt="Foto kehadiran" 
      className="w-16 h-16 object-cover rounded-md hover:scale-110 transition-transform cursor-pointer"
      />
      </a>
      </td>
      <td data-label="Keterangan" className="flex justify-between sm:table-cell p-2 sm:p-3 max-w-xs">
      <span className="sm:hidden font-semibold">Keterangan:</span>
      <div className="text-sm text-gray-600 truncate">{item.keterangan || '-'}</div>
      </td>
      <td data-label="Waktu" className="flex justify-between sm:table-cell p-2 sm:p-3 text-sm text-gray-600">
      <span className="sm:hidden font-semibold">Waktu:</span>
      {formatTime(item.waktu_absen)}
      </td>
      </tr>
      ))}
      </tbody>
      </table>
      </div>
      )}
    </CardContent>
    </Card>
  </div>
  </div>
  )
}
