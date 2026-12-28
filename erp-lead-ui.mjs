// QA-only quote intake; leave the existing survey booking and WhatsApp paths alone.
import {createLeadSubmission,buildWhatsAppLink} from './erp-lead-adapter.mjs';
export function mountQuoteIntake({collectBrief,currentLanguage,endpoint,form=document.getElementById('quote-form')}){
 if(location.hostname!=='fratelli.test'||new URLSearchParams(location.search).get('erpLeadQA')!=='1'||!form||document.getElementById('erp-lead-box'))return;
 const intent=document.getElementById('intent'), type=document.getElementById('project-type');
 const old=form.querySelector('button[type=submit]');if(!old||!intent||!type)return;
 let keyStore=null;try{keyStore=sessionStorage;}catch{}
 const client=createLeadSubmission({endpoint,keyStore});
 const box=document.createElement('div');box.id='erp-lead-box';box.className='form-wide';box.hidden=true;box.style.minWidth='0';box.style.maxWidth='100%';box.style.overflowWrap='anywhere';
 const label=document.createElement('label'),check=document.createElement('input'),caption=document.createElement('span');
 check.type='checkbox';check.id='erp-lead-consent';label.style.display='flex';label.style.alignItems='center';label.style.flexWrap='wrap';check.style.width='auto';caption.style.minWidth='0';label.append(check,caption);
 const save=document.createElement('button');save.id='erp-lead-save';save.type='button';save.className='button button-secondary';
 const status=document.createElement('p');status.id='erp-lead-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const follow=document.createElement('a');follow.id='erp-lead-whatsapp';follow.className='button button-ghost';follow.target='_blank';follow.rel='noopener noreferrer';follow.hidden=true;
 const reset=document.createElement('button');reset.id='erp-lead-reset';reset.type='button';reset.className='button button-ghost';reset.hidden=true;
 for(const item of [save,status,follow,reset]){item.style.maxWidth='100%';item.style.minWidth='0';item.style.whiteSpace='normal';item.style.overflowWrap='anywhere';}
 box.append(label,save,status,follow,reset);old.before(box);
 const t=(ar,en)=>currentLanguage()==='ar'?ar:en;
 let last=null, attempt=null, busy=false, editedWhileBusy=false, state='';
 function present(){
  box.hidden=intent.selectedIndex!==0;
  caption.textContent=t('أوافق على حفظ طلب عرض السعر والتواصل معي.','I agree to storage of this quotation request and contact.');
  save.textContent=t('سجّل طلب عرض السعر','Record quotation request');
  follow.textContent=t('تابع عبر واتساب برقم الطلب','Continue on WhatsApp with reference');
  reset.textContent=t('بدء طلب آخر','Start another request');
  if(state==='pending')status.textContent=t('جارٍ التسجيل…','Recording…');
  else if(state==='saved')status.textContent=t('تم تسجيل طلبك. رقم المتابعة: ','Request recorded. Reference: ')+last.reference;
  else if(state==='consent')status.textContent=t('وافق على حفظ الطلب أولًا، أو استخدم واتساب مباشرة.','Review consent first, or use WhatsApp directly.');
  else if(state==='changed')status.textContent=t('تعذر استخدام المفتاح السابق. ابدأ طلبًا آخر إذا كنت تقصد طلبًا جديدًا.','The previous key conflicts. Start another request only if this is a new enquiry.');
  else if(state==='error')status.textContent=t('لم يتم تأكيد التسجيل. أعد المحاولة بنفس البيانات أو استخدم واتساب.','Recording was not confirmed. Retry the same details or use WhatsApp.');
  else status.textContent='';
 }
 function clearResult(){if(busy){editedWhileBusy=true;return;}if(attempt){state='changed';reset.hidden=false;follow.hidden=true;save.disabled=true;present();return;}last=null;state='';follow.hidden=true;present();}
 form.addEventListener('input',clearResult);intent.addEventListener('change',clearResult);document.addEventListener('languagechange',present);
 reset.addEventListener('click',()=>{if(busy)return;client.reset();attempt=null;last=null;save.disabled=false;reset.hidden=true;clearResult();});
 save.addEventListener('click',async()=>{
  if(busy||last||state==='changed'||intent.selectedIndex!==0||!form.reportValidity())return;
  if(!check.checked){state='consent';present();check.focus();return;}
  if(!attempt){const selected=type.selectedOptions[0];attempt={brief:collectBrief(),category:selected?.dataset.key||'other',sourcePath:location.pathname};}
  const {brief,category,sourcePath}=attempt;
  busy=true;editedWhileBusy=false;save.disabled=true;state='pending';follow.hidden=true;present();
  try{
   const result=await client.submit(brief,{category,intent:'price',sourcePath,consent:true});
   if(intent.selectedIndex!==0||editedWhileBusy){last=result;state='saved';reset.hidden=false;return;}
   last=result;state='saved';follow.href=buildWhatsAppLink(brief,result.reference);follow.hidden=false;reset.hidden=false;
  }catch(err){state=err?.message==='request_changed'?'changed':'error';reset.hidden=false;if(editedWhileBusy)state='changed';}
  finally{busy=false;save.disabled=!!last||state==='changed';present();}
 });
 present();
}
