import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BadgeCheck, Building2, CalendarDays, MapPin, ShieldCheck } from 'lucide-react'
import { apiRequest } from '../services/api'

type ListerProfileData = {
  id: string
  display_name: string
  lister_type: 'landlord' | 'authorised_agent'
  business_name?: string | null
  bio?: string | null
  approval_status?: string
  verification_status?: string
  created_at?: string
  verification_disclaimer?: string
}

export default function ListerProfile() {
  const { id } = useParams()
  const [profile, setProfile] = useState<ListerProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        setLoading(true)
        setError('')
        const response = await apiRequest(`/lister-profiles/${id}`)
        if (active) setProfile(response.data?.profile || response.data || null)
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Unable to load this advertiser profile.')
      } finally {
        if (active) setLoading(false)
      }
    }
    if (id) void load()
    return () => { active = false }
  }, [id])

  if (loading) return <div className="min-h-[50vh] flex items-center justify-center text-gray-500">Loading advertiser profile...</div>
  if (error || !profile) return <main className="max-w-3xl mx-auto px-4 py-16 text-center"><p className="text-red-700">{error || 'Advertiser profile not found.'}</p><Link to="/properties" className="inline-block mt-5 rounded-lg bg-green-900 px-5 py-3 text-white">Browse properties</Link></main>

  const type = profile.lister_type === 'authorised_agent' ? 'Authorised agent' : 'Landlord'
  const joined = profile.created_at && !Number.isNaN(Date.parse(profile.created_at))
    ? new Date(profile.created_at).toLocaleDateString('en-NG', { month: 'long', year: 'numeric' })
    : ''

  return <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
    <Link to="/properties" className="text-sm font-semibold text-green-900 hover:underline">← Back to properties</Link>
    <section className="mt-5 overflow-hidden rounded-2xl border bg-white shadow-sm">
      <div className="bg-green-950 px-6 py-8 text-white sm:px-8">
        <div className="flex items-center gap-3"><div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/10"><Building2 size={28} className="text-[#C6AC58]" /></div><div><p className="text-sm text-green-100">RentNaija advertiser</p><h1 className="text-2xl font-bold">{profile.display_name}</h1></div></div>
        <div className="mt-5 flex flex-wrap gap-2"><span className="rounded-full bg-white/10 px-3 py-1 text-sm">{type}</span><span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-sm"><BadgeCheck size={15} /> Approved profile</span>{profile.verification_status === 'verified' && <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-sm"><ShieldCheck size={15} /> Account verified</span>}</div>
      </div>
      <div className="space-y-5 p-6 sm:p-8">
        {profile.business_name && <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Business name</p><p className="mt-1 font-medium text-gray-900">{profile.business_name}</p></div>}
        <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">About</p><p className="mt-2 whitespace-pre-wrap leading-7 text-gray-700">{profile.bio || 'This advertiser has not added a profile description.'}</p></div>
        {joined && <p className="flex items-center gap-2 text-sm text-gray-500"><CalendarDays size={16} /> Profile created {joined}</p>}
        <div className="rounded-xl border border-green-100 bg-green-50 p-4"><div className="flex items-center gap-2 font-semibold text-green-950"><ShieldCheck size={18} /> Account verification</div><p className="mt-2 text-sm leading-6 text-green-900">{profile.verification_disclaimer || 'An approved lister profile and verified account do not guarantee property ownership, legal title, property condition or every listing detail.'}</p></div>
        <div className="flex flex-wrap gap-3"><Link to="/properties" className="rounded-lg bg-green-900 px-5 py-3 font-semibold text-white">Browse available properties</Link></div>
      </div>
    </section>
  </main>
}
