const {chromium}=require('playwright'),fs=require('fs');const O=__dirname+'/../',B=__dirname+'/f/',I=f=>'data:image/png;base64,'+fs.readFileSync(B+f+'.png').toString('base64');
const F=fs.readFileSync(__dirname+'/PaytoneOne.ttf').toString('base64');
// kabartma başlık: oyuncak plastik harf
const golge=(c,n)=>Array.from({length:n},(_,i)=>`0 ${i+1}px 0 ${c}`).join(',');
const t=(s,y,boy,renk='b')=>`<div class="t ${renk}" style="top:${y}px;font-size:${boy}px"><span data-t="${s}">${s}</span></div>`;
const alt=(s,y)=>`<div class="a" style="top:${y}px"><span>${s}</span></div>`;
const S={'gonderi-1-tanisma':['1',1350,t('RASTGELE',44,172)+t('REİS',206,172,'k')+alt('Çok yakında App Store ve Google Play\'de',1226)],
'gonderi-2-nasil-oynanir':['2',1350,t('Etrafında dön,',44,112)+t('halkayı kapat!',1160,124,'s')],
'gonderi-3-tekneler':[null,1350,t('Hangisi',28,104)+t('senin teknen?',134,112,'s')+`<div class="g">${['Taka','Çapar','Alamana','Gırgır'].map((a,i)=>`<div style="background-image:url(IMG${i})"><b>${i+1}</b><i>${a}</i></div>`).join('')}</div>`],
'gonderi-4-reels-kapagi':['4',1920,t('Ağına köpek balığı',330,100)+t('takılırsa?',444,150,'s')],
'gonderi-5-sehirler':['5',1350,t('İlk nereye',30,112)+t('yelken açarsın?',146,112,'s')],
'gonderi-6-baliklar':['6',1350,t('Tava mı,',34,122)+t('ızgara mı?',164,122,'s')+alt('Yorumlarda kapışalım',1226)],
'gonderi-7-kopek-baligi':['7',1350,t('Arkana bakma,',40,122)+t('reis!',166,150,'s')]};
(async()=>{const b=await chromium.launch(),p=await b.newPage();for(const k in S)if(!process.argv[2]||process.argv[2].split(',').some(q=>k.includes('-'+q+'-'))){let [f,h,x]=S[k];if(!f)for(let i=0;i<4;i++)x=x.replace('IMG'+i,I('t'+i));await p.setViewportSize({width:1080,height:h});await p.setContent(`<style>@font-face{font-family:P;src:url(data:font/ttf;base64,${F})}body{margin:0;width:1080px;height:${h}px;background:${f?`url(${I(f)}) center/cover`:'linear-gradient(#ff6a50,#ff9a45)'};font-family:P;text-align:center;position:relative;overflow:hidden}
.t{position:absolute;left:0;right:0;line-height:1;white-space:nowrap}.t span{position:relative;color:#fff;text-shadow:${golge('#dfe6f2',5)},0 0 0 #0000;filter:drop-shadow(0 5px 0 #16305c) drop-shadow(0 14px 16px #0a1f4470);-webkit-text-stroke:22px #16305c;paint-order:stroke fill;text-shadow:none}.t.s span{color:#ffd12e}.t.k span{color:#ff4b36;-webkit-text-stroke-color:#fff;filter:drop-shadow(0 7px 0 #16305c) drop-shadow(0 14px 16px #0a1f4470)}
.a{position:absolute;left:0;right:0;font-size:40px}.a span{display:inline-block;color:#fff;background:#16305c;border-radius:99px;padding:16px 38px 20px}
.g{position:absolute;left:44px;right:44px;top:296px;display:grid;grid-template-columns:1fr 1fr;gap:28px}.g div{height:488px;border-radius:48px;background-size:cover;background-position:center;box-shadow:inset 0 0 0 9px #fff,0 12px 22px #7a1a0a55;position:relative}.g b{position:absolute;left:28px;top:26px;width:72px;height:72px;line-height:68px;border-radius:50%;background:#fff;color:#16305c;font-size:44px;font-weight:400}.g i{position:absolute;left:0;right:0;bottom:26px;font-style:normal;font-size:56px;color:#fff;-webkit-text-stroke:14px #16305c;paint-order:stroke fill}</style>${x}`);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(150);await p.screenshot({path:O+k+'.jpg',type:'jpeg',quality:95})}await b.close()})()
