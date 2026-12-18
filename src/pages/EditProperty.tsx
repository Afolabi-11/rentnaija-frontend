
import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Upload, X } from 'lucide-react'
import { apiRequest } from '../services/api'

interface PropertyImage {
  id: string
  url?: string
  image_url?: string
}

interface Fee {
  name: string
  applicability: string
  amount_type: string
  amount: string
  amount_confirmed: boolean
  description: string
}

interface PropertyForm {
  title: string
  description: string
  property_type: string
  state: string
  city: string
  lga: string
  area: string
  address: string
  neighbourhood: string
  rent_amount: string
  rent_period: string
  bedrooms: string
  bathrooms: string
  toilets: string
  parking_spaces: string
  furnishing_status: string
  is_serviced: boolean
  is_shared: boolean
  plot_size_sqm: string
  amenities: string
}

const initialForm: PropertyForm = {
  title: '',
  description: '',
  property_type: '',
  state: '',
  city: '',
  lga: '',
  area: '',
  address: '',
  neighbourhood: '',
  rent_amount: '',
  rent_period: '',
  bedrooms: '0',
  bathrooms: '0',
  toilets: '0',
  parking_spaces: '0',
  furnishing_status: '',
  is_serviced: false,
  is_shared: false,
  plot_size_sqm: '',
  amenities: '',
}

export default function EditProperty() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [form, setForm] = useState<PropertyForm>(initialForm)
  const [fees, setFees] = useState<Fee[]>([])
  const [existingImages, setExistingImages] = useState<PropertyImage[]>([])
  const [newImages, setNewImages] = useState<File[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadProperty() {
      try {
        const response = await apiRequest('/properties/mine')

        const properties = Array.isArray(response.data)
          ? response.data
          : response.data?.properties || []

        const property = properties.find(
          (item: any) => item.id === id
        )

        if (!property) {
          throw new Error('Property not found in your listings.')
        }

        if (cancelled) return

        setForm({
          title: property.title || '',
          description: property.description || '',
          property_type: property.property_type || '',
          state: property.state || '',
          city: property.city || '',
          lga: property.lga || '',
          area: property.area || '',
          address: property.address || '',
          neighbourhood: property.neighbourhood || '',
          rent_amount: String(property.rent_amount ?? ''),
          rent_period: property.rent_period || '',
          bedrooms: String(property.bedrooms ?? 0),
          bathrooms: String(property.bathrooms ?? 0),
          toilets: String(property.toilets ?? 0),
          parking_spaces: String(property.parking_spaces ?? 0),
          furnishing_status: property.furnishing_status || '',
          is_serviced: Boolean(property.is_serviced),
          is_shared: Boolean(property.is_shared),
          plot_size_sqm: String(property.plot_size_sqm ?? ''),
          amenities: Array.isArray(property.amenities)
            ? property.amenities.join(', ')
            : '',
        })

        setFees(
          (property.extra_fees || []).map((fee: any) => ({
            name: fee.name || '',
            applicability: fee.applicability || 'applicable',
            amount_type: fee.amount_type || 'fixed',
            amount: fee.amount == null ? '' : String(fee.amount),
            amount_confirmed: Boolean(fee.amount_confirmed),
            description: fee.description || '',
          }))
        )

        setExistingImages(property.images || [])
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : 'Could not load property.'
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    loadProperty()

    return () => {
      cancelled = true
    }
  }, [id])

  const updateField = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setForm(previous => ({ ...previous, [name]: value }))
  }

  const updateFee = (
    index: number,
    field: keyof Fee,
    value: string | boolean
  ) => {
    setFees(previous =>
      previous.map((fee, i) =>
        i === index ? { ...fee, [field]: value } : fee
      )
    )
  }

  const addFee = () => {
    if (fees.length < 30) {
      setFees(previous => [
        ...previous,
        {
          name: '',
          applicability: 'applicable',
          amount_type: 'fixed',
          amount: '',
          amount_confirmed: false,
          description: '',
        },
      ])
    }
  }

  const handleNewImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || [])
    const allowed = ['image/jpeg', 'image/png', 'image/webp']

    setError('')

    if (existingImages.length + newImages.length + selected.length > 10) {
      setError('A property can have a maximum of 10 photos.')
      e.target.value = ''
      return
    }

    for (const file of selected) {
      if (!allowed.includes(file.type)) {
        setError('Only JPEG, PNG and WebP images are allowed.')
        e.target.value = ''
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} exceeds the 5 MB limit.`)
        e.target.value = ''
        return
      }
    }

    setNewImages(previous => [...previous, ...selected])
    e.target.value = ''
  }

  const deletePhoto = async (imageId: string) => {
    if (!id || !window.confirm('Delete this property photo?')) return

    try {
      await apiRequest(`/properties/${id}/images/${imageId}`, {
        method: 'DELETE',
      })

      setExistingImages(previous =>
        previous.filter(image => image.id !== imageId)
      )
      setMessage('Photo deleted successfully.')
      setError('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete photo.')
    }
  }

  const removeNewImage = (index: number) => {
    setNewImages(previous => previous.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!id) return

    setSaving(true)
    setError('')
    setMessage('')

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        property_type: form.property_type.trim(),
        state: form.state.trim(),
        city: form.city.trim() || null,
        lga: form.lga.trim(),
        area: form.area.trim(),
        address: form.address.trim() || null,
        neighbourhood: form.neighbourhood.trim() || null,
        rent_amount: Number(form.rent_amount),
        rent_period: form.rent_period.trim(),
        bedrooms: Number(form.bedrooms),
        bathrooms: Number(form.bathrooms),
        toilets: Number(form.toilets),
        parking_spaces: Number(form.parking_spaces),
        furnishing_status: form.furnishing_status || null,
        is_serviced: form.is_serviced,
        is_shared: form.is_shared,
        ...(form.plot_size_sqm
          ? { plot_size_sqm: Number(form.plot_size_sqm) }
          : {}),
        amenities: form.amenities
          .split(',')
          .map(item => item.trim())
          .filter(Boolean),
        extra_fees: fees
          .filter(fee => fee.name.trim())
          .map(fee => ({
            name: fee.name.trim(),
            applicability: fee.applicability,
            amount_type: fee.amount_type,
            amount: fee.amount === '' ? null : Number(fee.amount),
            amount_confirmed: fee.amount_confirmed,
            description: fee.description.trim() || null,
          })),
      }

      await apiRequest(`/properties/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })

      if (newImages.length > 0) {
        const imageData = new FormData()

        newImages.forEach(image => {
          imageData.append('images', image)
        })

        await apiRequest(`/properties/${id}/images`, {
          method: 'POST',
          body: imageData,
        })
      }

      setMessage('Property updated successfully.')
      navigate('/dashboard/properties')
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Could not update property.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="p-8 text-center">Loading property details...</div>
  }

  if (error && !form.title) {
    return (
      <div className="p-6">
        <p className="text-red-600 mb-4">{error}</p>
        <button onClick={() => navigate('/dashboard/properties')}>
          Back to My Properties
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        type="button"
        onClick={() => navigate('/dashboard/properties')}
        className="flex items-center gap-2 text-gray-600 mb-6"
      >
        <ArrowLeft size={18} /> Back to My Properties
      </button>

      <h1 className="text-2xl font-bold text-green-950">
        Edit Property
      </h1>
      <p className="text-gray-500 mt-1 mb-6">
        Update your property information and photos.
      </p>

      {error && (
        <div className="bg-red-50 text-red-700 rounded-lg p-4 mb-4">
          {error}
        </div>
      )}

      {message && (
        <div className="bg-green-50 text-green-800 rounded-lg p-4 mb-4">
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border rounded-xl p-6 space-y-7"
      >
        <section>
          <h2 className="font-semibold text-lg mb-4">Property Information</h2>

          <div className="space-y-4">
            <label className="block text-sm font-medium">
              Property Title *
              <input
                name="title"
                value={form.title}
                onChange={updateField}
                required
                minLength={5}
                maxLength={150}
                className="w-full border rounded-lg p-3 mt-1"
              />
            </label>

            <label className="block text-sm font-medium">
              Description *
              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                required
                minLength={20}
                maxLength={5000}
                rows={5}
                className="w-full border rounded-lg p-3 mt-1"
              />
            </label>

            <label className="block text-sm font-medium">
              Property Type *
              <input
                name="property_type"
                value={form.property_type}
                onChange={updateField}
                required
                className="w-full border rounded-lg p-3 mt-1"
              />
            </label>
          </div>
        </section>

        <hr />

        <section>
          <h2 className="font-semibold text-lg mb-4">Location</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {([
              ['state', 'State'],
              ['city', 'City'],
              ['lga', 'Local Government Area'],
              ['area', 'Area'],
              ['address', 'Street Address'],
              ['neighbourhood', 'Neighbourhood'],
            ] as const).map(([name, label]) => (
              <label key={name} className="text-sm font-medium">
                {label}
                <input
                  name={name}
                  value={form[name]}
                  onChange={updateField}
                  required={['state', 'lga', 'area'].includes(name)}
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </label>
            ))}
          </div>
        </section>

        <hr />

        <section>
          <h2 className="font-semibold text-lg mb-4">Rent and Features</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            {([
              ['rent_amount', 'Rent Amount (₦)'],
              ['rent_period', 'Rent Period'],
              ['bedrooms', 'Bedrooms'],
              ['bathrooms', 'Bathrooms'],
              ['toilets', 'Toilets'],
              ['parking_spaces', 'Parking Spaces'],
              ['plot_size_sqm', 'Plot Size (sqm)'],
            ] as const).map(([name, label]) => (
              <label key={name} className="text-sm font-medium">
                {label}
                <input
                  type={name === 'rent_period' ? 'text' : 'number'}
                  name={name}
                  value={form[name]}
                  onChange={updateField}
                  min={name === 'rent_period' ? undefined : 0}
                  required={['rent_amount', 'rent_period'].includes(name)}
                  className="w-full border rounded-lg p-3 mt-1"
                />
              </label>
            ))}

            <label className="text-sm font-medium">
              Furnishing Status
              <select
                name="furnishing_status"
                value={form.furnishing_status}
                onChange={updateField}
                className="w-full border rounded-lg p-3 mt-1"
              >
                <option value="">Not specified</option>
                <option value="furnished">Furnished</option>
                <option value="semi_furnished">Semi-furnished</option>
                <option value="unfurnished">Unfurnished</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap gap-6 mt-5">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_serviced}
                onChange={e =>
                  setForm(previous => ({
                    ...previous,
                    is_serviced: e.target.checked,
                  }))
                }
              />
              Serviced property
            </label>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_shared}
                onChange={e =>
                  setForm(previous => ({
                    ...previous,
                    is_shared: e.target.checked,
                  }))
                }
              />
              Shared property
            </label>
          </div>

          <label className="block text-sm font-medium mt-5">
            Amenities (separate with commas)
            <textarea
              name="amenities"
              value={form.amenities}
              onChange={updateField}
              rows={3}
              className="w-full border rounded-lg p-3 mt-1"
            />
          </label>
        </section>

        <hr />

        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-lg">Additional Fees</h2>
            <button
              type="button"
              onClick={addFee}
              className="text-green-800 flex items-center gap-1"
            >
              <Plus size={17} /> Add Fee
            </button>
          </div>

          {fees.map((fee, index) => (
            <div key={index} className="border rounded-lg p-4 mb-4 space-y-3">
              <div className="flex justify-between">
                <strong className="text-sm">Fee {index + 1}</strong>
                <button
                  type="button"
                  onClick={() =>
                    setFees(previous => previous.filter((_, i) => i !== index))
                  }
                  className="text-red-600"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <input
                value={fee.name}
                onChange={e => updateFee(index, 'name', e.target.value)}
                placeholder="Fee name"
                className="w-full border rounded-lg p-3"
              />

              <div className="grid sm:grid-cols-2 gap-3">
                <select
                  value={fee.applicability}
                  onChange={e =>
                    updateFee(index, 'applicability', e.target.value)
                  }
                  className="border rounded-lg p-3"
                >
                  <option value="applicable">Applicable</option>
                  <option value="not_applicable">Not applicable</option>
                  <option value="unknown">Unknown</option>
                </select>

                <select
                  value={fee.amount_type}
                  onChange={e =>
                    updateFee(index, 'amount_type', e.target.value)
                  }
                  className="border rounded-lg p-3"
                >
                  <option value="fixed">Fixed amount (₦)</option>
                  <option value="percentage">Percentage (%)</option>
                </select>

                <input
                  type="number"
                  min="0"
                  value={fee.amount}
                  onChange={e => updateFee(index, 'amount', e.target.value)}
                  placeholder="Amount"
                  className="border rounded-lg p-3"
                />

                <input
                  value={fee.description}
                  onChange={e =>
                    updateFee(index, 'description', e.target.value)
                  }
                  placeholder="Description"
                  className="border rounded-lg p-3"
                />
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={fee.amount_confirmed}
                  onChange={e =>
                    updateFee(index, 'amount_confirmed', e.target.checked)
                  }
                />
                Amount confirmed
              </label>
            </div>
          ))}
        </section>

        <hr />

        <section>
          <h2 className="font-semibold text-lg mb-4">Property Photos</h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {existingImages.map(image => (
              <div key={image.id} className="relative">
                <img
                  src={image.url || image.image_url}
                  alt="Property"
                  className="w-full h-28 object-cover rounded-lg"
                />
                <button
                  type="button"
                  onClick={() => deletePhoto(image.id)}
                  className="absolute top-1 right-1 bg-white rounded-full p-1 text-red-600"
                  aria-label="Delete photo"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>

          <label className="border-2 border-dashed rounded-xl p-6 mt-4 flex flex-col items-center cursor-pointer hover:border-green-700">
            <Upload size={28} className="text-green-800 mb-2" />
            <span className="font-medium">Add more photos</span>
            <span className="text-xs text-gray-500 mt-1">
              JPEG, PNG or WebP · 5 MB each · 10 photos maximum
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleNewImages}
              className="hidden"
            />
          </label>

          {newImages.map((image, index) => (
            <div key={`${image.name}-${index}`} className="flex justify-between items-center text-sm mt-2">
              <span className="truncate">{image.name}</span>
              <button
                type="button"
                onClick={() => removeNewImage(index)}
                className="text-red-600 ml-3"
              >
                Remove
              </button>
            </div>
          ))}

          <p className="text-xs text-gray-500 mt-2">
            {existingImages.length + newImages.length} of 10 photos
          </p>
        </section>

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-green-900 text-white rounded-lg py-3 font-semibold hover:bg-green-800 disabled:opacity-50"
        >
          {saving ? 'Saving Changes...' : 'Save Property Changes'}
        </button>
      </form>
    </div>
  )
}