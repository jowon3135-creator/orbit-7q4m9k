// Use the same observed passport record as the rest of the trip. A guest only
// keeps it in memory. The iframe retains its own reference across maze navigation.
function egyptStore(record) {
 const name=k=>k.replace(/^worldtravel\.preview\.egypt21\./,'').replace(/^dgt\.cairo\.trial\./,'');
 return {
  getItem(k){return record.egypt?.[name(k)]??null},
  setItem(k,v){
   const data=record.egypt??={};
   const key=name(k),old=data[key];
   data[key]=String(v);
   if(old!==data[key]&&/^(camera|keepsakes)\./.test(key)&&record===trip){
    if(key.startsWith('camera.')){
     const prev=JSON.parse(old||'{}').pictures||[], next=JSON.parse(data[key]).pictures||[];
     if(prev.length===next.length)return;
    }
    inventory().last='EG';newMemory()
   }
  },
  removeItem(k){if(record.egypt)delete record.egypt[name(k)]}
 }
}
