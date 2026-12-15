/* Small, self-contained QR images stored in the Owner-only Firestore settings. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PondoQrImage=api})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const MAX_LENGTH=110000;
 function valid(value){return typeof value==='string'&&value.length<=MAX_LENGTH&&/^data:image\/(png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(value)}
 async function compress(file){
  if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||!file.size||file.size>=2097152)throw Error('Use a PNG, JPEG or WebP smaller than 2 MB.');
  const bitmap=await createImageBitmap(file);try{if(bitmap.width<100||bitmap.height<100||bitmap.width>6000||bitmap.height>6000)throw Error('Use a clear QR image between 100 and 6000 pixels.');
   for(const max of [600,480,360,256]){const scale=Math.min(1,max/Math.max(bitmap.width,bitmap.height)),canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.imageSmoothingEnabled=false;ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
    // Prefer lossless PNG. Highest-quality WebP is the fallback for photo-like uploads.
    for(const [type,quality] of [['image/png',undefined],['image/webp',1]]){const result=canvas.toDataURL(type,quality);if(valid(result))return result;}
   }throw Error('This QR image is too detailed. Crop to the QR code with its white border and try again.');
  }finally{bitmap.close()}
 }
 function blob(value){if(!valid(value))throw Error('QR image is invalid or too large.');const [header,body]=value.split(','),bytes=Uint8Array.from(atob(body),c=>c.charCodeAt(0));return new Blob([bytes],{type:header.includes('image/png')?'image/png':'image/webp'})}
 function failure(error){console.error('Pondo payment QR operation failed',{code:error?.code||'',message:error?.message||'',serverResponse:error?.serverResponse||error?.customData?.serverResponse||null,customData:error?.customData||null});const code=error?.code||'';if(code==='permission-denied'||code==='storage/unauthorized')return 'Permission denied. Confirm you are the Workspace Owner and publish the latest Firestore paymentChannels rules.';if(code.startsWith('storage/'))return 'The legacy QR storage image is unavailable. New QR saves use Firestore only. Re-upload this QR as Owner; check the console for the Storage server response.';return error?.message||'Payment QR could not be saved. Reconnect and retry.'}
 return {MAX_LENGTH,valid,compress,blob,failure};
});
