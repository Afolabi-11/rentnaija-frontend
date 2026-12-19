
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Upload, X, Plus, Trash2 } from 'lucide-react'
import { apiRequest } from '../services/api'

interface Fee { name: string; amount: string; applicability: string; amount_type: string; amount_confirmed: boolean; description: string }

export default function AddProperty() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    title: '',
    description: '',
    property_type: '',
    state: '',
    lga: '',
    area: '',
    address: '',
    rent_amount: '',
    rent_period: '',
    bedrooms: '0',
    bathrooms: '0',
    amenities: '',
  })

  const [fees, setFees] = useState<Fee[]>([])
  const [images, setImages] = useState<File[]>([])
  const [createdPropertyId, setCreatedPropertyId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const updateField = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const addFee = () => {
    if (fees.length < 30) {
      setFees([...fees, { name: '', amount: '', applicability: 'applicable', amount_type: 'fixed', amount_confirmed: false, description: '' }])
    }
  }

  const updateFee = (
    index: number,
    field: keyof Fee,
    value: string | boolean
  ) => {
    setFees(
      fees.map((fee, i) =>
        i === index ? { ...fee, [field]: value } : fee
      )
    )
  }

  const removeFee = (index: number) => {
    setFees(fees.filter((_, i) => i !== index))
  }

  const handleImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || [])
    const validTypes = ['image/jpeg', 'image/png', 'image/webp']

    setError('')

    if (images.length + selected.length > 10) {
      setError('You can upload a maximum of 10 images.')
      e.target.value = ''
      return
    }

    for (const file of selected) {
      if (!validTypes.includes(file.type)) {
        setError('Only JPEG, PNG and WebP images are allowed.')
        e.target.value = ''
        return
      }

      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} exceeds the 5 MB image limit.`)
        e.target.value = ''
        return
      }
    }

    setImages([...images, ...selected])
    e.target.value = ''
  }

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      let propertyId = createdPropertyId
      if (!propertyId) {
        const payload = {
          title: form.title.trim(),
          description: form.description.trim(),
          property_type: form.property_type.trim(),
          state: form.state.trim(),
          lga: form.lga.trim(),
          area: form.area.trim(),
          address: form.address.trim() || null,
          rent_amount: Number(form.rent_amount),
          rent_period: form.rent_period.trim(),
          bedrooms: Number(form.bedrooms),
          bathrooms: Number(form.bathrooms),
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
              amount_confirmed: fee.amount_confirmed && fee.amount !== '',
              description: fee.description.trim() || null,
            })),
        }

        const response = await apiRequest('/properties', {
          method: 'POST',
          body: JSON.stringify(payload),
        })

        propertyId =
          response.data?.id || response.data?.property?.id

        if (!propertyId) {
          throw new Error(
            'Property was submitted, but its ID was not returned. Please contact the backend team before retrying.'
          )
        }

        setCreatedPropertyId(propertyId)
      }
      if (images.length > 0) {
        const imageData = new FormData()

        images.forEach(image => {
          imageData.append('images', image)
        })

        await apiRequest(`/properties/${propertyId}/images`, {
          method: 'POST',
          body: imageData,
        })
      }

      setSuccess('Property saved successfully!')
      navigate('/dashboard/properties')
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Something went wrong. Please try again.'
      )

      if (createdPropertyId) {
        setSuccess(
          'Your draft already exists. You can retry the photo upload without creating another property.'
        )
      } else if (images.length > 0) {
        setSuccess(
          'If the property was created successfully, check My Properties before trying again.'
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <button
        type="button"
        onClick={() => navigate('/dashboard/properties')}
        className="flex items-center gap-2 text-gray-600 hover:text-green-900 mb-6"
      >
        <ArrowLeft size={18} />
        Back to My Properties
      </button>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-green-950">
          Add New Property
        </h1>
        <p className="text-gray-500 mt-1">
          Enter the property details and upload its photos.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-4">
          {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 text-green-800 p-4 rounded-lg mb-4">
          {success}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 space-y-7"
      >
        <section>
          <h2 className="font-semibold text-lg mb-4">
            Property Information
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Property Title *
              </label>
              <input
                name="title"
                value={form.title}
                onChange={updateField}
                required
                minLength={5}
                maxLength={150}
                placeholder="e.g. Three Bedroom Apartment"
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Description *
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                required
                minLength={20}
                maxLength={5000}
                rows={5}
                placeholder="Describe the property..."
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Property Type *
              </label>
              <input
                name="property_type"
                value={form.property_type}
                onChange={updateField}
                required
                minLength={2}
                maxLength={80}
                placeholder="e.g. Apartment, Flat, Duplex"
                className="w-full border rounded-lg p-3"
              />
            </div>
          </div>
        </section>

        <hr />

        <section>
          <h2 className="font-semibold text-lg mb-4">
            Property Location
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            {[
              ['state', 'State *', 'e.g. Lagos'],
              ['lga', 'Local Government Area *', 'e.g. Ikeja'],
              ['area', 'Area *', 'e.g. Allen Avenue'],
              ['address', 'Street Address', 'Optional full address'],
            ].map(([name, label, placeholder]) => (
              <div key={name}>
                <label className="block text-sm font-medium mb-1">
                  {label}
                </label>
                <input
                  name={name}
                  value={form[name as keyof typeof form]}
                  onChange={updateField}
                  required={name !== 'address'}
                  placeholder={placeholder}
                  className="w-full border rounded-lg p-3"
                />
              </div>
            ))}
          </div>
        </section>

        <hr />

        <section>
          <h2 className="font-semibold text-lg mb-4">
            Rent and Property Features
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Rent Amount (₦) *
              </label>
              <input
                type="number"
                name="rent_amount"
                value={form.rent_amount}
                onChange={updateField}
                required
                min="1"
                placeholder="2500000"
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Rent Period *
              </label>
              <input
                name="rent_period"
                value={form.rent_period}
                onChange={updateField}
                required
                minLength={3}
                maxLength={30}
                placeholder="e.g. yearly"
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Bedrooms
              </label>
              <input
                type="number"
                name="bedrooms"
                value={form.bedrooms}
                onChange={updateField}
                min="0"
                max="50"
                className="w-full border rounded-lg p-3"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Bathrooms
              </label>
              <input
                type="number"
                name="bathrooms"
                value={form.bathrooms}
                onChange={updateField}
                min="0"
                max="50"
                className="w-full border rounded-lg p-3"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium mb-1">
              Amenities
            </label>
            <textarea
              name="amenities"
              value={form.amenities}
              onChange={updateField}
              rows={3}
              placeholder="Water supply, Parking, Security, Electricity"
              className="w-full border rounded-lg p-3"
            />
            <p className="text-xs text-gray-500 mt-1">
              Separate amenities with commas.
            </p>
          </div>
        </section>

        <hr />

        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="font-semibold text-lg">
              Additional Fees
            </h2>
            <button
              type="button"
              onClick={addFee}
              className="text-green-800 flex items-center gap-1 text-sm font-medium"
            >
              <Plus size={17} /> Add Fee
            </button>
          </div>

          {fees.map((fee, index) => (
            <div
              key={index}
              className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 mb-3"
            >
              <input
                value={fee.name}
                onChange={e =>
                  updateFee(index, 'name', e.target.value)
                }
                placeholder="Fee name"
                className="border rounded-lg p-3"
              />
              <input
                type="number"
                min="0"
                value={fee.amount}
                onChange={e =>
                  updateFee(index, 'amount', e.target.value)
                }
                placeholder="Amount (₦)"
                className="border rounded-lg p-3"
              />
              <select value={fee.applicability} onChange={e=>updateFee(index, 'applicability', e.target.value)} className="border rounded-lg p-3"><option value="applicable">Applicable</option><option value="not_applicable">Not applicable</option><option value="unknown">Unknown</option></select>
              <input value={fee.description} onChange={e=>updateFee(index, 'description', e.target.value)} placeholder="Description (optional)" className="border rounded-lg p-3"/>
              <select value={fee.amount_type} onChange={e=>updateFee(index, 'amount_type', e.target.value)} className="border rounded-lg p-3"><option value="fixed">Fixed amount</option><option value="percentage">Percentage of rent</option></select>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={fee.amount_confirmed} onChange={e=>updateFee(index, 'amount_confirmed', e.target.checked)}/> Amount confirmed by lister</label>
              <button
                type="button"
                onClick={() => removeFee(index)}
                className="text-red-600 p-2"
                aria-label="Remove fee"
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))}
        </section>

        <hr />

        <section>
          <h2 className="font-semibold text-lg mb-2">
            Property Photos
          </h2>

          <p className="text-sm text-gray-500 mb-4">
            JPEG, PNG or WebP. Maximum 5 MB per image and 10 images.
          </p>

          <label className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center cursor-pointer hover:border-green-700">
            <Upload size={30} className="text-green-800 mb-2" />
            <span className="font-medium">
              Click to select property photos
            </span>
            <span className="text-xs text-gray-500 mt-1">
              You can select multiple images.
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleImages}
              className="hidden"
            />
          </label>

          {images.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
              {images.map((image, index) => (
                <div key={`${image.name}-${index}`} className="relative">
                  <img
                    src={URL.createObjectURL(image)}
                    alt={`Property preview ${index + 1}`}
                    className="w-full h-28 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-white rounded-full p-1 text-red-600"
                    aria-label="Remove image"
                  >
                    <X size={16} />
                  </button>
                  <p className="text-xs text-gray-500 truncate mt-1">
                    {image.name}
                  </p>
                </div>
              ))}
            </div>
          )}

          <p className="text-sm text-gray-500 mt-3">
            {images.length} of 10 images selected
          </p>
        </section>

        <div className="pt-4 border-t">
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-900 text-white rounded-lg py-3 font-semibold hover:bg-green-800 disabled:opacity-50"
          >
            {loading
              ? 'Saving Property...'
              : createdPropertyId
                ? 'Retry Photo Upload'
                : 'Save Property as Draft'}
          </button>

          <p className="text-center text-xs text-gray-500 mt-3">
            Your property will be saved as a draft.
          </p>
        </div>
      </form>
    </div>
  )
}