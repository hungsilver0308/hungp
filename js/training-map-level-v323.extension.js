/* Only automatic training-map transitions require the destination's minimum level.
 * Keep advancing within the current map and retain Vượt Ải intent while waiting.
 * Dungeon/tower/Tong Kim completion returns before reaching this guard.
 */
function __canAdvanceTraining323(){
 const next=I.stage+1;
 if(next>ct||rc(next)===rc(I.stage))return true;
 return I.lvl>=ic(next).lo;
}
