/* Complete mounted cloak composites and align the rider to scaled special mounts. */
function vliMountedRiderOffset308(config,scale){
 if(!config?.ride)return 0;
 const factor=config.rows?.horse===31?.8:config.rows?.horse===32?.75:1;
 return (nm.foot[1]-90)*(1-factor)*scale;
}
function vliMountedLayers308(config,layers,dir,dying){
 if(!config?.ride||dying)return layers;
 const cloak=layers.find(layer=>layer[2]==='肩膀'),body=layers.find(layer=>layer[2]==='躯体');
 if(!cloak||!body)return layers;
 const direction=((dir%8)+8)%8;if(direction===0)return layers;
 // A body lining beneath the cape closes gaps left by interleaved mount/arm layers.
 if(direction>=3&&direction<=5){
  const head=layers.filter(layer=>layer[2]==='头部'||layer[2]==='发型');
  const rest=layers.filter(layer=>layer!==cloak&&!head.includes(layer));
  return [...rest,body,cloak,...head];
 }
 const index=layers.indexOf(cloak),result=layers.slice();result.splice(index,0,body);return result;
}
window.VLI_MOUNTED_CLOAK308={riderOffset:vliMountedRiderOffset308,layers:vliMountedLayers308};
