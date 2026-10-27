/* Complete mounted cloak composites and align the rider to scaled special mounts. */
function vliMountedRiderOffset308(config,scale){
 if(!config?.ride)return 0;
 const factor=config.rows?.horse===31?.8:config.rows?.horse===32?.75:1;
 return (nm.foot[1]-90)*(1-factor)*scale;
}
// Native mounted sheets retain all eight source directions; legacy JXL sheets sampled sixteen.
function vliMountedSortDir320(config,dir){
 const action=config.asc?.st,ref=nm.tabs[config.sx]?.['躯体']?.[config.rows.armor]?.[action],meta=ref&&nm.sheets[cm(config.sx,ref)];
 return config.ride&&meta?.[7]===1?Math.floor(((dir%8+8)%8)*meta[5]/8):((dir%8+8)%8)*2;
}
function vliMountedLayers308(config,layers,dir,dying){
 if(!config?.ride||dying)return layers;
 const cloak=layers.find(layer=>layer[2]==='肩膀');if(!cloak)return layers;
 const direction=((dir%8)+8)%8;
 if(direction>=3&&direction<=5){
  const head=layers.filter(layer=>layer[2]==='头部'||layer[2]==='发型');
  return [...layers.filter(layer=>layer!==cloak&&!head.includes(layer)),cloak,...head];
 }
 // Some frame-specific sort lines still place the cape's inner surface over the chest.
 const body=layers.find(layer=>layer[2]==='躯体');if(!body||layers.indexOf(cloak)<layers.indexOf(body))return layers;
 const result=layers.filter(layer=>layer!==cloak);result.splice(result.indexOf(body),0,cloak);return result;
}
window.VLI_MOUNTED_CLOAK308={riderOffset:vliMountedRiderOffset308,layers:vliMountedLayers308};
window.VLI_MOUNTED_CLOAK320={sortDir:vliMountedSortDir320};
