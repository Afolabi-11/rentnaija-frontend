import { useEffect, useState, type FormEvent } from 'react'
import { apiRequest } from '../services/api'
const field='w-full border rounded-lg p-3 text-sm'
const normalizeNigerianPhone = (value: string) =>
  value.trim().replace(/[\s()-]/g, '')

const isValidNigerianPhone = (value: string) =>
  /^(?:0(?:70|80|81|90|91)\d{8}|\+234(?:70|80|81|90|91)\d{8})$/.test(value)
export default function Profile(){
 const user=JSON.parse(localStorage.getItem('rentnaija_user')||'{}'); const role=user.role||'seeker'; const isLister=['landlord','agent'].includes(role)
 const [profile,setProfile]=useState<any>({}); const [lister,setLister]=useState<any>({}); const [verification,setVerification]=useState<any>({}); const [blocked,setBlocked]=useState<any[]>([]); const [blockId,setBlockId]=useState(''); const [identityFile,setIdentityFile]=useState<File|null>(null); const [authorityFile,setAuthorityFile]=useState<File|null>(null); const [identityRef,setIdentityRef]=useState(''); const [authorityRef,setAuthorityRef]=useState(''); const [identityFormat,setIdentityFormat]=useState(''); const [authorityFormat,setAuthorityFormat]=useState(''); const [docType,setDocType]=useState('national_id'); const [authorityType,setAuthorityType]=useState('authorisation_letter'); const [notes,setNotes]=useState(''); const [error,setError]=useState(''); const [message,setMessage]=useState(''); const [busy,setBusy]=useState(false)
 const load=async()=>{try{const [p,v,b]=await Promise.all([apiRequest('/users/me'),apiRequest('/users/me/verification'),apiRequest('/users/blocks')]);setProfile(p.data||{});setVerification(v.data||{});setBlocked(Array.isArray(b.data)?b.data:[]);if(isLister){try{const l=await apiRequest('/users/me/lister-profile');setLister(l.data||{})}catch(e){if(!(e instanceof Error)||!e.message.toLowerCase().includes('not found'))throw e}}}catch(e){setError(e instanceof Error?e.message:'Could not load profile.')}}
 useEffect(()=>{void load()},[])
 const saveProfile=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setError('');try{const r=await apiRequest('/users/me',{method:'PATCH',body:JSON.stringify({first_name:profile.first_name,last_name:profile.last_name,phone:profile.phone})});setProfile(r.data||profile);localStorage.setItem('rentnaija_user',JSON.stringify({...user,...r.data}));setMessage('Personal profile updated.')}catch(e){setError(e instanceof Error?e.message:'Unable to update profile.')}finally{setBusy(false)}}
const saveLister = async (e: FormEvent) => {
  e.preventDefault()
  setError('')
  setMessage('')

  const contactPhone = normalizeNigerianPhone(
    String(lister.contact_phone || '')
  )

  const whatsappPhone = normalizeNigerianPhone(
    String(lister.whatsapp_phone || lister.contact_phone || '')
  )

  if (!isValidNigerianPhone(contactPhone)) {
    setError(
      'Enter a valid Nigerian contact number, e.g. 08012345678 or +2348012345678.'
    )
    return
  }

  if (!isValidNigerianPhone(whatsappPhone)) {
    setError(
      'Enter a valid Nigerian WhatsApp number, e.g. 08012345678 or +2348012345678.'
    )
    return
  }

  setBusy(true)

  try {
    const body = {
      display_name: lister.display_name,
      lister_type: role === 'agent' ? 'authorised_agent' : 'landlord',
      business_name: lister.business_name || '',
      bio: lister.bio || '',
      contact_phone: contactPhone,
      contact_email: lister.contact_email,
      whatsapp_phone: whatsappPhone,
      business_address: lister.business_address || ''
    }

    const r = await apiRequest('/users/me/lister-profile', {
      method: lister.id ? 'PATCH' : 'POST',
      body: JSON.stringify(body)
    })

    setLister(r.data || {})
    setMessage(
      'Lister profile saved. Changes may require administrator reapproval.'
    )
  } catch (e) {
    setError(
      e instanceof Error
        ? e.message
        : 'Unable to save lister profile.'
    )
  } finally {
    setBusy(false)
  }
}
  const upload=async(file:File,purpose:'identity'|'authority')=>{const fd=new FormData();fd.append('document',file);fd.append('purpose',purpose);const r=await apiRequest('/users/me/verification/document',{method:'POST',body:fd});return r.data}
 const submitVerification=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setError('');setMessage('');try{let ir=identityRef,iff=identityFormat,ar=authorityRef,af=authorityFormat;if(identityFile){const r=await upload(identityFile,'identity');ir=r.document_reference;iff=r.document_format;setIdentityRef(ir);setIdentityFormat(iff)}if(isLister&&authorityFile){const r=await upload(authorityFile,'authority');ar=r.document_reference;af=r.document_format;setAuthorityRef(ar);setAuthorityFormat(af)}if(!ir||!iff)throw new Error('Upload your identity document first.');if(isLister&&(!ar||!af))throw new Error('Upload your authority document first.');const body={identity_document_type:docType,identity_evidence_reference:ir,identity_evidence_format:iff,...(isLister?{authority_document_type:authorityType,authority_evidence_reference:ar,authority_evidence_format:af}:{}),submission_notes:notes};await apiRequest('/users/me/verification',{method:'POST',body:JSON.stringify(body)});setMessage('Verification submitted successfully.');await load()}catch(e){setError(e instanceof Error?e.message:'Unable to submit verification.')}finally{setBusy(false)}}
 const block=async(e:FormEvent)=>{e.preventDefault();try{await apiRequest('/users/blocks',{method:'POST',body:JSON.stringify({blocked_user_id:blockId.trim()})});setBlockId('');await load();setMessage('User blocked.')}catch(e){setError(e instanceof Error?e.message:'Unable to block user.')}}
 const unblock=async(id:string)=>{try{await apiRequest(`/users/blocks/${id}`,{method:'DELETE'});await load()}catch(e){setError(e instanceof Error?e.message:'Unable to unblock user.')}}
 return <div className="max-w-4xl space-y-6"><div><h1 className="text-2xl font-bold text-green-950">My profile</h1><p className="text-gray-500 mt-1">Manage your account details, verification and contact preferences.</p></div>{error&&<p className="bg-red-50 text-red-700 rounded-lg p-3">{error}</p>}{message&&<p className="bg-green-50 text-green-800 rounded-lg p-3">{message}</p>}
 <form onSubmit={saveProfile} className="bg-white border rounded-xl p-5 space-y-4"><h2 className="font-semibold text-lg">Personal information</h2><div className="grid sm:grid-cols-2 gap-3">{(['first_name','last_name','phone'] as const).map(k=><label key={k} className="text-sm font-medium capitalize">{k.replace('_',' ')}<input className={field+' mt-1'} required value={profile[k]||''} onChange={e=>setProfile((p:any)=>({...p,[k]:e.target.value}))}/></label>)}<label className="text-sm font-medium">Email<input className={field+' mt-1 bg-gray-50'} value={profile.email||''} readOnly/></label><label className="text-sm font-medium">Role<input className={field+' mt-1 bg-gray-50 capitalize'} value={role} readOnly/></label></div><button disabled={busy} className="bg-green-900 text-white rounded-lg px-5 py-3">Save personal details</button></form>
 {isLister&&<form onSubmit={saveLister} className="bg-white border rounded-xl p-5 space-y-4"><div className="flex justify-between gap-3"><h2 className="font-semibold text-lg">Lister profile</h2><span className="text-xs rounded-full bg-amber-100 text-amber-800 px-3 py-1 h-fit">{lister.approval_status||'Not submitted'}</span></div><div className="grid sm:grid-cols-2 gap-3">{[['display_name','Display name'],['business_name','Business name'],['contact_phone','Contact phone'],['contact_email','Contact email'],['whatsapp_phone','WhatsApp phone'],['business_address','Business address']].map(([k,l])=><label key={k} className="text-sm font-medium">{l}<input className={field+' mt-1'} value={lister[k]||''} required={['display_name','contact_phone','contact_email','whatsapp_phone'].includes(k)} onChange={e=>setLister((p:any)=>({...p,[k]:e.target.value}))}/></label>)}</div><label className="block text-sm font-medium">Bio<textarea className={field+' mt-1'} maxLength={2000} rows={3} value={lister.bio||''} onChange={e=>setLister((p:any)=>({...p,bio:e.target.value}))}/></label><button disabled={busy} className="bg-green-900 text-white rounded-lg px-5 py-3">{lister.id?'Update lister profile':'Create lister profile'}</button></form>}
 <form onSubmit={submitVerification} className="bg-white border rounded-xl p-5 space-y-4"><div className="flex justify-between gap-3"><h2 className="font-semibold text-lg">Account verification</h2><span className="text-xs rounded-full bg-blue-50 text-blue-800 px-3 py-1 h-fit capitalize">{verification.verification_status||profile.verification_status||'unverified'}</span></div>{verification.latest_request&&<p className="text-sm text-gray-600">Latest submission: {verification.latest_request.status} {verification.latest_request.admin_notes?`— ${verification.latest_request.admin_notes}`:''}</p>}<label className="block text-sm font-medium">Identity document type<select className={field+' mt-1'} value={docType} onChange={e=>setDocType(e.target.value)}>{['national_id','passport','drivers_license','voters_card','professional_id','work_id','other'].map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select></label><label className="block text-sm font-medium">Identity document (JPEG, PNG or PDF; max 5 MB)<input className={field+' mt-1'} type="file" accept="image/jpeg,image/png,application/pdf" onChange={e=>setIdentityFile(e.target.files?.[0]||null)}/></label>{isLister&&<><label className="block text-sm font-medium">Authority document type<select className={field+' mt-1'} value={authorityType} onChange={e=>setAuthorityType(e.target.value)}>{['ownership_deed','authorisation_letter','utility_bill','cac_certificate','other'].map(x=><option key={x} value={x}>{x.replaceAll('_',' ')}</option>)}</select></label><label className="block text-sm font-medium">Authority document<input className={field+' mt-1'} type="file" accept="image/jpeg,image/png,application/pdf" onChange={e=>setAuthorityFile(e.target.files?.[0]||null)}/></label></>}<label className="block text-sm font-medium">Submission notes<textarea className={field+' mt-1'} maxLength={1000} value={notes} onChange={e=>setNotes(e.target.value)}/></label><p className="text-xs text-gray-500">Documents are uploaded privately. A landlord or agent must provide both identity and authority evidence. Do not upload documents belonging to another person.</p><button disabled={busy||verification.verification_status==='verified'} className="bg-green-900 text-white rounded-lg px-5 py-3 disabled:opacity-50">{busy?'Submitting...':'Submit verification'}</button></form>
 <section className="bg-white border rounded-xl p-5 space-y-4"><h2 className="font-semibold text-lg">Blocked users</h2><form onSubmit={block} className="flex flex-col sm:flex-row gap-2"><input className={field} placeholder="User ID (UUID)" value={blockId} onChange={e=>setBlockId(e.target.value)} required/><button className="bg-green-900 text-white rounded-lg px-5 py-3">Block user</button></form>{blocked.length===0?<p className="text-sm text-gray-500">You have not blocked any users.</p>:blocked.map(x=><div key={x.id} className="flex justify-between items-center border-t pt-3"><span>{x.first_name} {x.last_name}</span><button onClick={()=>void unblock(x.user_id)} className="text-sm text-red-700">Unblock</button></div>)}</section>
 </div>
}
