// Candidate adapter for existing collectBrief() and #project-type / #intent.
// It is not included in the live website bundle. Never place credentials in this module.
export function createLeadSubmission({fetcher=fetch,endpoint,uuid=()=>crypto.randomUUID(),keyStore=null}){
 if(!endpoint)throw Error('missing_endpoint');
 let previous=null,requestId=null,pending=false;
 // Persist only a random request key within the current tab, never contact details.
 try{const saved=keyStore?.getItem("fr-website-lead-key");if(/^[0-9a-f-]{36}$/i.test(saved||""))requestId=saved;}catch{}
 function remember(){try{keyStore?.setItem("fr-website-lead-key",requestId);}catch{}}
 return {
 async submit(brief,{category,intent,sourcePath,consent}){
   if(pending)throw Error('submission_pending');
   const body={lang:brief.lang,name:brief.name,phone:brief.phone,city:brief.city,category:category||'other',intent,details:brief.details,sourcePath,consent:consent===true};
   const fingerprint=JSON.stringify(body);
   if(!requestId||(previous!==null&&fingerprint!==previous)){requestId=uuid();remember();}
   previous=fingerprint;
   pending=true;
   try{
     const res=await fetcher(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({requestId,...body}),credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
     const data=await res.json();if(!res.ok||!/^FR-[A-Z0-9-]{8,40}$/.test(data.reference))throw Error(data.error||'not_confirmed');
     return {reference:data.reference,replayed:data.replayed===true};
   }finally{pending=false;}
 },
 // Only call when the customer explicitly starts a different/new enquiry.
 reset(){if(pending)throw Error('submission_pending');previous=null;requestId=null;try{keyStore?.removeItem("fr-website-lead-key");}catch{}}
 };
}
export function buildWhatsAppLink(brief,reference=''){
 const ar=brief.lang==='ar';
 const message=ar?`مرحبًا MM FRATELLI، أرغب في طلب عرض سعر.\n\nالاسم: ${brief.name}\nرقم الهاتف: ${brief.phone}\nالمدينة: ${brief.city}\nنوع المشروع: ${brief.type}\nالتفاصيل: ${brief.details || 'لم تُذكر'}`:`Hello MM FRATELLI, I would like to request a quotation.\n\nName: ${brief.name}\nPhone: ${brief.phone}\nCity: ${brief.city}\nProject type: ${brief.type}\nDetails: ${brief.details || 'Not provided'}`;
 return 'https://wa.me/201002400999?text='+encodeURIComponent(message+(reference?'\n'+(ar?'رقم المتابعة: ':'Reference: ')+reference:''));
}
