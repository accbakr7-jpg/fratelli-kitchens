"use strict";
(()=>{
 const code=location.hash.match(/^#photo-(\d\d)$/)?.[1];
 if(!code||+code<1||+code>53||[5,17,47].includes(+code))return;
 const notes=document.getElementById("project-details");
 const line="UPVC-"+code+" · https://mmfratelli.com/upvc/#UPVC-"+code;
 if(!notes.value.includes(line))notes.value=[notes.value,line].filter(Boolean).join("\n");
 const intent=document.getElementById("intent");intent.selectedIndex=1;intent.dispatchEvent(new Event("change"));
 const link=document.createElement("a");link.href="upvc/#UPVC-"+code;
 const img=document.createElement("img");img.src="upvc/"+code+".webp";img.width=94;img.alt="UPVC-"+code;
 link.append(img);notes.parentElement.before(link);
 document.getElementById("quote").scrollIntoView()
})();
