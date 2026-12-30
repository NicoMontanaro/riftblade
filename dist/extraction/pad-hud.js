// Change HUD on intentional input, never on Bluetooth pairing or idle drift.
export function usePadHUD(active,pad,touched){
 if(!pad.connected||touched)return false;
 return active||!!pad.pressed.size||Math.max(Math.abs(pad.x),Math.abs(pad.z),Math.abs(pad.h),Math.abs(pad.v))>.1;
}
