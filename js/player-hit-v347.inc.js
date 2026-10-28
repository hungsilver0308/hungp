// Level-gap penalty: 0.5 percentage points/level, capped at 50; accuracy refunds at most half.
function Gr(ar,def,ignore=0,ranged=false,attackerLevel=I.lvl,targetLevel=attackerLevel,monster=true){return accuracyDetails347(ar,def,ignore,ranged,attackerLevel,targetLevel,monster);}
function accuracyDetails347(ar,def,ignore=0,ranged=false,attackerLevel=I.lvl,targetLevel=attackerLevel,monster=true,details=false){
 const level=Math.max(1,+attackerLevel||1),enemyLevel=Math.max(1,+targetLevel||level),accuracy=Math.max(1,+ar||0),gap=Math.max(0,enemyLevel-level);
 const baseline=8+3.2*enemyLevel,extra=Math.max(0,(+def||0)-baseline)*(1-u(+ignore||0,0,100)/100);
 const penalty=monster?Math.min(50,gap*.5):Math.min(60,gap*2),referenceAccuracy=30+9*enemyLevel;
 const refund=monster?penalty*.5*accuracy/(accuracy+referenceAccuracy):0,ceiling=100-penalty+refund,chance=ceiling*accuracy/(accuracy+extra);
 return details?{attackerLevel:level,targetLevel:enemyLevel,levelGap:gap,accuracy,referenceAccuracy,rawPenalty:penalty,accuracyRefund:refund,remainingPenalty:penalty-refund,levelCeiling:ceiling,extraEvasion:extra,hitChance:chance,monster}:chance;
}
