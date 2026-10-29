const fs=require('fs'),path=require('path'),crypto=require('crypto');
const sharp=require(path.resolve(path.dirname(process.execPath),'../node_modules/sharp'));
(async()=>{
 const root=path.resolve(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(__dirname,'maps-v367/manifest.json'),'utf8')),inputs=[],[ox,oy,size]=manifest.thienTam.crop;
 for(const item of manifest.thienTam.tiles){const key=item.url.match(/(\d+)-(\d+)\.jpg$/),x=+key[1],y=+key[2],file=process.argv[2]?path.join(path.resolve(process.argv[2]),'map-source-img_jxweb-world-v1_42_'+x+'-'+y+'.jpg'):null;let bytes;
  if(file&&fs.existsSync(file))bytes=fs.readFileSync(file);else{const response=await fetch(item.url);if(!response.ok)throw Error(item.url+' HTTP '+response.status);bytes=Buffer.from(await response.arrayBuffer())}
  if(crypto.createHash('sha256').update(bytes).digest('hex')!==item.sha256)throw Error('Original tile changed: '+item.url);
  const x0=Math.max(ox,x*4096),y0=Math.max(oy,y*4096),x1=Math.min(ox+size,(x+1)*4096),y1=Math.min(oy+size,(y+1)*4096);inputs.push({input:await sharp(bytes).extract({left:x0-x*4096,top:y0-y*4096,width:x1-x0,height:y1-y0}).png().toBuffer(),left:x0-ox,top:y0-oy});
 }
 await sharp({create:{width:size,height:size,channels:3,background:'#000'}}).composite(inputs).jpeg({quality:92,chromaSubsampling:'4:4:4'}).toFile(path.join(root,'img/z/42.jpg'));
 await sharp(path.join(root,'img/z/42.jpg')).resize(768,768).webp({quality:65,effort:4}).toFile(path.join(root,'img/map-preview-v325/42.webp'));
 console.log('Imported original cave background at [2560,1024], 3584x3584, without scaling');
})().catch(e=>{console.error(e);process.exitCode=1});
