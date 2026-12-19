/* A local draft composer. There is no form endpoint or network request. */
(() => {
  'use strict';
  const app=window.RadioPost;
  if (!app) return;

  const get=id=>document.getElementById(id);
  const composer=get('composer');
  const result=get('result');
  const picker=get('reference');
  const fields=['person','email','message','timing'].map(get);
  const preview=get('preview');
  const error=get('detail-error');
  const notice=result.querySelector('.copy-status');
  const tempKey=app.base+'draft';
  const storageNote=document.querySelector('.draft-action p');
  const unavailable=()=>{storageNote.textContent='You can copy this draft before leaving. Nothing is sent.';};

  let ref=app.choice;
  let version=0;
  function imageFor(project) {
    const box=document.querySelector('.thumbnail');
    const token=++version;
    if (!project) {
      box.hidden=true;
      return;
    }
    const next=new Image(900,640);
    next.id='thumbnail';
    next.alt='';
    next.src='assets/art/'+project.slug+'-small.webp';
    const ready=()=>{
      if (token!==version) return;
      get('thumbnail').replaceWith(next);
      box.hidden=false;
    };
    const fail=()=>{if (token===version) box.hidden=true;};
    if (next.decode) next.decode().then(ready,fail);
    else {next.onload=ready;next.onerror=fail;}
  }
  function reference() {
    const project=app.find(ref?.project);
    picker.value=project?.slug || '';
    const detail=document.querySelector('.ref-detail');
    detail.hidden=!project;
    if (project) {
      detail.querySelector('span').textContent=(ref.mix==='before'?'Before':'After')+' mix'+(ref.at?' at '+app.time(ref.at):'');
      get('review').setAttribute('href',project.slug+'.html'+app.query(ref,false));
    }
    imageFor(project);
  }

  function choose() {
    ref=app.remember({project:picker.value});
    reference();
    try { history.replaceState(null,'','enquire.html'+(ref ? app.query(ref) : '?project=none')); }
    catch { /* File URLs may not support replaceState. */ }
  }
  picker.addEventListener('change',choose);
  const values=()=>Object.fromEntries(fields.map(field=>[field.id,field.value]));
  function store() {
    try {sessionStorage.setItem(tempKey,JSON.stringify(values()));}
    catch {unavailable();}
  }
  try {
    const previous=JSON.parse(sessionStorage.getItem(tempKey));
    for (const field of fields) {
      const value=previous?.[field.id];
      if (typeof value==='string') field.value=value.slice(0,field.maxLength);
    }
  } catch {unavailable();}
  fields.forEach(field=>field.addEventListener('input',()=>{
    if (field===get('message')) {
      error.textContent='';
      field.removeAttribute('aria-invalid');
    }
    store();
  }));

  get('prepare').addEventListener('click',()=>{
    const email=get('email');
    if (!email.reportValidity()) return;
    const {person,message,timing}=values();
    if (!message.trim()) {
      error.textContent='Add a short description of your project.';
      get('message').setAttribute('aria-invalid','true');
      get('message').focus();
      return;
    }
    store();
    const lines=['Hi Kit,','',message.trim()];
    if (ref) {
      const project=app.find(ref.project);
      const at=ref.at?' at '+app.time(ref.at):'';
      lines.push('','My sound reference is '+project.name+' ('+ref.mix+' mix'+at+').');
    }
    if (timing.trim()) lines.push('','Preferred timing',timing.trim());
    if (email.value.trim()) lines.push('','You can reach me at '+email.value.trim()+'.');
    if (person.trim()) lines.push('','Thanks,',person.trim());
    preview.value=lines.join('\n');
    composer.hidden=true;
    result.hidden=false;
    get('draft-title').focus();
  });
  get('edit').addEventListener('click',()=>{
    result.hidden=true;
    composer.hidden=false;
    notice.textContent='';
    get('message').focus();
  });
  get('copy').addEventListener('click',async()=>{
    notice.textContent='';
    try {
      await navigator.clipboard.writeText(preview.value);
      notice.textContent='Draft copied to the clipboard.';
    } catch {
      preview.focus();
      preview.select();
      preview.setSelectionRange(0,preview.value.length);
      notice.textContent='The draft is selected. Use your device’s Copy command.';
    }
  });
  reference();
  composer.hidden=false;
  window.addEventListener('pageshow',event=>{
    if (event.persisted) {
      app.remember(ref);
      reference();
    }
  });
})();
