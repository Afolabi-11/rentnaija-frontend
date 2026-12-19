import { useEffect, useState, type FormEvent } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  MapPin,
  BedDouble,
  Bath,
  Home,
  ShieldCheck,
  Wallet,
  Receipt,
  MessageSquare,
  X,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Bookmark,
} from 'lucide-react'
import { apiRequest } from '../services/api'

interface ExtraFee {
  name: string
  amount?: number | null
  amount_type?: 'fixed' | 'percentage'
  amount_confirmed?: boolean
  applicability?: 'applicable' | 'not_applicable' | 'unknown'
  description?: string | null
}
interface MoveInCost { currency?: string; total_amount?: number | null; total_status?: 'confirmed' | 'unconfirmed'; rent_amount?: number; fees?: Array<{name:string;amount:number|null;applicability:string;amount_confirmed:boolean}> }

interface Property {
  id: string
  title: string
  description: string
  property_type: string
  state: string
  lga: string
  area: string
  rent_amount: string | number
  rent_period: string
  bedrooms: number
  bathrooms: number
  status?: string
  updated_at?: string
  availability_confirmed_at?: string | null
  amenities?: string[]
  extra_fees?: ExtraFee[]
  move_in_cost?: MoveInCost
  lister_profile_id?: string; lister_display_name?: string; lister_type?: string; lister_business_name?: string; lister_bio?: string
  images?: {
    url?: string
    image_url?: string
  }[]
}

interface StoredUser {
  id?: string
  role?: string
}

function PropertyDetails() {
  const { id } = useParams()

  const [property, setProperty] = useState<Property | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeImage, setActiveImage] = useState(0)

  const [showEnquiryForm, setShowEnquiryForm] = useState(false)
  const [message, setMessage] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [enquirySuccess, setEnquirySuccess] = useState('')
  const [enquiryError, setEnquiryError] = useState('')
  const [showReportForm, setShowReportForm] = useState(false)
  const [reportReason, setReportReason] = useState('incorrect_information')
  const [reportDescription, setReportDescription] = useState('')
  const [reportMessage, setReportMessage] = useState('')
  const [reportError, setReportError] = useState('')
  const [reporting, setReporting] = useState(false)
  const [advertiserContact, setAdvertiserContact] = useState<{ advertiser_name?: string; phone?: string | null; whatsapp_phone?: string | null; email?: string | null } | null>(null)
  const [contactLoading, setContactLoading] = useState(false)
  const [contactError, setContactError] = useState('')
  const [savingProperty, setSavingProperty] = useState(false)
  const [propertySaved, setPropertySaved] = useState(false)
  const [saveError, setSaveError] = useState('')

  const [currentUser] = useState<StoredUser | null>(() => {
    try {
      const storedUser = localStorage.getItem('rentnaija_user')
      return storedUser ? JSON.parse(storedUser) : null
    } catch {
      return null
    }
  })

  const isLoggedIn = Boolean(localStorage.getItem('rentnaija_token'))
  const isSeeker = currentUser?.role === 'seeker'

  useEffect(() => {
    let cancelled = false

    async function fetchProperty() {
      try {
        setLoading(true)
        setError('')

        const response = await apiRequest(`/properties/${id}`)

        if (!cancelled) {
          setProperty(response.data?.property ?? response.data)
          setActiveImage(0)
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load property details.'
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    if (id) fetchProperty()

    return () => {
      cancelled = true
    }
  }, [id])

  async function handleSaveProperty() {
    if (!isLoggedIn) { setSaveError('Please log in as a property seeker to save this listing.'); return }
    if (!isSeeker || !property) { setSaveError('Only registered property seekers can save listings.'); return }
    try {
      setSavingProperty(true)
      setSaveError('')
      await apiRequest('/saved-properties', { method: 'POST', body: JSON.stringify({ property_id: property.id }) })
      setPropertySaved(true)
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to save this property.')
    } finally { setSavingProperty(false) }
  }

  async function handleReportSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); setReportError(''); setReportMessage('')
    if (!isLoggedIn) { setReportError('Please log in before reporting a listing.'); return }
    if (!property) return
    try { setReporting(true); await apiRequest('/reports', { method: 'POST', body: JSON.stringify({ property_id: property.id, reason: reportReason, description: reportDescription.trim() }) }); setReportMessage('Your report has been submitted for review.'); setReportDescription(''); setShowReportForm(false) }
    catch (err) { setReportError(err instanceof Error ? err.message : 'Unable to submit report.') } finally { setReporting(false) }
  }

  async function revealAdvertiserContact() {
    if (!isLoggedIn) { setContactError('Please log in as a property seeker to view advertiser contact details.'); return }
    if (!isSeeker) { setContactError('Advertiser contact details are available to registered seekers only.'); return }
    if (!property) return
    try {
      setContactLoading(true)
      setContactError('')
      const response = await apiRequest(`/properties/${property.id}/contact`)
      setAdvertiserContact(response.data || null)
      if (!response.data) setContactError('No advertiser contact details were returned.')
    } catch (err) {
      setContactError(err instanceof Error ? err.message : 'Unable to retrieve advertiser contact details.')
    } finally { setContactLoading(false) }
  }

  async function handleEnquirySubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    setEnquiryError('')
    setEnquirySuccess('')

    if (!isLoggedIn) {
      setEnquiryError('Please log in before submitting an enquiry.')
      return
    }

    if (!isSeeker) {
      setEnquiryError('Only registered property seekers can submit enquiries.')
      return
    }

    if (message.trim().length < 10) {
      setEnquiryError('Your message must contain at least 10 characters.')
      return
    }

    if (!property) return

    try {
      setSubmitting(true)

      const enquiryData: {
        property_id: string
        message: string
        phone?: string
        email?: string
      } = {
        property_id: property.id,
        message: message.trim(),
      }

      if (phone.trim()) enquiryData.phone = phone.trim()
      if (email.trim()) enquiryData.email = email.trim()

      await apiRequest('/enquiries', {
        method: 'POST',
        body: JSON.stringify(enquiryData),
      })

      setEnquirySuccess('Your enquiry has been submitted successfully!')
      setMessage('')
      setPhone('')
      setEmail('')
      setShowEnquiryForm(false)
    } catch (err) {
      setEnquiryError(
        err instanceof Error
          ? err.message
          : 'Unable to submit your enquiry. Please try again.'
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500">
        Loading property details...
      </div>
    )
  }

  if (error || !property) {
    return (
      <div className="text-center py-20 text-red-600">
        {error || 'Property not found.'}
      </div>
    )
  }

  const formatPrice = (amount: string | number) =>
    `₦${Number(amount).toLocaleString('en-NG')}`

  const formatPeriod = (period: string) => {
    const periods: Record<string, string> = {
      yearly: 'Per Year',
      monthly: 'Per Month',
      weekly: 'Per Week',
      daily: 'Per Day',
    }

    return periods[period?.toLowerCase()] || period
  }

  const formattedStatus = property.status
    ? property.status.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
    : ''

  const formattedDate =
    property.updated_at && !Number.isNaN(Date.parse(property.updated_at))
      ? new Intl.DateTimeFormat('en-NG', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }).format(new Date(property.updated_at))
      : ''

  const images = (property.images || [])
    .map((item) => item.url || item.image_url)
    .filter((url): url is string => Boolean(url))

  const fallbackImage =
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200'

  const extraFees = property.extra_fees || []

  const previousImage = () => {
    setActiveImage((current) =>
      current === 0 ? images.length - 1 : current - 1
    )
  }

  const nextImage = () => {
    setActiveImage((current) =>
      current === images.length - 1 ? 0 : current + 1
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      {}
      <div>
        <p className="text-green-800 font-semibold">
          PROPERTY DETAILS
        </p>

        <h1 className="text-3xl font-bold mt-2">
          {property.title}
        </h1>

        <p className="text-gray-500 flex items-center gap-2 mt-3">
          <MapPin size={18} />
          {property.area}, {property.lga}, {property.state}
        </p>

        <div className="flex flex-wrap gap-3 mt-4">
          {formattedStatus && (
            <span className="bg-green-50 text-green-800 px-4 py-2 rounded-full text-sm font-semibold">
              Listing status: {formattedStatus}
            </span>
          )}

          {formattedDate && (
            <span className="bg-gray-100 text-gray-600 px-4 py-2 rounded-full text-sm flex items-center gap-2">
              <CalendarDays size={16} />
              Last updated: {formattedDate}
            </span>
          )}
        </div>

        <p className="text-xs text-gray-400 mt-2">
          Listing status and update date are based on information recorded by the lister.
        </p>
        {isSeeker && <div className="mt-3">
          <button type="button" disabled={savingProperty || propertySaved} onClick={() => void handleSaveProperty()} className="inline-flex items-center gap-2 rounded-lg border border-green-900 px-4 py-2 text-sm font-semibold text-green-900 disabled:opacity-60">
            <Bookmark size={16} />{propertySaved ? 'Property saved' : savingProperty ? 'Saving...' : 'Save property'}
          </button>
          {saveError && <p role="alert" className="mt-2 text-sm text-red-700">{saveError}</p>}
        </div>}
        {isLoggedIn && <button type="button" onClick={()=>setShowReportForm(v=>!v)} className="mt-3 text-sm text-red-700 underline">Report this listing</button>}
        {reportMessage && <p className="mt-2 text-sm text-green-700">{reportMessage}</p>}
        {reportError && <p className="mt-2 text-sm text-red-700">{reportError}</p>}
        {showReportForm && <form onSubmit={handleReportSubmit} className="mt-4 max-w-xl rounded-xl border bg-white p-4 space-y-3"><label className="block text-sm font-medium">Reason<select className="mt-1 w-full border rounded-lg p-2" value={reportReason} onChange={e=>setReportReason(e.target.value)}>{[['fake_listing','Fake listing'],['incorrect_information','Incorrect information'],['duplicate_listing','Duplicate listing'],['unavailable_property','Property unavailable'],['suspicious_contact','Suspicious contact'],['other','Other']].map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label className="block text-sm font-medium">Description<textarea required minLength={10} maxLength={3000} rows={3} className="mt-1 w-full border rounded-lg p-2" value={reportDescription} onChange={e=>setReportDescription(e.target.value)}/></label><button disabled={reporting} className="rounded-lg bg-red-700 text-white px-4 py-2">{reporting?'Submitting...':'Submit report'}</button></form>}
      </div>

      {}
      <div className="mt-8">
        <div className="relative">
          <img
            src={images.length > 0 ? images[activeImage] : fallbackImage}
            alt={`${property.title} - Image ${activeImage + 1}`}
            className="w-full h-[280px] sm:h-[400px] object-cover rounded-2xl"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={previousImage}
                aria-label="Previous property image"
                className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow"
              >
                <ChevronLeft size={22} />
              </button>

              <button
                type="button"
                onClick={nextImage}
                aria-label="Next property image"
                className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow"
              >
                <ChevronRight size={22} />
              </button>

              <span className="absolute bottom-4 right-4 bg-black/60 text-white text-sm px-3 py-2 rounded-full">
                {activeImage + 1} / {images.length}
              </span>
            </>
          )}
        </div>

        {images.length > 1 && (
          <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
            {images.map((imageUrl, index) => (
              <button
                key={`${imageUrl}-${index}`}
                type="button"
                onClick={() => setActiveImage(index)}
                aria-label={`View image ${index + 1}`}
                className={`shrink-0 rounded-lg overflow-hidden border-2 ${
                  activeImage === index
                    ? 'border-green-800'
                    : 'border-transparent'
                }`}
              >
                <img
                  src={imageUrl}
                  alt={`${property.title} thumbnail ${index + 1}`}
                  className="w-24 h-20 object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 mt-10">
        {}
        <div className="lg:col-span-2">
          <div className="flex flex-wrap gap-8 border-b pb-6">
            <span className="flex gap-2 items-center">
              <BedDouble />
              {property.bedrooms} Bedrooms
            </span>

            <span className="flex gap-2 items-center">
              <Bath />
              {property.bathrooms} Bathrooms
            </span>

            <span className="flex gap-2 items-center">
              <Home />
              {property.property_type}
            </span>
          </div>

          <h2 className="text-2xl font-bold mt-8">
            Description
          </h2>

          <p className="text-gray-600 leading-relaxed mt-4">
            {property.description}
          </p>

          {property.amenities && property.amenities.length > 0 && (
            <div className="mt-8">
              <h2 className="text-2xl font-bold">
                Amenities
              </h2>

              <ul className="grid grid-cols-2 gap-3 mt-4 text-gray-600">
                {property.amenities.map((amenity, index) => (
                  <li key={index}>✓ {amenity}</li>
                ))}
              </ul>
            </div>
          )}

          {}
          <div className="mt-10 border-t pt-8">
            <div className="flex items-center gap-3">
              <Wallet className="text-green-800" size={25} />

              <h2 className="text-2xl font-bold">
                Additional Fees
              </h2>
            </div>

            <p className="text-gray-500 text-sm mt-2">
              Other known charges associated with this property.
            </p>

            {extraFees.length > 0 ? (
              <div className="mt-5 space-y-3">
                {extraFees.map((fee, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-start gap-4 bg-gray-50 p-4 rounded-xl"
                  >
                    <div>
                      <p className="font-semibold text-gray-800">
                        {fee.name}
                      </p>

                      <p className="text-xs text-gray-500 mt-1 capitalize">{(fee.applicability || 'unknown').replaceAll('_',' ')}</p>
                      {fee.description && (
                        <p className="text-sm text-gray-500 mt-1">
                          {fee.description}
                        </p>
                      )}
                    </div>

                    <p className="font-semibold text-green-900 text-right whitespace-nowrap">
                      {fee.applicability === 'not_applicable' ? 'Not applicable' : fee.amount !== undefined && fee.amount !== null
                        ? `${fee.amount_type === 'percentage' ? `${fee.amount}% of rent` : formatPrice(fee.amount)}${fee.amount_confirmed ? '' : ' · unconfirmed'}`
                        : 'Amount not specified · unconfirmed'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 p-5 rounded-xl mt-5">
                <p className="text-gray-600">
                  No additional fees have been disclosed for this property.
                </p>
              </div>
            )}
          </div>

          <div className="bg-green-50 p-5 rounded-xl mt-8 flex gap-3">
            <ShieldCheck className="text-green-800" />

            <div>
              <h3 className="font-bold text-green-900">
                Property Verification
              </h3>

              <p className="text-gray-600 text-sm mt-1">
                Advertiser: {property.lister_display_name || 'Approved RentNaija lister'} ({property.lister_type === 'authorised_agent' ? 'Authorised agent' : 'Landlord'}). The lister profile is approved and the account is verified. This is an account-level review only; it does not verify property ownership, legal title, property condition or every listing detail.
              </p>
              {property.lister_profile_id && <Link to={`/listers/${property.lister_profile_id}`} className="inline-flex mt-3 text-sm font-semibold text-green-900 underline">View advertiser profile</Link>}
            </div>
          </div>
        </div>

        {}
        <div className="bg-white shadow-lg rounded-2xl p-6 h-fit">
          <p className="text-gray-500">
            Rent {formatPeriod(property.rent_period)}
          </p>

          <h2 className="text-3xl font-bold text-green-900 mt-2">
            {formatPrice(property.rent_amount)}
          </h2>

          {property.availability_confirmed_at && <p className="mt-4 text-xs text-gray-500">Availability last confirmed: {new Date(property.availability_confirmed_at).toLocaleDateString('en-NG')}</p>}

          <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Inspect the property and independently verify the lister and relevant documents before making any payment. RentNaija does not collect rent or guarantee a listing.
          </div>

          <div className="border-t mt-6 pt-5">
            <div className="flex items-center gap-2">
              <Receipt size={20} className="text-green-800" />

              <p className="text-sm font-semibold text-gray-700">
                Cost Information
              </p>
            </div>

            <p className="text-sm text-gray-500 mt-2">
              Rent and additional fees are displayed separately to help you understand the cost of renting this property.
            </p>

            <div className="mt-4 bg-green-50 rounded-lg p-4">
              <p className="text-sm text-green-900 font-medium">{extraFees.length} additional fee{extraFees.length === 1 ? '' : 's'} disclosed</p>
              {property.move_in_cost?.total_status === 'confirmed' && property.move_in_cost.total_amount != null ? <p className="mt-2 text-lg font-bold text-green-950">Confirmed move-in total: {formatPrice(property.move_in_cost.total_amount)}</p> : <p className="mt-2 text-sm text-amber-800">Move-in total is unconfirmed because one or more applicable fees have no confirmed amount.</p>}
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <button type="button" onClick={() => void revealAdvertiserContact()} disabled={contactLoading || Boolean(advertiserContact)} className="w-full border border-green-900 text-green-900 py-3 rounded-lg font-semibold disabled:opacity-50">
              {contactLoading ? 'Loading contact details...' : advertiserContact ? 'Contact details revealed' : 'View advertiser contact'}
            </button>
            {contactError && <p role="alert" className="text-sm text-red-700">{contactError}</p>}
            {advertiserContact && <div className="rounded-lg border bg-gray-50 p-4 space-y-2 text-sm"><p className="font-semibold text-green-950">{advertiserContact.advertiser_name || property.lister_display_name || 'Advertiser'}</p>{advertiserContact.phone && <p>Phone: <a className="text-green-800 underline" href={`tel:${advertiserContact.phone}`}>{advertiserContact.phone}</a></p>}{advertiserContact.whatsapp_phone && <p>WhatsApp: <a className="text-green-800 underline" href={`https://wa.me/${advertiserContact.whatsapp_phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">Message on WhatsApp</a></p>}{advertiserContact.email && <p>Email: <a className="text-green-800 underline" href={`mailto:${advertiserContact.email}`}>{advertiserContact.email}</a></p>}</div>}
          </div>

          {enquirySuccess && (
            <div className="bg-green-50 text-green-800 p-4 rounded-lg mt-6 text-sm">
              {enquirySuccess}
            </div>
          )}

          {enquiryError && (
            <div className="bg-red-50 text-red-700 p-4 rounded-lg mt-6 text-sm">
              {enquiryError}
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setEnquiryError('')
              setEnquirySuccess('')
              setShowEnquiryForm(!showEnquiryForm)
            }}
            className="w-full bg-green-900 hover:bg-green-800 text-white py-3 rounded-lg mt-6 font-semibold transition"
          >
            {showEnquiryForm ? 'Close Enquiry Form' : 'Make an Enquiry'}
          </button>

          <p className="text-xs text-gray-400 mt-2 text-center">
            Send a message to express your interest in this property.
          </p>

          {showEnquiryForm && (
            <form
              onSubmit={handleEnquirySubmit}
              className="mt-6 border-t pt-6 space-y-4"
            >
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2">
                  <MessageSquare size={20} />
                  Property Enquiry
                </h3>

                <button
                  type="button"
                  onClick={() => setShowEnquiryForm(false)}
                  className="text-gray-500 hover:text-red-600"
                  aria-label="Close enquiry form"
                >
                  <X size={20} />
                </button>
              </div>

              {!isLoggedIn ? (
                <div className="bg-yellow-50 text-yellow-800 p-4 rounded-lg text-sm">
                  You need to log in as a property seeker before submitting an enquiry.

                  <Link
                    to="/login"
                    className="block font-semibold underline mt-2"
                  >
                    Log in here
                  </Link>
                </div>
              ) : !isSeeker ? (
                <div className="bg-yellow-50 text-yellow-800 p-4 rounded-lg text-sm">
                  Only registered property seekers can submit enquiries.
                </div>
              ) : (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Your Message *
                    </label>

                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      required
                      minLength={10}
                      maxLength={3000}
                      rows={5}
                      placeholder="Hello, I am interested in this property. Is it available for inspection?"
                      className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-700"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number (Optional)
                    </label>

                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="08012345678"
                      className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-700"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address (Optional)
                    </label>

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-green-700"
                    />
                  </div>

                  <p className="text-xs text-gray-500">
                    Leave your phone number and email blank to use the contact details on your registered account.
                  </p>

                  <button
                    type="submit"
                    disabled={submitting || message.trim().length < 10}
                    className="w-full bg-green-900 hover:bg-green-800 disabled:bg-gray-400 text-white py-3 rounded-lg font-semibold transition"
                  >
                    {submitting ? 'Submitting Enquiry...' : 'Submit Enquiry'}
                  </button>
                </>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

export default PropertyDetails