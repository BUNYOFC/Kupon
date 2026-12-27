"""Canlı oyunu (../hamsi-akini/index.html) uygulamaya alır: python3 oyunu_al.py
Yazı tipi gömülür; geri tuşu, arka plan ve kalıcı kayıt köprüsü eklenir. Oyunun kendisi değişmez."""
import pathlib, sys
K = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(K.parent / 'rastgele-reis-itch'))
from paketle import hazirla
ON = '''<script>
try{new Function('var a={};return a?.b??1')}catch(e){document.addEventListener('DOMContentLoaded',function(){document.body.innerHTML='<p style="margin:30vh 32px;font-size:20px;text-align:center">Oyunun açılması için Play Store\\'dan <b>Android System WebView</b> uygulamasını güncellemen gerekiyor.</p>'})}
(function(){var A='hamsi-akini-1',k=window.ReisKayit;if(!k)return;try{var v=k.oku();if(v)localStorage.setItem(A,v)}catch(e){}
var e=Storage.prototype.setItem;Storage.prototype.setItem=function(a,v){e.call(this,a,v);if(a===A)k.yaz(String(v))}})();
</script>
'''
SON = '''<script>
// 1: oyun içinde bir adım geri gidildi, 0: uygulama arka plana alınsın
function geriTusu(){if($('load').className!=='ok')return 0;if(rkMesgul)return 1;if(!$('dlg').hidden){if(!yol)$('dx').firstChild.click();return 1}if(on){dur();return 1}if(titleOn)return 0;if(eveDon())return 1;showTitle();return 1}
function arkaPlan(g){hidden=!!g;aim=null;kol=null;drag=false;pid=null;if(g){dur();if($('load').className==='ok')save()}if(ac)g?ac.suspend():ac.resume()}
</script>
'''
s = hazirla()
assert s.count('<script>') == 1 and s.count('</script>') == 1
s = s.replace('<script>', ON + '<script>').replace('user-scalable', 'user-scalable')
i = s.rindex('</script>') + len('</script>')
s = s[:i] + '\n' + SON + s[i:]
s = s.replace('width=device-width,initial-scale=1"', 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"')
(K / 'app/src/main/assets/index.html').write_text(s, encoding='utf-8')
print('oyun alındı', len(s) // 1024, 'KB')
