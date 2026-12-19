(() => {
  'use strict';
  const P=window.Passage;
  const {$,store,h,put,icon,clock,countText,webvtt,fileStem,slug}=P;
  const field=$('#filename'),numbers=$('#numbers'),download=$('#download'),copy=$('#copy-file');
  const code=$('#code'),error=$('#name-error'),notice=$('#file-notice'),issues=$('#issues');
  const tip='The file contains caption text and timing only.';
  let p,raw='',key,blocked;
  function updateName() {
    const text=field.value;
    const stem=fileStem(text);
    const clean=text.trim().replace(/(?:\.vtt)+$/i,'').trim();
    error.textContent=!stem?'Enter a file name.':stem!==clean?'Use a name without reserved characters. Try “'+stem+'”.':'';
    field.setAttribute('aria-invalid',!!error.textContent);
    download.disabled=blocked||!!error.textContent;
    download.title=download.disabled?'':'Download '+stem+'.vtt';
    notice.classList.remove('confirmed');
    notice.textContent=tip;
    if(!download.disabled)store.write(key,{name:stem===slug(p.title)?null:stem,numbered:numbers.checked});
  }
  function render() {
    if(blocked)return;
    raw=webvtt(p,numbers.checked);
    const size=new Blob([raw]).size;
    $('#size').textContent=size.toLocaleString('en-US')+' bytes';
    // Keep actual line breaks and escaping selectable in the preview.
    const prev=code.scrollTop;
    const blocks=raw.slice(0,-2).split('\n\n');
    const lines=blocks.map((block,i)=>{
      if(!i)return '<b>'+h(block)+'</b>';
      const parts=block.split('\n'),idx=numbers.checked?'<span class="cue-number">'+parts.shift()+'</span>\n':'';
      return idx+'<span class="vtt-time">'+h(parts.shift())+'</span>\n'+h(parts.join('\n'));
    });
    put(code,lines.join('\n\n')+'\n\n');
    code.scrollTop=prev;
    updateName();
  }
  function load() {
    p=store.current;key='export:'+p.id;
    document.title='Export '+p.title+' · Passage';
    $('#file-title').textContent=p.title;
    put($('#file-art'),P.drawing(p));
    put($('#file-facts'),P.meta([clock(p.duration),countText(p.cues.length)]));
    const settings=store.read(key,{});
    field.value=settings.name||slug(p.title);
    numbers.checked=!!settings.numbered;
    const problems=P.check(p);
    blocked=problems.length>0;
    issues.hidden=!blocked;
    $('#options').hidden=blocked;
    copy.disabled=blocked;
    if(blocked) {
      download.disabled=true;
      raw='';
      const issue=problems[0];
      put(issues,icon('alert',18)+'<div><strong>Check caption '+(issue.index+1)+'</strong><p>'+h(issue.message)+'</p><a href="'+store.url('editor')+'">Fix in editor</a></div>');
      code.textContent='A preview will appear here when every caption has text and a valid time.';
    } else render();
  }
  field.oninput=updateName;
  field.onblur=()=>{if(!error.textContent)field.value=fileStem(field.value);};
  field.onkeydown=e=>{if(e.key==='Enter')download.click();};
  numbers.onchange=render;
  copy.onclick=()=>{if(!blocked)P.copy(raw,copy,'VTT');};
  download.onclick=()=>{
    if(blocked || error.textContent || !raw)return;
    const name=fileStem(field.value)+'.vtt';
    const blob=new Blob([raw],{type:'text/vtt;charset=utf-8'});
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');
    link.href=url;link.download=name;link.hidden=true;document.body.append(link);
    link.click();link.remove();
    // Delay revocation until the browser has taken ownership of the download.
    setTimeout(()=>URL.revokeObjectURL(url),30000);
    notice.classList.add('confirmed');
    put(notice,icon('check',17)+'<span>Download requested for <strong>'+h(name)+'</strong></span>');
  };
  document.addEventListener('passage-restore',load);
  load();
})();
