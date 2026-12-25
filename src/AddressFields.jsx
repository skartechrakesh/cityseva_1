import {useEffect,useRef,useState} from 'react';
import {lookupAddresses,addressText} from './address';
import {usePreferences} from './preferences';

export function AddressBox({value,onChange,required=false}) {
  const {tr}=usePreferences();
  return <div className="address-box col-span-full">
    <label htmlFor="issue-address">{tr('Location address and nearby places','చిరునామా మరియు సమీప ప్రదేశాలు','पता और आसपास के स्थान')}{required && ' *'}</label>
    <textarea id="issue-address" rows={3} maxLength={500} required={required}
      placeholder={tr('Enter the door number, street, colony, city and nearby places such as a school or shop','ఇంటి నంబరు, వీధి, కాలనీ, ఊరు, దగ్గరి పాఠశాల లేదా దుకాణం','मकान नंबर, सड़क, कॉलोनी, शहर और पास का स्कूल या दुकान लिखें')}
      value={addressText(value)} onChange={e=>onChange({...value,address:{text:e.target.value}})}/>
    <p>{tr('Only you and authorized staff can see this address.','మీరు మరియు అధికారులకు మాత్రమే ఈ చిరునామా కనిపిస్తుంది.','यह पता केवल आप और अधिकृत कर्मचारी देख सकते हैं।')}</p>
  </div>;
}

export default function AddressFields({value,onChange}) {
  const {tr}=usePreferences();

  const [response,setResponse]=useState(null);
  const active=useRef();
  const key=value.lat+','+value.lng;
  useEffect(()=>()=>active.current?.abort(),[key]);
  const result=response?.key===key?response:null;
  function update(fields) {
    const line=[fields.door,fields.street].filter(Boolean).join(' ');
    const text=[addressText(value).trim(),line].filter(Boolean).join(', ');
    if(text.length<=500) onChange({...value,address:{text}});
  }
  async function lookup() {
    const controller=new AbortController();
    active.current=controller;
    setResponse({key,busy:true});
    const timeout=setTimeout(()=>controller.abort(),9000);
    try {setResponse({key,items:await lookupAddresses(value,controller.signal)})}
    catch {setResponse({key,error:true})}
    finally {clearTimeout(timeout)}
  }
  return <div className="road-lookup">
      <button type="button" disabled={result?.busy} onClick={lookup}>{tr('Find mapped addresses','చిరునామాలు వెతకండి','पते खोजें')}</button>
      <p role="status">{result?.busy ? tr('Searching…') : result?.error ? tr('Address search unavailable. Enter it manually.') :
        result?.items?.length===0 ? tr('No mapped address nearby. Enter the street or landmark above.') :
        result?.items ? tr('Choose only if the address matches your pin.') : tr('Sends rounded coordinates to Photon.')}</p>
      {result?.items?.map(item=><button key={item.door+' '+item.street} type="button"
        onClick={()=>update({street:item.street || '',door:item.door})}>{item.door} {item.street} · ~{item.metres} m</button>)}
    </div>;
}
