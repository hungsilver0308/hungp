/* Ordinary yellow gear is retired; existing save items remain recoverable. */
(function(){
  const ordinaryGold = item => !!item && item.r === 2 && !item.set;
  const drops = qi, ground = Oa, visible = wa, cell = Dh;
  qi = function(...args){ return drops.apply(this,args).filter(item => !ordinaryGold(item)); };
  Oa = function(item,...args){ return ordinaryGold(item) ? false : ground.call(this,item,...args); };
  wa = function(item){ return !ordinaryGold(item) && visible.call(this,item); };
  Dh = function(item,position,...args){
    if(ordinaryGold(item)) return Number.isInteger(position) ? '<div class="it inv-empty-slot" data-inv-order="'+position+'" aria-hidden="true"></div>' : '';
    return cell.call(this,item,position,...args);
  };
  window.VLI_GOLD_SET_ONLY = Object.freeze({version:'229',isOrdinaryGold:ordinaryGold});
})();
