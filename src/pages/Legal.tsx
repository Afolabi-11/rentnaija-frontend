import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

type Terms = { version?: string; status?: string; title?: string; content?: string; terms?: string }

export default function Legal({ page }: { page: 'privacy' | 'terms' }) {
  const [terms, setTerms] = useState<Terms | null>(null)
  const [loading, setLoading] = useState(page === 'terms')
  const [error, setError] = useState('')

  useEffect(() => {
    if (page !== 'terms') return
    let active = true
    apiRequest('/terms/current')
      .then(response => { if (active) setTerms(response.data || null) })
      .catch(reason => { if (active) setError(reason instanceof Error ? reason.message : 'Unable to load current terms.') })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [page])

  if (page === 'terms') {
    return <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-5">
      <p className="text-sm font-semibold text-green-800">RENTNAIJA POLICIES</p>
      <h1 className="text-3xl font-bold text-green-950">Terms and Conditions</h1>
      {loading ? <p className="text-gray-500">Loading current terms...</p> : error ? <p role="alert" className="rounded-lg bg-red-50 p-4 text-red-700">{error}</p> : terms ? <>
        <p className="text-sm text-gray-600">Version: {terms.version || 'Not specified'} · Status: {terms.status || 'Not specified'}</p>
        {terms.status !== 'published' && <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">These terms are currently marked as a draft by the backend. They are provisional and must not be treated as the final approved legal agreement.</p>}
        <article className="rounded-xl border bg-white p-5 sm:p-7 whitespace-pre-wrap leading-7 text-gray-700">{terms.content || terms.terms || 'No terms content is currently available.'}</article>
      </> : <p className="text-gray-600">No current terms are available.</p>}
      <p className="text-xs text-gray-500">The published version returned by RentNaija is the authoritative version for this application. Draft wording requires product and legal approval before launch.</p>
    </main>
  }

  return <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
    <p className="text-sm font-semibold text-green-800">RENTNAIJA POLICIES</p>
    <h1 className="text-3xl font-bold text-green-950">Privacy Notice</h1>
    <p className="text-gray-600">This notice explains the personal information used by the RentNaija MVP and the reasons it is needed. It is a product transparency notice, not a substitute for the final privacy notice approved by the project owner and a qualified privacy professional.</p>
    <section className="rounded-xl border bg-white p-5 sm:p-7 space-y-4">
      <h2 className="text-xl font-semibold text-green-950">Information the platform handles</h2>
      <ul className="list-disc pl-6 space-y-2 text-gray-700"><li>Account information such as your name, email address, phone number and account role.</li><li>Property information supplied by listers, including location, rent, disclosed fees, descriptions and uploaded property photographs.</li><li>Accommodation requests and enquiries, including the messages and contact details needed to connect seekers and listers.</li><li>Reports and moderation records submitted to help review suspicious or inaccurate listings.</li><li>For users who choose to request account verification, identity and (for landlords or agents) authority documents. These documents are uploaded to private storage and are not public listing content.</li></ul>
      <h2 className="text-xl font-semibold text-green-950">Why information is used</h2>
      <ul className="list-disc pl-6 space-y-2 text-gray-700"><li>Create and secure accounts and enforce role-based access.</li><li>Publish, search and manage property listings and accommodation requests.</li><li>Facilitate enquiries between seekers and the responsible lister.</li><li>Review verification submissions, reports and potential duplicate-photo signals.</li><li>Maintain security, prevent misuse and keep records of moderation and consent actions.</li></ul>
      <h2 className="text-xl font-semibold text-green-950">Who can see information</h2>
      <p className="text-gray-700">Public property pages show listing information and approved lister-profile details, not private identity or authority documents. Enquiry information is available to the seeker and the responsible landlord or properly authorised agent. Verification documents and administrative review records are restricted to authorised administrators. Do not include sensitive personal information in public property descriptions or enquiry messages.</p>
      <h2 className="text-xl font-semibold text-green-950">Your choices and care</h2>
      <p className="text-gray-700">Provide only information needed for the service and upload verification documents only when you choose to submit a verification request. Keep your login credentials private. You can update supported profile details and manage blocked users from your account. The MVP's final data-retention schedule, privacy contact and formal rights-request process still require project-owner approval and publication.</p>
      <h2 className="text-xl font-semibold text-green-950">Important limitations</h2>
      <p className="text-gray-700">A verification badge indicates that an account passed the platform's stated account-review process; it does not guarantee ownership, legal title, property condition or the accuracy of every listing detail. Independently inspect a property and verify the person and relevant documents. Do not pay before viewing and making your own checks.</p>
    </section>
    <p className="text-xs text-amber-800">Before public launch, the project owner should approve a complete privacy notice, retention periods, data-subject request channel, processor disclosures and any required Nigeria Data Protection Act 2023 compliance review.</p>
  </main>
}
