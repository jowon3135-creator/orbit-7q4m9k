'use strict';
const journalStops=(()=>{
 // Practice data is generated from the same game, never used as a live visit.
 const practice={"plaza": {"name": "인천공항 광장", "country": "KR", "land": "대한민국", "image": "plaza/t1.webp", "thumb": "places/plaza.webp"}, "souvenir": {"name": "한옥 기념품 가게", "country": "KR", "land": "대한민국", "image": "plaza/t1.webp", "thumb": "places/souvenir.webp"}, "jp0": {"name": "하네다공항", "country": "JP", "land": "일본", "image": "assets/airports/hnd-58a0d3131e.webp", "thumb": "places/jp0.webp"}, "cdg": {"name": "파리 샤를 드골공항", "country": "FR", "land": "프랑스", "image": "assets/airports/cdg-f36e44add9.webp", "thumb": "places/cdg.webp"}, "cai": {"name": "카이로 국제공항", "country": "EG", "land": "이집트", "image": "assets/airports/cai-d5dec74ace.webp", "thumb": "places/cai.webp"}, "gru": {"name": "상파울루 과룰류스공항", "country": "BR", "land": "브라질", "image": "gru.webp", "thumb": "places/gru.webp"}, "tpe": {"name": "타오위안 국제공항", "country": "TW", "land": "대만", "image": "tpe.webp", "thumb": "places/tpe.webp"}, "fco": {"name": "로마 피우미치노공항", "country": "IT", "land": "이탈리아", "image": "fco.webp", "thumb": "places/fco.webp"}, "icn": {"name": "인천공항", "country": "KR", "land": "대한민국", "image": "assets/airports/icn-626ab1bafb.webp", "thumb": "places/icn.webp"}, "jp1": {"name": "하네다 공항역", "country": "JP", "land": "일본", "image": "japan/station103.webp", "thumb": "places/jp1.webp"}, "jp2": {"name": "도쿄 벚꽃 거리", "country": "JP", "land": "일본", "image": "japan/sakura-stairs.webp", "thumb": "places/jp2.webp"}, "jp3": {"name": "동네 편의점", "country": "JP", "land": "일본", "image": "japan/shop.webp", "thumb": "places/jp3.webp"}, "jp4": {"name": "도쿄 타워 광장", "country": "JP", "land": "일본", "image": "japan/tower.webp", "thumb": "places/jp4.webp"}, "jp5": {"name": "도쿄 타워 전망대", "country": "JP", "land": "일본", "image": "japan/deck.webp", "thumb": "places/jp5.webp"}, "jp6": {"name": "전등 거리", "country": "JP", "land": "일본", "image": "japan/festival.webp", "thumb": "places/jp6.webp"}, "jp8": {"name": "교토역", "country": "JP", "land": "일본", "image": "japan/kyoto103.webp", "thumb": "places/jp8.webp"}, "jp9": {"name": "교토 전통 거리", "country": "JP", "land": "일본", "image": "japan/higashi.webp", "thumb": "places/jp9.webp"}, "jp10": {"name": "교토 찻집", "country": "JP", "land": "일본", "image": "japan/chaya.webp", "thumb": "places/jp10.webp"}, "jp7": {"name": "도쿄역 신칸센 승강장", "country": "JP", "land": "일본", "image": "japan/tokyohub.webp", "thumb": "places/jp7.webp"}, "jp11": {"name": "후지산 · 가와구치호", "country": "JP", "land": "일본", "image": "japan/kawaguchi.webp", "thumb": "places/jp11.webp"}};
 const linked=window.frameElement?.journey;
 const catalog=linked?linked.places:practice;
 function visited(){
  const ids=Object.keys(catalog);
  if(linked||demo===2)return ids;
  if(!demo)return [];
  return ids.filter(id=>['KR','JP'].includes(catalog[id].country))
 }
 function title(id){
  const place=catalog[id];
  return Object.values(catalog).some(p=>p!==place&&p.name===place.name&&p.country!==place.country)
   ?place.land+' '+place.name:place.name
 }
 function label(ids){return ids.slice(0,2).map(title).join(', ')+(ids.length>2?' 등':'')}
 function thumbnail(id){
  if(catalog[id]?.country==='EG'&&catalog[id].image?.startsWith('egypt/'))return '../'+catalog[id].image;
  if(practice[id]?.thumb&&catalog[id].image===practice[id].image)return practice[id].thumb;
  return null
 }
 const names=Object.fromEntries(Object.values(practice).map(p=>[p.country,p.land]));
 function land(code){return linked?.lands?.[code]||names[code]||Object.values(catalog).find(p=>p.country===code)?.land||code}
 // Old albums used IDs 0..14 for Japan and 15 for the Korean pouch.
 // New photos carry the actual country recorded by snap().
 function origin(id){
  return linked?.origins?.[id]??(id===15?'KR':id>=0&&id<15?'JP':null)
 }
 function album(){
  const ids=linked?linked.pictures:demo?practiceInventory.board:[];
  return ids.filter(id=>catalogNames.board[id]&&origin(id))
 }
 return {catalog,visited,title,label,thumbnail,linked,origin,album,land}
})();
