// One opaque, Letter-sized image per page. No modal, app CSS or remote image in the print document.
window.HuntWorksheet=(()=>{
 const W=612,H=792,scale=3;
 function pdf(images){
  const offsets=[0],parts=[];let bytes=0;
  const put=v=>{const b=typeof v==='string'?new TextEncoder().encode(v):v;bytes+=b.length;parts.push(b)};
  function obj(id,body,data){
   offsets[id]=bytes;put(id+' 0 obj\n<<'+body);
   if(data){put(' /Length '+data.length+'>>\nstream\n');put(data);put('\nendstream')}
   else put('>>');
   put('\nendobj\n');
  }
  put('%PDF-1.4\n%âãÏÓ\n');
  obj(1,' /Type /Catalog /Pages 2 0 R');
  obj(2,' /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+3*i)+' 0 R').join(' ')+']');
  images.forEach((url,i)=>{
   const n=3+i*3;
   obj(n,' /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Sheet '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R');
   obj(n+1,' /Type /XObject /Subtype /Image /Width '+W*scale+' /Height '+H*scale+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode',Uint8Array.from(atob(url.split(',')[1]),c=>c.charCodeAt(0)));
   obj(n+2,'','q 612 0 0 792 0 0 cm /Sheet Do Q');
  });
  const start=bytes;put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
  offsets.slice(1).forEach(n=>put(String(n).padStart(10,'0')+' 00000 n \n'));
  put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
  return new Blob(parts,{type:'application/pdf'});
 }
 function draw(canvas,group,index,total,ink){
  const g=canvas.getContext('2d',{alpha:false});
  g.setTransform(scale,0,0,scale,0,0);
  g.fillStyle='#fff';g.fillRect(0,0,W,H);
  const pine=ink?'#202020':'#134d40',red=ink?'#414141':'#af2144',line=ink?'#bbb':'#e9c8c8';
  const font=(size,weight=700)=>g.font=weight+' '+size+'px "Outfit", Arial, sans-serif';
  function label(text,x,y,size,color,width){
   font(size);g.textAlign='center';g.fillStyle=color;g.fillText(text,x,y,width);
  }
  function ring(x,y,r,col,width=1.4){
   g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.strokeStyle=col;g.lineWidth=width;g.stroke();
  }
  for(let x=35;x<571;x+=12){g.strokeStyle=ink?'#999':x%24===11?red:'#eeadb6';g.lineWidth=ink?1:3;g.beginPath();g.moveTo(x,37);g.lineTo(x+5,31);g.stroke()}
  label(group.title,306,68,25,red,532);
  label(group.subtitle,306,89,14,pine,531);
  label(group.info,306,107,11,pine,528);
  const count=group.tiles.length,cols=count===1?1:count<=6?2:count<=15?3:4,rows=Math.ceil(count/cols);
  const w=548/cols,h=620/rows,size=count<=6?17:count<=12?14:12;
  group.tiles.forEach(({name,category,image,checked,sprite},i)=>{
   const last=Math.min(cols,count-Math.floor(i/cols)*cols);
   const x=32+(i%cols+(cols-last)/2)*w,y=120+Math.floor(i/cols)*h,c=x+w/2;
   g.strokeStyle=line;g.lineWidth=.85;g.beginPath();g.roundRect(x+3,y+3,w-6,h-6,9);g.stroke();
   const r=count<=6?14:10;
   ring(x+w-r-10,y+r+10,r,pine);
   if(checked)label('✓',x+w-r-10,y+r+15,14,pine,r*1.6);
   font(size);let lines=[''];
   for(const word of name.split(/\s+/)){
    const next=(lines.at(-1)+' '+word).trim();
    if(lines.at(-1)&&g.measureText(next).width>w-17)lines.push(word);else lines[lines.length-1]=next;
   }
   if(lines.length>2)lines=[lines[0],lines.slice(1).join(' ')];
   const base=y+h-(category?23:13),top=base-(lines.length-1)*(size+1);
   lines.forEach((s,j)=>label(s,c,top+j*(size+1),size,pine,w-16));
   if(category)label(category,c,y+h-10,count<=6?11:9,red,w-17);
   const iw=image.naturalWidth/(sprite?4:1),ih=image.naturalHeight/(sprite?4:1);
   const a=top-size-10-y-7,b=w-2*r-24,f=Math.min(b/iw,a/ih),dx=x+9+(b-iw*f)/2,dy=y+7+(a-ih*f)/2;
   g.drawImage(image,(sprite?.[0]||0)*iw,(sprite?.[1]||0)*ih,iw,ih,dx,dy,iw*f,ih*f);
  });
  label('Santa HQ   •   Lights & Hunts     /     '+(index+1)+' of '+total,306,757,10,pine,530);
  if(ink){
   const pixels=g.getImageData(0,0,canvas.width,canvas.height),p=pixels.data;
   for(let i=0;i<p.length;i+=4){const v=.299*p[i]+.587*p[i+1]+.114*p[i+2];p[i]=p[i+1]=p[i+2]=v+(255-v)*.11}
   g.putImageData(pixels,0,0);
  }
  return canvas.toDataURL('image/jpeg',.94);
 }
 function controller(print,save,share,status){
  let version=0,frame,file,download;
  const filename='Santa-HQ-Lights-Hunt.pdf';
  function clear(){
   version++;print.disabled=save.disabled=share.disabled=true;frame?.remove();frame=null;file=null;
   if(download)URL.revokeObjectURL(download);download=null;
  }
  function saveFile(){
   if(!file)return;
   const a=document.createElement('a');a.download=filename;
   a.href=download??=URL.createObjectURL(file);document.body.append(a);a.click();a.remove();
  }
  save.onclick=saveFile;
  share.onclick=async()=>{
   if(!file)return;
   const current=version,data={files:[file]};
   try{
    if(typeof navigator.share==='function'&&navigator.canShare?.(data)){
     share.disabled=true;
     await navigator.share(data);
     return;
    }
    saveFile();
    status.textContent='Open the saved PDF to share it.';
   }catch(error){
    if(current===version&&error?.name!=='AbortError'){
     status.textContent='Use Save PDF, then open the file to share it.';
    }
   }finally{
    if(current===version)share.disabled=false;
   }
  };
  print.onclick=()=>{if(frame&&file){frame.contentWindow.focus();frame.contentWindow.print()}};
  async function prepare(groups,ink,preview){
   clear();const current=version;
   if(!groups.length)return;
   const message=status.textContent;
   status.textContent=message+' · Preparing pictures…';
   try{
    await document.fonts.ready;
    const urls=[],canvas=document.createElement('canvas');canvas.width=W*scale;canvas.height=H*scale;
    try{
     for(const [i,group] of groups.entries()){
      await Promise.all(group.tiles.map(async t=>{
       await t.image.decode();if(!t.image.naturalWidth)throw Error('Picture unavailable');
      }));
      if(current!==version)return;
      const url=draw(canvas,group,i,groups.length,ink);
      if(!url.startsWith('data:image/jpeg'))throw Error('Sheet unavailable');
      urls.push(url);await new Promise(r=>setTimeout(r,0));
     }
    }finally{canvas.width=canvas.height=1}
    if(current!==version)return;
    file=new File([pdf(urls)],filename,{type:'application/pdf'});
    preview?.(urls);save.disabled=share.disabled=false;
    const f=document.createElement('iframe');frame=f;f.title='Printable Christmas clues';f.setAttribute('aria-hidden','true');f.tabIndex=-1;
    f.style.cssText='position:fixed;left:-10000px;top:0;width:816px;height:1056px;border:none;pointer-events:none';
    document.body.append(f);
    const doc=f.contentDocument;doc.title='Christmas Lights Hunt';
    const style=doc.createElement('style');
    style.textContent='@page{size:letter portrait;margin:0}html,body{margin:0;padding:0;background:white;color-scheme:light}img{display:block;width:100%;height:auto;break-inside:avoid;page-break-inside:avoid}img+img{break-before:page;page-break-before:always}';
    doc.head.append(style);
    await Promise.all(urls.map(async(url,i)=>{
     const img=doc.createElement('img');img.src=url;img.alt='Worksheet '+(i+1);doc.body.append(img);await img.decode();
    }));
    if(current!==version)return;
    status.textContent=message;print.disabled=false;
   }catch{
    if(current!==version)return;
    if(file){
     frame?.remove();frame=null;
     status.textContent='Share or save the PDF to print it from another app.';
    }else{
     clear();status.textContent='A picture could not load. Reconnect and reopen the worksheet.';
    }
   }
  }
  return {clear,prepare};
 }
 return {controller};
})();
