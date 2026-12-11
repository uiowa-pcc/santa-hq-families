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
    if(ctx.measureText(line).width>width){
     const pieces=Array.from(line);line='';
     for(const char of pieces){
      if(line&&ctx.measureText(line+char).width>width){result.push(line);line=''}
      line+=char;
     }
    }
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
 const pageWidth=918,pageHeight=1188,scale=2;
 const colors={paper:'#fffaf3',rose:'#982647',pink:'#f6d5df',pine:'#245648',ink:'#342d31',mint:'#e1eee4'};
 const longDate=new Intl.DateTimeFormat('en-US',{month:'long',day:'numeric',year:'numeric'});
 function dateText(day){return longDate.format(new Date(day+'T12:00:00'))}
 function loadImage(url){
  const image=new Image();image.src=url;return image.decode().then(()=>image);
 }
 async function pageImage(blob){
  const url=URL.createObjectURL(blob);
  try{return await loadImage(url)}finally{URL.revokeObjectURL(url)}
 }
 function contain(ctx,image,x,y,w,h){
  const scale=Math.min(w/image.width,h/image.height),width=image.width*scale,height=image.height*scale;
  ctx.drawImage(image,x+(w-width)/2,y+(h-height)/2,width,height);
 }
 function wordsHeight(ctx,row,width,compact,shared=false){
  const meta=shared?'':[dateText(row.date),row.source].filter(Boolean).join(' · ');
  ctx.font=compact?'bold 22px Georgia':'bold 30px Georgia';
  const titles=shared?0:lines(ctx,row.prompt||'Christmas memory',width).length*(compact?25:33);
  ctx.font=compact?'17px system-ui':'21px system-ui';
  return titles+(lines(ctx,row.note,width).length+(shared?0:lines(ctx,meta,width).length))*(compact?20:26)+16;
 }
 const activityKey=row=>JSON.stringify([row.date,row.source,row.seriesKey||'',row.entryId||'',row.prompt||'']);
 function layout(ctx,rows,source){
  const pages=[],activities=new Map();
  for(const row of rows){
   const key=activityKey(row);
   if(!activities.has(key))activities.set(key,[]);
   activities.get(key).push(row);
  }
  let group=[];
  function flush(){if(group.length)pages.push(group);group=[]}
  for(const activity of activities.values()){
   const shared=activity.length>1;
   const nearbyNote=group.length===1&&activity.length===2&&!source(group[0])&&wordsHeight(ctx,group[0],732,false)<108;
   if(shared&&!nearbyNote)flush();
   for(const row of activity){
    if((row.note||'').length>265||wordsHeight(ctx,row,340,true,shared)>301){flush();pages.push([row]);continue}
    if(group.length===4||(group.length>=2&&row.date!==group.at(-1).date&&
        (group.length===3||group.some(item=>item.date!==group[0].date))))flush();
    group.push(row);
   }
   if(shared)flush();
  }
  flush();return pages;
 }
 function boxes(ctx,group,images){
  const allWide=images.every(image=>image&&image.width>=1.28*image.height);
  if(images.length===1)return [[78,172,762,888]];
  if(images.length===2)return allWide?[[78,163,762,428],[78,610,762,428]]:[[78,173,370,852],[470,173,370,852]];
  if(images.length===3){
   if(!images[0]&&wordsHeight(ctx,group[0],732,false)<108)return [[78,163,762,160],[78,343,370,690],[470,343,370,690]];
   if(images[0]&&images[0].width<images[0].height&&images[2]?.width>=images[2]?.height){
    return [[78,163,370,425],[470,163,370,425],[78,608,762,425]];
   }
   return [[78,163,762,425],[78,608,370,425],[470,608,370,425]];
  }
  return [[78,163,370,425],[470,163,370,425],[78,608,370,425],[470,608,370,425]];
 }
 async function renderBook(rows,year,family,source,canExport){
  const pages=[];
  const canvas=document.createElement('canvas');canvas.width=pageWidth*scale;canvas.height=pageHeight*scale;
  const ctx=canvas.getContext('2d',{alpha:false});ctx.scale(scale,scale);
  const [landscape,candy]=await Promise.all(['snowy-north-pole-landscape','peppermint-and-candy-canes'].map(asset=>
   loadImage('./peppermint-art/'+asset+'.webp').catch(()=>null)));
  const head=(font,fill,align='left')=>{ctx.font=font;ctx.fillStyle=fill;ctx.textAlign=align};
  const blank=()=>{
   ctx.fillStyle=colors.paper;ctx.fillRect(0,0,pageWidth,pageHeight);
   ctx.strokeStyle=colors.pink;ctx.lineWidth=2;ctx.strokeRect(49,49,820,1090);
   for(let x=65;x<850;x+=18){
    ctx.fillStyle=(x%36===11)?colors.rose:'#e798ac';
    ctx.beginPath();ctx.moveTo(x,50);ctx.lineTo(x+8,50);ctx.lineTo(x+16,61);ctx.lineTo(x+8,61);ctx.fill();
   }
  };
  const page=async description=>{
   if(!canExport())throw Error('Unlock your album to open your book.');
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.92));
   if(!blob)throw Error('The book could not be created. Try again.');
   pages.push({blob,description});
  };
  blank();
  ctx.fillStyle=colors.pink;ctx.fillRect(70,88,778,630);
  ctx.fillStyle=colors.paper;ctx.fillRect(87,105,744,596);
  if(landscape)contain(ctx,landscape,99,119,720,612);
  head('bold 26px Georgia',colors.pine,'center');ctx.fillText('A FAMILY KEEPSAKE  ·  '+year,459,772);
  head('bold 76px Georgia',colors.rose,'center');ctx.fillText('Christmas',459,870);ctx.fillText('Memory Book',459,948);
  head('34px Georgia',colors.pine,'center');text(ctx,family||'Our family Christmas',459,1018,610,38);
  if(candy)contain(ctx,candy,92,1008,170,111);
  await page(year+' Christmas Memory Book. '+(family||'Our family Christmas'));
  for(const group of layout(ctx,rows,source)){
   if(!canExport())throw Error('Unlock your album to open your book.');
   const images=await Promise.all((await photos(group,source)).map(file=>file?pageImage(file):null));
   blank();
   const first=group[0],last=group.at(-1);
   const shareFrom=group.length===3&&!images[0]?1:0;
   const activity=group[shareFrom],shared=group.length-shareFrom>1&&group.slice(shareFrom).every(row=>activityKey(row)===activityKey(activity));
   head('bold 39px Georgia',colors.rose);
   ctx.fillText(first.date===last.date?dateText(first.date):dateText(first.date)+' – '+dateText(last.date),78,117,762);
   head('20px system-ui',colors.pine);
   ctx.fillText(shared?[shareFrom?dateText(activity.date):'',activity.prompt||activity.source||'Christmas memories'].filter(Boolean).join(' · '):group.every(row=>row.source===first.source)?first.source||'Christmas memories':'Christmas memories',78,145,760);
   for(const [i,[x,y,w,h]] of boxes(ctx,group,images).entries()){
    const row=group[i],image=images[i],pad=15,inner=w-2*pad;
    const compact=w<400;
    ctx.fillStyle=i%2?colors.mint:'#f9e6e9';ctx.fillRect(x,y,w,h);
    const titleLine=compact?25:33,captionLine=compact?20:26;
    const sharedCard=shared&&i>=shareFrom;
    const wordingHeight=wordsHeight(ctx,row,inner,compact,sharedCard);
    const imageHeight=image?Math.max(45,h-3*pad-wordingHeight):0;
    if(image)contain(ctx,image,x+pad,y+pad,inner,imageHeight);
    let baseline=y+pad+imageHeight+(image?pad:0);
    if(sharedCard)baseline+=captionLine;
    else{
     head(compact?'bold 22px Georgia':'bold 30px Georgia',colors.rose);
     baseline=text(ctx,row.prompt||'Christmas memory',x+pad,baseline+titleLine,inner,titleLine)+3;
     head(compact?'17px system-ui':'21px system-ui',colors.pine);
     baseline=text(ctx,[dateText(row.date),row.source].filter(Boolean).join(' · '),x+pad,baseline,inner,captionLine)+5;
    }
    head(compact?'17px system-ui':'21px system-ui',colors.ink);
    text(ctx,row.note,x+pad,baseline,inner,captionLine);
   }
   head('22px Georgia',colors.rose,'center');ctx.fillText('✦   '+pages.length+'   ✦',459,1103);
   const description=shared?[...(shareFrom?[dateText(first.date),first.source,first.prompt,first.note]:[]),dateText(activity.date),activity.source,activity.prompt,...group.slice(shareFrom).map(row=>row.note)]:
    group.map(row=>[dateText(row.date),row.source,row.prompt,row.note].filter(Boolean).join('. '));
   await page(description.filter(Boolean).join(' • '));
  }
  return pages;
 }
 async function book(pages,year,canExport){
  const bytes=await Promise.all(pages.map(async page=>new Uint8Array(await page.blob.arrayBuffer())));
  if(canExport())save(pdf(bytes),'Christmas-Memory-Book-'+year+'.pdf');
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
   object(n+2,'<< /Type /XObject /Subtype /Image /Width '+pageWidth*scale+' /Height '+pageHeight*scale+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+bytes.length+' >>',bytes);
  }
  const xref=length;
  append('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(n=>String(n).padStart(10,'0')+' 00000 n \n').join(''));
  append('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF');
  return new Blob(chunks,{type:'application/pdf'});
 }
 window.SantaMemoryExports={book,renderBook,archive};
})();
