(() => {
 const utf8=new TextEncoder();
 function save(blob,name){
  const href=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=href;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(href),30000);
 }
 async function photos(rows,source){
  const files=[];
  // Private requests stay on this origin. Failing a download leaves the whole export retryable.
  for(const row of rows){
   const url=source(row);
   if(!url){files.push(null);continue}
   const response=await fetch(url,{credentials:'same-origin',cache:'no-store'});
   if(!response.ok)throw Error('A photo could not be opened. Unlock your album and try again.');
   files.push(await response.blob());
  }
  return files;
 }
 function zip(files){
  const local=[],central=[];
  let offset=0,centralSize=0;
  for(const [name,data] of files){
   const label=utf8.encode(name);
   let crc=0xffffffff;
   for(const byte of data){
    crc^=byte;
    for(let bit=0;bit<8;bit++)crc=(crc>>>1)^((crc&1)?0xedb88320:0);
   }
   crc^=0xffffffff;
   const header=new Uint8Array(30),entry=new Uint8Array(46),h=new DataView(header.buffer),e=new DataView(entry.buffer);
   h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);
   h.setUint32(14,crc,true);h.setUint32(18,data.length,true);h.setUint32(22,data.length,true);h.setUint16(26,label.length,true);
   e.setUint32(0,0x02014b50,true);e.setUint16(4,20,true);entry.set(header.subarray(4,30),6);e.setUint32(42,offset,true);
   local.push(header,label,data);central.push(entry,label);
   offset+=header.length+label.length+data.length;centralSize+=entry.length+label.length;
  }
  const end=new Uint8Array(22),view=new DataView(end.buffer);
  view.setUint32(0,0x06054b50,true);view.setUint16(8,files.length,true);view.setUint16(10,files.length,true);
  view.setUint32(12,centralSize,true);view.setUint32(16,offset,true);
  return new Blob([...local,...central,end],{type:'application/zip'});
 }
 async function archive(rows,year,source,canExport){
  const pictures=await photos(rows,source);
  const notes=[],files=[];
  for(const [i,row] of rows.entries()){
   const file=pictures[i];
   const ext=file?.type==='image/png'?'png':file?.type==='image/webp'?'webp':'jpg';
   const name=file?row.date+'-'+String(i+1).padStart(3,'0')+'.'+ext:'';
   if(file)files.push([name,new Uint8Array(await file.arrayBuffer())]);
   notes.push([row.date,row.source,row.prompt,row.note,name].filter(Boolean).join('\n'));
  }
  files.unshift(['Captions.txt',utf8.encode('Christmas Memories · '+year+'\n\n'+notes.join('\n\n'))]);
  if(canExport())save(zip(files),'Christmas-Memories-'+year+'.zip');
 }
 function lines(ctx,text,width){
  const result=[];
  for(const paragraph of String(text||'').split('\n')){
   let line='';
   for(const word of paragraph.split(/\s+/)){
    const next=line?line+' '+word:word;
    if(line&&ctx.measureText(next).width>width){result.push(line);line=word}
    else line=next;
   }
   result.push(line);
  }
  return result;
 }
 function text(ctx,value,x,y,width,lineHeight){
  for(const line of lines(ctx,value,width)){
   ctx.fillText(line,x,y,width);y+=lineHeight;
  }
  return y;
 }
 async function book(rows,year,family,source,canExport){
  const pictures=await photos(rows,source),pages=[];
  const canvas=document.createElement('canvas');canvas.width=918;canvas.height=1188;
  const ctx=canvas.getContext('2d');
  const blank=()=>{
   ctx.fillStyle='#fffdf9';ctx.fillRect(0,0,918,1188);
   ctx.strokeStyle='#b8315b';ctx.lineWidth=5;ctx.strokeRect(39,39,840,1110);
   ctx.strokeStyle='#eac0ca';ctx.lineWidth=2;ctx.strokeRect(49,49,820,1090);
  };
  const page=async()=>pages.push(new Uint8Array(await (await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.84))).arrayBuffer()));
  async function draw(file,x,y,maxW,maxH){
   const url=URL.createObjectURL(file);
   try{
    const image=new Image();image.src=url;await image.decode();
    const ratio=Math.min(maxW/image.width,maxH/image.height);
    const w=image.width*ratio,h=image.height*ratio;
    ctx.drawImage(image,x+(maxW-w)/2,y,w,h);return h;
   }finally{URL.revokeObjectURL(url)}
  }
  blank();ctx.fillStyle='#184c40';ctx.textAlign='center';ctx.font='27px system-ui';
  ctx.fillText('S A N T A   H Q',459,220);
  ctx.fillStyle='#982345';ctx.font='bold 65px Georgia';ctx.fillText('Christmas',459,355);ctx.fillText('Memory Book',459,432);
  ctx.font='39px Georgia';ctx.fillText(year,459,560);
  ctx.fillStyle='#184c40';ctx.font='30px system-ui';text(ctx,family||'Our family Christmas',459,652,740,42);
  ctx.fillStyle='#982345';ctx.font='53px Georgia';ctx.fillText('✦  ❦  ✦',459,805);
  await page();
  for(const [i,row] of rows.entries()){
   if(!canExport())return;
   blank();ctx.textAlign='left';ctx.fillStyle='#184c40';ctx.font='24px system-ui';
   text(ctx,[row.date,row.source].filter(Boolean).join(' · '),84,112,750,32);
   ctx.fillStyle='#982345';ctx.font='bold 40px Georgia';
   let y=text(ctx,row.prompt||'Christmas memory',84,180,750,48)+20;
   if(pictures[i])y+=await draw(pictures[i],84,y,750,500)+35;
   ctx.fillStyle='#283d34';ctx.font='25px system-ui';text(ctx,row.note,84,y,750,33);
   ctx.fillStyle='#982345';ctx.textAlign='center';ctx.fillText(String(i+1),459,1100);
   await page();
  }
  if(canExport())save(pdf(pages),'Christmas-Memory-Book-'+year+'.pdf');
 }
 function pdf(images){
  const chunks=[],offsets=[0];let length=0;
  const append=data=>{const bytes=typeof data==='string'?utf8.encode(data):data;chunks.push(bytes);length+=bytes.length;};
  const object=(id,content,stream)=>{
   offsets[id]=length;append(id+' 0 obj\n'+content);
   if(stream){append('\nstream\n');append(stream);append('\nendstream');}
   append('\nendobj\n');
  };
  append('%PDF-1.4\n');
  object(1,'<< /Type /Catalog /Pages 2 0 R >>');
  object(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
  for(const [i,bytes] of images.entries()){
   const n=3+i*3;
   object(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /XObject << /Photo '+(n+2)+' 0 R >> >> /Contents '+(n+1)+' 0 R >>');
   const paint=utf8.encode('q 612 0 0 792 0 0 cm /Photo Do Q');
   object(n+1,'<< /Length '+paint.length+' >>',paint);
   object(n+2,'<< /Type /XObject /Subtype /Image /Width 918 /Height 1188 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>',bytes);
  }
  const xref=length;
  append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join(''));
  append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF');
  return new Blob(chunks,{type:'application/pdf'});
 }
 window.SantaMemoryExports={book,archive};
})();
