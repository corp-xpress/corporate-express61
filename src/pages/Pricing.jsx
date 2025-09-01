import React,{useMemo,useState,useEffect} from 'react'
import rules from '../../rules.json'
const BASE={LLC:125,CCORP:125,SCORP:149,DBA:50}
export default function Pricing(){
  const [entity,setEntity]=useState('LLC')
  const [state,setState]=useState('New York')
  const [addTaxId,setAddTaxId]=useState(false)
  const [publish,setPublish]=useState(false)
  const states=Object.keys(rules.states).sort()
  useEffect(()=>{setAddTaxId(false);setPublish(false)},[state,entity])
  const computed=useMemo(()=>{
    const s=rules.states[state]||{}
    const base=BASE[entity]
    let stateFee=null
    if(entity==='LLC') stateFee=s.llc_fee ?? null
    else if(entity==='CCORP'||entity==='SCORP') stateFee=s.corp_fee ?? null
    else if(entity==='DBA') stateFee=s.dba_fee ?? null
    const taxReq=s.tax_id?.required||false
    const taxFee=s.tax_id?.fee??0
    const showTax=taxReq
    let total=base
    let notes=[]
    if(stateFee==null){notes.push('State fee: Get Quote')} else { total+=stateFee }
    if(entity==='DBA'){ notes.push('County fee will be charged at time of filing (est. $25–$50)') }
    if(showTax && addTaxId){ total+=taxFee+100; notes.push(`State Tax ID: ${taxFee?`$${taxFee}`:'$0'} + $100 service`) }
    let publishingNote=null
    if(entity==='LLC' && s.publishing){
      publishingNote='Publishing required — Get Quote'
      if(state==='New York' && publish){ total+=750; publishingNote='NY LLC Publishing: Albani Express Package $750' }
    }
    return { base, stateFee, total, notes, publishingNote, showTax }
  },[entity,state,addTaxId,publish])
  return <div className='max-w-3xl mx-auto px-6 py-12'>
    <h1 className='text-2xl font-bold'>Pricing</h1>
    <p className='text-gray-600 mt-2'>Base service fee plus state fees. Optional add‑ons where applicable.</p>
    <div className='mt-6 grid md:grid-cols-2 gap-4'>
      <div><label className='block text-sm font-medium'>Entity Type</label>
        <select className='w-full mt-1 border rounded p-2' value={entity} onChange={e=>setEntity(e.target.value)}>
          <option value='LLC'>LLC</option><option value='CCORP'>C‑Corp</option><option value='SCORP'>S‑Corp</option><option value='DBA'>DBA</option>
        </select></div>
      <div><label className='block text-sm font-medium'>State</label>
        <select className='w-full mt-1 border rounded p-2' value={state} onChange={e=>setState(e.target.value)}>
          {states.map(s=><option key={s} value={s}>{s}</option>)}
        </select></div>
    </div>
    <div className='mt-4 space-y-3'>
      <div className='p-3 bg-white rounded border'>
        <div>Base fee: ${computed.base}</div>
        <div>State fee: {computed.stateFee==null ? 'Get Quote' : `$${computed.stateFee}`}</div>
        {computed.showTax && <label className='flex items-center gap-2 mt-2'><input type='checkbox' checked={addTaxId} onChange={e=>setAddTaxId(e.target.checked)}/><span>Add State Tax ID filing (+ state fee + $100)</span></label>}
        {entity==='LLC' && rules.states[state]?.publishing && <div className='mt-2'><div>LLC Publishing: Get Quote</div>{state==='New York' && <label className='flex items-center gap-2 mt-1'><input type='checkbox' checked={publish} onChange={e=>setPublish(e.target.checked)}/><span>Albani Express Publishing Package ($750)</span></label>}</div>}
        {computed.notes.length>0 && <ul className='list-disc ml-6 mt-2 text-gray-600'>{computed.notes.map((n,i)=><li key={i}>{n}</li>)}</ul>}
      </div>
      <div className='text-xl font-semibold'>Estimated Total: ${isNaN(computed.total)?'—':computed.total}</div>
      {entity==='DBA' && <div className='text-sm text-gray-600'>DBA Fee shows $50 service. County fee is additional and charged at time of filing (estimated $25–$50).</div>}
    </div>
    <form method='POST' action='/api/create-checkout-session' className='mt-6'>
      <input type='hidden' name='entity' value={entity}/>
      <input type='hidden' name='state' value={state}/>
      <input type='hidden' name='addTaxId' value={addTaxId}/>
      <input type='hidden' name='publish' value={publish}/>
      <button className='mt-4 bg-brand-teal text-brand-navy font-semibold px-6 py-3 rounded-xl disabled:opacity-50' disabled={computed.stateFee==null && entity!=='DBA'}>Checkout with Stripe</button>
      {computed.stateFee==null && entity!=='DBA' && <p className='text-sm text-red-600 mt-2'>For this selection, please request a quote before checkout.</p>}
    </form>
  </div>
}