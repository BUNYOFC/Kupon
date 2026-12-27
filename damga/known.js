// Türkiye'nin bilinen yerleri: Türkçe Vikipedi'de maddesi olan yapılar, müzeler, ören yerleri, doğal alanlar…
// Kaynak: Wikidata (CC0). En çok bilinenden aza sıralıdır. Satır: numara|ad|ilçe|il|enlem|boylam|damga simgesi
export const RADIUS = { cami: 200, kilise: 200, sinagog: 150, kale: 400, kule: 250, fener: 350, saray: 200, sutun: 500, muze: 180, anit: 200, kopru: 400, cesme: 100, hamam: 120, sarnic: 120, su: 1800, selale: 500, baraj: 800, ada: 1200, plaj: 500, dag: 2000, kayak: 1500, magara: 400, agac: 500, carsi: 200, avm: 250, stadyum: 300, ucak: 1500, tren: 250, vapur: 200, sahne: 150, meydan: 200, sokak: 400 };
const rows = `
72303|Ağrı Dağı||Ağrı|39.7019|44.2983|dag
43018|Artemis Tapınağı||İzmir|37.9497|27.3639|sutun
126307|Van Gölü||Van|38.6333|42.8167|su
18986|Pergamon|Bergama|İzmir|39.1167|27.1833|sutun
81492|Rams Park|Sarıyer|İstanbul|41.1034|28.9910|stadyum
211263|Ermeni Yaylası||Iğdır|39.7000|44.3000|dag
3661908|İstanbul Havalimanı|Arnavutköy|İstanbul|41.2608|28.7422|ucak
232615|Sardis||Manisa|38.4883|28.0403|sutun
4484|15 Temmuz Şehitler Köprüsü||İstanbul|41.0456|29.0340|kopru
723622|Sabiha Gökçen Havalimanı|Pendik|İstanbul|40.8983|29.3092|ucak
7428276|Hierapolis|Pamukkale|Denizli|37.9074|29.1460|sutun
658437|Gökçeada|Gökçeada|Çanakkale|40.1626|25.8289|ada
739037|Nikaia||Bursa|40.4290|29.7195|sutun
5843680|Halikarnassos||Muğla|37.0352|27.4172|sutun
211817|Bozcaada||Çanakkale|39.8167|26.0500|ada
126804|Erciyes Dağı||Kayseri|38.5317|35.4500|dag
18871|Babıali||İstanbul|41.0111|28.9781|sutun
7784788|Yavuz Sultan Selim Köprüsü||İstanbul|41.2031|29.1117|kopru
8077503|1915 Çanakkale Köprüsü|Gelibolu|Çanakkale|40.3399|26.6367|kopru
222865|Şükrü Saracoğlu Stadyumu|Kadıköy|İstanbul|40.9875|29.0367|stadyum
827480|Antalya Uluslararası Havalimanı||Antalya|36.9003|30.7928|ucak
849489|Kariye Camii|Fatih|İstanbul|41.0311|28.9392|kilise
950908|Marmara Adası|Marmara|Balıkesir|40.6225|27.6300|ada
221122|Atatürk Olimpiyat Stadyumu|Başakşehir|İstanbul|41.0745|28.7657|stadyum
464936|Ksantos|Kaş ilçesi|Antalya|36.3571|29.3193|sutun
644677|Şehzade Camii|Fatih|İstanbul|41.0138|28.9572|cami
1190403|Edessa||Şanlıurfa|37.1500|38.7825|sutun
744406|Celsus Kütüphanesi||İzmir|37.9391|27.3407|anit
430490|Esenboğa Uluslararası Havalimanı||Ankara|40.1281|32.9950|ucak
369967|Fatih Sultan Mehmet Köprüsü||İstanbul|41.0911|29.0614|kopru
911720|Yeni Cami|Fatih|İstanbul|41.0169|28.9721|cami
581641|Divriği Ulu Camii ve Darüşşifası|Divriği|Sivas|39.3712|38.1216|sutun
652024|Myra||Antalya|36.2508|29.9936|sutun
754322|Anadolu Medeniyetleri Müzesi|Altındağ|Ankara|39.9383|32.8619|muze
89917|Konstantinopolis Surları|Fatih|İstanbul|41.0181|28.9233|kale
172743|İstanbul Park|Tuzla|İstanbul|40.9517|29.4050|stadyum
542854|Gordion||Ankara|39.6501|31.9786|sutun
620593|Göreme Tarihî Millî Parkı||Nevşehir|38.6528|34.8631|agac
703480|Letoon|Seydikemer|Muğla|36.3319|29.2897|sutun
81523|Galata Köprüsü|Beyoğlu|İstanbul|41.0200|28.9731|kopru
736676|Aya İrini|Fatih|İstanbul|41.0097|28.9811|kilise
14914703|Beşiktaş Stadyumu|Beşiktaş|İstanbul|41.0392|28.9942|stadyum
925688|Uludağ||Bursa|40.0705|29.2220|dag
1302768|Hasandağı||Aksaray|38.1265|34.1651|dag
719815|Perge||Antalya|36.9604|30.8537|sutun
720583|Tigranakert||Diyarbakır|38.1422|41.0014|sutun
636978|İstanbul Arkeoloji Müzeleri||İstanbul|41.0117|28.9814|muze
135779|Meryem Ana Evi||İzmir|37.9115|27.3340|kilise
1334148|Eğirdir Gölü||Isparta|37.9936|30.8884|su
369923|Beyşehir Gölü||Isparta|37.7820|31.5076|su
538605|Kültepe|Melikgazi|Kayseri|38.8500|35.6333|sutun
504382|Adnan Menderes Havalimanı|Gaziemir|İzmir|38.2892|27.1550|ucak
142819|Priene||Aydın|37.6597|27.2978|sutun
344348|İstiklal Caddesi|Beyoğlu|İstanbul|41.0342|28.9789|sokak
1144576|Küçük Ayasofya Camii|Fatih|İstanbul|41.0028|28.9719|kilise
32083|Akdamar Adası|Gevaş|Van|38.3417|43.0356|ada
1328958|Derinkuyu Yeraltı Şehri|Derinkuyu ilçesi|Nevşehir|38.3734|34.7350|sutun
1001370|Kolossai|Pamukkale|Denizli|37.7906|29.2592|sutun
849709|Laodikeia|Pamukkale|Denizli|37.8358|29.1075|sutun
1137511|Rüstem Paşa Camii|Fatih|İstanbul|41.0176|28.9687|cami
911734|Yıldız Sarayı|Beşiktaş|İstanbul|41.0494|29.0111|saray
989883|Büyükada||İstanbul|40.8578|29.1200|ada
336446|Abidos||Çanakkale|40.1953|26.4050|sutun
1572472|Sokollu Mehmed Paşa Camii|Fatih|İstanbul|41.0047|28.9719|cami
615449|Kyzikos|Erdek|Balıkesir|40.3878|27.8706|sutun
690575|Knidos|Datça|Muğla|36.6902|27.3716|sutun
81650|Anadolu Hisarı|Beykoz|İstanbul|41.0821|29.0670|kale
273225|Çırağan Sarayı||İstanbul|41.0434|29.0154|saray
948747|Nemrut Dağı||Bitlis|38.6226|42.2467|dag
575249|Aççana Höyük||Hatay|36.2378|36.3847|muze
1431180|Dalaman Havalimanı|Dalaman|Muğla|36.7147|28.7928|ucak
428732|Phokaia|Foça|İzmir|38.6704|26.7532|sutun
558861|Alacahöyük||Çorum|40.2339|34.6956|agac
302511|Heraclea Pontica|Karadeniz Ereğli|Zonguldak|41.2847|31.4147|sutun
853064|Bayezid Camii|Fatih|İstanbul|41.0103|28.9653|cami
744631|Assos|Ayvacık|Çanakkale|39.4906|26.3367|sutun
1581190|Mihrimah Sultan Camii||İstanbul|41.0292|28.9358|cami
536598|Klazomenai||İzmir|38.3582|26.7676|sutun
1135603|Thiatira|Akhisar|Manisa|38.8985|27.8492|muze
1420984|Fethiye Camii|Fatih|İstanbul|41.0292|28.9464|muze
763854|Dikilitaş|Fatih|İstanbul|41.0061|28.9754|sutun
7060882|Diyarbakır Kalesi|Sur|Diyarbakır|37.9109|40.2273|kale
197094|Zeyrek Camii|Fatih|İstanbul|41.0197|28.9572|kilise
579468|Antiokheia||Isparta|38.3042|31.1897|sutun
937499|Malkara||Tekirdağ|40.8933|26.9042|sutun
671358|Didyma|Didim|Aydın|37.3850|27.2564|sutun
81598|Antalya Körfezi||Antalya|36.5000|31.0000|plaj
1433508|Süphan Dağı||Bitlis|38.9298|42.8296|dag
192369|İznik Gölü||Bursa|40.4436|29.5083|su
586568|Havariyyun Kilisesi||İstanbul|41.0197|28.9497|kilise
17586|Teos|Seferihisar|İzmir|38.1772|26.7850|sutun
1026347|Samosata||Adıyaman|37.5645|38.4713|sutun
1014806|Burgaz Adası||İstanbul|40.8794|29.0617|ada
475338|Büyük Saray||İstanbul|41.0064|28.9778|saray
525939|Türk ve İslam Eserleri Müzesi|Fatih|İstanbul|41.0063|28.9746|muze
1568666|Ayasofya Camii||Trabzon|41.0033|39.6961|kilise
766860|Milas-Bodrum Havalimanı||Muğla|37.2506|27.6642|ucak
588892|Yılanlı Sütun||İstanbul|41.0056|28.9751|anit
1247287|Çemberlitaş Sütunu|Fatih|İstanbul|41.0086|28.9711|sutun
1003322|Bukoleon Sarayı||İstanbul|41.0025|28.9756|saray
529923|Yazılıkaya|Boğazkale İlçesi|Çorum|40.0250|34.6328|anit
753230|Atakule||Ankara|39.8861|32.8561|kule
1430728|Şakirpaşa Havalimanı||Adana|36.9819|35.2803|ucak
595329|Faselis||Antalya|36.5228|30.5490|sutun
573852|Uluburun Batığı|Kaş ilçesi|Antalya|36.1286|29.6858|sutun
1721042|Kafes||İstanbul|41.0138|28.9835|saray
15961492|Masumiyet Müzesi|Beyoğlu|İstanbul|41.0309|28.9798|muze
1641126|Kaçkar Dağı||Rize|40.8355|41.1613|dag
632795|Yedikule Hisarı|Fatih|İstanbul|40.9931|28.9233|kale
753776|Atatürk Barajı ve Hidroelektrik Santrali||Adıyaman|37.4817|38.3175|baraj
1010475|Burdur Gölü||Isparta|37.7337|30.1781|su
421825|Aktaş Gölü||Ardahan|41.2147|43.2147|su
1560106|Gülhane Parkı|Fatih|İstanbul|41.0122|28.9800|agac
585145|Dara||Mardin|37.1833|40.9333|sutun
1169859|Trabzon Havalimanı||Trabzon|40.9951|39.7897|ucak
1423615|Tuvana Krallığı||Niğde|37.8481|34.6111|sutun
1432674|Magnesia||Aydın|37.8527|27.5271|sutun
791572|Avşa|Marmara|Balıkesir|40.5067|27.5114|ada
4198699|İzmit Körfezi||Kocaeli|40.7400|29.6500|plaj
555923|Misis||Adana|36.9578|35.6195|sutun
1143135|Cudi Dağı||Şırnak|37.3775|42.4543|dag
2305473|Bodrum Camii|Fatih|İstanbul|41.0086|28.9556|kilise
152556|Karakaya Barajı ve Hidroelektrik Santrali||Diyarbakır|38.2265|39.1357|baraj
272986|Çıldır Gölü||Ardahan|41.0446|43.2556|su
174270|Amorium||Afyonkarahisar|39.0265|31.2666|sutun
599462|Termessos||Antalya|36.9825|30.4642|sutun
810122|St. Antuan Katolik Kilisesi||İstanbul|41.0323|28.9772|kilise
1536377|İzmir Körfezi||İzmir|38.4833|26.8167|plaj
25338950|Osmangazi Köprüsü|Dilovası|Kocaeli|40.7550|29.5156|kopru
800974|Sirkeci Garı|Fatih|İstanbul|41.0150|28.9765|tren
2410449|Eski İmaret Camii||İstanbul|41.0217|28.9550|kilise
2424612|Fenari İsa Camii|Fatih|İstanbul|41.0154|28.9440|kilise
1463961|İstanbul Modern|Beyoğlu|İstanbul|41.0260|28.9829|muze
1662392|Pera Müzesi|Beyoğlu|İstanbul|41.0318|28.9752|muze
196987|Zeugma||Gaziantep|37.0586|37.8658|sutun
279191|Sagalassos||Burdur|37.6781|30.5194|sutun
1380189|Olimpos||Antalya|36.3966|30.4735|sutun
1393407|Alexandria Troas|Ezine|Çanakkale|39.7613|26.1526|sutun
1229422|Lampsakos||Çanakkale|40.3439|26.6836|sutun
1472490|Tekfur Sarayı||İstanbul|41.0339|28.9403|saray
6026101|Gaziantep Kalesi|Şahinbey|Gaziantep|37.0664|37.3833|kale
535982|Kilistra|Meram|Konya|37.6635|32.2114|sutun
593737|Sestos|Eceabat ilçesi|Çanakkale|40.2167|26.3833|sutun
2474092|Saros Körfezi||Çanakkale|40.5000|26.3333|plaj
1360503|İssos||Hatay|36.8383|36.1644|sutun
532698|Spil Dağı||Manisa|38.5670|27.4548|dag
6048634|Taksim Gezi Parkı|Beyoğlu|İstanbul|41.0383|28.9869|agac
2734907|Belgrad Ormanı||İstanbul|41.1947|28.9514|agac
1572395|Sinan Paşa Camii|Beşiktaş|İstanbul|41.0423|29.0062|cami
608095|Kaunos|Ortaca|Muğla|36.8283|28.6258|sutun
920866|Magnesia Ad Sipylum||Manisa|38.6131|27.4258|sutun
1431357|Gaziantep Havalimanı|Oğuzeli|Gaziantep|36.9478|37.4789|ucak
879941|Blaherne Sarayı||İstanbul|41.0339|28.9403|saray
579117|Kınalıada||İstanbul|40.9131|29.0500|ada
2728644|Binbirdirek Sarnıcı|Fatih|İstanbul|41.0075|28.9744|sarnic
1095336|Uzungöl||Trabzon|40.6193|40.2949|su
1737672|Keban Barajı ve Hidroelektrik Santrali||Elazığ|38.8069|38.7569|baraj
2334536|Gül Camii||İstanbul|41.0268|28.9562|kilise
30681483|Akdoğan Gölü|Varto İlçesi|Muş|39.1401|41.7412|su
424815|Akşehir Gölü||Afyonkarahisar|38.5112|31.4178|su
766324|Tuşpa||Van|38.5000|43.3425|sutun
2537376|Mihrimah Sultan Camii||İstanbul|41.0268|29.0160|cami
372292|Kuşşara||Sivas|39.3850|37.5020|sutun
3187042|Van Kalesi||Van|38.5025|43.3400|kale
1431354|Antalya Gazipaşa-Alanya Havalimanı||Antalya|36.2989|32.3033|ucak
1046643|Anadolu Yaylası||Konya|39.0000|33.0000|dag
723091|Erithrai||İzmir|38.3819|26.4790|sutun
742474|Örme Dikilitaş||İstanbul|41.0054|28.9748|anit
4811584|Gemiler Adası||Muğla|36.5534|29.0694|ada
404513|Aegospotami|Gelibolu|Çanakkale|40.3315|26.5994|sutun
1605894|Seleucia Pieria||Hatay|36.1244|35.9212|sutun
1640233|Augustus Tapınağı|Altındağ|Ankara|39.9443|32.8583|sutun
253317|Heybeliada||İstanbul|40.8750|29.0894|ada
259830|İzmir Atatürk Stadyumu||İzmir|38.4350|27.1781|stadyum
608787|Kocamustafapaşa Sümbül Efendi Camii|Fatih|İstanbul|41.0034|28.9286|kilise
1753844|Yivli Minare||Antalya|36.8864|30.7044|cami
2661366|Köyceğiz Gölü|Ortaca|Muğla|36.9122|28.6553|su
1572506|Hırami Ahmet Paşa Mescidi||İstanbul|41.0279|28.9458|kilise
799781|Bafa Gölü|Milas|Muğla|37.5013|27.4370|su
1434981|Mor Gabriel Manastırı|Midyat|Mardin|37.3218|41.5385|kilise
525377|Diyarbakır Havalimanı||Diyarbakır|37.8939|40.2008|ucak
862848|Kılıç Ali Paşa Camii|Beyoğlu|İstanbul|41.0264|28.9809|cami
1231380|Konstantin Forumu||İstanbul|41.0090|28.9710|sutun
656954|Soli|Mezitli|Mersin|36.7419|34.5400|sutun
679305|Kyme|Aliağa|İzmir|38.7592|26.9364|sutun
5996986|Karahantepe||Şanlıurfa|37.0916|39.3027|sutun
81593|Alanya Kalesi||Antalya|36.5333|31.9933|kale
6092391|Edirne Sarayı||Edirne|41.6911|26.5557|sutun
17182993|Başakşehir Fatih Terim Stadyumu|Başakşehir|İstanbul|41.1228|28.8087|stadyum
6981621|Yedigöller Millî Parkı||Bolu|40.9408|31.7564|agac
941456|Palandöken Dağı|Palandöken|Erzurum|39.8489|41.2842|dag
383473|Kel Dağı||Hatay|35.9525|35.9693|dag
1187329|Milyon Taşı||İstanbul|41.0080|28.9781|sutun
728353|Pessinus|Sivrihisar|Eskişehir|39.3317|31.5809|sutun
11815679|Perinthos||Tekirdağ|40.9944|27.8486|sutun
1431754|Konya Havalimanı||Konya|37.9789|32.5617|ucak
1477613|Rumkale||Gaziantep|37.2708|37.8379|kale
1572457|Zal Mahmud Paşa Camii||İstanbul|41.0448|28.9358|cami
965581|Kardiya||Çanakkale|40.5472|26.7408|sutun
1195800|Myus||Aydın|37.5944|27.4278|sutun
1430806|Hatay Havalimanı||Hatay|36.3628|36.2822|ucak
13089982|Nova Roma||İstanbul|41.0139|28.9556|sutun
1143790|Taksim Cumhuriyet Anıtı||İstanbul|41.0369|28.9850|anit
3457705|Arpaçay Baraj Gölü||Kars|40.6051|43.6924|su
5994097|Troya Müzesi||Çanakkale|39.9553|26.2492|muze
1770357|Recep Tayyip Erdoğan Stadyumu|Beyoğlu|İstanbul|41.0328|28.9722|stadyum
2740733|Cunda Adası|Ayvalık|Balıkesir|39.3606|26.6428|ada
747244|Neve Şalom Sinagogu||İstanbul|41.0267|28.9724|sinagog
800389|Ankara Garı|Altındağ|Ankara|39.9360|32.8435|tren
1125445|Tendürek Dağı||Ağrı|39.3549|43.8670|dag
1891954|Manyas Kuşgölü||Balıkesir|40.1953|27.9678|su
4430013|Ayasofya Camii||Bursa|40.4292|29.7202|kilise
514563|Sancaktar Hayrettin Camii||İstanbul|41.0027|28.9347|kilise
776353|Arkadios Sütunu|Fatih|İstanbul|41.0078|28.9431|sutun
1231440|Jüstinyen Sütunu||İstanbul|41.0079|28.9786|sutun
1431698|Erkilet Havalimanı||Kayseri|38.7703|35.4953|ucak
4818221|Ankara Resim ve Heykel Müzesi|Altındağ|Ankara|39.9331|32.8558|muze
950952|Dardanos||Çanakkale|40.0758|26.3628|sutun
799921|Bakras Kalesi||Hatay|36.4269|36.2250|kale
4533056|Ankara Etnografya Müzesi|Altındağ|Ankara|39.9327|32.8549|muze
4818017|Timsah Arena||Bursa|40.2100|29.0090|stadyum
481670|Amik Ovası||Hatay|36.3414|36.3161|dag
517690|Lysimachia|Gelibolu|Çanakkale|40.5482|26.7508|sutun
110585|Kaşık Adası||İstanbul|40.8850|29.0783|ada
302905|Lebedos|Seferihisar|İzmir|38.0736|26.9672|sutun
1673689|İsa Bey Camii||İzmir|37.9522|27.3658|sutun
1933754|Klaros||İzmir|38.0050|27.1931|sutun
1972153|Sivriada||İstanbul|40.8756|28.9717|ada
3150393|Şerefiye Sarnıcı|Fatih|İstanbul|41.0072|28.9726|sarnic
79753|Saklıkent Kanyonu|Fethiye|Muğla|36.4688|29.4034|agac
853029|Beyazıt Kulesi|Fatih|İstanbul|41.0128|28.9649|kule
1207606|Emir Sultan Camii|Yıldırım|Bursa|40.1811|29.0810|cami
19363506|Haseki Külliyesi|Fatih|İstanbul|41.0086|28.9418|cami
1402638|Mahya Dağı||Kırklareli|41.7833|27.6167|dag
2706762|Atik Mustafa Paşa Camii||İstanbul|41.0386|28.9440|kilise
3119702|Nea Eklezya||İstanbul|41.0036|28.9775|kilise
1659316|Ilısu Barajı ve Hidroelektrik Santrali||Mardin|37.5311|41.8493|baraj
2988251|Nemrut Gölü||Bitlis|38.6194|42.2222|su
3395851|Sakıp Sabancı Müzesi|Sarıyer|İstanbul|41.0991|29.0537|muze
2470666|Kızılkule||Antalya|36.5364|31.9981|kule
1430726|Adıyaman Havalimanı|Adıyaman İlçesi|Adıyaman|37.7317|38.4689|ucak
1250866|Şarhöyük|Tepebaşı|Eskişehir|39.7749|30.5168|sutun
916681|Nerik|Vezirköprü|Samsun|41.2070|35.4200|sutun
1062421|Karain Mağarası||Antalya|37.0778|30.5708|magara
767968|Tilbaşar Kalesi|Oğuzeli|Gaziantep|36.8742|37.5589|sutun
3671440|Noel Baba Kilisesi||Antalya|36.2447|29.9856|kilise
4811576|Sedir Adası||Muğla|36.9931|28.2061|ada
7005353|Antalya Stadyumu||Antalya|36.8880|30.6680|stadyum
7012155|Papara Park||Trabzon|40.9987|39.6463|stadyum
8195601|Harput||Elazığ|38.7039|39.2500|sutun
1652487|Hüseyin Avni Aker Stadyumu||Trabzon|41.0037|39.7053|stadyum
1801490|Namrun Kalesi||Mersin|37.1667|34.6022|kale
2167586|Korykos||Mersin|36.4653|34.1542|sutun
2632366|Şirakavan||Van|40.7157|43.7219|sutun
2666727|Kekova||Antalya|36.1833|29.8833|ada
7361597|Ankara Roma Hamamı|Altındağ|Ankara|39.9465|32.8530|sutun
118948370|Kaymaklı Yeraltı Şehri|Nevşehir|Nevşehir|38.4600|34.7523|sutun
5338336|Edirne Büyük Sinagogu|Edirne|Edirne|41.6716|26.5516|sinagog
3022142|Demirkazık Dağı||Niğde|37.8357|35.1501|dag
20650897|Dilek Yarımadası - Büyük Menderes Deltası Millî Parkı|Kuşadası|Aydın|37.6689|27.1618|agac
1366366|Erçek Gölü||Van|38.6717|43.5783|su
1818005|Yıldız Parkı|Beşiktaş|İstanbul|41.0483|29.0156|agac
2666527|Acıgöl|Çardak|Denizli|37.8268|29.8878|su
246275|Vefa Kilise Camii||İstanbul|41.0163|28.9603|kilise
551685|Atatürk Kültür Merkezi|Beyoğlu|İstanbul|41.0367|28.9878|sahne
3605584|Adramytteion||Balıkesir|39.4955|26.9375|sutun
1432008|Malatya Havalimanı||Malatya|38.4353|38.0908|ucak
1432167|Nevşehir Kapadokya Havalimanı||Nevşehir|38.7764|34.5264|ucak
1432694|Samsun Çarşamba Havalimanı||Samsun|41.2656|36.5486|ucak
1572431|Şemsi Paşa Camii||İstanbul|41.0259|29.0114|cami
15199335|Bingöl Havalimanı||Bingöl|38.8611|40.5925|ucak
1325973|Tlos||Muğla|36.5539|29.4208|sutun
1431265|Erzurum Havalimanı||Erzurum|39.9553|41.1692|ucak
1431269|Hasan Polatkan Havalimanı||Eskişehir|39.8100|30.5194|ucak
1431293|Van Ferit Melen Havalimanı||Van|38.4686|43.3308|ucak
1493501|Kayseri Kadir Has Şehir Stadyumu||Kayseri|38.7369|35.4231|stadyum
1059699|500. Yıl Vakfı Türk Musevileri Müzesi|Beyoğlu|İstanbul|41.0268|28.9727|muze
677112|Sedef Adası||İstanbul|40.8500|29.1444|ada
706943|Kuş Adası|Gevaş|Van|38.3625|42.9933|ada
447212|Altıntepe||Erzincan|39.6965|39.6466|sutun
7009690|Konya Büyükşehir Belediye Stadyumu||Konya|37.9462|32.4881|stadyum
11787082|İstanbul Deniz Müzesi|Beşiktaş|İstanbul|41.0417|29.0056|muze
1972163|Yassıada|Adalar|İstanbul|40.8644|28.9933|ada
3084314|Uzunada||İzmir|38.5017|26.7139|ada
2388359|Tahtalı Dağı||Antalya|36.5363|30.4422|dag
3294735|Çinili Köşk|Fatih|İstanbul|41.0120|28.9812|saray
6055664|Bin Tepe Lidya Tümülüsleri||Manisa|38.5769|27.9933|sutun
806711|Bankalar Caddesi|Beyoğlu|İstanbul|41.0239|28.9737|sokak
611484|Honaz Dağı||Denizli|37.6786|29.2845|dag
868012|Sapanca Gölü|Serdivan|Sakarya|40.7167|30.2500|su
3088422|Kartalkaya|Seben|Bolu|40.5903|31.8081|kayak
3320220|Surp Garabet Manastırı||Muş|38.9611|41.1917|kilise
1158600|Damlataş Mağarası||Antalya|36.5423|31.9882|magara
2211116|Satala||Gümüşhane|40.0261|39.5906|sutun
2483550|Eski Valide Camii||İstanbul|41.0189|29.0236|cami
2719788|Molla Çelebi Camii|Beyoğlu|İstanbul|41.0321|28.9906|cami
250026|Bursa Yenişehir Havalimanı||Bursa|40.2550|29.5625|ucak
285236|Kıztaşı|Fatih|İstanbul|41.0155|28.9502|sutun
3119451|Gıduts Manastırı||Van|38.6096|43.0850|kilise
617518|Apameia Kibotos||Afyonkarahisar|38.0710|30.1660|sutun
1015617|Yoros Kalesi|Beykoz|İstanbul|41.1786|29.0944|kale
1163824|Batman Havalimanı||Batman|37.9322|41.1164|ucak
1318876|Pinara||Muğla|36.4897|29.2569|sutun
1431199|Denizli Çardak Havalimanı|Çardak|Denizli|37.7888|29.7012|ucak
1431262|Erzincan Havalimanı||Erzincan|39.7100|39.5269|ucak
1526709|Giresun Adası||Giresun|40.9289|38.4361|ada
907974|Tell Tayinat Höyüğü||Hatay|36.2475|36.3764|sutun
1247291|Theodosius Forumu|Fatih|İstanbul|41.0097|28.9636|sutun
556417|Ankara 19 Mayıs Stadyumu|Altındağ|Ankara|39.9401|32.8455|stadyum
1585196|Mardan Spor Kompleksi||Antalya|36.9070|30.8929|stadyum
6043077|Beyazıt Meydanı|Fatih|İstanbul|41.0105|28.9677|meydan
6047559|Kefken Adası|Kandıra|Kocaeli|41.2161|30.2608|ada
2064336|Aziz Pavlus Kilisesi|Tarsus|Mersin|36.9141|34.8978|kilise
20717624|Derbe||Karaman|37.4389|33.1639|sutun
20988475|Yeni Adana Stadyumu||Adana|37.0630|35.3750|stadyum
12747162|Muradiye Külliyesi||Bursa|40.1908|29.0461|cami
4278782|Küçük Ağrı Dağı||Iğdır|39.6483|44.4137|dag
1091987|Cilo Dağı||Van|37.4857|44.0042|dag
2478029|Nazik Gölü||Bitlis|38.8611|42.2934|su
4833028|Kümbet Camii||Kars|40.6113|43.0914|kilise
2859182|İstanbul Akvaryum|Bakırköy|İstanbul|40.9642|28.8000|muze
2887370|Gotlar Sütunu|Fatih|İstanbul|41.0145|28.9854|sutun
1432103|Muş Havalimanı||Muş|38.7447|41.6539|ucak
1432867|Sivas Nuri Demirağ Havalimanı||Sivas|39.8138|36.9035|ucak
1572049|Gazi Ahmet Paşa Camii|Fatih|İstanbul|41.0211|28.9292|cami
1756200|Zeuksippos Banyoları|Fatih|İstanbul|41.0069|28.9786|hamam
2058733|Defterdar Camii||İstanbul|41.0420|28.9376|cami
617524|Apamea Myrlea|Mudanya|Bursa|40.3764|28.8833|sutun
1058264|Cendere Köprüsü|Kahta|Adıyaman|37.9329|38.6085|kopru
1171924|Daskyleion||Balıkesir|40.1322|28.0522|sutun
1307034|Ağrı Havalimanı||Ağrı|39.6544|43.0272|ucak
1315027|Kars Havalimanı||Kars|40.5586|43.0989|ucak
48816032|Atatürk Maskı|Buca|İzmir|38.4061|27.1458|anit
1411652|Parion|Biga|Çanakkale|40.4162|27.0703|sutun
1431244|Elazığ Havalimanı||Elazığ|38.6050|39.2939|ucak
1431619|Kahramanmaraş Havalimanı||Kahramanmaraş|37.5386|36.9533|ucak
1310950|Panionion|Kuşadası|Aydın|37.7039|27.3300|sutun
1346784|Efes Müzesi||İzmir|37.9490|27.3679|muze
778224|Alabanda|Çine|Aydın|37.5978|27.9588|sutun
843241|Antalya Müzesi||Antalya|36.8856|30.6797|muze
636888|Hatay Arkeoloji Müzesi||Hatay|36.2019|36.1600|muze
487013|Anastasios Suru||İstanbul|41.2000|28.3333|kale
5214669|Dana Adası||Mersin|36.1891|33.7698|ada
5617575|Kuşadası Körfezi||Aydın|37.8414|27.1336|plaj
8053362|Yeşil Türbe||Bursa|40.1814|29.0747|cami
8077814|Çukurova Uluslararası Havalimanı||Mersin|36.8969|35.0675|ucak
1818013|Dolmabahçe Saat Kulesi|Beşiktaş|İstanbul|41.0376|28.9964|kule
279048|İassos|Milas|Muğla|37.2781|27.5856|sutun
2330055|Ihlamur Kasrı|Beşiktaş|İstanbul|41.0507|29.0012|saray
2719230|Büyük Saray Mozaikleri Müzesi|Fatih|İstanbul|41.0044|28.9767|muze
5995439|Gürsel Aksel Stadyumu||İzmir|38.3969|27.0757|stadyum
17512849|Gaziantep Stadyumu|Şehitkâmil|Gaziantep|37.1239|37.3825|stadyum
18823111|Myndos|Bodrum|Muğla|37.0547|27.2281|sutun
1559343|Göllü Dağ|Çiftlik|Niğde|38.2547|34.5446|dag
2079847|İstanbul Aşkenaz Sinagogu||İstanbul|41.0252|28.9751|sinagog
3397053|Malabadi Köprüsü||Diyarbakır|38.1535|41.2037|kopru
6018069|Artos Dağı||Van|38.2463|43.1066|dag
1394625|Kanuni Sultan Süleyman Köprüsü|Büyükçekmece|İstanbul|41.0218|28.5706|kopru
1532943|Surp Giragos Ermeni Kilisesi||Diyarbakır|37.9107|40.2388|kilise
1797436|Küçükçekmece Gölü||İstanbul|41.0056|28.7469|su
3675845|Balık Gölü||Ağrı|39.7739|43.5672|su
4809067|Uluabat Gölü||Bursa|40.1726|28.5908|su
601695|Marmara Gölü||Manisa|38.6166|28.0155|su
1021881|Büyükçekmece Gölü||İstanbul|41.0667|28.5531|su
551616|Süreyya Operası||İstanbul|40.9880|29.0290|sahne
3122010|Çarpanak Adası||Van|38.6069|43.0847|ada
1776325|Deyrulzafarân Manastırı||Mardin|37.2994|40.7926|kilise
3076126|III. Ahmed Çeşmesi|Fatih|İstanbul|41.0083|28.9812|cesme
33056658|Pınargözü Mağarası||Isparta|37.6956|31.3092|magara
3404565|Rahmi M. Koç Müzesi|Fatih|İstanbul|41.0423|28.9493|muze
1433025|Tekirdağ Çorlu Havalimanı||İstanbul|41.1383|27.9192|ucak
1433288|Çanakkale Havalimanı||Çanakkale|40.1350|26.4242|ucak
1462894|Helenopolis||Kocaeli|40.7200|29.5000|sutun
194810|Atarneus||İzmir|39.0914|26.9213|sutun
582306|Zonguldak Havalimanı||Zonguldak|41.5064|32.0886|ucak
996090|Kırkgöz Kemeri||Antalya|36.3488|30.2075|kopru
1030285|Mardin Prof. Dr. Aziz Sancar Havalimanı||Mardin|37.2233|40.6317|ucak
1324870|Elaiussa Sebaste|Erdemli|Mersin|36.4836|34.1737|sutun
646120|Arsamosata||Elazığ|38.6609|39.5109|sutun
908494|Puruşhanda||Aksaray|38.4114|33.8358|sutun
1524213|Mamure Kalesi|Anamur|Mersin|36.0808|32.8944|kale
999074|Çandarlı Körfezi||İzmir|38.8808|26.9611|plaj
1247271|Arkadios Forumu||İstanbul|41.0077|28.9430|meydan
793169|Aynalıkavak Kasrı||İstanbul|41.0379|28.9553|saray
647896|Sillyon||Antalya|36.9907|30.9864|sutun
3394745|Yıldız Saat Kulesi|Beşiktaş|İstanbul|41.0499|29.0098|kule
4833521|Aşiyan Müzesi|Beşiktaş|İstanbul|41.0827|29.0535|muze
272699|Çavuştepe||Van|38.3530|43.4611|kale
8077521|Çankaya Köşkü||Ankara|39.8892|32.8644|saray
9148422|Alişar Höyüğü|Sorgun ilçesi|Yozgat|39.6061|35.2614|sutun
1543487|Alsancak Mustafa Denizli Stadyumu||İzmir|38.4373|27.1508|stadyum
1848789|Alinda||Aydın|37.5581|27.8297|sutun
2450228|Meryem Kilisesi||İzmir|37.9449|27.3392|kilise
2617627|Devlet Mezarlığı|Yenimahalle|Ankara|39.9369|32.8072|muze
3083368|Paşalimanı Adası|Erdek|Balıkesir|40.4761|27.6186|ada
28806346|Zerzevan Kalesi|Çınar|Diyarbakır|37.6083|40.4992|kale
7878579|Bozdağlar||Manisa|38.3552|27.7395|dag
3393562|Ahrida Sinagogu|Fatih|İstanbul|41.0329|28.9455|sinagog
2873544|Bağdat Caddesi||İstanbul|40.9534|29.0952|sokak
2825493|Adır Adası||Van|38.8667|43.3500|ada
1518263|Seyhan Barajı ve Hidroelektrik Santrali|Yüreğir|Adana|37.0393|35.3320|baraj
1676200|Işıklı Gölü|Çivril|Denizli|38.2316|29.9003|su
12060961|Karatay Medresesi||Konya|37.8750|32.4929|cami
5626500|Gökmedrese||Sivas|39.7443|37.0167|cami
291045|Yedi Kilise||Van|38.4496|43.4608|kilise
2626115|Beşkilise||Kars|40.3806|43.3764|kilise
140152|Zafer Anıtı|Altındağ|Ankara|39.9417|32.8547|anit
8052263|Yeni Cuma Camii||Trabzon|41.0011|39.7225|kilise
718048|Arykanda||Antalya|36.5135|30.0599|sutun
752699|Pitane|Dikili|İzmir|38.9283|26.9375|sutun
769197|Selge||Antalya|37.2283|31.1279|sutun
3329724|Galatasaray Müzesi|Beyoğlu|İstanbul|41.0338|28.9775|muze
2797197|Santralistanbul||İstanbul|41.0665|28.9461|muze
1432849|Sinop Havalimanı||Sinop|42.0158|35.0664|ucak
1779332|Nysa||Aydın|37.8878|28.1512|sutun
94668|Alahan Manastırı||Mersin|36.7794|33.3656|kilise
218118|Hıdırlık Kulesi||Antalya|36.8814|30.7036|fener
571082|Antandros|Edremit ilçesi|Balıkesir|39.5758|26.7906|sutun
12810075|Iğdır Havalimanı||Iğdır|39.9831|43.8664|ucak
14303983|Şırnak Şerafettin Elçi Havalimanı||Şırnak|37.3639|42.0556|ucak
6418951|Aziz Yuhanna Katedrali||İzmir|38.4287|27.1397|kilise
1033178|Bana Manastırı||Erzurum|40.6681|42.2700|kilise
1164133|Tokat Havalimanı||Tokat|40.3117|36.3736|ucak
1164142|Amasya Merzifon Havalimanı|Merzifon İlçesi|Amasya|40.8325|35.5164|ucak
1164320|Balıkesir Havalimanı||Balıkesir|39.6192|27.9258|ucak
1361187|Stratonikeia|Yatağan|Muğla|37.3138|28.0592|sutun
1431667|Kastamonu Uzunyazı Havalimanı||Kastamonu|41.3047|33.7908|ucak
4849566|Baksı Müzesi||Bayburt|40.3856|40.5664|muze
4305538|Mren Katedrali||Kars|40.2421|43.6630|kilise
557517|Ankuwa||Ankara|40.0833|33.5000|sutun
1451843|Suvla Koyu|Eceabat ilçesi|Çanakkale|40.3041|26.2267|plaj
607439|Tavşan Adası||İstanbul|40.8194|29.1125|ada
4118534|Trabzon Müzesi||Trabzon|41.0050|39.7266|muze
4287964|İnce Minareli Medrese||Konya|37.8728|32.4902|cami
391065|Samuha||Sivas|39.6197|36.5282|sutun
119771|Notion|Menderes|İzmir|37.9928|27.1975|sutun
4845769|Bous Forumu||İstanbul|41.0100|28.9531|meydan
1728921|Karakuş Tümülüsü|Kahta|Adıyaman|37.8694|38.5880|anit
320876|Abide-i Hürriyet|Şişli|İstanbul|41.0681|28.9821|anit
15622502|Küçük Ayvasıl Kilisesi||Trabzon|41.0061|39.7233|kilise
2292038|Skepsis||Çanakkale|39.8028|26.6861|sutun
6762196|Ekinlik|Marmara|Balıkesir|40.5450|27.4775|ada
6920390|Davraz Dağı||Isparta|37.7545|30.7268|dag
4837427|Babadağ||Muğla|36.5303|29.1809|dag
1247312|Mese||İstanbul|41.0084|28.9713|sokak
1337971|Tortum Şelalesi||Erzurum|40.6607|41.6687|selale
1374176|Birecik Barajı ve Hidroelektrik Santrali|Nizip|Gaziantep|37.0539|37.8899|baraj
1278759|Eber Gölü||Afyonkarahisar|38.6432|31.1696|su
1785767|Koz Kalesi||Hatay|36.1039|36.1928|kale
7231152|Haydarpaşa Limanı||İstanbul|41.0033|29.0139|vapur
893292|Boraboy Gölü||Amasya|40.8039|36.1537|su
3119445|Aziz Bartalmay Manastırı|Başkale|Van|38.1450|44.2101|kilise
4793210|Surp Asdvadzadzin Patriklik Kilisesi|Fatih|İstanbul|41.0045|28.9613|kilise
4810216|Mogan Gölü||Ankara|39.7678|32.7919|su
2062428|Kutsal Havariler Manastırı||Muş|38.6958|41.5195|kilise
308010|Oşki|Uzundere|Erzurum|40.6137|41.5421|kilise
195587|Çineköy Yazıtı|Yüreğir|Adana|36.7983|35.2603|anit
322920|Alman Çeşmesi|Fatih|İstanbul|41.0071|28.9767|cesme
780117|Limyra||Antalya|36.3420|30.1702|sutun
3269761|Rumeli Feneri|Sarıyer|İstanbul|41.2342|29.1122|fener
2372030|Herakleia Cybistra||Konya|37.5058|34.0517|sutun
1433143|Uşak Havalimanı||Uşak|38.6796|29.4816|ucak
1433329|Şanlıurfa GAP Havalimanı||Şanlıurfa|37.4500|38.9000|ucak
1578614|Hagios Polieuktos Kilisesi||İstanbul|41.0144|28.9531|kilise
1643467|Kibira||Burdur|37.1601|29.4892|sutun
1758695|Allianoi|Bergama|İzmir|39.2348|27.3056|sutun
2085773|Philadelphia||Manisa|38.3466|28.5114|sutun
2140586|Komana Pontika||Tokat|40.3574|36.6386|sutun
186373|Oinoanda|Seydikemer|Muğla|36.8096|29.5500|sutun
609532|Myrina|Aliağa|İzmir|38.8401|26.9855|sutun
1264524|Isparta Süleyman Demirel Havalimanı||Isparta|37.8650|30.3819|ucak
1431233|Balıkesir Koca Seyit Havalimanı||Balıkesir|39.5546|27.0138|ucak
4702037|Akyatan Gölü||Adana|36.6366|35.2551|su
4893908|Karyanda||Muğla|37.1333|27.3833|sutun
3916615|Zafer Havalimanı||Kütahya|39.1114|30.1300|ucak
4775050|Mezopotamya Antakyası||Şanlıurfa|37.2290|39.7558|sutun
1420248|Hoşap Kalesi|Gürpınar|Van|38.3169|43.8017|kale
1187869|Denizli Atatürk Stadyumu||Denizli|37.7659|29.0823|stadyum
3384325|Kubadabad Sarayı|Beyşehir|Konya|37.7433|31.4388|saray
3394116|İstanbul Havacılık Müzesi||İstanbul|40.9639|28.8258|muze
4343512|Ermeniler Tarafından Katledilen Şehit Türkler Anıt ve Müzesi||Iğdır|39.9368|44.0795|muze
6000313|Eski Saray||İstanbul|41.0111|28.9642|saray
4103428|Van Müzesi||Van|38.5047|43.3411|muze
7070378|Tophane Saat Kulesi||İstanbul|41.0267|28.9829|kule
107475211|Müze Gazhane||İstanbul|40.9975|29.0433|muze
5117030|Saint Benoît Latin Katolik Kilisesi|Beyoğlu|İstanbul|41.0250|28.9766|kilise
12808383|Alanya Oba Stadyumu||Antalya|36.5626|32.0791|stadyum
3288771|Theodosius Limanı|Fatih|İstanbul|41.0047|28.9522|sutun
6053470|Uzunköprü||Edirne|41.2761|26.6767|kopru
6067075|Sivas Arena||Sivas|39.7285|36.9842|stadyum
1936352|Gemlik Körfezi||Bursa|40.4167|28.9167|plaj
2254939|Karaada||Muğla|36.9739|27.4625|ada
26959195|Yesemek Taş Ocağı ve Heykel Atölyesi||Gaziantep|36.9044|36.7458|sutun
17512831|Yeni Eskişehir Stadyumu||Eskişehir|39.7625|30.4677|stadyum
3620|Şapinuva|Ortaköy|Çorum|40.2528|35.2375|sutun
6783457|Maslak Kasrı|Sarıyer|İstanbul|41.1847|29.0417|saray
18210713|Hagios Mokios Sarnıcı|Fatih|İstanbul|41.0103|28.9347|sarnic
1152384|Daphne Sarayı||İstanbul|41.0060|28.9760|saray
4180162|Karapınar Düzlüğü||Konya|37.6700|33.6500|dag
4811146|Galatasaray Adası|Beşiktaş|İstanbul|41.0597|29.0396|ada
962205|Yamanlar Dağı||İzmir|38.5346|27.1870|dag
1295761|Selimiye Camii||Konya|37.8704|32.5041|cami
733877|Karadağ||Karaman|37.3994|33.1471|dag
2574216|Manavgat Şelalesi||Antalya|36.8133|31.4545|selale
131421221|Beylerbeyi Camii||Edirne|41.6827|26.5551|cami
2743371|İstanbul Oyuncak Müzesi|Kadıköy|İstanbul|40.9759|29.0707|muze
2073624|Esma Sultan Yalısı|Beşiktaş|İstanbul|41.0475|29.0275|saray
6587092|Ladik Gölü||Samsun|40.9068|36.0133|su
7695481|Tekor Bazilikası||Kars|40.3714|43.4147|kilise
22083679|Kurtuluş Camii|Şahinbey|Gaziantep|37.0603|37.3757|kilise
3301243|Caferağa Medresesi|Fatih|İstanbul|41.0096|28.9788|cami
3561109|Manastır Mescidi||İstanbul|41.0174|28.9284|kilise
5533865|Gençlik Parkı|Altındağ|Ankara|39.9369|32.8506|agac
2611551|Dicle Barajı ve Hidroelektrik Santrali||Diyarbakır|38.2312|40.1766|baraj
2727504|Horomos Manastırı||Kars|40.5197|43.6292|kilise
5185642|Emirgân Korusu|Sarıyer|İstanbul|41.1083|29.0525|agac
5642498|Haliç Köprüsü||İstanbul|41.0436|28.9418|kopru
3275365|Gökçeada Havalimanı|Gökçeada|Çanakkale|40.2011|25.8822|ucak
1431866|Syedra||Antalya|36.4412|32.1524|sutun
157816|Olba||Mersin|36.5808|33.9253|sutun
165377|Faustinopolis||Niğde|37.6583|34.7236|sutun
6071846|Sokollu Mehmet Paşa Camii|Beyoğlu|İstanbul|41.0250|28.9678|cami
7199786|Piyale Paşa Camii|Beyoğlu|İstanbul|41.0446|28.9660|cami
952748|Şar|Tufanbeyli|Adana|38.3300|36.3300|muze
38174028|Sokollu Mehmed Paşa Camii|Lüleburgaz|Kırklareli|41.4075|27.3514|cami
4696460|Ahırkapı Feneri|Fatih|İstanbul|41.0063|28.9854|fener
4831092|Aydın Çıldır Havalimanı||Aydın|37.8150|27.8892|ucak
5273857|Dicle Köprüsü||Diyarbakır|37.8872|40.2288|kopru
5005317|Büyükada Rum Yetimhanesi||İstanbul|40.8608|29.1233|sutun
372545|Arabissus||Kahramanmaraş|38.2390|36.9060|sutun
1522793|Varda Köprüsü|Karaisalı|Adana|37.2434|34.9768|kopru
1420267|Yeni Rize Şehir Stadyumu||Rize|41.0420|40.5732|stadyum
1424724|Selinus||Antalya|36.2611|32.2847|sutun
1313279|Herakleia|Milas|Muğla|37.5019|27.5247|sutun
779669|Elaia|Bergama|İzmir|38.9425|27.0442|sutun
1347916|Sultantepe Höyüğü||Şanlıurfa|37.0503|38.9061|sutun
3462866|Mersin Stadyumu||Mersin|36.8206|34.5389|stadyum
3563362|Nyssa|Ortaköy|Aksaray|38.9543|33.9592|sutun
3671773|Saint Peter ve Saint Paul Kilisesi|Beyoğlu|İstanbul|41.0247|28.9731|kilise
3701681|Atatürk Müzesi|Şişli|İstanbul|41.0564|28.9872|muze
107540426|Hatay Stadyumu||Hatay|36.2584|36.2078|stadyum
189263|Zelve Ören Yeri||Nevşehir|38.6692|34.8642|sutun
340272|Akhilleion|Ezine|Çanakkale|39.9150|26.1525|sutun
6046415|Kızılay Meydanı||Ankara|39.9206|32.8536|meydan
6055249|Alaeddin Camii||Sinop|42.0264|35.1483|cami
6099597|Samsun 19 Mayıs Stadyumu|Tekkeköy|Samsun|41.2278|36.4575|stadyum
12840560|Umut Köprüsü||Iğdır|39.6553|44.8033|kopru
1997570|Antiochos Sarayı||İstanbul|41.0074|28.9751|saray
32239|Santa Maria Draperis Kilisesi|Beyoğlu|İstanbul|41.0328|28.9765|kilise
28451127|Eryaman Stadyumu|Etimesgut|Ankara|39.9800|32.6139|stadyum
6102069|İzmir Arkeoloji Müzesi||İzmir|38.4139|27.1281|muze
6428726|Konak Meydanı||İzmir|38.4189|27.1287|meydan
54413070|Aziz Polikarp Kilisesi||İzmir|38.4256|27.1357|kilise
19611724|Kocaeli Stadyumu||Kocaeli|40.7747|30.0175|stadyum
28220963|Edirne Müzesi||Edirne|41.6789|26.5606|muze
6596128|Kösedağ||Ağrı|39.8954|42.6436|dag
8080254|Alsancak Garı|Konak|İzmir|38.4390|27.1480|tren
1682878|Munzur Vadisi Millî Parkı||Tunceli|39.4892|39.6250|agac
2574448|İtalyan Sinagogu||İstanbul|41.0256|28.9725|sinagog
2887254|Basmane Garı||İzmir|38.4225|27.1436|tren
953442|Gaziantep Arkeoloji Müzesi|Şehitkâmil|Gaziantep|37.0689|37.3784|muze
6043606|Zağnos Paşa Camii||Balıkesir|39.6486|27.8797|cami
6095201|Küre Dağları Millî Parkı||Kastamonu|41.6677|33.1414|agac
6011652|Trabzon Kalesi||Trabzon|41.0037|39.7198|kale
2090725|Köprülü Kanyon||Antalya|37.2959|31.1407|dag
15856901|Bingöl Dağları||Muş|39.3330|41.3330|dag
2260764|Hirfanlı Barajı ve Hidroelektrik Santrali||Kırşehir|39.2728|33.5187|baraj
12810554|Kızıl Kilise||Aksaray|38.2598|34.4285|kilise
41806732|Aziz Vukolos Kilisesi||İzmir|38.4215|27.1477|kilise
1090270|Çatalan Barajı ve Hidroelektrik Santrali||Adana|37.1984|35.2827|baraj
3656281|Amik Gölü||Hatay|36.3000|36.3000|su
5681606|Hatice Sultan Yalısı|Beşiktaş|İstanbul|41.0490|29.0296|saray
829582|Vazelon Manastırı|Maçka|Trabzon|40.7598|39.5300|kilise
4171154|Durusu Gölü||İstanbul|41.3399|28.5711|su
5117225|Surp Kevork Kilisesi|Fatih|İstanbul|41.0019|28.9330|kilise
20472836|Galata Surp Krikor Lusavoriç Kilisesi|Beyoğlu|İstanbul|41.0257|28.9784|kilise
830472|Kaymaklı Manastırı||Trabzon|40.9819|39.7448|kilise
3675542|Behram Paşa Camii||Diyarbakır|37.9094|40.2342|cami
2493895|Konyaaltı Plajı||Antalya|36.8650|30.6444|plaj
1934539|Oymapınar Barajı ve Hidroelektrik Santrali||Antalya|36.9087|31.5317|baraj
322910|Abonuteikhos||Kastamonu|41.9740|33.7660|sutun
362627|Seleukia||Antalya|36.8737|31.4756|sutun
510000|Andriake||Antalya|36.2296|29.9585|sutun
529237|Anemurium Antik Kenti|Anamur|Mersin|36.0242|32.8025|sutun
3177640|Zeleia||Balıkesir|40.2036|27.5951|sutun
15228897|İstanbul Demiryolu Müzesi|Fatih|İstanbul|41.0153|28.9772|muze
6085777|Fenerbahçe Feneri||İstanbul|40.9681|29.0319|fener
6447963|İstanbul Resim ve Heykel Müzesi||İstanbul|41.0279|28.9843|muze
1430723|Afyon Havalimanı||Afyonkarahisar|38.7264|30.6011|ucak
704167|Arsameia|Kahta|Adıyaman|37.9428|38.6569|kale
56907|Mesih Paşa Camii|Fatih|İstanbul|41.0219|28.9434|cami
1163924|Kelainai||Afyonkarahisar|38.0717|30.1656|sutun
1164314|Siirt Havalimanı||Siirt|37.9781|41.8392|ucak
1200190|Deriner Barajı ve Hidroelektrik Santrali||Artvin|41.1700|41.8703|baraj
5052424|İskenderun Latin Katolik Kilisesi|İskenderun|Hatay|36.5869|36.1653|kilise
4819031|Etimesgut Havalimanı|Etimesgut|Ankara|39.9498|32.6886|ucak
2635905|Gaziura||Tokat|40.4041|36.0591|sutun
7256680|Pteria||Yozgat|39.7483|35.0656|sutun
1507977|Manisa 19 Mayıs Stadyumu|Şehzadeler|Manisa|38.6233|27.4396|stadyum
1135276|Dr. Necmettin Şeyhoğlu Stadyumu||Karabük|41.2044|32.6202|stadyum
1145385|Telmessos||Muğla|36.6183|29.1178|sutun
1234913|Elaeus|Eceabat ilçesi|Çanakkale|40.0545|26.2233|sutun
1329616|Dicle Tüneli||Diyarbakır|38.5297|40.5474|sutun
1375099|Euromos|Milas|Muğla|37.3742|27.6750|sutun
808168|Bargylia|Milas|Muğla|37.2000|27.5755|sutun
616079|Synnada|Şuhut|Afyonkarahisar|38.5333|30.5500|sutun
636876|Adıyaman Müzesi||Adıyaman|37.7628|38.2781|muze
4081181|Beycesultan|Çivril|Denizli|38.2500|29.7000|sutun
4812882|Antalya Atatürk Müzesi||Antalya|36.8805|30.7077|muze
11951926|Tieion||Konya|41.5589|32.0224|sutun
1535701|İsmetpaşa Stadyumu||Kocaeli|40.7631|29.8542|stadyum
195019|Adana Arkeoloji Müzesi|Seyhan|Adana|36.9951|35.3137|muze
202974|Kanlıdivane||Mersin|36.5256|34.1794|sutun
15961666|Ahmet Hamdi Tanpınar Edebiyat Müze Kütüphanesi|Fatih|İstanbul|41.0110|28.9783|muze
6051732|Alanya Arkeoloji Müzesi||Antalya|36.5441|31.9886|muze
15818405|Yakutiye Medresesi|Yakutiye|Erzurum|39.9064|41.2720|cami
6076508|Çukurbostan|Fatih|İstanbul|41.0260|28.9499|sarnic
1799531|Labranda|Milas|Muğla|37.4189|27.8200|sutun
2168194|Kızıl Avlu|Bergama|İzmir|39.1219|27.1833|sutun
1997580|Lausus Sarayı||İstanbul|41.0078|28.9754|saray
2107863|Gelidonya Burnu||Antalya|36.6361|30.5572|sutun
6074122|Onur Anıtı|İlkadım|Samsun|41.2891|36.3365|anit
6078807|Fildamı Sarnıcı|Bakırköy|İstanbul|40.9931|28.8861|sarnic
20474091|Hacı Bektaş-ı Veli Türbesi||Nevşehir|38.9428|34.5622|cami
6920664|Erek Dağı||Van|38.4541|43.4952|dag
15256839|Ilgaz Dağı Millî Parkı||Çankırı|41.0531|33.7019|agac
16825097|Üsküdar Selimiye Camii||İstanbul|41.0097|29.0166|cami
4471126|Abdi İpekçi Caddesi||İstanbul|41.0499|28.9917|sokak
6067842|Soğuksu Millî Parkı|Kızılcahamam|Ankara|40.4653|32.6214|agac
19931239|İğneada Longoz Ormanları Millî Parkı|Demirköy|Kırklareli|41.8194|27.9539|agac
24915911|Atatürk Müze Köşkü||Ankara|39.8890|32.8643|saray
417007|Akdeniz Üniversitesi Stadyumu||Antalya|36.8936|30.6467|stadyum
18209673|Pertev Paşa Camii||Kocaeli|40.7628|29.9310|cami
6031479|Gala Gölü Millî Parkı||Edirne|40.7542|26.2314|agac
6025863|Karatepe-Aslantaş Millî Parkı||Osmaniye|37.3164|36.2386|agac
1642544|Opiza Manastırı||Artvin|41.2236|42.0353|kilise
1647825|Rüstem Paşa Kervansarayı||Edirne|41.6757|26.5555|carsi
1927376|Karkamış Barajı ve Hidroelektrik Santrali|Birecik|Şanlıurfa|36.8705|38.0299|baraj
7401331|Nissalı Aziz Gregor Kilisesi||Trabzon|41.0095|39.7306|kilise
8062008|Yusufeli Barajı ve Hidroelektrik Santrali||Artvin|40.8161|41.6447|baraj
6111551|Suğla Gölü||Konya|37.3300|32.0050|su
1089366|Kesikköprü Barajı ve Hidroelektrik Santrali||Ankara|39.3956|33.4209|baraj
4810695|Eymir Gölü||Ankara|39.8239|32.8244|su
256099|Borçka Barajı ve Hidroelektrik Santrali||Artvin|41.3496|41.6866|baraj
3503565|Sultan Hanı||Aksaray|38.2479|33.5467|carsi
17379799|Akdeniz Heykeli||İstanbul|41.0331|28.9771|anit
447172|Altınkaya Barajı||Samsun|41.3634|35.7241|baraj
1467574|5 Ocak Stadyumu||Adana|36.9990|35.3297|stadyum
28657490|Çamlıca Kulesi||İstanbul|41.0164|29.0655|kule
6067386|Kültürpark||İzmir|38.4278|27.1447|agac
55603498|Alacami||Osmaniye|37.3731|36.1028|kilise
4529784|Peynirlikönü Mağarası||Mersin|36.3150|32.7789|magara
2058725|Maarifi Camii||İstanbul|40.8883|29.1906|cami
3269712|Lyrnessos|Burhaniye|Balıkesir|39.5082|27.0820|sutun
3515347|Hrisopolis||İstanbul|41.0264|29.0178|sutun
2512389|Veliefendi Hipodromu||İstanbul|40.9869|28.8892|sutun
1432697|Yılankale||Adana|37.0144|35.7478|kale
579389|Antiocheia Ad Cragum||Antalya|36.1502|32.4288|sutun
15119905|Mastaura||Aydın|37.9445|28.3639|sutun
15222582|Hakkâri Yüksekova Selahaddin Eyyubi Havalimanı||Van|37.5501|44.2377|ucak
18926963|Titus Tüneli||Hatay|36.1228|35.9292|sutun
6094056|Bisanthe|Süleymanpaşa|Tekirdağ|40.9784|27.5080|sutun
6049801|Sokullu Mehmet Paşa Camii|Büyükçekmece|İstanbul|41.0222|28.5761|cami
1425353|Mallus|Karataş|Adana|36.5632|35.3813|sutun
617520|Apameia||Şanlıurfa|37.0667|37.8836|sutun
628719|Larissa||İzmir|38.6676|27.0314|sutun
1164085|Eskişehir Hava Üssü||Eskişehir|39.7822|30.5828|ucak
1293474|Pepuza||Uşak|38.4081|29.4614|sutun
4115638|Nusret||Çanakkale|40.1489|26.3987|vapur
5637873|Hadım İbrahim Paşa Camii||İstanbul|41.0060|28.9230|cami
1093331|Citharizon||Bingöl|38.8740|40.6420|sutun
840044|Yenikent ASAŞ Stadyumu||Ankara|40.0115|32.5024|stadyum
668147|Konya Atatürk Stadyumu||Konya|37.8654|32.4833|stadyum
4080909|Beşik Koyu||Çanakkale|39.8183|26.1273|plaj
4165990|Domuztepe Höyüğü||Kahramanmaraş|37.3210|37.0357|sutun
4679495|Adam Mickiewicz Müzesi|Beyoğlu|İstanbul|41.0388|28.9771|muze
4822274|Salih Adası||Muğla|37.1533|27.5139|ada
6026873|Irgandı Köprüsü||Bursa|40.1820|29.0708|kopru
6015752|Meriç Köprüsü||Edirne|41.6635|26.5522|kopru
388470|11 Nisan Stadyumu||Şanlıurfa|37.1478|38.8068|stadyum
474939|Cennet ve Cehennem||Mersin|36.4525|34.1056|magara
4273774|II. Mahmud Türbesi|Fatih|İstanbul|41.0085|28.9725|cami
4765980|Ankara Palas|Altındağ|Ankara|39.9406|32.8523|muze
5182750|Fethipaşa Korusu||İstanbul|41.0315|29.0255|agac
8438175|Acemhöyük||Aksaray|38.4116|33.8355|sutun
272668|Çatalada||Muğla|37.0045|27.2162|ada
14936827|Güvercinada|Kuşadası|Aydın|37.8636|27.2478|ada
6034872|Afyonkarahisar Arkeoloji Müzesi||Afyonkarahisar|38.7859|30.4729|muze
6047970|Malatya Arena|Battalgazi|Malatya|38.3373|38.4460|stadyum
2148209|Rhodiapolis||Antalya|36.3833|30.2667|sutun
2407470|Tevfik Sırrı Gür Stadyumu||Mersin|36.7863|34.6176|stadyum
54571|Ayanis Kalesi||Van|38.7083|43.2112|kale
17508044|Spor Toto Akhisar Stadyumu|Akhisar|Manisa|38.9209|27.8118|stadyum
20988336|Diyarbakır Stadyumu||Diyarbakır|37.9420|40.1200|stadyum
20988472|Konya Arkeoloji Müzesi|Meram|Konya|37.8680|32.4935|muze
6367923|Karagöl Sahara Millî Parkı||Artvin|41.2284|42.4461|agac
10744969|Beydağları Sahil Millî Parkı||Antalya|36.4028|30.4744|agac
6079009|Hatila Vadisi Millî Parkı||Artvin|41.1069|41.6583|agac
6082814|Bursa Arkeoloji Müzesi||Bursa|40.1958|29.0411|muze
6088683|İstanbul Üniversitesi Zooloji Müzesi|Fatih|İstanbul|41.0133|28.9636|muze
3531101|Harpy Anıtı|Kaş ilçesi|Antalya|36.3568|29.3179|anit
4175805|Kula Tepeleri||Manisa|38.5762|28.5485|dag
4219319|Karaim Sinagogu||İstanbul|41.0400|28.9527|sinagog
6056994|Kayış Dağı||İstanbul|40.9706|29.1642|dag
6070291|Mahmutpaşa Camii|Fatih|İstanbul|41.0111|28.9713|cami
19613348|Çengelköy Köşkü||İstanbul|41.0536|29.0549|saray
6923703|Sis Dağı||Giresun|40.8844|39.1013|dag
8047515|Yalova Atatürk Köşkü||Yalova|40.6037|29.1747|saray
6014498|Altınbeşik Mağarası Millî Parkı|İbradı|Antalya|37.0374|31.6333|agac
6029085|Kovada Gölü Millî Parkı||Isparta|37.6194|30.8708|agac
6035990|Altındere Millî Parkı|Maçka|Trabzon|40.7088|39.6487|agac
345086|Acıgöl-Nevşehir||Nevşehir|38.5370|34.6210|dag
1434038|Uludoruk||Van|37.4857|44.0045|dag
1091457|Karacaören-1 Barajı ve Hidroelektrik Santrali|Bucak|Burdur|37.3700|30.8291|baraj
1447350|Tayyare Şehitleri Anıtı||İstanbul|41.0159|28.9528|anit
1588084|Hasan Uğurlu Barajı ve Hidroelektrik Santrali||Samsun|40.9361|36.6464|baraj
2225224|Savranda Kalesi||Osmaniye|37.1489|36.4592|kale
2260172|Buldan Barajı||Denizli|38.1568|28.8439|baraj
12808789|Surp Boğos Kilisesi|Seyhan|Adana|36.9875|35.3258|kilise
6048583|Seyfe Gölü||Kırşehir|39.2152|34.3900|su
20988477|Narlıgöl||Niğde|38.3405|34.4567|su
30636395|Bolluk Gölü||Konya|38.5217|32.9269|su
1089508|Demirköprü Barajı||Manisa|38.6166|28.3117|baraj
1089647|Porsuk Barajı||Eskişehir|39.6354|30.2793|baraj
1090561|Bayramiç Barajı||Çanakkale|39.8227|26.6672|baraj
2885384|Adnan Menderes Barajı||Aydın|37.4948|28.1287|baraj
5185447|Kırım Kilisesi|Beyoğlu|İstanbul|41.0277|28.9771|kilise
1089383|Altınapa Barajı||Konya|37.8817|32.3048|baraj
674535|Kılıçkaya Barajı ve Hidroelektrik Santrali||Sivas|40.2420|38.1871|baraj
677072|Gökçekaya Barajı ve Hidroelektrik Santrali||Eskişehir|40.0331|31.0160|baraj
738309|Derbent Barajı ve Hidroelektrik Santrali||Samsun|41.4613|35.8421|baraj
794728|Ağzıkara Han||Aksaray|38.4453|34.1406|carsi
810848|Batman Barajı ve Hidroelektrik Santrali||Diyarbakır|38.1605|41.2025|baraj
820828|Berke Barajı ve Hidroelektrik Santrali||Kahramanmaraş|37.3729|36.4614|baraj
19605502|Gökmedrese|Tokat ilçesi|Tokat|40.3186|36.5515|cami
272701|Çavuşçu Gölü||Konya|38.3458|31.8768|su
15227537|Hüdavendigar Camii||Bursa|40.2024|29.0211|cami
18713089|Surp Nışan Ermeni Kilisesi|Kartal|İstanbul|40.8900|29.1876|kilise
1568966|Hahuli Manastırı||Erzurum|40.5125|41.4551|kilise
2506536|Kralkızı Barajı ve Hidroelektrik Santrali||Diyarbakır|38.3490|40.0214|baraj
3407358|Hodegon Manastırı||İstanbul|41.0090|28.9850|kilise
3653191|İşhani Manastırı||Artvin|40.7856|41.7470|kilise
4841481|Bagavan||Ağrı|39.6105|43.5177|kilise
5050393|Kars Kalesi||Kars|40.6136|43.0897|kale
1271496|Othta Eklesia||Artvin|40.8142|41.4711|kilise
20470414|Düden Gölü||Konya|39.0866|33.1460|su
6454774|Kızlar Manastırı||Trabzon|40.9985|39.7290|kilise
7916263|Varzahan Manastırı||Bayburt|40.3333|40.1167|kilise
11009071|Mor Evgin Manastırı||Mardin|37.1939|41.4303|kilise
12870139|Şeytan Kalesi||Ardahan|41.1541|43.1313|kale
12054159|Çandır Kalesi||Mersin|37.0194|34.6149|kale
3274227|Çiğli Hava Üssü|Çiğli|İzmir|38.5128|27.0100|ucak
3303460|Maşat Höyük|Zile|Tokat|40.1483|35.7622|sutun
2723626|Tebai||Balıkesir|39.5833|27.0000|sutun
1513790|Germa|Günyüzü|Eskişehir|39.5318|31.6269|sutun
2003442|Laodicea Combusta|Sarayönü|Konya|38.1922|32.3740|sutun
2112323|Elgiz Müzesi|Sarıyer|İstanbul|41.1098|29.0204|muze
117386|Amos|Marmaris|Muğla|36.7576|28.2689|sutun
117411|Tripolis Ad Meaendrum|Buldan|Denizli|38.0389|28.9510|sutun
206262|Silifke Kalesi||Mersin|36.3767|33.9156|kale
284093|Kaputaş Plajı|Kaş ilçesi|Antalya|36.2292|29.4492|plaj
14800358|Ainos||Edirne|40.7242|26.0805|sutun
17621054|Kadıkalesi|Kuşadası|Aydın|37.7915|27.2703|sutun
6104328|İskenderpaşa Camii|Beykoz|İstanbul|41.1000|29.0659|cami
6055245|Koza Hanı||Bursa|40.1843|29.0635|carsi
6061849|Buruciye Medresesi||Sivas|39.7491|37.0153|cami
6071980|Cihangir Camii||İstanbul|41.0301|28.9871|cami
6074850|Acarlar Longozu||Sakarya|41.1260|30.4594|agac
1386167|Eğri Köprü||Sivas|39.7261|37.0413|kopru
1418783|Karamağara Köprüsü||Elazığ|38.9250|38.6585|kopru
17011687|Muradiye Camii|Şehzadeler|Manisa|38.6099|27.4290|cami
462630|Tralleis|Efeler|Aydın|37.8444|27.8458|sutun
619312|Apollonia Ad Rhyndacum||Bursa|40.1696|28.6825|sutun
656904|Ariassos||Antalya|37.1811|30.4725|sutun
846250|Köprüpazar Köprüsü||Antalya|36.9144|31.1630|kopru
948243|Kastabala||Osmaniye|37.1774|36.1874|sutun
1014724|Aydos Kalesi|Sultanbeyli|İstanbul|40.9501|29.2586|kale
1040082|Sarissa||Sivas|39.3083|36.9097|sutun
1054607|Ceramus|Milas|Muğla|37.0424|27.9513|sutun
8082523|Şile Feneri||İstanbul|41.1780|29.6165|fener
60744398|İznik Su Altı Bazilikası||Bursa|40.4258|29.7098|kilise
4750771|Anadolu Feneri|Beykoz|İstanbul|41.2183|29.1528|fener
441686|Hieria||İstanbul|40.9730|29.0435|sutun
6728889|Madyto||Çanakkale|40.1839|26.3564|sutun
6978175|Patara Plajı||Antalya|36.2695|29.2924|plaj
1494288|Garip Adası||İzmir|39.0069|26.7856|ada
1434907|Iotape||Antalya|36.3206|32.2350|sutun
1025512|Cafer Höyük||Malatya|38.4166|38.7500|sutun
1237572|Kaman Kalehöyük|Kaman ilçesi|Kırşehir|39.3629|33.7867|sutun
844601|Eflatunpınar|Beyşehir|Konya|37.8257|31.6747|sutun
637009|Niğde Arkeoloji Müzesi||Niğde|37.9683|34.6725|muze
4810690|Büyükada|Karaburun|İzmir|38.6594|26.5156|ada
4819172|Ziyaret Tepe Höyüğü||Diyarbakır|37.7935|40.7930|sutun
6023471|Bodrum Antik Tiyatrosu||Muğla|37.0401|27.4215|sutun
6025379|Kemal Kaynaş Stadyumu||Karaman|37.1917|33.2203|stadyum
4701420|Akköprü|Yenimahalle|Ankara|39.9540|32.8324|kopru
6997172|Diyarbakır Arkeoloji Müzesi|Sur|Diyarbakır|37.9155|40.2426|muze
99397898|Eski Şark Eserleri Müzesi|Fatih|İstanbul|41.0113|28.9804|muze
4853221|Balıkesir Atatürk Stadyumu||Balıkesir|39.6415|27.8877|stadyum
1899754|Pompeiopolis||Kastamonu|41.5139|34.2147|sutun
3300324|Sadberk Hanım Müzesi|Sarıyer|İstanbul|41.1631|29.0478|muze
6044801|Ankara Roma Yolu|Altındağ|Ankara|39.9423|32.8560|sutun
6090164|Cumhuriyet Müzesi|Altındağ|Ankara|39.9411|32.8517|muze
12812366|Ulubey Kanyonu|Ulubey|Uşak|38.3844|29.2997|agac
2827071|İzmir Agorası||İzmir|38.4189|27.1378|sutun
2074256|Bolu Atatürk Stadyumu||Bolu|40.7360|31.6069|stadyum
6096783|Gordion Müzesi||Ankara|39.6527|31.9960|muze
60776142|Kutman Şarap Müzesi|Şarköy|Tekirdağ|40.6661|27.2450|muze
28220945|Ankara Hava Kuvvetleri Müzesi|Etimesgut|Ankara|39.9481|32.7043|muze
6373388|Kars Müzesi||Kars|40.6131|43.1100|muze
6381835|Kâzım Karabekir Stadyumu||Erzurum|39.9110|41.2380|stadyum
6820603|Aziz Antuan Latin Katolik Kilisesi||Mersin|36.8011|34.6339|kilise
6099672|Boncuklu Höyük||Konya|37.7518|32.8648|sutun
7319839|Rezan Has Müzesi|Fatih|İstanbul|41.0240|28.9597|muze
28197519|Kocaeli Arkeoloji ve Etnografya Müzesi||Kocaeli|40.7625|29.9158|muze
17989029|Aetios Sarnıcı|Fatih|İstanbul|41.0278|28.9392|sarnic
20988339|Bornova Stadyumu|Bornova|İzmir|38.4470|27.2622|stadyum
2601304|Xanthos Yazıtı||Antalya|36.3572|29.3186|sutun
11936592|Aydın Dağları||Aydın|37.9881|27.9703|dag
3404711|Yeniköy Sinagogu|Sarıyer|İstanbul|41.1182|29.0663|sinagog
15261077|Nasrullah Camii||Kastamonu|41.3772|33.7753|cami
16665138|Işıklar Dağı||Tekirdağ|40.8397|27.3183|dag
1750635|Kuşcenneti Millî Parkı|Manyas|Balıkesir|40.2500|28.0350|agac
2364904|Sultansazlığı Milli Parkı||Kayseri|38.3336|35.2661|agac
3300856|Soğukçeşme Sokağı|Fatih|İstanbul|41.0093|28.9802|sokak
4897154|Bet İsrael Sinagogu||İzmir|38.4091|27.1162|sinagog
6055477|II. Bayezid Camii||Edirne|41.6859|26.5441|cami
6061095|Aladağlar Millî Parkı|Yahyal İlçesi|Kayseri|37.8167|35.1667|agac
20472362|Tek Tek Dağları Millî Parkı||Şanlıurfa|36.8181|39.2594|agac
24915245|Marmaris Millî Parkı||Muğla|36.8458|28.2980|agac
25474174|Surp Yerrortutyun Ermeni Katolik Kilisesi|Beyoğlu|İstanbul|41.0317|28.9755|kilise
6352143|Kalepark||Trabzon|41.0076|39.7345|kale
649261|Murat Dağı||Kütahya|38.9330|29.7097|dag
851700|Sardes Sinagogu||Manisa|38.4880|28.0407|sinagog
30621465|Medetsiz Dağı||Mersin|37.3931|34.6309|dag
61074649|Çotanak Stadyumu||Giresun|40.8894|38.4395|stadyum
1771677|Madran Dağı||Aydın|37.6462|28.2426|dag
4817974|Aydos Tepesi||İstanbul|40.9317|29.2547|dag
2885200|Kılavuzlu Barajı ve Hidroelektrik Santrali||Kahramanmaraş|37.6260|36.8030|baraj
2885244|Muratlı Barajı ve Hidroelektrik Santrali||Artvin|41.4665|41.7140|baraj
6004690|Karataş Gölü||Burdur|37.3860|29.9717|su
6030769|Haçlı Gölü||Muş|39.0198|42.3001|su
1091806|Seferihisar Barajı|Seferihisar|İzmir|38.2156|26.8776|baraj
1091833|Kirazdere Barajı||Kocaeli|40.6742|29.9694|baraj
1548059|Menzelet Barajı ve Hidroelektrik Santrali||Kahramanmaraş|37.6769|36.8504|baraj
1569719|Manavgat Barajı ve Hidroelektrik Santrali||Antalya|36.8347|31.5181|baraj
2260223|Mamasın Barajı||Aksaray|38.4021|34.1321|baraj
6389586|Kennedy Caddesi||İstanbul|40.9951|28.9309|sokak
7591725|Aziz Stepanos Kilisesi||İzmir|38.4244|27.1392|kilise
31193235|Rüstem Paşa Medresesi|Fatih|İstanbul|41.0132|28.9724|cami
6102675|Kuğulu Park||Ankara|39.9019|32.8602|agac
6045094|Yamula Barajı ve Hidroelektrik Santrali||Kayseri|38.9040|35.2710|baraj
6058053|Kilitbahir Kalesi|Eceabat ilçesi|Çanakkale|40.1477|26.3796|kale
6090377|Palas Tuzla Gölü||Kayseri|39.0214|35.8150|su
1089626|Kartalkaya Barajı||Kahramanmaraş|37.4689|37.2396|baraj
1089637|Atikhisar Barajı||Çanakkale|40.1243|26.5231|baraj
1090281|Kozan Barajı||Adana|37.5185|35.8314|baraj
1090310|Beyler Barajı||Kastamonu|41.6774|33.7908|baraj
1090368|Çamlıdere Barajı||Ankara|40.3881|32.3821|baraj
1090372|Karacaören-2 Barajı ve Hidroelektrik Santrali||Burdur|37.3067|30.8089|baraj
1090378|Aslantaş Barajı ve Hidroelektrik Santrali||Osmaniye|37.2729|36.2710|baraj
1090380|Adıgüzel Barajı ve Hidroelektrik Santrali||Denizli|38.1590|29.2059|baraj
1090408|Gönen Barajı ve Hidroelektrik Santrali||Çanakkale|39.9698|27.4447|baraj
1090594|Gelingüllü Barajı||Yozgat|39.6095|35.0435|baraj
2885336|Yapraklı Barajı||Burdur|37.0293|29.4531|baraj
49313576|Tortum Gölü||Erzurum|40.6248|41.6356|su
63372587|Meryem Ana Süryani Kadim Kilisesi|Sur|Diyarbakır|37.9089|40.2306|kilise
85969772|Dikmen Vadisi||Ankara|39.8853|32.8467|agac
974488|Kestel Barajı|Bergama|İzmir|39.1322|27.1908|baraj
2885305|Suat Uğurlu Barajı ve Hidroelektrik Santrali||Samsun|41.0747|36.6710|baraj
3078440|Darb-ı Sak Kalesi||Hatay|36.5320|36.3655|kale
5347949|Çengilli Kilisesi||Kars|40.1235|42.9133|kilise
5461957|Florya Atatürk Deniz Köşkü|Bakırköy|İstanbul|40.9726|28.7825|muze
20471319|Surp Takavor Kilisesi|Kadıköy|İstanbul|40.9899|29.0243|kilise
20471350|Surp Yerrortutyun Kilisesi|Beyoğlu|İstanbul|41.0342|28.9776|kilise
2052134|Parehi Manastırı|Artvin İlçesi|Artvin|41.2519|41.9900|kale
3193521|Garmravank||Van|38.3723|42.9043|kilise
4161647|Dim Barajı ve Hidroelektrik Santrali||Antalya|36.5512|32.1403|baraj
5338337|Edirnekapı Şehitliği||İstanbul|41.0322|28.9306|anit
307943|Özlüce Barajı ve Hidroelektrik Santrali||Bingöl|39.1301|40.0881|baraj
379180|Tahtalı Barajı||İzmir|38.0886|27.0417|baraj
1089548|Almus Barajı ve Hidroelektrik Santrali||Tokat|40.4080|36.9035|baraj
6898394|Mucizeler Manastırı||Bitlis|38.8307|42.7121|kilise
6903317|Aya Yorgi Manastırı||İstanbul|40.8486|29.1189|kilise
8077662|Çengelhan Rahmi M. Koç Müzesi|Altındağ|Ankara|39.9375|32.9972|muze
13050916|Aparank Manastırı||Van|37.9667|42.7500|kilise
16851611|Kanuni Köprüsü||Edirne|41.6867|26.5590|kopru
60766863|Küçükçekmece Köprüsü|Küçükçekmece|İstanbul|40.9892|28.7701|kopru
6537899|Yarımburgaz Mağarası|Başakşehir|İstanbul|41.0754|28.7416|magara
3329580|İstanbul Çağdaş Sanat Müzesi|Beyoğlu|İstanbul|41.1343|28.5825|muze
3886424|Imsık Havaalanı||Muğla|37.1361|27.6556|ucak
2717842|Agora|Gelibolu|Çanakkale|40.5135|26.7864|sutun
2732880|İpsos|Afyonkarahisar|Afyonkarahisar|38.8562|30.5492|sutun
1720985|Kadyanda||Muğla|36.7154|29.2359|sutun
20667612|Karussa|Gerze İlçesi|Sinop|41.8025|35.1956|sutun
222261|Oluk Köprü||Antalya|37.1920|31.1811|kopru
263669|Blaundos||Uşak|38.3568|29.2106|sutun
376084|Temnos|Menemen|İzmir|38.6000|27.0667|sutun
409720|Güvercin Köprüsü||Balıkesir|40.2675|27.6023|kopru
12874891|Kervan Köprüsü||İzmir|38.4221|27.1521|kopru
15197697|İkinci Beyazıt Camii||Amasya|40.6500|35.8270|cami
16850295|İstanbul İslam|Fatih|İstanbul|41.0138|28.9796|muze
16951632|Mersin Ulu Camii||Mersin|36.7968|34.6296|cami
17017335|Nissibi Köprüsü|Gerger|Adıyaman|37.8989|38.9744|kopru
17173859|Ariarathia||Kayseri|38.7220|36.3910|sutun
18125116|Aynalıgöl Mağarası||Mersin|36.1311|33.4025|magara
19753378|Akmonya||Uşak|38.6587|29.7750|sutun
6345873|İnciburnu Feneri|Kadıköy|İstanbul|40.9926|29.0149|fener
6386921|Kemeraltı||İzmir|38.4183|27.1322|carsi
6816371|Cedrae|Ula|Muğla|36.9915|28.2059|sutun
820689|Berissa||Tokat|40.0836|36.5072|sutun
917259|Kremna|Bucak|Burdur|37.5001|30.6911|sutun
928318|Drizipara||Tekirdağ|41.3082|27.6071|sutun
969347|Gryneion|Aliağa|İzmir|38.8744|27.0692|sutun
1090245|Sır Barajı ve Hidroelektrik Santrali||Kahramanmaraş|37.5010|36.5960|baraj
1301195|Hadrianapolis||Çankırı|40.9258|32.4913|sutun
1370995|Etenna||Antalya|36.9931|31.4384|sutun
8053369|Yeşilköy Feneri|Bakırköy|İstanbul|40.9583|28.8392|fener
8077492|Çamlık Buharlı Lokomotif Müzesi||İzmir|37.8852|27.3806|muze
24934913|I. Leon Sütunu|Fatih|İstanbul|41.0133|28.9848|sutun
30634494|Beymelek Lagünü||Antalya|36.2659|30.0532|su
942877|Penkalas Köprüsü|Çavdarhisar|Kütahya|39.2008|29.6123|kopru
4775098|Antiphellos||Antalya|36.2000|29.6383|sutun
102128005|Prusias Ad Hypium||Düzce|40.8333|31.1500|sutun
4817276|TCG Pirireis|Balçova|İzmir|38.4124|27.0348|vapur
4822608|Hamaxitos|Ayvacık|Çanakkale|39.5361|26.0919|sutun
5058732|Cemil Topuzlu Açıkhava Tiyatrosu|Şişli|İstanbul|41.0458|28.9903|sahne
5201382|Gideros|Cide|Kastamonu|41.8594|32.8580|sutun
2853228|Antigonia||Hatay|36.2634|36.2301|sutun
4561854|Taşeli||Mersin|36.4961|32.6269|dag
4817294|TCG Uluçalireis||İstanbul|41.0415|28.9478|vapur
1526701|Giresun Atatürk Stadyumu||Giresun|40.9097|38.3719|stadyum
1231799|Diyarbakır Atatürk Stadyumu||Diyarbakır|37.9143|40.2215|stadyum
792822|Aya Tekla Yeraltı Kilisesi||Mersin|36.3633|33.9311|kilise
840040|Rize Atatürk Stadyumu||Rize|41.0231|40.5328|stadyum
618234|Aperlae||Antalya|36.1586|29.7836|sutun
637119|Çorum Müzesi||Çorum|40.5411|34.9511|muze
3869131|Myriandos||Hatay|36.5658|36.1104|sutun
4500686|Apollon Tapınağı|Manavgat|Antalya|36.7643|31.3864|sutun
4702051|Akça Ada||İzmir|38.4164|26.7822|ada
6021475|Barbaros Hayreddin Paşa Türbesi|Beşiktaş|İstanbul|41.0417|29.0067|cami
104823057|Boncuklu Tarla|Dargeçit|Mardin|37.5294|41.8324|sutun
109256863|Necmi Kadıoğlu Stadyumu||İstanbul|41.0242|28.6978|stadyum
4937471|Boğdan Sarayı||İstanbul|41.0297|28.9421|kilise
5034748|Deveboynu Burnu||Muğla|36.6869|27.3644|sutun
5402823|Şişli Etfal Hastanesi Saat Kulesi||İstanbul|41.0579|28.9900|kule
7905542|Uşak Arkeoloji Müzesi||Uşak|38.6742|29.4034|muze
7968654|Kurtuluş Savaşı Müzesi|Altındağ|Ankara|39.9420|32.8540|muze
1532991|Lagina|Muğla|Muğla|37.3786|28.0394|sutun
251099|Büyük Saat||Adana|36.9839|35.3303|kule
15228896|PTT İstanbul Müzesi|Fatih|İstanbul|41.0149|28.9736|muze
15917362|Mersin Deniz Müzesi||Mersin|36.8063|34.6201|muze
16002127|Ahmet Arif Edebiyat Müzesi||Diyarbakır|37.9128|40.2356|muze
16334461|Mehmet Akif Ersoy Edebiyat Müze Kütüphanesi|Altındağ|Ankara|39.9320|32.8669|muze
6031122|Hitit Güneş Kursu Anıtı||Ankara|39.9267|32.8552|anit
6036823|Mardin Kalesi||Mardin|37.3154|40.7384|kale
6048240|Atatürk|Karşıyaka|İzmir|38.4556|27.1242|anit
6068094|Tophane Saat Kulesi||Bursa|40.1875|29.0575|kule
6078216|Eskişehir Arkeoloji Müzesi||Eskişehir|39.7659|30.5133|muze
2065330|Belbaşı||Antalya|36.5775|29.9706|magara
2753064|Cebeci İnönü Stadyumu||Ankara|39.9320|32.8721|stadyum
3072276|Naum Tiyatrosu|Beyoğlu|İstanbul|41.0340|28.9781|sahne
2282045|Sidyma||Muğla|36.4096|29.1854|sutun
85743277|Aşdişad||Muş|38.9722|41.4511|sutun
6086895|İzmir Atatürk Anıtı||İzmir|38.4289|27.1344|anit
6090320|Zeyve Höyük||Niğde|37.5144|34.5794|sutun
20988528|Tekirdağ Arkeoloji ve Etnografya Müzesi|Süleymanpaşa|Tekirdağ|40.9756|27.5125|muze
17512881|Sakarya Atatürk Stadyumu|Adapazarı|Sakarya|40.7805|30.4324|stadyum
28221080|Balıkesir Kuvay-ı Milliye Müzesi||Balıkesir|39.6458|27.8794|muze
34876740|Atatürk Baraj Gölü||Adıyaman|37.5738|38.5910|su
38251727|Bursa Atatürk Müzesi||Bursa|40.1951|29.0398|muze
28136525|Sakarya Müzesi|Adapazarı|Sakarya|40.7739|30.4017|muze
28219932|Sinop Arkeoloji Müzesi||Sinop|42.0275|35.1517|muze
28136210|Şanlıurfa Arkeoloji ve Mozaik Müzesi||Şanlıurfa|37.1536|38.7817|muze
28136259|Kayseri Arkeoloji Müzesi|Melikgazi|Kayseri|38.7210|35.4888|muze
28136311|Mardin Müzesi||Mardin|37.3135|40.7348|muze
124952951|Sultan Sarnıcı|Fatih|İstanbul|41.0250|28.9500|sarnic
18410357|Kahramanmaraş Arkeoloji Müzesi||Kahramanmaraş|37.5739|36.9261|muze
20988323|Burdur Müzesi||Burdur|37.7195|30.2860|muze
25472502|Amasya Arkeoloji ve Mumya Müzesi||Amasya|40.6494|35.8247|muze
5338332|Edirne Garı||Edirne|41.6553|26.5800|tren
6922413|Nif Dağı|Kemalpaşa|İzmir|38.3879|27.3565|dag
12808845|Beyşehir Gölü Millî Parkı||Konya|37.6959|31.7140|agac
4897165|Bet Yaakov Sinagogu||İstanbul|41.0364|29.0296|sinagog
3409182|Yanbol Sinagogu|Fatih|İstanbul|41.0333|28.9483|sinagog
1593224|Bet İsrael Sinagogu|Şişli|İstanbul|41.0544|28.9857|sinagog
1911796|Belevi Anıt Mezarı||İzmir|38.0147|27.4721|anit
3409131|Ömer Paşa Camii||Antalya|36.7429|29.9142|cami
3409173|Hemdat İsrael Sinagogu||İstanbul|40.9948|29.0273|sinagog
3409797|Etz Ahayim Sinagogu||İstanbul|41.0483|29.0254|sinagog
4822239|Yunt Dağları||İzmir|38.9075|27.3075|dag
4833452|Madra Dağları||Balıkesir|39.3650|27.2217|dag
6037673|Kızıldağ Millî Parkı||Isparta|38.0264|31.3589|agac
19897831|Muradiye Camii||Edirne|41.6824|26.5648|cami
20471303|Kütahya Arkeoloji Müzesi||Kütahya|39.4172|29.9761|cami
391173|Endem Televizyon Kulesi|Büyükçekmece|İstanbul|41.0264|28.6206|kule
6027083|Bilican Dağları||Muş|38.9667|42.1667|dag
5626513|Sızır Şelalesi||Kayseri|39.3058|35.9467|selale
13650859|Omurga Dağı||Antalya|36.3967|30.4731|dag
2885173|Kapulukaya Barajı ve Hidroelektrik Santrali||Kırıkkale|39.7304|33.4837|baraj
1740373|Keşiş Gölü||Van|38.4700|43.6079|su
6001208|Pervane Medresesi||Sinop|42.0269|35.1483|cami
6003916|İmerhev Vadisi||Artvin|41.4167|42.2500|dag
6032200|Çifte Minareli Medrese||Sivas|39.7484|37.0143|cami
1091467|Gökçeada Barajı|Gökçeada|Çanakkale|40.1792|25.8668|baraj
1091478|Kuzgun Barajı ve Hidroelektrik Santrali||Erzurum|40.1868|41.0645|baraj
1091496|Çatören Barajı||Eskişehir|39.3246|30.5782|baraj
1091798|Ataköy Barajı ve Hidroelektrik Santrali||Tokat|40.4249|36.8813|baraj
1091839|Madra Barajı|Ayvalık|Balıkesir|39.2371|26.8427|baraj
1926306|Meydancık Kalesi||Mersin|36.2842|33.4297|kale
6580550|Rüstem Paşa Kervansarayı||Erzurum|39.9089|41.2739|carsi
11182263|Surp Marine Kilisesi||Muş|38.7287|41.4875|kilise
14395861|Gölcük Gölü||Isparta|37.7310|30.4942|su
31190767|Uyuz Gölü||Konya|39.2404|32.9248|su
1090606|Demirtaş Barajı||Bursa|40.2879|29.1137|baraj
1090621|Güzelhisar Barajı|Aliağa|İzmir|38.7910|27.1053|baraj
20476870|Çöl Gölü||Ankara|39.2929|32.8922|su
6098733|Kelebekler Vadisi|Fethiye|Muğla|36.4968|29.1273|dag
22911425|Eskişehir Surp Yerrortutyun Kilisesi|Sivrihisar|Eskişehir|39.4535|31.5352|kilise
24569626|Santa Maria Katolik Kilisesi||İzmir|38.4266|27.1349|kilise
30680477|Tuzla Gölü||Adana|36.7031|35.0459|su
1089459|Bayındır Barajı||Ankara|39.9150|32.9922|baraj
1089498|Gölbaşı Barajı||Bursa|40.2182|29.3187|baraj
1089550|Altınyazı Barajı||Edirne|41.0795|26.5872|baraj
1089555|Mehmetli Barajı||Osmaniye|37.5078|36.0214|baraj
1089564|Seyitler Barajı||Afyonkarahisar|38.7870|30.7880|baraj
1089619|Sevişler Barajı||Manisa|39.2630|27.5534|baraj
1089638|Medik Barajı||Malatya|38.5104|38.0629|baraj
1090263|Ömerli Barajı||İstanbul|41.0609|29.3582|baraj
1090288|Yenice Barajı ve Hidroelektrik Santrali||Eskişehir|40.0634|30.8566|baraj
1090294|Bakacak Barajı||Çanakkale|40.1835|27.0222|baraj
1090299|Düzağaç Akdeğirmen Barajı||Afyonkarahisar|38.8182|30.2151|baraj
1090318|Patnos Barajı||Ağrı|39.2731|42.8975|baraj
1090323|Doğancı-1 Barajı||Bursa|40.1139|28.9631|baraj
1090329|Nergizlik Barajı||Adana|37.2988|35.0491|baraj
1090346|Çamlıgöze Barajı ve Hidroelektrik Santrali||Sivas|40.2290|38.0761|baraj
1090362|Örenler Barajı||Afyonkarahisar|38.6134|30.2229|baraj
1090374|Akgedik Barajı||Muğla|37.3296|27.8203|baraj
1090393|Gökçe Barajı||Yalova|40.5996|29.2022|baraj
1090426|Geyik Barajı||Muğla|37.3822|27.8885|baraj
1090431|Berdan Barajı ve Hidroelektrik Santrali||Mersin|36.9660|34.8953|baraj
1090448|Karaova Barajı||Kırşehir|39.5590|33.9111|baraj
1090453|Topçam Barajı||Aydın|37.6898|28.0080|baraj
1090477|Sultanköy Barajı||Edirne|41.0378|26.4818|baraj
1090504|Balçova Barajı|Balçova|İzmir|38.3728|27.0385|baraj
1090525|Gayt Barajı||Bingöl|39.0241|40.3395|baraj
1090556|Çavdarhisar Barajı||Kütahya|39.1760|29.5836|baraj
1090567|Tercan Barajı ve Hidroelektrik Santrali||Erzincan|39.7516|40.4004|baraj
1090305|Ürkmez Barajı|Seferihisar|İzmir|38.0935|26.9554|baraj
1090529|Akyar Barajı||Ankara|40.5854|32.5797|baraj
1090589|Eğrekkaya Barajı||Ankara|40.4949|32.6659|baraj
4505024|Surp Krikor Lusavoriç Kilisesi||Kayseri|38.7175|35.4898|kilise
4812891|Atatürk Parkı||Mersin|36.7956|34.6300|agac
1061822|Handzta Manastırı||Artvin|41.2464|42.0708|kilise
1089262|Damsa Barajı||Nevşehir|38.5538|34.9217|baraj
1089269|Selevir Barajı||Afyonkarahisar|38.5130|30.7178|baraj
1089330|Gölköy Barajı||Bolu|40.6950|31.5328|baraj
1089374|Karaçomak Barajı||Kastamonu|41.3188|33.7447|baraj
1089396|Hasanlar Barajı ve Hidroelektrik Santrali||Düzce|40.9102|31.2767|baraj
420151|Akköprü Barajı ve Hidroelektrik Santrali||Muğla|36.8978|28.9022|baraj
612091|Kırklareli Barajı||Kırklareli|41.7390|27.2791|baraj
959535|Kurtboğazı Barajı||Ankara|40.2699|32.7008|baraj
966723|Sille Barajı||Konya|37.9264|32.4003|baraj
980943|Maksutlu Barajı||Sivas|39.3778|36.4949|baraj
384511|Kozağacı Barajı||Burdur|37.0259|29.6359|baraj
584704|Sarayözü Barajı||Amasya|40.9202|35.1947|baraj
598946|Çaygören Barajı||Balıkesir|39.2723|28.2176|baraj
743041|Kızıldamlar Barajı||Bilecik|40.0408|30.1172|baraj
979619|Büyükorhan Barajı||Bursa|39.7939|28.9189|baraj
2885387|Çubuk-2 Barajı||Ankara|40.2881|33.0204|baraj
5121015|Cinnah Caddesi||Ankara|39.8925|32.8564|sokak
15622515|Pelekete Manastırı|Mudanya|Bursa|40.3894|28.7533|kilise
16894345|Loulon||Niğde|37.5830|34.6985|kale
17513529|Mersin Atatürk Anıtı||Mersin|36.7936|34.6253|anit
20471109|Lisieux’lü Azize Tereza Kilisesi|Altındağ|Ankara|39.9355|32.8605|kilise
20471609|Taksim Surp Harutyun Kilisesi||İstanbul|41.0351|28.9841|kilise
1674132|Silvan Barajı ve Hidroelektrik Santrali||Diyarbakır|38.2937|41.0219|baraj
195876|İpek Yolu Köprüsü||Kars|40.5044|43.5728|kopru
2636923|Alara Kasrı||Antalya|36.6986|31.7294|kale
2656330|Tokatlıyan Oteli||İstanbul|41.0342|28.9783|carsi
4752590|Ança Manastırı||Artvin|41.1922|42.1097|kilise
6098591|Maçka Demokrasi Parkı||İstanbul|41.0441|28.9937|agac
7565101|Surp Nişan Manastırı||Sivas|39.8409|36.9424|kilise
16947921|III. Ahmed Çeşmesi||İstanbul|41.0268|29.0154|cesme
15728104|Nimara Mağarası||Muğla|36.8130|28.2970|magara
96092101|Azize Meryem Ana Kilisesi||Adana|36.9861|35.3275|kilise
6065286|Meke Krater Gölü||Konya|37.6861|33.6403|su
11934549|Magarsa|Karataş|Adana|36.5442|35.3462|sutun
2450857|Trebenna||Antalya|36.8756|30.4575|sutun
2902947|Samandıra Hava Üssü||İstanbul|40.9928|29.2156|ucak
1432010|Nisa|Kaş ilçesi|Antalya|36.4419|29.6296|sutun
1675450|Juliopolis Nekropolü|Nallıhan|Ankara|40.1273|31.5624|sutun
1720231|Loryma|Marmaris|Muğla|36.5661|28.0153|sutun
1738167|Kelenderis||Mersin|36.1425|33.3181|sutun
474357|Hemite Kalesi||Osmaniye|37.1886|36.0944|kale
568043|Gargara|Ayvacık|Çanakkale|39.5335|26.5387|sutun
12873003|Karaduvar||Mersin|36.8089|34.6039|sutun
12878026|Thymbra|Ezine|Çanakkale|39.8899|26.2882|sutun
15806224|Dokimeion||Afyonkarahisar|38.8626|30.7507|sutun
16890425|Serrion Teichos|Şarköy|Tekirdağ|40.7505|27.3244|sutun
17057722|Cromna||Bartın|41.8296|32.6709|sutun
17631591|Tisna|Aliağa|İzmir|38.7729|27.0656|sutun
6427503|Kolonai|Ezine|Çanakkale|39.6770|26.1664|sutun
6984286|Neandreia|Ezine|Çanakkale|39.7197|26.2703|sutun
7101665|Orestias||Edirne|41.6667|26.5667|sutun
7123145|Paktye|Gelibolu|Çanakkale|40.4854|26.7807|sutun
7134113|Paradeniz||Mersin|36.2946|33.9978|su
662555|TCG Hızırreis||Kocaeli|40.7601|29.9166|vapur
863532|Binbirkilise||Karaman|37.4313|33.1171|sutun
1090638|Gezende Barajı||Mersin|36.5285|33.1944|baraj
1282166|Tokmar Kalesi||Mersin|36.2564|33.7706|kale
1355896|Ermenek Barajı||Karaman|36.5682|32.9678|baraj
6031340|Şah Sultan Camii||İstanbul|41.0534|28.9359|cami
8080241|İstinyePark|Sarıyer|İstanbul|41.1104|29.0329|avm
27058189|Ashâb-ı Kehf Külliyesi|Afşin|Kahramanmaraş|38.2483|36.8553|sutun
30622293|Akyayan Gölü|Karataş|Adana|36.5970|35.5148|su
42171362|Çanakkale Savaşları Gelibolu Tarihî Alanı|Eceabat ilçesi|Çanakkale|40.1703|26.3677|agac
50812205|Teimiussa||Antalya|36.1971|29.8502|sutun
64827485|Achaion Limen|Aliağa|İzmir|38.8582|27.0395|sutun
4734309|Alopeconnesus|Gelibolu|Çanakkale|40.3139|26.2494|sutun
5237722|TCG Gayret||Kocaeli|40.7602|29.9168|vapur
5303887|Doğançay Müzesi|Beyoğlu|İstanbul|41.0358|28.9784|muze
4808759|Assesos|Didim|Aydın|37.4886|27.3372|sutun
5024669|Calynda|Dalaman|Muğla|36.7396|28.8311|sutun
6011695|Pordoselene|Ayvalık|Balıkesir|39.3367|26.6548|sutun
1139057|Krateia||Bolu|40.7988|32.1953|sutun
3343437|Nora||Aksaray|38.2719|34.3746|kale
5015603|Kaberia||Tokat|40.5896|36.9550|sutun
11926875|Isaura Palaea||Konya|37.1901|32.2450|sutun
65088749|Bithynium||Bolu|40.7395|31.6116|sutun
1518636|19 Eylül Stadyumu||Ordu|40.9824|37.8783|stadyum
959497|Körtik Tepe||Batman|37.8140|40.9895|sutun
1413514|Tavium||Yozgat|39.8589|34.5068|sutun
1297810|Karşı Kilise||Nevşehir|38.7407|34.6348|kilise
1336601|Kerkenes||Yozgat|39.7500|35.0656|sutun
1347187|Epiphaneia||Hatay|36.9732|36.1206|sutun
637053|Silifke Müzesi||Mersin|36.3736|33.9422|muze
637114|Çanakkale Arkeoloji Müzesi||Çanakkale|40.1333|26.4100|muze
997619|Buca Arena|Buca|İzmir|38.3951|27.1928|stadyum
3555969|Adrasteia||Çanakkale|40.3920|27.2683|sutun
4159913|Can Hasan 1||Karaman|37.2630|33.3313|sutun
5996651|Santa Maria Katolik Kilisesi|Bornova|İzmir|38.4657|27.2199|kilise
6009963|Sıhhiye||Ankara|39.9278|32.8550|meydan
6014101|Yazılı Kanyon||Isparta|37.4531|30.8761|agac
6014804|Adana Atatürk Evi Müzesi|Seyhan|Adana|36.9886|35.3319|muze
6015876|Aksaray Müzesi||Aksaray|38.3611|33.9936|muze
4785413|Manisa Müzesi|Yunusemre|Manisa|38.6148|27.4008|muze
6977923|İncir Adası|Foça|İzmir|38.6733|26.7275|ada
4903971|Jüpiter Tapınağı||Mersin|36.3758|33.9300|sutun
6060241|Dikili Körfezi||İzmir|39.0822|26.8072|plaj
1796799|Köşk Höyük||Niğde|37.8475|34.6122|sutun
15533769|Haldun Taner Sahnesi|Kadıköy|İstanbul|40.9918|29.0232|sahne
16334462|Tarsus Müzesi||Mersin|36.9170|34.8921|muze
6032321|Tokat Müzesi||Tokat|40.3161|36.5468|muze
6037443|Bursa Ormancılık Müzesi||Bursa|40.2006|29.0307|muze
6039096|Sırçalı Medrese|Meram|Konya|37.8700|32.4939|cami
6052546|Bergama Müzesi|Bergama|İzmir|39.1167|27.1758|muze
6053676|Muğla Müzesi|Muğla|Muğla|37.2172|28.3681|muze
6034758|Cumhuriyet Meydanı|Konak|İzmir|38.4290|27.1343|meydan
6099419|Atatürk ve Kurtuluş Savaşı Müzesi||Ankara|39.9250|32.8369|muze
11173914|Vefa Stadyumu|Fatih|İstanbul|41.0278|28.9390|stadyum
11938576|Neonteikhos|Menemen|İzmir|38.6544|27.0320|sutun
14544632|Şanlıurfa Kalesi||Şanlıurfa|37.1454|38.7840|sutun
1743491|Leukai|Menemen|İzmir|38.5467|26.8568|sutun
1963565|Paşabeleni|Bozyazı|Mersin|36.0963|32.9758|sutun
6027650|Karantina Adası||İzmir|38.3733|26.7867|ada
6098528|Değirmentepe Höyüğü|Battalgazi|Malatya|38.4597|38.4657|sutun
31192398|Zeynel Bey Türbesi||Batman|37.7250|41.4227|cami
20988531|Lozan Anıtı|Edirne|Edirne|41.6526|26.5201|muze
27690711|Danyal Makamı||Mersin|36.9171|34.8973|sutun
17622498|Miletopolis|Mustafakemalpaşa|Bursa|40.0835|28.3165|sutun
28136615|Akhisar Müzesi|Akhisar|Manisa|38.9203|27.8372|muze
28222145|Orak Adası|Foça|İzmir|38.6922|26.7161|ada
30324763|Lületaşı Müzesi||Eskişehir|39.7628|30.5247|muze
30623170|İsmet İnönü Evi Müzesi|Adalar|İstanbul|40.8781|29.0933|muze
30632378|Tersane Adası||Muğla|36.6706|28.9192|ada
30632862|Kalem Adası||İzmir|39.0036|26.7950|ada
30634601|Panayır Adası||Aydın|37.3267|27.3306|ada
30667936|Orak Adası||Muğla|36.9736|27.5936|ada
6370300|Kargı Adası||Muğla|36.9515|27.3052|ada
6580884|Pınarbaşı||Konya|37.4939|33.0192|sutun
7818606|Amintas Kaya Mezarı||Muğla|36.6183|29.1178|sutun
42789078|Abdi İpekçi Barış Anıtı|Şişli|İstanbul|41.0494|28.9917|anit
16958844|Ulus Meydanı|Altındağ|Ankara|39.9417|32.8544|meydan
17153004|Boğsak||Mersin|36.2672|33.8267|ada
18639253|Gözne Kalesi||Mersin|36.9922|34.5742|kale
28220970|Amasra Müzesi|Amasra İlçesi|Bartın|41.7469|32.3831|muze
28220988|Karaman Müzesi||Karaman|37.1826|33.2118|muze
28221137|Sivas Atatürk ve Kongre Müzesi||Sivas|39.7497|37.0137|muze
28222063|Yılanlı Ada||Mersin|36.1133|33.3678|ada
28530450|Venedik Sarayı|Beyoğlu|İstanbul|41.0297|28.9772|saray
124283487|Meryem Ana Doğuş Kilisesi|Sarıyer|İstanbul|41.1605|29.0421|kilise
18410359|Malatya Müzesi|Battalgazi|Malatya|38.3428|38.3244|muze
20474042|Adalar Müzesi||İstanbul|40.8561|29.1247|muze
20988313|Aydın Arkeoloji Müzesi|Efeler|Aydın|37.8467|27.8625|muze
20988467|Kırklareli Müzesi||Kırklareli|41.7336|27.2247|muze
23581795|Kızılada||Muğla|36.6577|29.0465|ada
24883371|İzmir Atatürk Müzesi||İzmir|38.4356|27.1406|muze
24896928|Çilingoz Tabiat Parkı||İstanbul|41.4442|28.2042|agac
25379775|Karkamış Köprüsü|Karkamış|Gaziantep|36.8301|38.0246|kopru
4833468|Mersin Körfezi||Mersin|36.6221|34.7058|plaj
12716020|Karakız Göleti||Mersin|36.8486|34.2231|su
7247329|Alay Köşkü|Fatih|İstanbul|41.0110|28.9783|saray
12810764|Mayor Sinagogu|Beyoğlu|İstanbul|41.0397|28.9514|sinagog
6085802|Ankara Sinagogu||Ankara|39.9355|32.8605|sinagog
4765968|Türk Hava Kurumu Müzesi|Etimesgut|Ankara|39.9476|32.7052|muze
99647256|Hakkâri Cilo ve Sat Dağları Millî Parkı||Van|37.4986|43.9597|agac
6051954|Seyit Battal Gazi Camii|Seyitgazi|Eskişehir|39.4421|30.6947|cami
6053376|Hunad Hatun Camii|Melikgazi|Kayseri|38.7207|35.4914|cami
20476559|Sarıkamış-Allahüekber Dağları Millî Parkı||Kars|40.3020|42.6145|agac
21526234|Hekatomnos Anıt Mezarı|Milas|Muğla|37.3150|27.7828|anit
6094187|Uludağ Millî Parkı||Bursa|40.0722|29.2214|agac
17508384|Mehmetçiğe Saygı Anıtı|Eceabat ilçesi|Çanakkale|40.2201|26.2850|anit
18844210|Güllük Dağı Millî Parkı||Antalya|36.9883|30.4678|agac
30622212|Kurşunlu Camii||Eskişehir|39.7628|30.5253|cami
34872751|Göztepe Dağı||Muş|39.1135|41.8463|dag
6012869|Binboğa Dağları||Kahramanmaraş|38.3213|36.6377|dag
4833832|Madur Dağı||Trabzon|40.7806|39.8122|dag
19611707|Kızılkaya Dağı||Kayseri|37.7968|35.1557|dag
116044582|Eğri Minare||Aksaray|38.3768|34.0293|cami
131526469|Surp Boğos Ermeni-Katolik Kilisesi|Sarıyer|İstanbul|41.1623|29.0469|kilise
2885009|Akköy Barajı||Kayseri|38.3183|35.0286|baraj
2885011|Alibey Barajı||İstanbul|41.1010|28.9204|baraj
2885168|Kalecik Barajı||Osmaniye|37.1476|36.4593|baraj
2885191|Korkuteli Barajı||Antalya|37.0810|30.1656|baraj
2885225|Manyas Barajı ve Hidroelektrik Santrali||Balıkesir|39.9747|27.7817|baraj
6018254|Hatuniye Medresesi||Karaman|37.1829|33.2114|cami
1091506|Darlık Barajı||İstanbul|41.1152|29.5683|baraj
1091516|Murtaza Barajı||Niğde|38.1516|34.5817|baraj
1091540|Dumluca Barajı||Mardin|37.4162|40.1417|baraj
1091549|Polat Barajı||Malatya|38.1265|37.7798|baraj
1091559|Yedikır Barajı||Amasya|40.7756|35.5703|baraj
1091809|Belpınar Barajı||Tokat|40.1830|35.9493|baraj
1091821|İkizcetepeler Barajı||Balıkesir|39.4918|27.9393|baraj
1966853|Mor Yakup Kilisesi||Mardin|37.0670|41.2152|kilise
7161864|Pembe Köşk|Çankaya|Ankara|39.8948|32.8609|muze
7265250|Kol Kalesi||Ardahan|41.4415|42.6307|kale
7624208|Strobilos||Muğla|36.9806|27.3167|kale
8082521|Şifaiye Medresesi||Sivas|39.7484|37.0149|cami
12811372|Perili Köşk|Sarıyer|İstanbul|41.0891|29.0566|saray
6898338|Surp Minas Kilisesi||Erzurum|39.9224|41.1826|kilise
38250650|Mehmet Şakir Paşa Medresesi||Nevşehir|38.5834|34.8983|cami
1090615|Yayladağı Barajı||Hatay|35.9455|36.0605|baraj
1090627|Bademli Barajı||Burdur|37.4340|29.9095|baraj
1090633|Gazibey Barajı||Sivas|39.3304|36.6654|baraj
1090672|Boztepe Barajı||Tokat|40.1758|35.8708|baraj
97162737|Üsküdar Surp Krikor Lusavoriç Kilisesi||İstanbul|41.0367|29.0303|kilise
31188404|Sahabiye Medresesi|Kocasinan|Kayseri|38.7234|35.4868|cami
20476882|Yay Gölü||Kayseri|38.3353|35.2647|su
20987669|Şuhut Atatürk Evi|Şuhut|Afyonkarahisar|38.5302|30.5418|muze
21201418|Surp Pırgiç Ermeni Hastanesi Şapeli|Zeytinburnu|İstanbul|40.9941|28.9153|kilise
96417932|Büyük Valide Hanı|Fatih|İstanbul|41.0138|28.9684|carsi
97001393|Sultan Hanı||Kayseri|38.9729|35.8953|carsi
97316427|Tortum Kalesi||Erzurum|40.3406|41.4699|kale
101041805|Büyük Yeni Han|Fatih|İstanbul|41.0134|28.9693|carsi
6044485|Dil Gölü||Aydın|37.5876|27.1878|su
22977314|Bursa Protestan Kilisesi||Bursa|40.1804|29.0660|kilise
1089503|Kemer Barajı ve Hidroelektrik Santrali||Aydın|37.5722|28.5250|baraj
1089569|May Barajı||Konya|37.5091|32.5653|baraj
1089575|Kayacık Barajı|Oğuzeli|Gaziantep|36.8227|37.5685|baraj
1089587|Çamgazi Barajı||Adıyaman|37.6818|38.1412|baraj
1089592|Tatlarin Barajı||Nevşehir|38.6197|34.4896|baraj
1089599|Gülüç Barajı||Zonguldak|41.2439|31.4836|baraj
1089603|Akkaya Barajı||Niğde|37.9188|34.6088|baraj
1089615|Gümüşler Barajı||Niğde|38.0091|34.7587|baraj
1089629|Kızılsu Barajı||Burdur|37.3376|30.5629|baraj
1089645|Enne Barajı||Kütahya|39.4725|29.8660|baraj
1090262|Koçköprü Barajı ve Hidroelektrik Santrali||Van|39.1219|43.3291|baraj
1090275|Asartepe Barajı||Ankara|40.1449|32.3860|baraj
1090278|Çayboğazı Barajı||Antalya|36.5280|29.6826|baraj
1090286|Mumcular Barajı||Muğla|37.1178|27.6600|baraj
1090293|Kaymaz Barajı||Eskişehir|39.5432|31.2175|baraj
1090302|Uluköy Barajı||Amasya|40.7787|36.3944|baraj
1090309|Ağcaşar Barajı||Kayseri|38.1848|35.3956|baraj
1090317|Hasanağa Barajı||Bursa|40.1615|28.7930|baraj
1090334|Armağan Barajı||Kırklareli|41.8834|27.4363|baraj
1090339|Yaylakavak Barajı||Aydın|37.5760|27.8043|baraj
1090354|Bozkır Barajı|Ortaköy|Aksaray|38.7644|34.0867|baraj
1090355|Seve Barajı||Kilis|36.7356|37.2426|baraj
1090359|Güldürcek Barajı||Çankırı|40.5688|32.9504|baraj
1090386|Kozlu Barajı||Zonguldak|41.4204|31.8018|baraj
1090401|Uluborlu Barajı||Isparta|38.0587|30.4146|baraj
1090415|Çakmak Barajı||Samsun|41.1098|36.6335|baraj
1090421|Gölova Barajı||Sivas|40.0450|38.6226|baraj
1090436|Yarseli Barajı||Hatay|36.1937|36.3270|baraj
1090440|Çavdır Barajı||Burdur|37.0721|29.7296|baraj
1090445|Sarıbeyler Barajı||Balıkesir|39.4081|27.6089|baraj
1090460|Alaçatı Barajı||İzmir|38.2828|26.4060|baraj
1090471|Kunduzlar Barajı||Eskişehir|39.3564|30.5682|baraj
1090485|4 Eylül Barajı||Sivas|39.8337|37.0622|baraj
1090497|Gödet Barajı||Karaman|37.1164|33.2780|baraj
1090509|Büyükçekmece Barajı||İstanbul|41.0252|28.5707|baraj
1090514|Çorum Barajı||Çorum|40.5808|34.9888|baraj
1090533|Sazlıdere Barajı||İstanbul|41.1058|28.7183|baraj
1090536|İvriz Barajı||Konya|37.4457|34.1598|baraj
1090542|Kovalı Barajı||Kayseri|38.1702|35.1474|baraj
1090549|Sücüllü Barajı||Isparta|38.3697|31.1403|baraj
1090573|Demirdöven Barajı||Erzurum|40.0393|41.7369|baraj
1090579|Yahyasaray Barajı||Yozgat|39.5044|35.7183|baraj
2885348|Alakır Barajı||Antalya|36.4286|30.2370|baraj
4188870|Çimpe Kalesi|Şarköy|Tekirdağ|40.6444|27.0113|kale
4831853|Ayvacık Barajı||Çanakkale|39.6030|26.4528|baraj
6044471|Güvenpark||Ankara|39.9195|32.8532|agac
86315166|Saint George Kilisesi|Sur|Diyarbakır|37.9160|40.2424|kilise
1089277|Kadıköy Barajı||Edirne|40.7933|26.7732|baraj
1089288|Ayrancı Barajı||Karaman|37.3361|33.7266|baraj
1089302|Onaç-1 Barajı|Bucak|Burdur|37.4811|30.5686|baraj
1089311|Apa Barajı||Konya|37.3607|32.5461|baraj
1089321|Sürgü Barajı||Malatya|38.0349|37.8795|baraj
1089390|Darıdere Barajı||Bilecik|39.7923|29.9654|baraj
1089406|Musaözü Barajı||Eskişehir|39.6972|30.3239|baraj
1089443|Adatepe Barajı||Kahramanmaraş|38.1075|36.7392|baraj
1089450|Gebere Barajı||Niğde|38.0455|34.6374|baraj
1089455|Elmalı-2 Barajı||İstanbul|41.0763|29.1172|baraj
111825|Tbeti Manastırı||Artvin|41.3044|42.3892|kilise
267399|Erzincan Barajı||Erzincan|39.8040|39.2938|baraj
368593|Kayaboğazı Barajı||Kütahya|39.4169|29.6171|baraj
478485|Yapıaltın Barajı||Sivas|39.2978|36.4156|baraj
648039|Tahtaköprü Barajı||Gaziantep|36.8568|36.6880|baraj
736734|Afşar Barajı||Manisa|38.2461|28.6031|baraj
784158|Alaca Barajı||Çorum|40.1077|34.8385|baraj
935562|Karaidemir Barajı||Tekirdağ|40.9535|27.0071|baraj
122950173|Mor Efrem Süryani Kilisesi|Bakırköy|İstanbul|40.9597|28.8246|kilise
585514|Tayfur Barajı||Çanakkale|40.3845|26.4876|baraj
612307|Sarımehmet Barajı||Van|38.7929|43.7435|baraj
939312|Uzunlu Barajı||Yozgat|39.2555|35.4185|baraj
17515431|Kuyucuk Gölü||Kars|40.7389|43.4543|su
20471086|Aygır Gölü||Kars|40.7631|43.0031|su
20472206|Beykoz Surp Nigoğayos Kilisesi|Beykoz|İstanbul|41.1340|29.0948|kilise
111988445|Bulgur Palas|Fatih|İstanbul|41.0069|28.9439|sahne
6009704|Sinop Kalesi||Sinop|42.0237|35.1506|kale
607675|Parhali Manastırı||Artvin|40.9700|41.3830|kilise
1089643|Devegeçidi Barajı||Diyarbakır|38.0566|39.9864|baraj
1090325|Palandöken Barajı||Erzurum|39.6575|41.0223|baraj
1404389|İvriz||Konya|37.4097|34.1725|anit
7401339|Ahura Manastırı||Iğdır|39.7201|44.3785|kilise
19610522|Ankara Roma Tiyatrosu|Altındağ|Ankara|39.9421|32.8602|sutun
91682094|Şile Kalesi||İstanbul|41.1814|29.6091|kale
28221175|Çeşme Kalesi||İzmir|38.3236|26.3036|kale
8043784|Kserigordos||Bursa|40.3925|29.8042|kale
29830879|Palandöken Kayak Merkezi||Erzurum|39.8697|41.2733|kayak
6065577|Barbaros Bulvarı|Beşiktaş|İstanbul|41.0547|29.0094|sokak
6102072|İzmir Etnografya Müzesi||İzmir|38.4137|27.1285|muze
18394388|Tilkiler Mağarası|Manavgat|Antalya|36.9160|31.4982|magara
86096623|Hassuni Mağaraları||Diyarbakır|38.1366|41.0912|magara
3449521|Yenesu Mağarası|Demirköy|Kırklareli|41.6192|27.9422|magara
6041512|Misis Köprüsü||Adana|36.9567|35.6259|kopru
11906714|Artace|Erdek|Balıkesir|40.4030|27.7963|sutun
11926001|Holmi||Mersin|36.3202|33.8810|sutun
11944106|Pedesa|Bodrum|Muğla|37.0546|27.4128|sutun
3404592|Mahmutpaşa Çarşısı|Fatih|İstanbul|41.0112|28.9698|carsi
3566023|Antiochia Ad Pyramum||Adana|36.5442|35.3462|sutun
2861312|Arisba||Çanakkale|40.1998|26.5423|sutun
1437057|Sura||Antalya|36.2440|29.9448|sutun
1587735|Perre||Adıyaman|37.7917|38.3011|sutun
1640541|Hyllarima||Muğla|37.4982|28.3471|sutun
1673974|İsinda||Antalya|36.1990|29.6990|sutun
1762663|Kyaneai||Antalya|36.2466|29.8158|sutun
1882784|Lara||Antalya|36.8492|30.8129|plaj
1886340|Sultançayır Köprüsü||Balıkesir|39.8653|28.1647|kopru
20476308|Yumurtalık Lagünü||Adana|36.6767|35.6345|su
138603|Colybrassus||Antalya|36.7316|31.9754|sutun
12219946|Selymbria||İstanbul|41.0785|28.2477|sutun
12694938|Selçuk-Efes Havalimanı||İzmir|37.9506|27.3292|ucak
12811458|Pydnai||Muğla|36.3332|29.2317|sutun
12874234|Acharaka||Aydın|37.8828|28.0975|sutun
15183441|Apollonia|Kaş ilçesi|Antalya|36.1867|29.7639|sutun
15781281|Abarnis||Çanakkale|40.3783|26.7344|sutun
16330587|Mysia Stratonikea||Manisa|39.1550|27.7792|sutun
17050733|Limnai|Eceabat ilçesi|Çanakkale|40.2706|26.2727|sutun
17121842|Herakleia|Ayvalık|Balıkesir|39.3075|26.6898|sutun
17993738|Cindye|Milas|Muğla|37.1917|27.6501|sutun
19896096|Mastaura|Kaş ilçesi|Antalya|36.3348|29.8151|sutun
20051041|Milli Saraylar Resim Müzesi|Beşiktaş|İstanbul|41.0396|29.0027|muze
20457677|Kaklıç Hava Üssü|Çiğli|İzmir|38.5176|26.9774|ucak
6061648|İzmir Resim ve Heykel Müzesi|Konak|İzmir|38.4361|27.1481|muze
111503839|Nakoleia|Seyitgazi|Eskişehir|39.4456|30.6939|sutun
111530762|Lyrbe|Manavgat|Antalya|36.8748|31.4734|sutun
6056382|Nişancı Mehmet Paşa Camii||İstanbul|41.0241|28.9449|cami
6063544|İnsuyu Mağarası||Burdur|37.6594|30.3742|magara
6097357|Hacımusalar Höyüğü||Antalya|36.6315|29.8240|sutun
6452298|Cypsela|İpsala|Edirne|40.9245|26.3921|sutun
6556832|Termera||Muğla|36.9959|27.2984|sutun
6715515|ODTÜ Bilim ve Teknoloji Müzesi||Ankara|39.9020|32.7720|muze
6747679|Mancınık Kalesi||Mersin|36.5167|34.0500|kale
6820605|Mersin Deniz Feneri||Mersin|36.7842|34.6183|fener
7181244|Phellos|Kaş ilçesi|Antalya|36.2424|29.6620|sutun
17157092|Idrias|Menteşe|Muğla|37.2500|28.2500|sutun
21524009|Amasya Kalesi||Amasya|40.6553|35.8267|kale
22910095|Elâzığ Protestan Kilisesi||Elazığ|38.6772|39.2244|kilise
24646859|Kuruköprü Anıt Kilisesi||Adana|36.9897|35.3228|kilise
24915637|Çayırköy Mağarası||Zonguldak|41.4519|31.9872|magara
626172|Arapsuyu Köprüsü||Antalya|36.8809|30.6593|kopru
804692|Balbura||Burdur|36.9602|29.5611|sutun
996170|Bodrum Köprüsü|Bergama|İzmir|39.1216|27.1827|kopru
1088486|Khrysa|Ayvacık|Çanakkale|39.5364|26.1175|sutun
5957170|Hypaipa|Ödemiş|İzmir|38.2765|27.9600|sutun
6011242|Tyberissos||Antalya|36.2154|29.8564|sutun
7861543|Tirodiza|Şarköy|Tekirdağ|40.6177|27.1141|sutun
25404984|Aya Efimia Kilisesi|Kadıköy|İstanbul|40.9908|29.0251|kilise
28154829|İnceburun Feneri||Sinop|42.0969|34.9450|fener
29310814|Prymnessus|Afyonkarahisar|Afyonkarahisar|38.6975|30.5691|sutun
996022|Kemer Köprüsü|Seydikemer|Muğla|36.6934|29.3619|kopru
996150|Nysa Köprüsü||Aydın|37.9034|28.1455|kopru
5058633|Cemal Reşit Rey Konser Salonu||İstanbul|41.0481|28.9900|sahne
5446180|Feza Gürsey Bilim Merkezi||Ankara|39.9654|32.8727|muze
5551944|Caesarea Germanica||Bursa|40.1667|28.8833|sutun
93514773|Atatürk Konutu ve Demiryolları Müzesi|Altındağ|Ankara|39.9355|32.8446|muze
105944717|Aziz Pavlus Su Kuyusu||Mersin|36.9192|34.8936|muze
4896286|Apros||Tekirdağ|40.9269|27.1072|sutun
5243719|Dağlı Kalesi|Erdemli|Mersin|36.7067|34.2548|kale
5732571|Heraion-Teikhos||Tekirdağ|41.0049|27.6899|sutun
6036371|Clandras Köprüsü||Uşak|38.4079|29.4848|kopru
65119477|Aurelia Neapolis|Bozdoğan|Aydın|37.6902|28.3977|sutun
85623158|Anamur Deniz Feneri|Anamur|Mersin|36.0175|32.8028|fener
85763253|Gerga||Aydın|37.5186|28.1482|sutun
769148|Dim Mağarası||Antalya|36.5398|32.1094|magara
4780383|Apollonia||Denizli|38.0611|28.9717|sutun
4796558|Arsinoe||Mersin|36.0925|33.0221|sutun
5211024|Dalisandus||Mersin|36.6777|33.4801|sutun
17625221|Kyllene||İzmir|38.7453|26.8320|sutun
17625252|Cinolis||Kastamonu|41.9613|34.1784|sutun
20107711|Ariaramneia||Kayseri|38.1249|35.1654|sutun
20657105|Karene||İzmir|39.1790|26.8423|sutun
23581786|Kızılada Feneri||Muğla|36.6530|29.0441|fener
23705354|Madnasa||Muğla|37.1143|27.3693|sutun
1528589|Oylum Höyük||Kilis|36.6991|37.1785|sutun
937866|Sakarya Atatürk Stadı|Adapazarı|Sakarya|40.7770|30.3866|stadyum
1110361|Opera Sahnesi||Ankara|39.9352|32.8535|sahne
1117607|Gürcütepe||Şanlıurfa|37.1199|38.8459|sutun
1379828|Tilmen Höyük||Gaziantep|37.0301|36.7042|sutun
810796|Bathonea||İstanbul|41.0364|28.7330|sutun
606535|Daldis|Salihli|Manisa|38.6684|28.0752|sutun
3360967|Fransız Sarayı|Beyoğlu|İstanbul|41.0308|28.9772|saray
3495633|Isparta Atatürk Şehir Stadyumu||Isparta|37.7681|30.5611|stadyum
3677505|Antakya Hipodromu||Hatay|36.2267|36.1717|sutun
4680158|Adamkayalar||Mersin|36.4826|34.1197|sutun
4680607|Adana Sinema Müzesi|Seyhan|Adana|36.9885|35.3298|muze
4680613|Kuruköprü Anıt Müzesi ve Geleneksel Adana Evi|Seyhan|Adana|36.9894|35.3231|muze
4812885|Mersin Atatürk Evi||Mersin|36.8063|34.6203|muze
6016369|Konuralp Müzesi||Düzce|40.9039|31.1536|muze
6025192|Idebessos||Antalya|36.5547|30.2022|sutun
415525|Akalissus||Antalya|36.5273|30.2214|sutun
417663|Akhisar Şehir Stadyumu|Akhisar|Manisa|38.9166|27.8381|stadyum
4261739|Limantepe||İzmir|38.3633|26.7758|sutun
4306139|Kaleiçi Müzesi||Antalya|36.8842|30.7073|muze
4818905|Yumuktepe||Mersin|36.8000|34.6000|sutun
6914791|Morto Koyu|Eceabat ilçesi|Çanakkale|40.0500|26.2167|plaj
6962152|Namık Kemal Evi Müzesi|Süleymanpaşa|Tekirdağ|40.9790|27.5167|muze
107652034|Nuh Türbesi||Şırnak|37.3241|42.1883|cami
4994366|Tekir Ambarı||Mersin|36.3756|33.9214|sarnic
6059842|Yahya Efendi Türbesi|Beşiktaş|İstanbul|41.0457|29.0178|cami
7818640|Seydi Mahmut Hayrani Türbesi||Konya|38.3554|31.4073|cami
10842708|Şahinefendi||Nevşehir|38.4711|34.9475|sutun
12621097|Kore’de Savaşan Türk Askerleri Anıtı|Altındağ|Ankara|39.9390|32.8416|anit
1561662|Sirkeli Höyüğü||Adana|37.0039|35.7453|sutun
1740798|Kibyra||Antalya|36.6500|31.6714|sutun
12879221|Kokylion|Ayvacık|Çanakkale|39.6729|26.4102|sutun
14751553|İnandıktepe||Çankırı|40.3811|33.5353|sutun
14906213|Akkale Öreni|Erdemli|Mersin|36.5289|34.2228|sarnic
15851714|Gömeç Kulesi|Erdemli|Mersin|36.4901|34.1355|sutun
15977874|Yusuf Ziya Öniş Stadı||İstanbul|41.1725|29.0503|stadyum
6030152|Maden Adası||Balıkesir|39.3836|26.5886|ada
6031988|Balatlar Kilisesi||Sinop|42.0261|35.1572|kilise
6033590|Barbaros Anıtı|Beşiktaş|İstanbul|41.0416|29.0064|anit
6037718|Bolu Müzesi||Bolu|40.7331|31.6069|muze
6039076|Pendik Stadyumu||İstanbul|40.8880|29.2277|stadyum
6039509|Fikret Karabudak Stadyumu||Kırıkkale|39.8358|33.5037|stadyum
6042901|Mudanya Mütareke Evi|Mudanya|Bursa|40.3797|28.8817|muze
6044406|Çağdaş Cam Sanatları Müzesi||Eskişehir|39.7650|30.5219|muze
6047733|Koyun Adası||Balıkesir|40.5078|27.5786|ada
16838524|Gazi Mihal Köprüsü||Edirne|41.6767|26.5417|kopru
6053818|Türkiye İş Bankası Müzesi|Fatih|İstanbul|41.0160|28.9728|muze
6074022|Şebinkarahisar Atatürk Evi Müzesi|Şebinkarahisar|Giresun|40.2887|38.4229|muze
6078403|Konya Etnografya Müzesi|Meram|Konya|37.8667|32.4914|muze
6090202|Panorama 1453 Tarih Müzesi||İstanbul|41.0182|28.9205|muze
6094464|Kilise Tepe Höyüğü||Mersin|36.5024|33.5535|sutun
1776331|Aziz Simon Manastırı||Hatay|36.0917|36.0356|kilise
6028559|Silifke Atatürk Evi||Mersin|36.3769|33.9281|muze
1926398|Mezgitkale||Mersin|36.4667|34.0333|sutun
2397604|Tavşan Adası||Aydın|37.4203|27.2153|ada
65285189|Satleli||Artvin|41.2593|42.3273|kale
68217803|Beyazıt Hamam Kültürü Müzesi|Fatih|İstanbul|41.0098|28.9616|muze
6069887|Sait Faik Abasıyanık Müzesi||İstanbul|40.8811|29.0675|muze
6076995|Güvenlik Anıtı||Ankara|39.9200|32.8534|anit
27929635|Yerköprü Çağlayanı||Mersin|36.5324|33.2293|selale
28196026|Beçin Kalesi|Milas|Muğla|37.2750|27.7892|kale
28221064|Atatürk ve Etnografya Müzesi|Merkezefendi|Denizli|37.7829|29.0851|muze
29311636|57. Alay Şehitliği|Eceabat ilçesi|Çanakkale|40.2402|26.2923|anit
30623518|Dilburnu Tabiat Parkı||İstanbul|40.8544|29.1183|agac
30623909|Milas Müzesi|Milas|Muğla|37.3133|27.7842|muze
30632298|Pırnarlı Ada||İzmir|38.3967|26.7878|ada
30632393|Yassıca Ada||İzmir|38.4102|26.7952|ada
30635900|Mardaliç Adası||İzmir|38.9167|26.8167|ada
30640382|Çıfıt Adası|Seferihisar|İzmir|38.0461|26.8553|ada
95589831|Zafer Meydanı||Ankara|39.9245|32.8547|meydan
132134365|Emir Bayındır Mescidi||Bitlis|38.7472|42.4590|cami
6101813|Ayasuluk||İzmir|37.9555|27.3681|sutun
6104469|Oluz Höyük||Amasya|40.5457|35.6285|sutun
6366659|Kapılıkaya Kaya Mezarı||Çorum|40.7566|34.9104|cami
6367485|Eşek Adası|Karaburun|İzmir|38.4364|26.3442|ada
6454222|Küçüktavşan Adası||Muğla|37.1656|27.3714|ada
6489418|Larisa|Ayvacık|Çanakkale|39.6153|26.1453|sutun
6822803|Metelik Adası|Foça|İzmir|38.7033|26.7264|ada
6875685|Misis Mozaik Müzesi|Yüreğir|Adana|36.9575|35.6194|muze
6099676|Gazi Müzesi|İlkadım|Samsun|41.2902|36.3323|muze
7362324|Kilikya’daki Roma Yolu||Mersin|37.0500|34.9000|sutun
38251268|Harmankaya Kanyonu Tabiat Parkı||Bilecik|40.1486|30.4408|agac
48791812|Aydıncık Tabiat Parkı||Mersin|36.1478|33.3606|agac
49636840|Domuz Adası|Dalaman|Muğla|36.6614|28.8997|ada
49640075|Göcek Adası||Muğla|36.7267|28.9394|ada
51078176|Yeniyurt Kalesi|Erdemli|Mersin|36.6264|34.1303|sutun
55394544|Ahşap Eserler Müzesi||Eskişehir|39.7628|30.5253|muze
55605010|Batman Müzesi||Batman|37.8986|41.1411|muze
55611035|Eğitim Karikatürleri Müzesi||Eskişehir|39.7658|30.5256|muze
60785782|Mersin Arkeoloji Müzesi||Mersin|36.7814|34.6014|muze
63485357|Türkiye İş Bankası İktisadi Bağımsızlık Müzesi|Altındağ|Ankara|39.9428|32.8547|muze
65064318|Karagöz Müzesi||Bursa|40.2020|29.0271|muze
16892078|Harbiye Muhsin Ertuğrul Sahnesi|Şişli|İstanbul|41.0461|28.9883|sahne
28136567|Yozgat Müzesi||Yozgat|39.8233|34.8050|muze
28221091|Isparta Müzesi||Isparta|37.7708|30.5583|muze
28221100|Ordu Etnografya Müzesi||Ordu|40.9828|37.8753|muze
28221127|Nevşehir Müzesi||Nevşehir|38.6281|34.7250|muze
28221174|Rize Atatürk Evi Müzesi||Rize|41.0234|40.5342|muze
28222157|Bandırma Körfezi||Balıkesir|40.4000|28.0100|plaj
28136272|Gökyay Vakfı Satranç Müzesi|Altındağ|Ankara|39.9347|32.8629|muze
28136355|Çanakkale Deniz Müzesi||Çanakkale|40.1481|26.3997|muze
19611633|Karyağdı Hatun Türbesi|Altındağ|Ankara|39.9382|32.8562|cami
20205332|Kıbrıs Anıtı||İstanbul|41.0078|28.6363|anit
20949672|Orhan Kemal Müzesi|Beyoğlu|İstanbul|41.0305|28.9836|muze
20987701|Zafer Müzesi||Afyonkarahisar|38.7580|30.5382|muze
24915734|Falih Rıfkı Atay Tabiat Parkı|Sarıyer|İstanbul|41.1925|28.9608|agac
25338955|Arter|Beyoğlu|İstanbul|41.0409|28.9787|muze
1765238|Lidar Höyük||Adıyaman|37.5623|38.6003|sutun
4794056|Armutlu Yarımadası||Yalova|40.5500|28.9167|ada
30588302|Polonezköy Tabiat Parkı||İstanbul|41.1178|29.2103|agac
5529132|Gaziantep Garı|Şehitkâmil|Gaziantep|37.0736|37.3828|tren
5529136|Gaziantep Sinagogu||Gaziantep|37.0642|37.3816|sinagog
6100623|Atatürk Bulvarı||Ankara|39.9075|32.8556|sokak
7686789|Tarsus Şelalesi||Mersin|36.9328|34.8982|selale
12810765|Mayor Sinagogu||Bursa|40.2292|29.0918|sinagog
6081283|Ahmed Adnan Saygun Sanat Merkezi||İzmir|38.3969|27.0783|sahne
111327320|Ragıp Paşa Köşkü|Kadıköy|İstanbul|40.9631|29.0622|saray
111940451|Mihrişah Valide Sultan Camii||İstanbul|41.0486|28.9347|cami
114734090|Büklükale|Karakeçili|Kırıkkale|39.5835|33.4284|sutun
1496350|Hacınebi Höyüğü|Birecik|Şanlıurfa|37.0596|37.9750|sutun
2375573|Priene Sinagogu||Aydın|37.6586|27.2957|sinagog
3404698|Bet Avraam Sinagogu||İstanbul|41.0146|28.9773|sinagog
3409137|Hesed Le Avraam Sinagogu||İstanbul|40.8723|29.1348|sinagog
3409157|Maalem Sinagogu||İstanbul|41.0406|28.9536|sinagog
85969042|Botan Vadisi Millî Parkı|Siirt|Siirt|37.9114|41.9665|agac
98091637|Ümraniye Hekimbaşı Şehir Stadyumu|Ümraniye|İstanbul|41.0590|29.1095|stadyum
981506|Kurşunlu Şelalesi||Antalya|37.0030|30.8210|selale
6045919|Dumlupınar Stadyumu||Kütahya|39.4183|29.9917|stadyum
6069884|Huber Köşkü|Sarıyer|İstanbul|41.1348|29.0616|saray
21526378|Kayseri Garı|Kocasinan|Kayseri|38.7306|35.4775|tren
24680949|Heva||Artvin|41.4908|42.2575|dag
25474010|Surp Pırgiç Ermeni Katolik Kilisesi|Beyoğlu|İstanbul|41.0246|28.9761|kilise
25474025|Surp Andon Kilisesi|Sarıyer|İstanbul|41.1403|29.0544|kilise
25474039|Surp Levon Ermeni Katolik Kilisesi|Kadıköy|İstanbul|40.9894|29.0289|kilise
25474124|Surp Asdvadzadzin Verapokhum Kilisesi|Adalar|İstanbul|40.8721|29.1262|kilise
27876674|Güney Şelalesi||Denizli|38.1199|29.0611|selale
28155617|Hoynat Adası||Ordu|41.1175|37.7286|ada
574897|Kartal Stadyumu|Kartal|İstanbul|40.8920|29.1910|stadyum
6096486|Bağdat Köşkü|Fatih|İstanbul|41.0144|28.9845|saray
1308642|Yalnız Çam||Çanakkale|40.2304|26.2874|anit
30632445|Tavşan Adası||Bartın|41.7534|32.3885|ada
31188385|Harşena Dağı||Amasya|40.6550|35.8290|dag
6033528|Türkmen Dağı||Eskişehir|39.4313|30.3864|dag
31190485|Küpeli Dağı||Şırnak|37.5361|42.1069|dag
61077697|Ahır Dağı||Kahramanmaraş|37.6500|37.0300|dag
6015569|Samandere Şelalesi Tabiat Anıtı||Düzce|40.6895|31.2603|selale
6019728|Surp Hovhan Vosgeperan Kilisesi|Beyoğlu|İstanbul|41.0353|28.9794|kilise
954620|Herekol Dağı||Siirt|37.7635|42.4695|dag
28220935|Kisecik Kanyonu||Mersin|37.1050|34.6483|dag
2885109|Derebucak Barajı||Konya|37.3642|31.5425|baraj
2885116|Dodurga Barajı||Sinop|41.5246|34.9737|baraj
2885179|Kayalıköy Barajı||Kırklareli|41.7885|27.1355|baraj
2885194|Kültepe Barajı|Ortaköy|Aksaray|38.8152|34.1692|baraj
2885282|Sarımsaklı Barajı||Kayseri|38.8897|35.7337|baraj
6016858|Aziz Bedros Kilisesi|Şahinbey|Gaziantep|37.0587|37.3763|kilise
6018307|Taşhoron Kilisesi||Malatya|38.3525|38.3019|kilise
1091814|Sorgun Barajı||Isparta|37.8362|31.1006|baraj
1091820|Sıddıklı Barajı||Kırşehir|39.1403|33.9108|baraj
1129642|Altunhisar Barajı||Niğde|37.9801|34.3897|baraj
1748415|Onaç-2 Barajı||Burdur|37.4915|30.5697|baraj
1785613|Kovada Gölü||Isparta|37.6297|30.8839|su
2577512|Yortanlı Barajı|Bergama|İzmir|39.2284|27.3245|baraj
15079719|Servet Tazegül Spor Salonu||Mersin|36.7883|34.5503|stadyum
6370304|Kargı Barajı||Eskişehir|39.9662|31.7401|baraj
6379011|Kavakdere Barajı|Seferihisar|İzmir|38.1772|26.9016|baraj
6940214|Surp Sarkis Ermeni Ortodoks Kilisesi|Sur|Diyarbakır|37.9074|40.2326|kilise
6943631|Mut Kalesi||Mersin|36.6444|33.4339|kale
6970952|Cizre Kalesi||Şırnak|37.3289|42.1928|kale
8077464|Çaltıkoru Barajı|Bergama|İzmir|39.2433|27.3354|baraj
8080114|İmranlı Barajı||Sivas|39.8804|38.1678|baraj
12864247|Ekeki Kilisesi||Erzurum|40.3989|41.4242|kilise
12809926|Hayri Gür Spor Salonu|Ortahisar İlçesi|Trabzon|40.9866|39.8053|stadyum
31192560|İnsan Hakları Anıtı||Ankara|39.9193|32.8559|anit
1090600|Hacıhıdır Barajı||Şanlıurfa|37.7137|39.1924|baraj
6050068|Bozcaada Kalesi|Bozcaada|Çanakkale|39.8333|26.0667|kale
20476828|Dzınunt Surp Asdvadzadzni Kilisesi|Bakırköy|İstanbul|40.9768|28.8747|kilise
20477010|Yeşilköy Surp Stepanos Kilisesi|Bakırköy|İstanbul|40.9569|28.8205|kilise
20988350|Esertepe Parkı|Keçiören|Ankara|39.9881|32.8314|agac
55605154|Belenkeşlik Kalesi||Mersin|36.9722|34.5533|kule
56260254|Mardin Zinciriye Medresesi||Mardin|37.3140|40.7397|cami
64851155|Aziz Pavlus Ortodoks Kilisesi|Antakya İlçesi|Hatay|36.1999|36.1607|kilise
97207430|Canca Kalesi||Gümüşhane|40.4698|39.4527|kale
6053222|Erzincan Ovası||Erzincan|39.6867|39.6186|dag
6059641|Ümran Baradan Oyun ve Oyuncak Müzesi||İzmir|38.4133|27.1269|muze
6094921|Karamık Gölü||Afyonkarahisar|38.4167|30.8333|su
124520077|Surp Minas Kilisesi||Sivas|39.9098|37.9382|kilise
21695023|Akgöl||Van|38.4900|43.9244|su
21695302|Aygır Gölü||Bitlis|38.8364|42.8231|su
22932016|Eskişehir Surp Yerrortutyun Kilisesi|Tepebaşı|Eskişehir|39.7771|30.5191|kilise
23586307|Riva Kalesi|Beykoz|İstanbul|41.2240|29.2173|kale
24056287|Üçayak Kilisesi||Kırşehir|39.4132|34.1708|kilise
24578889|Mersin Ortodoks Kilisesi||Mersin|36.7933|34.6250|kilise
29644082|Sünnet Gölü||Bolu|40.4209|30.9559|su
30324777|Nusret Mayın Gemisi Kültür Parkı|Tarsus|Mersin|36.7572|34.8847|muze
1089584|Cip Barajı||Elazığ|38.6781|39.0677|baraj
1089635|Çoğun Barajı||Kırşehir|39.3243|34.1185|baraj
1090254|Söğüt Barajı||Kütahya|39.4237|30.1915|baraj
1090269|Gökpınar Barajı||Denizli|37.7860|29.1284|baraj
1090465|Çamköy Barajı||Balıkesir|39.4631|28.1666|baraj
1090491|Mursal Barajı ve Hidroelektrik Santrali||Sivas|39.1435|37.9810|baraj
1090518|Kızılcapınar Barajı ve Hidroelektrik Santrali||Zonguldak|41.2411|31.6167|baraj
2885309|Süloğlu Barajı||Edirne|41.7901|26.9171|baraj
2885318|Tortum Barajı||Artvin|40.6566|41.6596|baraj
2885382|Çokal Barajı||Çanakkale|40.6831|27.0074|baraj
3707521|Nilüfer Barajı||Bursa|40.0117|29.1163|baraj
4700698|Akhasan Barajı||Çankırı|40.7421|32.7961|baraj
4734770|Alpaslan-1 Barajı ve Hidroelektrik Santrali||Muş|39.0491|41.8187|baraj
4770929|Antalya Arena Spor Salonu||Antalya|36.8887|30.6732|stadyum
4900451|Beşkarış Barajı||Kütahya|38.9581|30.1515|baraj
4952946|Boğazköy Barajı||Bursa|40.1738|29.5245|baraj
6040087|Bomonti Gürcü Katolik Kilisesi|Şişli|İstanbul|41.0586|28.9828|kilise
60788217|Ardeşen Kilisesi||Rize|41.1958|41.0015|kilise
66622443|Dündar Bey Medresesi||Isparta|37.8750|30.8506|cami
426801|Germeçtepe Barajı||Kastamonu|41.4474|33.6353|baraj
516948|Sultansuyu Barajı||Malatya|38.3187|38.0518|baraj
745032|Çatak Barajı||Kastamonu|41.7845|33.6672|baraj
746356|Hancağız Barajı||Gaziantep|36.9602|37.8914|baraj
16008767|Beşiktaş Surp Asdvadzadzin Kilisesi|Beşiktaş|İstanbul|41.0445|29.0053|kilise
20470550|Simenit Gölü||Samsun|41.3025|36.9249|su
20471287|Surp Hıreşdagabed Kilisesi|Fatih|İstanbul|41.0339|28.9455|kilise
20471293|Surp Hripsimyants Kilisesi|Sarıyer|İstanbul|41.1593|29.0396|kilise
123532217|Köşk Medresesi|Melikgazi|Kayseri|38.7167|35.5105|cami
895864|Boyabat Barajı||Sinop|41.3386|35.0018|baraj
6058426|Göynük Kanyonu||Antalya|36.6828|30.5331|dag
15191796|Artvin Barajı ve Hidroelektrik Santrali||Artvin|40.9324|41.7692|baraj
683722|Çat Barajı||Adıyaman|38.0683|38.3122|baraj
2885343|Yenihayat Barajı||Çorum|40.3927|34.6671|baraj
4150019|Yuşâ Tepesi|Beykoz|İstanbul|41.1626|29.0852|anit
4737090|Altınpark|Altındağ|Ankara|39.9664|32.8791|agac
4899840|Beydağ Barajı||İzmir|38.1055|28.2151|baraj
19612605|Sülük Gölü||Bolu|40.5221|30.8745|su
20471257|Surp Garabet Ermeni Kilisesi||İstanbul|41.0209|29.0311|kilise
20471279|Surp Haç Ermeni Kilisesi||İstanbul|41.0248|29.0306|kilise
20471314|Surp Sarkis Anıt Mezar Şapeli|Zeytinburnu|İstanbul|41.0071|28.9153|kilise
20473177|Gedikpaşa Surp Hovhannes Kilisesi|Fatih|İstanbul|41.0059|28.9674|kilise
20474791|Poyrazlar Gölü|Adapazarı|Sakarya|40.8389|30.4668|su
112080881|Balat Çeşmesi|Fatih|İstanbul|41.0343|28.9469|cesme
6025389|Pertek Kalesi||Tunceli|38.8444|39.2717|kale
916854|Soğmatar Harabeleri||Şanlıurfa|36.9933|39.3375|sutun
126915860|Güvercinada Kalesi|Kuşadası|Aydın|37.8636|27.2477|kale
2636533|Alaköprü|Anamur|Mersin|36.1818|32.8949|baraj
4843099|Bahçelik Barajı ve Hidroelektrik Santrali||Kayseri|38.6766|36.2919|baraj
4992264|Berta Manastırı||Artvin|41.2489|41.9833|kilise
5626511|Göksu Parkı|Etimesgut|Ankara|39.9902|32.6482|agac
6019569|Miras|Altındağ|Ankara|39.9364|32.8441|anit
921621|Zernek Barajı ve Hidroelektrik Santrali||Van|38.3556|43.6568|baraj
1328922|Torul Barajı||Gümüşhane|40.6353|39.2314|baraj
6099157|Tokat Kalesi||Tokat|40.3175|36.5481|kale
6100078|Samsun Kalesi||Samsun|41.2942|36.3325|kale
6453946|Köprübaşı Barajı ve Hidroelektrik Santrali||Bolu|40.9892|31.9081|baraj
6772114|Marmaris Kalesi||Muğla|36.8506|28.2744|kale
19611523|Eskişehir Hayvanat Bahçesi||Eskişehir|39.7681|30.4764|agac
23774723|Mor Yakup Manastırı|Midyat|Mardin|37.4833|41.3967|kilise
64066667|Gülek Kalesi|Tarsus|Mersin|37.2700|34.7914|kale
65285170|Peterek Kalesi||Artvin|40.7460|41.4810|kale
7075372|Obruk Barajı ve Hidroelektrik Santrali||Çorum|40.7703|34.7881|baraj
8075342|Zuknin Manastırı||Diyarbakır|37.9100|40.2400|kilise
6055894|Gaziantep Hayvanat Bahçesi|Şahinbey|Gaziantep|37.0397|37.2953|agac
6454185|Kürtün Barajı ve Hidroelektrik Santrali||Gümüşhane|40.6818|39.1279|baraj
8080136|İzmir Müze Gemiler|Balçova|İzmir|38.4122|27.0341|muze
16365061|Ardanuç Kalesi||Artvin|41.1267|42.0546|kale
39048711|Çifte Köprü|Arhavi ilçesi|Artvin|41.2765|41.3760|kopru
8080271|İzmit Körfez Pisti||Kocaeli|40.7431|29.7853|stadyum
118957452|Morca Düdeni|Anamur|Mersin|36.3096|32.6603|magara
794826|Aşıklar Mağarası||Antalya|36.5294|31.9889|magara
4063050|Düdensuyu Mağarası||Antalya|37.0378|31.6333|magara
6471500|Çobandede Köprüsü||Erzurum|39.9699|41.8886|kopru
11934819|Mandane||Mersin|36.1273|33.1121|sutun
11938651|Neapolis||Muğla|37.1263|27.3780|sutun
3169139|SALT||İstanbul|41.0239|28.9735|muze
1609020|Lamos||Antalya|36.2406|32.4504|sutun
1782816|Konstantin Köprüsü||Bursa|40.2041|28.4415|kopru
1943168|Mokissos||Aksaray|38.1856|34.2072|sutun
20717572|Eukarpia||Afyonkarahisar|38.4865|30.1140|sutun
20988496|Oylat Mağarası||Bursa|39.9433|29.5906|magara
346649|Adada||Isparta|37.5752|30.9853|sutun
457697|Amblada||Konya|37.5210|31.7379|sutun
12276937|Germanicia||Kahramanmaraş|37.5761|36.9456|sutun
12716016|Karabucak Ormanı|Tarsus|Mersin|36.8833|34.8667|agac
16737855|Pioniai|İvrindi|Balıkesir|39.6262|27.5796|sutun
16950631|Mardin Eşiği||Mardin|37.4081|40.7161|dag
17155131|Gergis||Çanakkale|39.8985|26.6093|anit
17623878|Olimos|Milas|Muğla|37.3786|27.7356|sutun
17624564|Partenium|Bergama|İzmir|39.2181|27.3350|sutun
17625216|Placia||Bursa|40.3976|28.2774|sutun
17626253|Pteleon|Karaburun|İzmir|38.4833|26.4167|sutun
17633558|Halisarna|Bergama|İzmir|39.0451|27.1150|sutun
17993735|Kyllandos|Ula|Muğla|37.0677|28.4422|sutun
18285621|Birytis|Ezine|Çanakkale|39.8503|26.3758|sutun
19568927|İdyros||Antalya|36.5967|30.5733|sutun
6089785|Bali Paşa Camii|Fatih|İstanbul|41.0190|28.9440|cami
6984311|Neapolis|Şarköy|Tekirdağ|40.6361|27.1819|sutun
121090907|Akbelen Ormanı||Muğla|37.1775|27.8536|agac
6050564|Şirinyer Hipodromu|Buca|İzmir|38.3844|27.1503|sutun
6090478|Galata Mevlevihanesi|Beyoğlu|İstanbul|41.0280|28.9751|cami
6098147|Türk-İslam Eserleri Müzesi|Yıldırım|Bursa|40.1816|29.0732|muze
6436822|Kressa|Gelibolu|Çanakkale|40.3512|26.6259|sutun
6438560|Critote|Gelibolu|Çanakkale|40.4067|26.6517|sutun
65059216|Typallia||Antalya|36.8075|30.4447|sutun
1372277|Eudoksias|Sivrihisar|Eskişehir|39.4551|31.7462|sutun
17623370|Naulokhos|Söke İlçesi|Aydın|37.6391|27.2462|sutun
21523967|Akçakoca Kalesi||Düzce|41.0861|31.0928|kale
24040718|Rumelifeneri Kalesi|Sarıyer|İstanbul|41.2378|29.1110|kale
619432|Apollonis|Akhisar|Manisa|38.9147|27.6704|sutun
626773|Araxa|Seydikemer|Muğla|36.7455|29.3693|sutun
692995|Arneai||Antalya|36.4248|29.8592|sutun
1116048|Podalia||Antalya|36.6741|30.0364|sutun
1235555|Dülük|Şehitkâmil|Gaziantep|37.1519|37.3594|sutun
5987818|Ide|Gelibolu|Çanakkale|40.5041|26.6892|sutun
6006985|Korydalla||Antalya|36.3767|30.2733|sutun
28220761|Tece Kalesi||Mersin|36.7167|34.4500|kale
28497285|Zeytintaşı Mağarası|Serik|Antalya|37.0469|31.1106|magara
49321623|Kleopatra Plajı||Antalya|36.5512|31.9763|plaj
50669047|Ali Paşa Çarşısı||Edirne|41.6756|26.5528|carsi
56294628|Lydae|Dalaman|Muğla|36.6216|28.8593|sutun
56401673|Amynanda||Muğla|37.0022|27.6461|sutun
60792268|Lysimachea||İzmir|38.9972|26.8337|sutun
996029|Kemerarası Köprüsü|Seydikemer|Muğla|36.8253|29.5619|kopru
3990170|Theangela||Muğla|37.0445|27.5949|sutun
4775046|Antiochia Lamotis|Erdemli|Mersin|36.5572|34.2411|sutun
5263157|Deris|Gelibolu|Çanakkale|40.6578|26.8090|sutun
102252123|Limanköy Feneri|Demirköy|Kırklareli|41.8761|27.9861|fener
102482756|Herakleia Salbace|Tavas|Denizli|37.6226|28.9857|sutun
102800964|Kerempe Feneri||Kastamonu|42.0165|33.3381|fener
103035656|Zonguldak Feneri||Zonguldak|41.4647|31.7875|fener
103152519|Amasra Feneri|Amasra İlçesi|Bartın|41.7531|32.3831|fener
4680616|Adana Yeşiloba Hipodromu|Seyhan|Adana|36.9924|35.2296|sutun
4900443|Bahariye Mevlevihanesi||İstanbul|41.0556|28.9375|cami
5122309|Kisthene|Gömeç|Balıkesir|39.3932|26.8132|sutun
5997141|Arkas Sanat Merkezi||İzmir|38.4321|27.1368|muze
6017722|Nephelis||Antalya|36.1753|32.3829|sutun
6028979|Abdal Köprüsü||Bursa|40.2162|29.0128|kopru
65070083|Kasystes||İzmir|38.1484|26.5569|sutun
65119757|Drabos|Eceabat ilçesi|Çanakkale|40.3581|26.3359|sutun
69048047|Kaklık Mağarası|Çal|Denizli|37.8558|29.3857|magara
85754119|Corniaspa||Yozgat|39.8697|34.7675|sutun
114729598|Damalis||İstanbul|41.0253|29.0111|sutun
415943|Akarassus||Antalya|36.7349|29.9215|sutun
668809|Hierokaisareia||Manisa|38.7975|27.7919|sutun
1216892|Nenašša||Nevşehir|38.6250|34.7122|sutun
1673973|Isinda||Antalya|37.0675|30.1619|sutun
4765966|Ankara 75.Yıl Hipodromu||Ankara|39.9694|32.6822|sutun
4815732|Athyras||İstanbul|41.0340|28.5900|sutun
11925439|Herakleia||İzmir|38.6186|27.1581|sutun
11936720|Midaeium||Eskişehir|39.8001|30.8448|sutun
17266546|Dios Hieron||İzmir|38.0294|27.0811|sutun
17462724|Naksia||Muğla|37.5528|27.6591|sutun
17625751|Kolonai||Çanakkale|40.2808|26.9108|sutun
17627967|Chytrium||İzmir|38.3379|26.7419|sutun
24914922|Bodrumkale||Osmaniye|37.1775|36.1875|kale
65048810|Chadisia||Samsun|41.2881|36.5755|sutun
65048867|Coralla||Trabzon|41.0751|39.1654|sutun
65049038|Cordyle||Trabzon|41.0816|39.4967|sutun
65070125|Melia||Aydın|37.7094|27.2180|sutun
65088659|Libyssa||Kocaeli|40.7696|29.5398|sutun
65088973|Bergule||Kırklareli|41.4162|27.3612|sutun
65089120|Hyssus||Trabzon|40.9424|40.0394|sutun
65157504|Gorbeus||Ankara|39.6948|32.8745|sutun
79622594|Cyzistra||Nevşehir|38.3508|34.9573|sutun
85740078|Agatheira||Manisa|38.6614|27.6834|sutun
85757023|Dioclea||Uşak|38.6638|29.8881|sutun
1236748|Ilıpınar Höyüğü||Bursa|40.4682|29.3086|sutun
1266153|Karakabaklı||Mersin|36.4306|34.0167|sutun
4702053|Akçaabat Fatih Stadyumu||Trabzon|41.0172|39.5851|stadyum
4801578|Artuklu Sarayı|Sur|Diyarbakır|37.9163|40.2417|saray
5997799|Ödemiş Yıldız Kent Arşivi ve Müzesi|Ödemiş|İzmir|38.2271|27.9698|muze
6005169|Karadeniz Ereğli Müzesi|Karadeniz Ereğli|Zonguldak|41.2808|31.4183|muze
6006070|Çanlı Kilise||Aksaray|38.2986|34.1353|kilise
6006119|Makedon Kulesi||Edirne|41.6775|26.5523|kule
6011838|Opera Meydanı|Altındağ|Ankara|39.9373|32.8543|meydan
6016927|Konya Ereğli Müzesi||Konya|37.5158|34.0473|muze
6025817|Taşucu Atatürk Evi||Mersin|36.3178|33.8844|muze
111978995|II. Abdülhamid Anıtı|Kadıköy|İstanbul|40.9969|29.0115|anit
7169524|Perperene|Bergama|İzmir|39.2602|26.9630|sutun
107027021|Malatya Fotoğraf Makinesi Müzesi|Battalgazi|Malatya|38.3484|38.2916|muze
107360128|Dünya Kostümleri Müzesi|Büyükçekmece|İstanbul|41.0151|28.5624|muze
108923214|Eski Smyrna|Bayraklı|İzmir|38.4644|27.1700|sutun
5338331|25 Kasım Stadyumu||Edirne|41.6706|26.5544|stadyum
5519742|Gambrion||İzmir|39.0876|27.3510|sutun
6058600|İlk Kurşun Anıtı||İzmir|38.4194|27.1284|anit
8053378|Yeşilova Höyüğü|Bornova|İzmir|38.4414|27.2147|sutun
8069966|Zeytinburnu Stadyumu|Zeytinburnu|İstanbul|40.9940|28.9120|stadyum
8079507|Üçayaklı Villa Rustika|Erdemli|Mersin|36.6833|34.1000|sutun
11950409|Syangela|Bodrum|Muğla|37.0194|27.5411|sutun
1670784|Marpessos|Bayramiç|Çanakkale|39.8803|26.5203|sutun
1676185|Iğdır Şehir Stadyumu||Iğdır|39.9103|44.0294|stadyum
15056847|İsa Bey Hamamı||İzmir|37.9511|27.3654|sutun
15216608|Emirzeli|Erdemli|Mersin|36.5428|34.1023|sutun
15240935|Kuşkayası Anıtı|Amasra İlçesi|Bartın|41.7233|32.3651|anit
15263913|Çatıören|Erdemli|Mersin|36.5214|34.1261|sutun
15437964|Öküzlü Ören Yeri|Erdemli|Mersin|36.5667|34.1667|sutun
15664482|Hüseyindede Höyüğü||Çorum|40.2870|34.2328|sutun
15949956|Yanıkhan|Erdemli|Mersin|36.5833|34.2000|sutun
6029441|Gagae||Antalya|36.2888|30.3475|sutun
6030742|Frederic Barbarossa Anıtı||Mersin|36.3956|33.8436|anit
6031817|Kocaada||Muğla|36.7194|28.0228|ada
6039727|Taksiyarhis Kilisesi|Ayvalık|Balıkesir|39.3330|26.6580|kilise
6047639|17 Eylül Stadı|Bandırma|Balıkesir|40.3381|27.9848|stadyum
6055740|Maltepe Hasan Polat Stadyumu||İstanbul|40.9204|29.1312|stadyum
6098838|İkiztepe Höyüğü||Samsun|41.6140|35.8706|sutun
6063007|12 Şubat Stadyumu||Kahramanmaraş|37.5741|36.9234|stadyum
6066259|Gülbahar Hatun Camii||Trabzon|41.0034|39.7161|cami
6066514|Gedikpaşa Tiyatrosu|Fatih|İstanbul|41.0079|28.9664|sahne
6087315|Türkiye Gazeteciler Cemiyeti Basın Müzesi||İstanbul|41.0084|28.9721|muze
6096766|Çifte Saraylar|Beyoğlu|İstanbul|41.0297|28.9889|saray
12809785|Gündoğdu Meydanı||İzmir|38.4356|27.1396|meydan
12812959|İnönü Savaşları Karargâh Müzesi||Eskişehir|39.8147|30.1439|muze
13651499|Coba Höyük||Gaziantep|37.1867|36.8914|sutun
2882101|Fener Adası|Foça|İzmir|38.6753|26.7153|ada
1949487|Mossyna|Çal|Denizli|38.0956|29.2986|sutun
65068140|Latmos|Milas|Muğla|37.4981|27.5377|sutun
66371383|Sivas Arkeoloji Müzesi||Sivas|39.7554|37.0115|muze
73524111|Avrupa Pasajı|Beyoğlu|İstanbul|41.0339|28.9771|carsi
6078467|Düzgün Baba|Nazımiye|Tunceli|39.1243|39.7912|cami
6085562|Ertuğrul Gazi Türbesi||Bilecik|40.0255|30.1794|cami
6098593|Tell El Cüdeyde Höyük||Hatay|36.2677|36.5867|sutun
30667943|Orak Adası||Çanakkale|39.9186|26.0736|ada
31188348|Kadıköy Fransız Katolik Kilisesi|Kadıköy|İstanbul|40.9843|29.0255|kilise
31189340|Ayvalık Adaları Tabiat Parkı|Ayvalık|Balıkesir|39.2950|26.6283|agac
28136202|Kırşehir Müzesi||Kırşehir|39.1486|34.1586|muze
17622145|Melampagos|Menemen|İzmir|38.5657|27.1606|sutun
28222013|Hekim Adası||İzmir|38.4450|26.7658|ada
30623512|Değirmenburnu Tabiat Parkı||İstanbul|40.8839|29.0936|agac
30623797|Pullu Tabiat Parkı||Mersin|36.0875|32.9106|agac
30623995|Fatih Sultan Mehmet Tabiat Parkı|Sarıyer|İstanbul|41.1461|29.0161|agac
30624100|Cahit Sıtkı Tarancı Müzesi|Sur|Diyarbakır|37.9131|40.2356|muze
30624138|Ziya Gökalp Müzesi|Sur|Diyarbakır|37.9114|40.2342|muze
30639078|Taşucu Aslan Eyce Amfora Müzesi||Mersin|36.3175|33.8778|muze
96756361|Ara Güler Müzesi|Şişli|İstanbul|41.0582|28.9808|muze
131391138|I. Abdülhamit Türbesi|Fatih|İstanbul|41.0155|28.9741|cami
131844302|Emir Bayındır Kümbeti||Bitlis|38.7471|42.4589|cami
6101856|Havza Atatürk Evi||Samsun|40.9706|35.6588|muze
6103642|Zeytinlik Höyük|Gökçeada|Çanakkale|40.1335|25.7143|sutun
6104243|İstanbul Şehir Tiyatroları||İstanbul|41.0458|28.9858|sahne
6454808|Aşağıkaraören Göleti|Kazan|Ankara|40.2726|32.7553|su
6671120|Hançerkale||Mersin|36.5167|33.9833|sutun
112845110|Ceneviz Sarayı|Beyoğlu|İstanbul|41.0245|28.9729|saray
114098948|Yeni Ankara 19 Mayıs Stadyumu|Altındağ|Ankara|39.9401|32.8457|stadyum
6101079|Mater Dolorosa Katolik Kilisesi|İlkadım|Samsun|41.2833|36.3167|kilise
7423473|Saraçhane Köprüsü||Edirne|41.6856|26.5545|kopru
34894335|Keban Baraj Gölü||Elazığ|38.6492|39.4881|su
41573702|Sahip Ata Müzesi|Meram|Konya|37.8675|32.4944|muze
48790814|Talat Göktepe Tabiat Parkı|Erdemli|Mersin|36.5946|34.2916|agac
48791829|İncekum Tabiat Parkı||Antalya|36.6272|31.7572|agac
49097008|Cehennem Deresi Kanyonu||Artvin|41.1611|41.9767|agac
49631884|Arap Adası||Muğla|36.6514|28.1467|ada
49640080|Görecek Adası||Muğla|36.9958|27.3839|ada
54811523|Kral Kızı Hamamı||Yozgat|39.4949|35.3763|sutun
55885994|Ankara Vakıf Eserleri Müzesi|Altındağ|Ankara|39.9357|32.8550|muze
48791846|Karagöl Tabiat Parkı|Menemen|İzmir|38.5569|27.2191|agac
60791963|Polichna||İzmir|38.4291|26.5771|sutun
17266413|Khalketor|Milas|Muğla|37.3491|27.6857|sutun
17462683|Passanda|Ortaca|Muğla|36.7811|28.6929|sutun
17507999|Afyon Arena||Afyonkarahisar|38.7917|30.4797|stadyum
19610447|Akoğlu Adası||Balıkesir|39.3497|26.7139|ada
20471598|Karaca Adası||Muğla|36.9608|28.1961|ada
20949105|Bostanlı Açık Hava Arkeoloji Müzesi|Karşıyaka|İzmir|38.4553|27.0989|muze
28136539|Gelibolu Savaş Müzesi|Gelibolu|Çanakkale|40.4067|26.6681|muze
28220752|Softa Kalesi|Bozyazı|Mersin|36.1044|33.0172|kale
28220997|Söğüt Ertuğrul Gazi Müzesi||Bilecik|40.0153|30.1817|muze
28221047|Akşehir Nasreddin Hoca Arkeoloji ve Etnografya Müzesi||Konya|38.3567|31.4111|muze
28221092|Mersin Kent Tarihi Müzesi||Mersin|36.8000|34.6283|muze
28221105|Çeşme Müzesi||İzmir|38.3236|26.3031|muze
28221558|Osmaniye Kent Müzesi||Osmaniye|37.0731|36.2469|muze
22977153|Aziz Pavlus Kilisesi|Meram|Konya|37.8709|32.4933|kilise
17623236|Bargasa|Milas|Muğla|37.0220|27.7740|sutun
17625175|Pirno|Marmaris|Muğla|36.8850|28.4455|sutun
17628183|Krya|Dalaman|Muğla|36.6765|28.8571|sutun
17629060|Didymoteikhos||Çanakkale|40.2860|27.2744|sutun
17631108|Thebai|Kuşadası|Aydın|37.6344|27.1438|sutun
18127955|Mehmetçik Anıtı||Ankara|39.5747|32.0605|anit
19286328|Işıkkale||Mersin|36.4394|34.0094|sutun
20472016|Kastamonu Hükûmet Konağı||Kastamonu|41.3759|33.7788|muze
21524488|Bozcaada Saat Kulesi||Çanakkale|39.8353|26.0689|kule
23073300|Refah Şehitleri Anıtı||Mersin|36.7938|34.6286|anit
24884050|Mersin Su Müzesi||Mersin|36.8141|34.6045|muze
24884410|Mihrabat Tabiat Parkı|Beykoz|İstanbul|41.0950|29.0700|agac
24890217|Baç Köprüsü|Tarsus|Mersin|36.9212|34.9187|kopru
24898428|St. Helen Kilisesi|Karşıyaka|İzmir|38.4547|27.1145|kilise
24915681|Türkmenbaşı Tabiat Parkı|Sarıyer|İstanbul|41.1406|29.0275|agac
25379243|Sinekkale||Mersin|36.4397|34.0097|sutun
25475482|Alaçam Mübadele Müzesi|Alaçam|Samsun|41.6056|35.5969|muze
25476390|Narlıkuyu Mozaik Müzesi|Silifke|Mersin|36.4439|34.1133|muze
1659782|Imbriogon||Mersin|36.4281|33.9492|sutun
4878431|Bebek Koyu||İstanbul|41.0760|29.0450|plaj
18639251|Gökkale||Mersin|36.5167|33.9500|sutun
24915700|Bentler Tabiat Parkı||İstanbul|41.1894|28.9869|agac
25473210|33 Şehit Anıtı||Bingöl|38.9290|40.3615|anit
25475567|Toprak Adası||Aydın|37.2828|27.3664|ada
28220088|Ayvat Bendi Tabiat Parkı||İstanbul|41.1978|28.9208|agac
30623134|Sadağı Kanyonu Tabiat Parkı||Bursa|39.8703|28.9072|agac
30623345|Irmak Tabiat Parkı||İstanbul|41.1797|28.9747|agac
55624236|Mustafa Kemal Atatürk Anıtı||Antalya|36.2957|30.1495|anit
65219305|Cerrahi Aletler ve Sağlık Müzesi||Samsun|41.2806|36.3496|muze
107354811|Gümüşkum Tabiat Parkı||Mersin|36.7208|34.4953|agac
5156589|Yeşil Külliye||Bursa|40.1838|29.0620|cami
6744675|Malta Köşkü|Beşiktaş|İstanbul|41.0513|29.0159|saray
7905552|Uşak Garı||Uşak|38.6639|29.4072|tren
8077505|Çanakçı Kaya Mezarları|Erdemli|Mersin|36.5233|34.1741|anit
8080269|İzmit Garı||Kocaeli|40.7617|29.9177|tren
6076599|CSO Ada Ankara|Altındağ|Ankara|39.9330|32.8507|sahne
112614100|Simenoğlu Köşkü|Bakırköy|İstanbul|40.9583|28.8278|saray
1955065|Balıkesir Garı|Altıeylül|Balıkesir|39.6471|27.8884|tren
3409161|Bakırköy Sinagogu|Bakırköy|İstanbul|40.9783|28.8709|sinagog
6040439|Revan Köşkü|Fatih|İstanbul|41.0139|28.9845|saray
2001555|Norşuntepe Höyüğü||Elazığ|38.6189|39.4700|sutun
3409196|Caddebostan Sinagogu|Kadıköy|İstanbul|40.9741|29.0634|sinagog
3409200|Bet Nissim Sinagogu||İstanbul|41.0329|29.0315|sinagog
4680650|Adapazarı Garı|Adapazarı|Sakarya|40.7749|30.3996|tren
4690861|Ali Çetinkaya Garı||Afyonkarahisar|38.7642|30.5524|tren
4854794|Bandırma Garı||Balıkesir|40.3508|27.9594|tren
105411626|Tohma Kanyonu|Darende|Malatya|38.5691|37.4931|dag
6043205|Sülbüs Dağı||Bingöl|39.2594|40.0195|dag
6054200|Kazdağı Millî Parkı||Balıkesir|39.6386|26.7467|agac
6070729|Eskişehir Garı|Tepebaşı|Eskişehir|39.7794|30.5077|tren
19612508|Sivas Garı||Sivas|39.7395|37.0068|tren
20473521|Nene Hatun Tarihi Milli Parkı|Palandöken|Erzurum|39.9147|41.3150|agac
20988462|Kapıkaya Kanyonu||Adana|37.2444|34.9767|dag
27610263|Doğançay Şelalesi||Sakarya|40.6000|30.3717|selale
28197482|Konya Garı|Meram|Konya|37.8663|32.4764|tren
272932|Çukuriçi Höyüğü||İzmir|37.9292|27.3594|sutun
348113|Adalet Kasrı||Edirne|41.6899|26.5566|kule
416948|Akdağ||Afyonkarahisar|38.3007|29.9577|dag
6095042|Terziler Sinagogu|Beyoğlu|İstanbul|41.0241|28.9741|sinagog
28197501|Denizli Garı|Merkezefendi|Denizli|37.7868|29.0909|tren
28197506|Manisa Garı|Şehzadeler|Manisa|38.6211|27.4355|tren
31454590|Nemrut Kalderası|Tatvan İlçesi|Bitlis|38.6167|42.2500|agac
31503259|Raman Dağı||Batman|37.7653|41.3081|dag
43398806|Karaman Garı||Karaman|37.1935|33.2155|tren
43398848|Kırıkkale Garı||Kırıkkale|39.8373|33.5032|tren
6026104|Mençuna Şelalesi|Arhavi ilçesi|Artvin|41.2547|41.3520|selale
6031333|Tatlıca Takım Şelaleleri||Sinop|41.8362|34.7789|selale
31188387|Zeynel Abidin Camii||Mardin|37.0672|41.2142|cami
31565136|Kargapazarı Dağları||Erzurum|40.1167|41.5833|dag
56280876|Kop Dağı Müdafaası Tarihî Millî Parkı||Bayburt|40.0269|40.5194|agac
61077683|Karanlık Kanyon||Erzincan|39.2700|38.4976|dag
6003558|Ohtamış Şelalesi||Ordu|40.8114|37.6617|selale
6037478|Çakırağa Konağı|Ödemiş|İzmir|38.2560|28.0652|saray
4770908|Antakya Sinagogu||Hatay|36.2002|36.1644|sinagog
6018935|Suuçtu Şelalesi||Bursa|39.9007|28.3844|selale
6019333|Soğanlı Dağı||Erzurum|40.3577|42.3941|dag
6067394|İlkadım Atletizm Stadyumu||Samsun|41.3086|36.3356|stadyum
6978143|Zurbahan||Şanlıurfa|38.8684|37.9434|dag
20471962|Başkomutan Tarihî Millî Parkı||Afyonkarahisar|38.7943|30.3845|agac
30621953|Yenisahra Stadyumu||İstanbul|40.9927|29.0886|stadyum
30632384|Sıçan Adası||Antalya|36.8025|30.5889|ada
31190849|Muradiye Şelalesi||Van|39.0568|43.7567|selale
115943747|Şeyh Vefa Camii|Fatih|İstanbul|41.0170|28.9596|cami
132735631|Roma Köprüsü|Gelibolu|Çanakkale|40.3729|27.3098|kopru
2885106|Deliçay Barajı||Karaman|37.1369|33.1681|baraj
2885113|Dilimli Barajı||Van|37.6209|44.3648|baraj
2885197|Kuzfındık Barajı||Eskişehir|39.6927|30.0521|baraj
6025611|Atatürk Köşkü||Trabzon|40.9798|39.6975|muze
5994756|Karacahisar Kalesi||Eskişehir|39.7328|30.4474|kale
6018497|Çatalan Köprüsü||Adana|37.0771|35.2742|kopru
6020259|Sadullah Paşa Yalısı||İstanbul|41.0491|29.0523|saray
6025313|Kürkçü Hanı||İstanbul|41.0131|28.9701|carsi
6026977|Abdi İpekçi Parkı||Ankara|39.9281|32.8564|agac
6028091|Gala Gölü||Edirne|40.7673|26.1850|su
6036060|Barlaham Manastırı||Hatay|35.9478|35.9933|kilise
2404102|Tepecik – Çiftlik Höyüğü||Niğde|38.1719|34.4936|sutun
118176545|Elazığ Surp Asdvadsadzin Kilisesi||Elazığ|38.5726|39.1730|kilise
6442762|Kulaksızlar Barajı||Kastamonu|41.6346|33.9278|baraj
6454244|Küçükler Barajı||Uşak|38.7453|29.7170|baraj
7521794|Sinap Kalesi||Mersin|37.1894|34.6114|kale
7666764|Süreyyabey Barajı ve Hidroelektrik Santrali||Yozgat|40.0436|35.5497|baraj
8077837|Çınarcık Barajı ve Hidroelektrik Santrali||Bursa|40.0160|28.7739|baraj
8079122|Pusat-Özen Barajı||Sivas|40.0167|37.4025|baraj
8080080|İkizdere Barajı||Aydın|37.8905|27.7411|baraj
12809334|Edib Efendi Yalısı||İstanbul|41.0742|29.0560|saray
12811715|Sarıoğlan Barajı||Kayseri|39.0170|36.0878|baraj
12862263|Ahiza Kalesi||Artvin|41.1431|42.0111|kale
13054786|Surp Asdvadzadzin Kilisesi|Samandağ|Hatay|36.1153|35.9749|kilise
97648638|Afif Paşa Yalısı|Sarıyer|İstanbul|41.1145|29.0627|saray
113570440|Büyükçekmece Kervansarayı|Büyükçekmece|İstanbul|41.0221|28.5757|carsi
20476987|Yerevman Surp Haç Ermeni Kilisesi|Beşiktaş|İstanbul|41.0605|29.0356|kilise
54922796|Sokullu Mehmet Paşa Kervansarayı||Hatay|36.7544|36.2038|carsi
108936763|Gerendal Gölü||Bingöl|38.8299|40.3345|su
109393443|Birecik Kalesi|Birecik|Şanlıurfa|37.0318|37.9794|kale
6090543|Sait Halim Paşa Yalısı|Sarıyer|İstanbul|41.1204|29.0702|saray
125618501|Aygır Gölü|Çaykara|Trabzon|40.5265|40.3905|su
21526106|Gevher Nesibe Şifaiyesi|Kocasinan|Kayseri|38.7241|35.4840|cami
21526286|Iğdır Kervansarayı||Iğdır|39.8368|43.8392|carsi
26878775|Diyojen Heykeli||Sinop|42.0253|35.1414|anit
28136435|Kozan Kalesi||Adana|37.4417|35.8097|kale
30621512|Pamukluk Barajı||Mersin|37.0667|34.7167|baraj
30632561|İstasyon Köprüsü||Amasya|40.6520|35.8229|kopru
30640548|Hüseyin Rahmi Gürpınar Müzesi||İstanbul|40.8769|29.0922|muze
4837538|Babasultan Barajı||Bursa|40.1286|29.3854|baraj
4874396|Bayburt Barajı||Kars|40.5236|42.8090|baraj
60789660|Makriyali Kilisesi||Artvin|41.4885|41.5281|kilise
60789663|Pironiti Kilisesi|Hopa|Artvin|41.3761|41.3929|kilise
65219354|Göztepe 60. Yıl Parkı|Kadıköy|İstanbul|40.9697|29.0578|agac
65284740|Üngüzek Kalesi|Uzundere|Erzurum|40.5110|41.5263|kale
65286988|Sveti Kilisesi||Artvin|41.2063|41.8554|kilise
86519298|Hasanaliler Kilisesi|Silifke|Mersin|36.4639|34.0860|kilise
5684054|Havran Barajı||Balıkesir|39.5747|27.1723|baraj
527767|Bursa Botanik Parkı||Bursa|40.2195|29.0395|agac
974152|Kurtkulağı Kervansarayı|Ceyhan|Adana|36.9233|35.8853|carsi
16632528|Yaşar Doğu Spor Salonu|Tekkeköy|Samsun|41.2125|36.4569|stadyum
20471308|Surp Santuht Kilisesi|Sarıyer|İstanbul|41.0896|29.0556|kilise
20471335|Surp Vartanants Kilisesi|Şişli|İstanbul|41.0538|28.9810|kilise
20472922|Surp Nigoğayos Ermeni Kilisesi|Fatih|İstanbul|41.0218|28.9269|kilise
131298652|Tzamandos||Kayseri|38.7219|36.3911|kale
131526556|Mar Petyun Keldani Katolik Kilisesi|Sur|Diyarbakır|37.9107|40.2380|kilise
132004025|Ali Paşa Yalısı|Beşiktaş|İstanbul|41.0744|29.0440|saray
2271832|Kiğı Barajı||Bingöl|39.3704|40.3496|baraj
4455837|Terkos Barajı||İstanbul|41.3363|28.6179|baraj
17127531|Gölpınar Hitit Barajı||Çorum|40.2236|34.7081|baraj
48791929|Yenişehir Gölü||Hatay|36.2372|36.5692|su
3585872|Meryem Ana Kilisesi|Midyat|Mardin|37.4749|41.6096|kilise
5385756|Erfelek Barajı||Sinop|41.8678|34.7766|baraj
5626527|Gökçek Parkı|Keçiören|Ankara|39.9931|32.8761|agac
5627106|Günyurdu Barajı||Bilecik|40.0310|29.8539|baraj
16370856|Kavkasidzeler Kalesi||Artvin|40.7885|41.5106|kale
16825078|Anavarza Kalesi||Adana|37.2500|35.9000|kale
16933438|Suluhan||Ankara|39.9397|32.8583|carsi
18917029|Canik Surp Nigoğayos Ermeni Kilisesi||Samsun|41.2977|36.3285|kilise
18917052|Aya Triada Rum Ortodoks Kilisesi||Samsun|41.2776|36.3300|kilise
20471356|Surp Yeyğa Kilisesi||İstanbul|41.0430|28.9312|kilise
20473199|Boyabat Kalesi||Sinop|41.4659|34.7614|kale
20474293|Ortaköy Surp Asdvadzadzin Kilisesi|Beşiktaş|İstanbul|41.0498|29.0230|kilise
2368617|Surp Haç Tıbrevank Ermeni Lisesi||İstanbul|41.0243|29.0311|kilise
116207483|Çorbacı Çeşmesi|Fatih|İstanbul|41.0311|28.9476|cesme
109236619|Silivri Kalepark||İstanbul|41.0683|28.2530|agac
6027830|Kirazlı Manastırı|Erdek|Balıkesir|40.4632|27.9120|kilise
125563404|Vaçedzori Manastırı||Erzurum|40.8706|41.9892|kilise
4812883|Atasu Barajı ve Hidroelektrik Santrali||Trabzon|40.8575|39.6994|baraj
4938906|Bolaman Kalesi||Ordu|41.0367|37.5911|kale
5385213|Erciyes Kayak Merkezi||Kayseri|38.5419|35.5250|kayak
5626664|Gördes Barajı||Manisa|38.7618|28.0569|baraj
6005939|Gazi Mustafa Kemal Bulvarı||Ankara|39.9281|32.8466|sokak
6008234|Rize Kalesi||Rize|41.0276|40.5102|kale
991449|Estergon Kalesi||Ankara|39.9807|32.8664|kale
1091489|Göksu Barajı||Diyarbakır|37.6839|40.4452|baraj
20472767|Foça Kalesi|Foça|İzmir|38.6692|26.7508|kale
1507787|Ahaldaba Kilisesi||Artvin|41.0744|42.1661|kilise
105982169|Yoğurtçu Çeşmesi|Kadıköy|İstanbul|40.9836|29.0332|cesme
6035786|Tophane Kasrı|Beyoğlu|İstanbul|41.0271|28.9823|saray
6052467|Bitlis Kalesi||Bitlis|38.4015|42.1075|kale
6091475|Şebinkarahisar Kalesi|Şebinkarahisar|Giresun|40.2883|38.4236|kale
105702179|Gökçeler Kabartması|Akhisar|Manisa|38.5737|27.2862|anit
25474792|Kadıköy Aya Triada Rum Ortodoks Kilisesi|Kadıköy|İstanbul|40.9858|29.0278|kilise
61952652|Ali Manastırı||Ardahan|41.4920|42.7705|kilise
1701488|Saklıkent||Antalya|36.8431|30.3364|kayak
4727729|Alkumru Barajı ve Hidroelektrik Santrali||Siirt|37.9589|42.0926|baraj
7905245|Uzunçayır Barajı ve Hidroelektrik Santrali||Tunceli|38.9830|39.5307|baraj
16379628|Caki Kalesi||Ardahan|41.5073|42.8020|kale
16829084|Cemilli Kalesi|Mezitli|Mersin|36.8103|34.4556|kale
19309070|Seyrantepe Barajı||Elazığ|39.0211|39.8919|baraj
16850742|İzmir Park Yarış Pisti|Bornova|İzmir|38.4339|27.2717|stadyum
18165020|İnkaya Mağarası|Güzelbahçe|İzmir|38.3332|26.8326|magara
18353535|Nilüfer Hatun İmareti||Bursa|40.4303|29.7258|muze
15638524|Tekkadın|Silifke|Mersin|36.4872|34.0072|sutun
28221674|Şahruh Köprüsü||Kayseri|39.1839|35.9375|kopru
39058038|Tunca Köprüsü||Edirne|41.6679|26.5543|kopru
39058459|Haburman Köprüsü|Çermik|Diyarbakır|38.1312|39.4425|kopru
65040292|Çukurpınar Mağarası|Anamur|Mersin|36.2981|32.7122|magara
24915644|İnağzı Mağarası||Zonguldak|41.4714|31.8283|magara
24915663|Kızılelma Mağarası||Zonguldak|41.4531|31.9351|magara
115271746|Delikkemer|Kaş ilçesi|Antalya|36.2658|29.3668|sutun
4916180|Birecik Köprüsü|Birecik|Şanlıurfa|37.0261|37.9743|kopru
6047004|Bursa Tofaş Anadolu Arabaları Müzesi||Bursa|40.1769|29.0714|muze
6065216|Ahi Evran Zaviyesi||Kırşehir|39.1482|34.1592|cami
6078142|Özbekler Tekkesi||İstanbul|41.0284|29.0245|cami
11921177|Eudocia||Antalya|36.9856|30.5762|sutun
11934704|Malene|Dikili|İzmir|39.2003|26.8042|sutun
11938650|Neapolis|Kuşadası|Aydın|37.8255|27.2503|sutun
11940761|Peion|Beypazarı|Ankara|40.1323|32.0908|kale
2225271|Sarıhan Kervansarayı||Nevşehir|38.7117|34.9089|carsi
1567556|Hadriania|Dursunbey|Balıkesir|39.5898|28.6336|sutun
1744316|Lysinia||Burdur|37.6943|30.0642|sutun
20995005|Side|Milas|Muğla|37.2332|27.8498|sutun
15206709|Caenophrurium||İstanbul|41.2333|28.2167|sutun
17632405|Uranios||Muğla|37.0429|27.8611|sutun
20191364|Sebastapolis Antik Kenti||Tokat|39.9974|36.0834|muze
20470397|Antalya Aquarium||Antalya|36.8789|30.6607|muze
6040746|Arsada|Seydikemer|Muğla|36.4915|29.4288|sutun
6070623|Hürrem Çavuş Camii|Fatih|İstanbul|41.0219|28.9366|cami
49387437|Panormus|Didim|Aydın|37.3998|27.2268|sutun
65044296|Hadrianopolis||Burdur|37.5068|30.0433|sutun
65044531|Lopadion|Karacabey ilçesi|Bursa|40.2038|28.4339|sutun
109041342|Babakale Feneri|Ayvacık|Çanakkale|39.4796|26.0638|fener
114383869|Karanlık Kilise|Nevşehir|Nevşehir|38.6387|34.8463|kilise
114884763|Patara Deniz Feneri|Kaş ilçesi|Antalya|36.2633|29.3081|fener
118868223|Özkonak Yeraltı Şehri||Nevşehir|38.8131|34.8394|sutun
125992985|Klaneos|Yunak|Konya|38.6233|31.8350|sutun
130645234|Eski Kaplıca|Osmangazi|Bursa|40.2023|29.0233|hamam
6042026|Draman Yunus Camii||İstanbul|41.0290|28.9442|cami
6045636|Hamaksya||Antalya|36.5783|31.9394|sutun
6052881|Has Odabaşı Camii||İstanbul|41.0121|28.9311|cami
6062573|Haseki Camii||İstanbul|41.0087|28.9419|cami
6098185|Hasan Paşa Hanı||Diyarbakır|37.9127|40.2372|carsi
6732591|Magydos||Antalya|36.8498|30.8003|sutun
6957244|Ahi Çelebi Camii||İstanbul|41.0190|28.9684|cami
65060365|Olbia||Antalya|36.8714|30.6066|sutun
65060399|Sebeda|Kaş ilçesi|Antalya|36.1733|29.6509|sutun
65064494|Istlada||Antalya|36.2185|29.8877|sutun
65066287|Amnista|Marmaris|Muğla|36.9456|28.1852|sutun
65067041|İoniapolis|Milas|Muğla|37.4746|27.5083|sutun
65049086|Kissa|Hopa|Artvin|41.3867|41.4248|sutun
65051004|Modrene||Bolu|40.4890|31.1435|sutun
65051254|Lasthenes|Sarıyer|İstanbul|41.1151|29.0526|sutun
65051973|Utsurgae|Vize|Kırklareli|41.5136|27.8761|sutun
21528314|Çorum Saat Kulesi||Çorum|40.5499|34.9537|kule
557644|Ancyra||Manisa|39.1539|28.8622|sutun
629897|Patara||Gümüşhane|40.5439|39.6484|sutun
131412096|Florya Atatürk Kent Ormanı|Bakırköy|İstanbul|40.9775|28.7875|agac
1304132|Alarahan||Antalya|36.6922|31.7236|carsi
6001702|Altıgöz Köprüsü||Afyonkarahisar|38.7697|30.5487|kopru
6007692|Alay Han||Aksaray|38.5186|34.3544|carsi
6012374|İnebolu Feneri||Kastamonu|41.9783|33.7650|fener
6013556|Şarapsa Hanı||Antalya|36.5882|31.8711|carsi
6014404|Trysa||Antalya|36.2693|29.9060|sutun
6024164|Muhyiddin Çelebi Camii||İstanbul|41.0320|28.9811|cami
6030950|Obruk Platosu||Konya|37.9586|33.4425|dag
7447932|Seleukia Sidera||Isparta|37.8944|30.6223|sutun
9357515|Alanya Tersanesi ve Tophane||Antalya|36.5342|31.9988|sutun
25209016|Hyrkanis||Manisa|38.6675|27.6671|sutun
25472424|Atatürk Maskı|Kepez|Antalya|36.9528|30.6326|anit
25474853|Odunpazarı Modern Müze||Eskişehir|39.7647|30.5225|muze
25475745|Çoban Mustafa Paşa Camii||Kocaeli|40.8000|29.4317|cami
25711472|Eumania|Çivril|Denizli|38.3218|29.8452|sutun
26709776|Ağın Köprüsü|Ağın ilçesi|Elazığ|38.9153|38.6628|kopru
28220197|Çığlıkara Tabiatı Koruma Alanı||Antalya|36.5175|29.8454|agac
31188256|İnkumu||Bartın|41.6655|32.2239|plaj
31189189|Marmara Park|Esenyurt|İstanbul|41.0094|28.6597|avm
47014885|Mersin Devlet Güzel Sanatlar Galerisi||Mersin|36.7989|34.6297|muze
55391788|TÜRASAŞ Devrim Arabaları Müzesi|Tepebaşı|Eskişehir|39.7761|30.5053|muze
55613159|Şehit Kerem Oğuz Erbay Üst Geçidi||İzmir|38.3989|27.0840|kopru
55638082|Yeni Kavaflar Çarşısı||İzmir|38.4222|27.1356|carsi
56301989|Ecobriga||Kırıkkale|40.0384|33.7522|sutun
60289439|Atina||Rize|41.1811|40.8889|sutun
61829627|Uzuncaburç||Mersin|36.5805|33.9248|sutun
64161892|Chrysaoris|Yatağan|Muğla|37.3424|28.0967|sutun
4252724|Laertes||Antalya|36.5192|32.1533|sutun
85793539|Plarasa|Karacasu|Aydın|37.6238|28.6344|sutun
85969061|Bozburun Feneri|Armutlu|Yalova|40.5342|28.7819|fener
102316131|Kefkenada Feneri|Kandıra|Kocaeli|41.2158|30.2603|fener
103028922|Ölüce Feneri|Karadeniz Ereğli|Zonguldak|41.3136|31.3992|fener
104621750|Yeni Kömürhan Köprüsü||Malatya|38.4406|38.8188|kopru
105622258|TCG Yarhisar||Kocaeli|40.7234|29.8352|vapur
5047484|Karura||Denizli|37.9403|28.8229|sutun
6007637|Sidas||Manisa|38.7030|28.6240|sutun
6039235|Manisa Ulu Camii|Şehzadeler|Manisa|38.6081|27.4301|cami
65068735|Kildara|Milas|Muğla|37.1815|27.6931|sutun
65070182|Maiandropolis||Aydın|37.7519|27.4103|sutun
65088824|Cybistra||Konya|37.5170|34.0788|sutun
65088955|Triopium|Datça|Muğla|36.6848|27.4930|sutun
65090157|Aulae||Mersin|36.8128|34.7531|sutun
65119714|Kóbrys|Gelibolu|Çanakkale|40.5895|26.8490|sutun
65132359|Panasion||Uşak|38.7659|29.7533|sutun
67574509|Nikopolis||Gaziantep|37.0272|36.6334|sutun
76396406|Almura|Tire|İzmir|38.1122|27.6150|sutun
85740734|Alia|Banaz|Uşak|38.8694|29.9011|sutun
85761285|Flaviopolis||Osmaniye|37.3665|36.1016|sutun
85775229|Kys||Aydın|37.4289|28.4237|sutun
85785934|Mistea|Beyşehir|Konya|37.6764|31.7261|sutun
85786268|Mopsu Krene|Tarsus|Mersin|37.0733|34.8859|sutun
117442987|Andabalis||Niğde|38.0395|34.6735|sutun
120495334|Domitiopolis||Karaman|36.7509|32.7539|sutun
2437516|Aureliopolis||Manisa|38.4762|27.8778|sutun
5039691|Carissa||Çorum|40.5278|35.1406|sutun
6023921|Pokut Yaylası||Rize|40.9631|41.0253|dag
11929553|Kadrema||Antalya|36.6138|30.4444|sutun
17625219|Pladasa||Muğla|37.0873|28.0798|sutun
18286239|Artaiouteichos||Bursa|40.3666|28.4784|sutun
20108217|Homana||Konya|37.2482|32.0279|sutun
21540081|Kane||İzmir|39.0333|26.8000|sutun
59653671|Elaeus||Düzce|41.1157|31.2973|sutun
60791962|Polikhne||İzmir|38.3602|26.7685|sutun
65042623|Daskyleion||Bursa|40.3776|28.6742|sutun
65043760|Argyria||Giresun|41.0056|38.8699|sutun
65044513|Ceretapa||Burdur|37.4937|29.9260|sutun
65045324|Elaea||Kocaeli|40.7489|29.7858|sutun
65047422|Garzoubanthon||Sinop|41.7358|35.2222|sutun
65048849|Boon||Ordu|41.0571|37.7766|sutun
65051262|Kyparodes||İstanbul|41.1044|29.0542|sutun
65051874|Aphrodisias||Çanakkale|40.5387|26.8346|sutun
65053944|Limnai||Antalya|36.8825|30.7908|sutun
65059743|Dakibyza||Kocaeli|40.7997|29.4334|sutun
65068105|Larisa||İzmir|38.1530|27.7415|sutun
65070153|Heracleium||Ordu|41.2456|37.0258|sutun
65070880|Astyra||Balıkesir|39.5602|27.1782|sutun
65073095|Erythini||Bartın|41.7795|32.4841|sutun
65073096|Aigialus||Kastamonu|41.8919|33.0024|sutun
65078096|Bybassios||Muğla|36.8128|28.1303|sutun
65090022|Cyptasia||Sinop|41.9284|35.0687|sutun
65122836|Kretopolis||Burdur|37.3612|30.3168|sutun
65157559|Ergobrotis||Ankara|40.1338|32.1499|sutun
66361255|Antoniopolis||Çankırı|40.8114|32.8935|sutun
78339684|Korama||Kayseri|38.4633|35.2661|sutun
78343560|Dorukome||Manisa|38.5867|28.5769|sutun
85739851|Adrasus||Mersin|36.6556|33.1299|sutun
85741784|Anisa||Kayseri|38.8491|35.6322|sutun
85742913|Arima||Mersin|36.4413|34.1143|sutun
85745352|Barata||Karaman|37.4309|33.1172|sutun
85745737|Bathys Rhyax||Sivas|39.8367|36.7011|sutun
85752462|Cimiata||Kastamonu|40.9942|33.6786|sutun
85752538|Ciscissus||Kayseri|38.1540|35.7868|sutun
85757026|Dioskouria||Uşak|38.6309|29.5955|sutun
85759271|Endeira||Karabük|40.9676|32.6386|sutun
85764214|Gozalena||Amasya|40.5829|36.0441|sutun
85766481|Hierapolis||Afyonkarahisar|38.4618|30.1977|sutun
85774950|Kouara||Manisa|38.5812|28.6932|sutun
681096|Kandyba|Kaş ilçesi|Antalya|36.3084|29.6665|sutun
3633225|Balbissa||Niğde|38.0946|34.6736|sutun
3708109|Dioshieron|Ödemiş|İzmir|38.2276|28.0833|sutun
4026180|Mimar Yahya Baş Stadyumu||İstanbul|41.0238|28.8798|stadyum
4663414|Abanoz|Anamur|Mersin|36.3167|32.9333|dag
4683899|Adnan Menderes Stadyumu||Aydın|37.8447|27.8386|stadyum
4737071|Altından Geçme||Mersin|36.9167|34.9000|sutun
6004186|Sultan Reşat Türbesi||İstanbul|41.0479|28.9358|cami
6015416|Saathane Meydanı||Samsun|41.2953|36.3323|meydan
6015811|Taşköprü||Mersin|36.3793|33.9252|kopru
6016760|Bafra Şehir Stadyumu||Samsun|41.5722|35.9119|stadyum
6019471|Hacı Bayram Türbesi|Altındağ|Ankara|39.9442|32.8580|cami
6019583|Czestochova Meryem Ana Kilisesi|Beykoz|İstanbul|41.1099|29.2074|kilise
6021890|Döner Kümbet|Melikgazi|Kayseri|38.7141|35.4957|cami
6025120|Osmanlı Evi Müzesi||Bursa|40.1915|29.0457|muze
110470981|Yeni Ordu Stadyumu||Ordu|40.9821|37.9238|stadyum
111972948|Matiate|Midyat|Mardin|37.4167|41.3531|sutun
388845|Şenlikköy Stadyumu|Bakırköy|İstanbul|40.9800|28.7914|stadyum
416103|Akarçay Tepe Höyük|Birecik|Şanlıurfa|36.9191|38.0277|sutun
6940880|Aydınlatma ve Isıtma Araçları Müzesi|Beykoz|İstanbul|41.0905|29.1408|muze
7099206|Ora Arena|Bayrampaşa|İstanbul|41.0431|28.8869|sahne
99457014|Son Kurşun Anıtı||Balıkesir|40.3583|27.9103|anit
104669707|Selim Sırrı Paşa Konağı|İzmit|Kocaeli|40.7654|29.9207|saray
105474252|İsa Sofi Türbesi||Bilecik|40.0443|30.2168|cami
105659258|Zengibar Kalesi||Konya|37.1843|32.3440|sutun
108228798|Kadıralak Tabiat Parkı||Trabzon|40.8904|39.3134|agac
5073952|Charax||Kocaeli|40.7890|29.6137|sutun
5255409|Demirköprü|Seyhan|Adana|37.0074|35.3350|kopru
5626760|Gözlükule Höyüğü|Tarsus|Mersin|36.9128|34.8944|agac
6060345|Antalya Saat Kulesi||Antalya|36.8870|30.7059|kule
8082530|Şinasi Sahnesi||Ankara|39.9039|32.8595|sahne
1621624|Hoca Çeşme Höyüğü||Edirne|40.7211|26.0984|sutun
1725520|Lauzados||Karaman|36.7547|32.6803|sutun
15056737|Ünye İlçe Stadyumu||Ordu|41.1248|37.2855|stadyum
15057140|Korasion||Mersin|36.4089|34.0764|sutun
6029806|Akün Sahnesi||Ankara|39.9039|32.8591|sahne
6030301|Cumhuriyet Meydanı||Samsun|41.2900|36.3336|meydan
6032400|ODTÜ Atatürk Anıtı||Ankara|39.8948|32.7834|anit
6032977|Side Müzesi|Manavgat|Antalya|36.7691|31.3910|muze
6039793|Fethiye İlçe Stadyumu||Muğla|36.6254|29.1213|stadyum
6039948|Vecihi Hürkuş Havacılık Parkı||Eskişehir|39.7867|30.5006|muze
6047060|15 Temmuz Stadyumu||İstanbul|41.0024|29.2261|stadyum
6053768|Burhanettin Kocamaz Stadyumu||Mersin|36.9397|34.8701|stadyum
16740100|Tırmıl||Mersin|36.8258|34.6622|kale
6042955|Samsun Müzesi|İlkadım|Samsun|41.2897|36.3338|muze
6056478|5 Temmuz Stadyumu|İskenderun|Hatay|36.5851|36.1553|stadyum
6056531|Tavşanlı Şehir Stadyumu||Kütahya|39.5374|29.4876|stadyum
6099391|Üçtepe Höyük||Diyarbakır|37.8262|40.5397|sutun
6099494|Çadır Höyük||Yozgat|39.6767|35.1433|sutun
15238616|Kitanaura||Antalya|36.6398|30.3569|sutun
137774229|Pir Sücaeddin İlyas Türbesi||Amasya|40.6530|35.8384|cami
6073348|Beldibi Mağarası||Antalya|36.7453|30.5700|magara
6075775|Kastamonu Arkeoloji Müzesi||Kastamonu|41.3737|33.7758|muze
6081037|Balıkesir Saat Kulesi||Balıkesir|39.6453|27.8792|kule
6086284|Mehmet Akif Ersoy Müze Evi|Altındağ|Ankara|39.9327|32.8648|cami
6090051|Sağlık Müzesi|Fatih|İstanbul|41.0082|28.9753|saray
6093635|Samsun Saat Kulesi||Samsun|41.2947|36.3319|kule
6096173|Tille Höyük||Adıyaman|37.7333|38.8833|sutun
6096515|Hassek Höyük||Şanlıurfa|38.9228|37.7483|sutun
6097390|Hirbemerdon Tepe||Diyarbakır|37.7775|41.0136|sutun
3140708|Horoztepe||Tokat|40.6629|36.5455|sutun
5998091|Santissimo Rosario Kilisesi||İzmir|38.4384|27.1429|kilise
6013142|Cumhuriyet Ağacı||İzmir|38.4358|27.1394|anit
2052839|Parlais||Isparta|38.0167|30.7833|sutun
104878354|Keykubadiye Sarayı|Kocasinan|Kayseri|38.7579|35.4237|saray
108784502|Harbetsuvan Tepesi||Şanlıurfa|37.0487|39.2525|sutun
65220439|Bodrum İlçe Stadyumu||Muğla|37.0406|27.4316|stadyum
65220595|Ankara Aktepe Stadyumu||Ankara|39.9992|32.8807|stadyum
72284933|Esenler Stadyumu|Esenler|İstanbul|41.0539|28.8800|stadyum
72284952|Küçükçekmece Kemal Aktaş Stadı|Küçükçekmece|İstanbul|40.9899|28.7904|stadyum
85116968|Fulya Hakkı Yeten Tesisleri|Şişli|İstanbul|41.0529|29.0013|stadyum
85786071|Mokolda|Tavas|Denizli|37.3928|29.0596|sutun
6077054|Notre Dame de Lourdes Katolik Kilisesi||İzmir|38.3980|27.0910|kilise
6086300|Papazın Çayırı|Kadıköy|İstanbul|40.9881|29.0365|stadyum
6088657|Yunus Höyük|Karkamış|Gaziantep|36.8347|38.0133|sutun
6097573|Kazane Höyük||Şanlıurfa|37.1195|38.8469|sutun
30668135|Yılan Adası|Urla|İzmir|38.3314|26.6775|ada
31188759|Boğazköy Müzesi||Çorum|40.0253|34.6082|muze
21524010|Amasya Saat Kulesi||Amasya|40.6529|35.8335|kule
27698017|Atatürk ve Şerife Bacı Anıtı||Kastamonu|41.3763|33.7777|anit
28136105|Giresun Müzesi||Giresun|40.9194|38.3939|muze
56479502|Yalvaç Müzesi||Isparta|38.2980|31.1782|muze
63372490|Gazi Köşkü|Sur|Diyarbakır|37.8956|40.2292|saray
28220834|Kabaçam Ören Yeri|Erdemli|Mersin|36.5144|34.1533|sutun
28221511|Ali Demirsoy Doğal Tarih Müzesi||Erzincan|39.2608|38.4975|muze
29831898|Tayfun Talipoğlu Daktilo Müzesi||Eskişehir|39.7622|30.5247|muze
30324609|Tire Kent Müzesi||İzmir|38.0883|27.7322|muze
30623046|Usuluk Koyu Tabiat Parkı||Muğla|37.0833|27.4708|agac
30623258|Mehmet Akif Ersoy Tabiat Parkı|Sarıyer|İstanbul|41.1678|29.0006|agac
30623268|Fatih Çeşmesi Tabiat Parkı||İstanbul|41.1689|28.9450|agac
30623316|Kirazlıbent Tabiat Parkı||İstanbul|41.1703|28.9628|agac
30623318|Avcıkoru Tabiat Parkı||İstanbul|41.1006|29.4008|agac
30623510|Büyükada Tabiat Parkı||İstanbul|40.8489|29.1231|agac
30623519|Elmasburnu Tabiat Parkı||İstanbul|41.2275|29.2189|agac
30624412|Dikyamaç Köyü ve Çevresi Yaşam Tarzı Müzesi|Arhavi ilçesi|Artvin|41.2892|41.3708|muze
96651579|Milet Müzesi|Didim|Aydın|37.5256|27.2747|muze
96902881|Danamandıra Tabiat Parkı||İstanbul|41.2883|28.2253|agac
131390740|Cem Sultan Türbesi||Bursa|40.1905|29.0456|cami
131390882|Nasreddin Hoca Türbesi||Konya|38.3556|31.4183|cami
131391079|III. Mustafa Türbesi|Fatih|İstanbul|41.0097|28.9560|cami
132681961|Hilmi Nakipoğlu Fotoğraf Makineleri Müzesi|Bakırköy|İstanbul|40.9943|28.8788|muze
132682071|Mimar Sinan ve Kent Müzesi|Kocasinan|Kayseri|38.7024|35.5078|muze
133698720|Yaşar Müzesi||İzmir|38.4378|27.1617|muze
135010249|Kuru Kahveci Han|Fatih|İstanbul|41.0164|28.9701|carsi
135582415|Şeyh Hasan Bey Türbesi||Sivas|39.7514|37.0224|cami
6100895|Eskiyapar Höyüğü||Çorum|40.1581|34.7731|sutun
6101388|Küllüoba Höyüğü|Seyitgazi|Eskişehir|39.5565|30.7442|sutun
112641261|Küçük Tiyatro|Altındağ|Ankara|39.9385|32.8533|sahne
7684869|Tapureli|Erdemli|Mersin|36.6500|34.0333|sutun
7813519|Tokat Gaziosmanpaşa Stadyumu||Tokat|40.3281|36.5560|stadyum
34907104|Menzelet Baraj Gölü||Kahramanmaraş|37.7110|36.8749|su
39057885|Adatepe Zeytinyağı Müzesi|Ayvacık|Çanakkale|39.5475|26.6011|muze
126954153|Hızır Türbesi||Hatay|36.0817|35.9463|cami
48802076|Antalya Ulusal Yükseliş Anıtı||Antalya|36.8867|30.7033|anit
62026771|Donuktaş|Tarsus|Mersin|36.9164|34.9033|sutun
16962818|Paşa Türbesi|Erdemli|Mersin|36.4772|34.1708|cami
17155146|Ophryneion|Çanakkale|Çanakkale|40.0228|26.3350|sutun
17462694|İdyma|Ula|Muğla|37.0594|28.3673|sutun
28136417|Karabük Kardemir Demir-Çelik Müzesi||Karabük|41.1833|32.6333|muze
28219967|Nasrullah Köprüsü||Kastamonu|41.3776|33.7764|kopru
28220056|Neşet Suyu Tabiat Parkı||İstanbul|41.1883|28.9694|agac
28220907|Cezayirli Gazi Hasan Paşa Anıtı||İzmir|38.3236|26.3030|anit
28220948|Anamur Müzesi|Anamur|Mersin|36.0700|32.8658|muze
28220992|Ödemiş Müzesi|Ödemiş|İzmir|38.2281|27.9892|muze
28220994|Bilecik Müzesi|Bilecik|Bilecik|40.1436|29.9819|muze
28221136|Livapaşa Konağı Etnografya Müzesi||Kastamonu|41.3751|33.7755|muze
28221154|Elazığ Arkeoloji Ve Etnografya Müzesi||Elazığ|38.6730|39.1901|muze
28222005|Ege Üniversitesi Tabiat Tarihi Müzesi|Bornova|İzmir|38.4586|27.2314|muze
115805884|Kaymakçı Höyüğü||Manisa|38.6234|27.9313|sutun
116186082|Kilizman Şehitlik Anıtı|Güzelbahçe|İzmir|38.3783|26.8929|anit
118955949|Kenan Yavuz Etnografya Müzesi||Bayburt|40.0308|39.8554|muze
118957445|Polis Müzesi||Ankara|39.8973|32.8456|muze
130270663|Erzurum Müzesi|Yakutiye|Erzurum|39.9034|41.2774|muze
28136223|Kilis Müzesi||Kilis|36.7169|37.1114|muze
28136374|MKE Silahsan Özel Müzesi||Kırıkkale|39.8467|33.5153|muze
118133735|Sefertepe||Şanlıurfa|37.1864|39.4898|sutun
125537051|İlter Uzel Tıp ve Diş Hekimliği Müzesi|Seyhan|Adana|36.9837|35.3319|muze
17625070|Pidasa|Milas|Muğla|37.4010|27.5721|sutun
18155881|Yunus Sütunu|İskenderun|Hatay|36.6562|36.2140|sutun
18623946|Meydankale||Mersin|36.4472|33.9692|sutun
18708407|Yaka Kalesi||Mersin|36.8611|34.7344|kale
19611586|Kahramanmaraş Kent Kurtuluş Müzesi||Kahramanmaraş|37.5867|36.9258|muze
19612689|Tekkeköy Mağaraları Arkeoloji Vadisi Müze Evi|Tekkeköy|Samsun|41.2045|36.4616|muze
19613704|İlhan Selçuk ve Cumhuriyet Aydınlanmasını Yaratanlar Anıtı|Beşiktaş|İstanbul|41.0756|29.0276|anit
20470876|Samsun Kent Müzesi|İlkadım|Samsun|41.2864|36.3400|muze
20473289|Boğazköy-Alacahöyük Tarihî Millî Parkı|Boğazkale İlçesi|Çorum|40.0753|34.6106|agac
20476815|Çoban Bey Türbesi|Yıldırım|Bursa|40.1756|29.0729|cami
20717664|Demirköy Dökümhanesi|Demirköy|Kırklareli|41.8175|27.8142|sutun
21526269|III. Mehmed Türbesi|Fatih|İstanbul|41.0078|28.9799|cami
21526478|Kuşadası Saat Kulesi|Kuşadası|Aydın|37.8608|27.2535|kule
21526564|Mareşal Atatürk Anıtı||Ankara|39.9247|32.8547|anit
21528395|İsmail Fakirullah Türbesi||Siirt|37.9491|42.0098|cami
24886064|Isauria Nova|Bozkır|Konya|37.1899|32.3524|sutun
3707573|Digda||İzmir|38.1061|28.0208|sutun
6015963|Anadolu Meydanı||Ankara|39.9351|32.8374|meydan
7395878|Sabancı Kültür Merkezi||Adana|36.9906|35.3314|sahne
16963933|Veyselli Kaya Kabartmaları||Mersin|36.6352|34.1101|sutun
24915219|Soğuksu Tabiat Parkı||Kars|40.3100|42.6347|agac
30623241|Kömürcübent Tabiat Parkı||İstanbul|41.2053|28.9608|agac
30632350|Yelkenli Adası||Mersin|36.1386|33.3653|ada
30632520|Saplı Adası||Mersin|36.1300|33.2947|ada
38251251|Harmankaya Tabiat Parkı||Yalova|40.5756|29.1497|agac
39091388|Karaekşi Tabiat Parkı||Mersin|36.6794|33.4669|agac
48740720|Kuyuluk Tabiat Parkı||Mersin|36.7736|34.4808|agac
7289156|Ramazanoğlu Konağı|Seyhan|Adana|36.9847|35.3317|saray
7695357|Tekirdağ Garı|Süleymanpaşa|Tekirdağ|40.9582|27.4852|tren
6076389|Tekeli Dağı||Sivas|40.1468|37.4617|dag
6080321|Cemil Topuzlu Köşkü|Kadıköy|İstanbul|40.9702|29.0521|saray
1616641|Troya Tarihî Millî Parkı|Ezine|Çanakkale|39.9572|26.2386|agac
16611580|Yeni İzmir Atatürk Stadyumu||İzmir|38.4349|27.1779|stadyum
16968474|Zonguldak Garı||Zonguldak|41.4469|31.7938|tren
3404724|Kal Kadoş Çorapçı Han Sinagogu||İstanbul|41.0143|28.9699|sinagog
3409205|Burgazada Sinagogu||İstanbul|40.8807|29.0691|sinagog
4770934|Atatürk Kültür Merkezi||Antalya|36.8859|30.6685|sahne
85968120|Arapapıştı Kanyonu|Bozdoğan|Aydın|37.5236|28.5794|dag
97226543|Kavafyan Konağı|Beşiktaş|İstanbul|41.0771|29.0411|saray
105078358|Galata Surları||İstanbul|41.0250|28.9689|kale
108538343|Hüseyingazi Dağı||Ankara|39.9458|32.9617|dag
109323615|Sarıçalı Dağı Millî Parkı|Nallıhan|Ankara|40.2689|31.2456|agac
6052814|Gavurdağları||Erzurum|40.2167|41.1833|dag
6070960|Kapuzbaşı Şelaleleri|Yahyal İlçesi|Kayseri|37.7735|35.3932|selale
20470393|Adalet Kulesi|Fatih|İstanbul|41.0124|28.9833|kule
20474003|Abdülmecid Efendi Köşkü||İstanbul|41.0282|29.0415|saray
26721641|Selçuklu Av Köşkü||Antalya|36.6173|30.5517|saray
28136983|Burhaniye Kuva-yı Milliye Kültür Müzesi|Burhaniye|Balıkesir|39.5036|26.9811|muze
15260707|MİT Casusluk Müzesi||Ankara|39.9581|32.8056|muze
18210419|Süleyman Kulesi|Yumurtalık|Adana|36.7686|35.7768|kule
18868213|Ağrı Dağı Millî Parkı||Ağrı|39.6327|44.4203|agac
31524766|Ekecik Dağı||Aksaray|38.6422|34.0425|dag
55625303|Niğde Garı||Niğde|37.9655|34.6849|tren
6011467|Spil Dağı Milli Parkı||Manisa|38.5700|27.4314|agac
6014888|Aydos Dağı||Konya|37.3454|34.3593|dag
6016146|Murat Köşkü|Bornova|İzmir|38.4631|27.2236|saray
6017803|Yeşil Köşk|Bornova|İzmir|38.4579|27.2166|saray
6021363|İbrahim Paşa Camii||İstanbul|41.0131|28.9580|cami
6024573|Arnos Dağı||Van|38.0157|42.8883|dag
6028654|Kısır Dağı||Ardahan|40.9728|43.0728|dag
6033748|Halâskârgazi Caddesi||İstanbul|41.0555|28.9870|sokak
6034089|Köprülü Kanyon Millî Parkı||Antalya|37.1912|31.1800|agac
30621980|Çayırbaşı Stadyumu|Sarıyer|İstanbul|41.1563|29.0303|stadyum
30635953|Kemere Köprüsü|Amasra İlçesi|Bartın|41.7503|32.3846|kopru
31190758|Paterson Köşkü|Bornova|İzmir|38.4643|27.2134|saray
38216880|Ankara Oyuncak Müzesi|Altındağ|Ankara|39.9387|32.8280|muze
61072825|Üç Kümbetler|Yakutiye|Erzurum|39.9038|41.2785|anit
65220103|Samsun Garı|İlkadım|Samsun|41.2859|36.3429|tren
5991880|Etz Hayim Sinagogu||İzmir|38.4199|27.1363|sinagog
5998305|Portekiz Sinagogu||İzmir|38.4188|27.1365|sinagog
6005220|Ali Vafi Köşkü|Beşiktaş|İstanbul|41.0629|29.0400|saray
6006724|Algazi Sinagogu||İzmir|38.4202|27.1359|sinagog
6010375|Tophane Müşiri Zeki Paşa Yalısı|Sarıyer|İstanbul|41.0908|29.0569|saray
6013357|Düldül Dağı||Osmaniye|37.3485|36.5156|dag
6027861|Şeyh Edebali Stadyumu|Bilecik|Bilecik|40.1338|29.9768|stadyum
6034015|Yerköprü Şelalesi|Hadim|Konya|37.0287|32.6936|selale
896117|Bozdağ||Denizli|37.3012|29.2010|dag
6016193|Karadağ||Bursa|40.3698|28.2674|dag
21541477|Kaçkar Dağları Millî Parkı||Rize|40.8612|41.1011|agac
28221996|Güvercin Adası||Mersin|36.2439|33.8106|ada
30589984|Derebucak Çamlık Mağaraları||Konya|37.3636|31.6417|magara
30625381|Gökçeler Kanyonu||Muğla|37.1844|27.7583|dag
60792859|Ilbıra Dağları||Muğla|37.3760|27.5730|dag
65934613|Gürleyik Çağlayanı||Ankara|39.9881|31.3408|selale
85973060|Meydan Dağı||Van|39.1989|43.1820|dag
115871148|Yakupoğlu Memiş Ağa Konağı||Trabzon|40.9132|40.1735|saray
116046933|Mermer Kule|Fatih|İstanbul|40.9886|28.9208|kule
116169871|Aynalı Mağara||Amasya|40.6717|35.8426|magara
117227058|Mermer Köşk||İstanbul|41.0408|29.0402|saray
122731621|İznik Müzesi||Bursa|40.4241|29.7207|muze
2885070|Boztepe Barajı||Malatya|38.6806|38.1437|baraj
5857908|Kırklar Kilisesi||Mardin|37.3133|40.7324|kilise
6028404|Abud Efendi Yalısı||İstanbul|41.0759|29.0619|saray
5996572|Selime Katedrali||Aksaray|38.3012|34.2594|kilise
6005543|Hekimbaşı Yalısı|Beykoz|İstanbul|41.0908|29.0663|saray
6005606|Komodor Remzi Bey Yalısı|Beykoz|İstanbul|41.0822|29.0662|saray
6007763|Kızıl Medrese||Şırnak|37.3252|42.1882|cami
6011581|Hasip Paşa Yalısı||İstanbul|41.0463|29.0477|saray
6012501|Kont Ostrorog Yalısı||İstanbul|41.0754|29.0614|saray
6012667|Zarif Mustafa Paşa Yalısı|Beykoz|İstanbul|41.0866|29.0665|saray
6012705|Pirinç Hanı||Bursa|40.1857|29.0602|carsi
6022084|Bayezid Medresesi|Fatih|İstanbul|41.0100|28.9633|cami
6023334|Osmancık II. Beyazıt Köprüsü||Çorum|40.9702|34.8006|kopru
6024089|Kargı Han||Antalya|37.0048|31.3802|carsi
6024263|Karatay Hanı||Kayseri|38.6440|35.9352|carsi
6026923|Yüksek Kilise||Aksaray|38.2734|34.3504|kilise
6028140|Nuri Paşa Yalısı|Beykoz|İstanbul|41.0893|29.0659|saray
6029950|Şehzade Burhaneddin Efendi Yalısı|Sarıyer|İstanbul|41.1188|29.0684|saray
6031765|Ahmet Fethi Paşa Yalısı||İstanbul|41.0352|29.0269|saray
6034420|Ankara Botanik Parkı||Ankara|39.9675|32.8753|agac
6035004|Tirebolu Kalesi||Giresun|41.0074|38.8212|kale
1377972|Gaius Caesar Anıt Mezarı||Antalya|36.3419|30.1679|anit
110471029|Beyoğlu Aynalıçeşme Protestan Kilisesi|Beyoğlu|İstanbul|41.0363|28.9740|kilise
112845176|Doğubayazıt Kalesi||Ağrı|39.5216|44.1329|kale
118929752|Halet Çambel Yalısı|Beşiktaş|İstanbul|41.0647|29.0408|saray
6367685|Karacalar Barajı||Sivas|39.4495|36.9538|baraj
6367692|Karacasu Barajı||Aydın|37.7814|28.5960|baraj
6820608|Mersin Kültür Merkezi||Mersin|36.8000|34.6333|sahne
7156970|Pazaryolu Barajı||Erzurum|40.4047|40.7789|baraj
7423463|Saraydüzü Barajı|Saraydüzü ilçesi|Sinop|41.3356|34.7213|baraj
7837614|Bilim Ağacı||Ankara|39.9081|32.7839|anit
7881866|Umurbey Barajı||Çanakkale|40.2427|26.6712|baraj
7924253|Vezirköprü Barajı||Samsun|41.1594|35.4215|baraj
8050653|Yazıcı Barajı||Ağrı|39.7841|43.1639|baraj
12812106|Taşoluk Barajı||Çanakkale|40.1960|27.3543|baraj
12812452|Vezir Hanı|Fatih|İstanbul|41.0095|28.9720|carsi
12812611|Yeşilburç Barajı||Niğde|38.0134|34.6605|baraj
31355003|Esbeki Manastırı||Artvin|40.7237|41.7989|kilise
31355292|Bardız Kalesi||Erzurum|40.4296|42.3499|kale
31355461|Guguba Kilisesi||Ardahan|41.2016|43.0196|kilise
31790695|Anıt Park||Diyarbakır|37.9167|40.2242|agac
35704578|Gölhisar Gölü||Burdur|37.1147|29.5997|su
103980723|Eller||Ankara|39.9277|32.8563|anit
114742350|Eskihisar Kalesi||Kocaeli|40.7714|29.4321|kale
114772594|Artvin Kalesi||Artvin|41.1883|41.8265|kale
116303780|Bebek İskelesi|Beşiktaş|İstanbul|41.0763|29.0444|vapur
31187732|Fehime Sultan Yalısı|Beşiktaş|İstanbul|41.0486|29.0287|saray
6087372|Kıbrıslı Yalısı||İstanbul|41.0763|29.0629|saray
20476970|Yeniköy Surp Asdvadzadzin Kilisesi|Sarıyer|İstanbul|41.1172|29.0622|kilise
20476974|Yeniçağa Gölü||Bolu|40.7800|32.0256|su
20728661|Zazadin Hanı||Konya|38.0039|32.6776|carsi
25477759|Karaköy Aya Nikola Kilisesi|Beyoğlu|İstanbul|41.0252|28.9781|kilise
28220050|Emirgan İskelesi|Sarıyer|İstanbul|41.1030|29.0561|vapur
56278382|Mustafa Kemal Sahil Bulvarı|Balçova|İzmir|38.4068|27.1005|sokak
65285973|Mere Kilisesi||Ardahan|41.4958|42.7171|kilise
65293071|Dadaşeni Kilisesi|Göle İlçesi|Ardahan|40.9051|42.5349|kilise
65293153|Çaisi Kilisesi||Ardahan|41.2071|43.1359|kilise
97205392|Kov Kalesi||Gümüşhane|40.3691|39.5466|kale
97217841|Batmış Gölü||Bitlis|38.8946|42.6479|su
97709411|Kadıköy Boğa Heykeli|Kadıköy|İstanbul|40.9904|29.0292|anit
104596490|Güvercin Vadisi||Nevşehir|38.6205|34.8058|dag
106141315|Şekerci Han|Fatih|İstanbul|41.0202|28.9481|carsi
108057220|Beşiktaş İskelesi|Beşiktaş|İstanbul|41.0411|29.0072|vapur
6046106|Muhsinizade Yalısı|Beşiktaş|İstanbul|41.0589|29.0362|saray
6051748|Harikalar Diyarı|Sincan|Ankara|39.9803|32.5917|agac
6055656|Antalya Oyuncak Müzesi||Antalya|36.8855|30.7022|muze
6062531|Amcazade Hüseyin Paşa Yalısı|Beykoz|İstanbul|41.0885|29.0657|saray
6078473|Sera Gölü||Trabzon|40.9853|39.6148|su
124518227|Aya Paraskevi Kilisesi|Sarıyer|İstanbul|41.1617|29.0456|kilise
21097852|Bab-ı Hümayun|Fatih|İstanbul|41.0086|28.9815|sutun
21523662|Gölcük Gölü|Ödemiş|İzmir|38.3151|28.0277|su
21524093|Atlı Atatürk Anıtı|Altındağ|Ankara|39.9328|32.8549|anit
21681864|MKE Sanayi ve Teknoloji Müzesi||Ankara|39.9238|32.8764|agac
23695173|Aziz Vasil Kilisesi|Mudanya|Bursa|40.3918|28.7943|kilise
25379629|Akkum Kulesi||Mersin|36.4722|34.1161|kule
25474030|Surp Hovhannes Mıgırdiç Kilisesi|Sarıyer|İstanbul|41.1253|29.0700|kilise
25474126|Ortaköy Surp Krikor Lusavoriç Kilisesi|Beşiktaş|İstanbul|41.0521|29.0242|kilise
30328670|İDO Bandırma Terminali||Balıkesir|40.3528|27.9675|vapur
3335058|Nara Kalesi||Çanakkale|40.1963|26.4040|kale
4874765|Bayramdere Barajı||Çanakkale|40.3363|26.8109|baraj
114871544|Moda İskelesi|Kadıköy|İstanbul|40.9790|29.0251|vapur
117439148|Hamzeti Kilisesi||Artvin|40.8126|41.5481|kilise
117464898|Çala Kilisesi||Artvin|40.8050|41.5414|kilise
6043340|Kale-i Sultaniye||Çanakkale|40.1464|26.3991|kale
47463359|Eğirdir Hanı||Isparta|37.8506|30.8555|carsi
47484780|İpek Hanı||Bursa|40.1852|29.0609|carsi
48803980|İDO Yenikapı Terminali|Fatih|İstanbul|41.0022|28.9564|vapur
48989380|Üsküdar İskelesi||İstanbul|41.0276|29.0152|vapur
48989383|Eyüpsultan İskelesi||İstanbul|41.0472|28.9375|vapur
48989385|Sütlüce İskelesi|Beyoğlu|İstanbul|41.0466|28.9407|vapur
48989410|Karaköy İskelesi|Beyoğlu|İstanbul|41.0217|28.9767|vapur
48989448|İDO Kadıköy Terminali|Kadıköy|İstanbul|40.9909|29.0187|vapur
55594541|Alfred Heilbronn Botanik Bahçesi||İstanbul|41.0178|28.9636|agac
59260319|Öresin Han||Aksaray|38.4708|34.2031|carsi
61076266|Portakal Çiçeği Parkı||Ankara|39.8869|32.8525|agac
61076508|Kurşunlu Han||Ankara|39.9379|32.8622|carsi
65219450|Yoğurtçu Parkı|Kadıköy|İstanbul|40.9854|29.0337|agac
65220312|Gölcük Gölü||Bolu|40.6561|31.6300|su
65293171|Çala Kilisesi||Kars|41.0615|43.3340|kilise
65741537|Alman Protestan Kilisesi||İstanbul|41.0361|28.9739|kilise
67085039|Gazi Umur Bey Heykeli|Ödemiş|İzmir|38.2563|28.0677|anit
87706449|Ermeni Katolik Kilisesi|Sur|Diyarbakır|37.9085|40.2386|kilise
1028099|Cambazlı Kilisesi||Mersin|36.5749|34.0330|kilise
16379552|Tskarostavi Kilisesi||Ardahan|41.2391|43.1645|kilise
16931903|Kemerli Kilise|Mudanya|Bursa|40.3933|28.7953|kilise
20472605|Kınalıada Surp Krikor Lusavoriç Kilisesi|Adalar|İstanbul|40.9093|29.0530|kilise
20473505|Kumkapı Surp Harutyun Kilisesi|Fatih|İstanbul|41.0037|28.9661|kilise
20476315|All Saints Moda Kilisesi|Kadıköy|İstanbul|40.9819|29.0250|kilise
119421413|Kisporeti Kalesi||Artvin|40.8531|41.5376|kale
121423111|Aya Kapısı|Fatih|İstanbul|41.0278|28.9563|sutun
123493861|Surbehan Kilisesi|Tunceli|Tunceli|38.9794|39.4839|kilise
131526465|Hristos Analipsis Rum Ortodoks Kilisesi|Fatih|İstanbul|40.9991|28.9319|kilise
131527185|Mor İzozoel Kilisesi|Midyat|Mardin|37.4452|41.5270|kilise
6034755|Topçam Barajı||Ordu|40.6019|37.7390|baraj
6367836|Karadere Barajı||Kastamonu|41.5770|34.0797|baraj
6368294|Karamanlı Barajı||Burdur|37.3957|29.8366|baraj
6368905|Karaçal Barajı||Burdur|37.5588|30.0838|baraj
6435463|Koçhisar Barajı||Çorum|40.0982|34.9439|baraj
12869854|Panaskert||Erzurum|40.8362|42.2366|kale
15622505|Batheos Rhyakos Soteros Manastırı||Bursa|40.3833|28.8000|kilise
18746827|Kavşakkaya Barajı||Ankara|40.3063|32.9308|baraj
19611082|Efteni Gölü||Düzce|40.7659|31.0411|su
20471536|Balık Gölü||Samsun|41.5833|36.0833|su
20472019|Eşen 1 Barajı ve Hidroelektrik Santrali||Muğla|36.8346|29.5008|baraj
85973078|Mgeltsihe||Ardahan|41.2585|43.1398|kale
4735657|Alpu Barajı||Tokat|40.0614|36.0998|baraj
4831243|Ayhanlar Barajı||Nevşehir|38.8137|34.7219|baraj
4831856|Ayvalı Barajı||Kahramanmaraş|37.5771|37.1373|baraj
4875057|Bayır Barajı|Menteşe|Muğla|37.2871|28.2570|baraj
4883041|Belkaya Barajı|Tefenni|Burdur|37.2843|29.6022|baraj
15233655|Karataş Şahinbey Spor Salonu||Gaziantep|37.0209|37.3455|stadyum
15243251|Lütfullah Aksungur Spor Salonu||Adana|37.0538|35.3580|stadyum
16147317|Aziz Yuhanna Kilisesi|Mudanya|Bursa|40.3924|28.7944|kilise
16371936|Mamatzminda Kilisesi||Artvin|41.3333|41.7175|kilise
17138662|Nezahat Gökyiğit Botanik Bahçesi||İstanbul|40.9966|29.1186|agac
19611962|Merzifon Mehmet Çelebi Medresesi|Merzifon İlçesi|Amasya|40.8740|35.4616|cami
20471328|Surp Tateos – Surp Partoğomeos Kilisesi|Fatih|İstanbul|41.0034|28.9514|kilise
20471968|Eyüpsultan Surp Asdvadzadzin Kilisesi||İstanbul|41.0499|28.9276|kilise
20473393|Narlıkapı Surp Hovhannes Kilisesi|Fatih|İstanbul|40.9947|28.9298|kilise
115861945|Büyükada Ayios Dimitrios Rum Ortodoks Kilisesi|Adalar|İstanbul|40.8736|29.1326|kilise
113563327|Mor Abrohom Manastırı|Midyat|Mardin|37.4126|41.3854|kilise
6024218|Kanuni Sultan Süleyman Çeşmesi|Büyükçekmece|İstanbul|41.0223|28.5757|cesme
131368423|Ebezâde Abdullah Efendi Çeşmesi|Fatih|İstanbul|41.0240|28.9457|cesme
132752760|Hışva Han|Şahinbey|Gaziantep|37.0650|37.3830|carsi
137040481|Kayaşehir Yeraltı Şehri||Nevşehir|38.6199|34.7144|sutun
118957197|Tarihi Bağlar Çeşmesi|Esenyurt|İstanbul|41.0342|28.6773|cesme
118957674|Nihahi Kalesi||Artvin|40.6856|41.3441|kale
119362246|Hasköy Çeşmesi|Beyoğlu|İstanbul|41.0406|28.9511|cesme
124259402|Liman Han|Fatih|İstanbul|41.0164|28.9750|carsi
126443534|Büyük Cami Çeşmesi||Kırklareli|41.7358|27.2241|cesme
130320981|Tomarza Surp Asdvadzadzin Manastırı||Kayseri|38.4477|35.8083|kilise
4982337|Buca Gölet|Buca|İzmir|38.3469|27.2406|agac
5994824|Susuzdede Parkı||İzmir|38.3994|27.0936|agac
5997307|Meclis Parkı||Ankara|39.9117|32.8539|agac
6016607|TaşAnkara||Ankara|39.9219|32.8553|anit
6017977|Sazova Bilim Kültür ve Sanat Parkı||Eskişehir|39.7631|30.4747|agac
6020905|Aya Nikola Manastırı|Vize|Kırklareli|41.6340|28.0847|kilise
19613864|İzmir Doğal Yaşam Parkı|Çiğli|İzmir|38.4911|26.9636|agac
20473427|Gerger Kalesi|Gerger|Adıyaman|37.9572|39.0163|kale
4992344|Şatberdi Manastırı||Artvin|41.0950|41.9199|kilise
6035976|Mor Loozor Manastırı|Midyat|Mardin|37.4683|41.3347|kilise
6040463|Reşat Oyal Kültür Parkı|Osmangazi|Bursa|40.1964|29.0436|agac
97321014|Sanatçılar Parkı||İstanbul|41.0827|29.0297|agac
97368741|Halid Ağa Çeşmesi|Kadıköy|İstanbul|40.9912|29.0280|cesme
21523779|Çandarlı Kalesi||İzmir|38.9338|26.9337|kale
21524505|Tarlabaşı Bulvarı|Beyoğlu|İstanbul|41.0374|28.9833|sokak
28221546|İskenderun Deniz Müzesi|İskenderun|Hatay|36.5942|36.1636|muze
29831881|Kurtuluş Müzesi||Eskişehir|39.7644|30.5236|muze
34972453|Yahya Bey Çeşmesi||Edirne|41.6768|26.5633|cesme
35460429|Hacı Adil Bey Çeşmesi||Edirne|41.6622|26.5514|cesme
65049581|Evciler Kalesi||Mersin|37.0387|34.4943|kale
65051621|Rhegion|Küçükçekmece|İstanbul|40.9876|28.7775|sutun
85968210|Atatürk Kültür Merkezi|Altındağ|Ankara|39.9437|32.8408|sahne
15179528|Alpaslan-2 Barajı ve Hidroelektrik Santrali||Muş|39.0354|41.5204|baraj
20470443|Hisseden İnsan Heykeli||İstanbul|41.0249|29.0390|anit
23763131|Bağıştaş 1 Barajı||Erzincan|39.4493|38.5229|baraj
6073463|Beykoz Kasrı|Beykoz|İstanbul|41.1380|29.0814|saray
6080493|Antoninler Çeşmesi||Burdur|37.6774|30.5178|cesme
6083344|Su Perileri|Altındağ|Ankara|39.9328|32.8490|anit
6086521|Tahtakuşlar Etnografya Müzesi||Balıkesir|39.5911|26.8583|muze
18087897|İskender Baba Tekkesi||İstanbul|41.0187|29.0172|cami
18979885|Beylerbeyi Bedevi Tekkesi||İstanbul|41.0414|29.0455|cami
131403162|Yalnızgöz Köprüsü||Edirne|41.6827|26.5466|kopru
132735503|Ortan Köprüsü||Rize|41.0713|41.0131|kopru
6101232|Keloğlan Mağarası|Acıpayam ilçesi|Denizli|37.3876|29.4998|magara
109182686|Papaz Köprüsü|Küçükçekmece|İstanbul|41.0283|28.8085|kopru
110301861|Kemalpaşa Osmaniye Köprüsü||Artvin|41.4813|41.5266|kopru
28220794|Şekerpınarı Köprüsü|Pozantı|Adana|37.4711|34.8619|kopru
30621554|Olba Su Kemeri||Mersin|36.5861|33.9689|sutun
39060309|İncekaya Su Kemeri||Karabük|41.2822|32.6851|kopru
135583324|Artvin Köprüsü||Artvin|41.1816|41.8361|kopru
97320455|Hapsiyaş Köprüsü||Trabzon|40.8192|40.2658|kopru
107007743|Ballıgerme Su Kemeri||İstanbul|41.3481|28.2893|sutun
110944940|Çat Köprüsü||Rize|40.8633|40.9503|kopru
6021897|Edirne II. Bayezid Köprüsü||Edirne|41.6844|26.5441|kopru
6043703|Mağlova Kemeri|Sultangazi|İstanbul|41.1359|28.8934|sutun
6048738|Güzelce Kemeri||İstanbul|41.1220|28.8988|sutun
6454721|Kırkkaşık Bedesteni|Tarsus|Mersin|36.9167|34.9000|carsi
6608996|Korsanlar Mağarası||Antalya|36.5300|31.9908|magara
20476965|Yenikapı Mevlevihanesi|Zeytinburnu|İstanbul|41.0145|28.9171|cami
20988494|Orokenda|Manavgat|Antalya|36.8603|31.5944|sutun
12812755|Çavuşbaşı Camii||İstanbul|41.0490|28.9415|cami
18385664|Zorlu PSM|Beşiktaş|İstanbul|41.0676|29.0166|sahne
19610826|Bostancı Gösteri Merkezi|Kadıköy|İstanbul|40.9568|29.1023|sahne
19613291|Zübeyde Hanım Eğitim ve Müze Gemisi||İzmir|38.4255|27.1316|vapur
20470665|Merkez||Kütahya|39.4172|29.9757|cami
20471606|Erzurum-Kars Platosu||Erzurum|40.2950|42.0367|dag
65043740|Kale Peuke|Yenice|Çanakkale|39.7938|26.9832|sutun
65043752|Argyria|Yenice|Çanakkale|39.7502|27.2223|sutun
65044292|Hadrianopolis|Doğanhisar|Konya|38.1447|31.6781|sutun
65044555|Daphnus||Bursa|40.1717|28.5888|sutun
65045286|Liada|İznik|Bursa|40.5600|29.6687|sutun
65045382|Nassete|Maltepe|İstanbul|40.9187|29.1318|sutun
109391500|Hacı Evhadüddin Camii|Fatih|İstanbul|40.9967|28.9239|cami
109521485|Sobessos Örenyeri||Nevşehir|38.4641|34.9661|muze
115623882|Antalya Mevlevihanesi||Antalya|36.8870|30.7043|cami
117180549|Futbolcu Heykeli|Bornova|İzmir|38.4606|27.2159|anit
120907725|Aktekke Camii||Karaman|37.1828|33.2137|cami
123615433|CerModern|Altındağ|Ankara|39.9316|32.8500|muze
125526065|Ziraat Bankası İzmir Sanat Müzesi||İzmir|38.4242|27.1331|muze
126861727|Hora Feneri|Şarköy|Tekirdağ|40.7029|27.3068|fener
127936533|Ferhat Bey Hamamı|Vize|Kırklareli|41.5772|27.7648|sutun
128122389|Sokullu Mehmet Paşa Hamamı|Lüleburgaz|Kırklareli|41.4082|27.3518|sutun
128212295|Gelibolu Mevlevihanesi|Gelibolu|Çanakkale|40.4151|26.6752|cami
130385284|Atatürk Anıtı||Ankara|39.9122|32.8516|anit
130640621|Aşağı Hamam|Divriği|Sivas|39.3731|38.1170|hamam
6039515|Üsküplü Çakır Ağa Camii|Fatih|İstanbul|41.0244|28.9587|cami
6050606|Beşiktaş Kültür Merkezi|Beşiktaş|İstanbul|41.0432|29.0058|sahne
6055349|İvaz Efendi Camii|Fatih|İstanbul|41.0382|28.9409|cami
6071493|Ferruh Kethüda Camii||İstanbul|41.0345|28.9457|cami
6082227|Aynalı Çarşı||Çanakkale|40.1462|26.4039|carsi
6097672|Forum İstanbul|Bayrampaşa|İstanbul|41.0464|28.8975|avm
6100491|Erbaba Höyüğü|Beyşehir|Konya|37.7591|31.6811|sutun
6100614|Seyitömer Höyüğü||Kütahya|39.5810|29.8635|sutun
6103257|Lala Mustafa Paşa Camii||Erzurum|39.9063|41.2731|cami
7127240|Palaeopolis|Beydağ|İzmir|38.0852|28.2171|sutun
65053275|Manava||Antalya|36.7871|31.4469|sutun
65053537|Olbasa|Kemer|Burdur|37.3045|29.9957|sutun
65056448|Mnara||Antalya|36.6612|30.4782|sutun
65056490|Kelbessos||Antalya|36.8953|30.4389|sutun
65058814|Phoenix|Marmaris|Muğla|36.6119|28.0872|sutun
65060457|Kastellon|Demre|Antalya|36.2916|29.9743|sutun
65064517|Lissa|Dalaman|Muğla|36.6643|28.8391|sutun
65065005|Lycae||Antalya|36.7386|30.1300|sutun
65065065|Palaemyndus||Muğla|37.0314|27.2591|sutun
65066102|Euthenai|Marmaris|Muğla|36.9320|28.2550|sutun
65066479|Mabolla|Menteşe|Muğla|37.2248|28.3813|sutun
65067034|Koryphantis|Gömeç|Balıkesir|39.3559|26.7830|sutun
65067907|Onobara||Antalya|36.7942|30.5028|sutun
65067934|Kalabantia|Seydikemer|Muğla|36.4297|29.1340|sutun
65068150|Hygassos|Marmaris|Muğla|36.7396|28.1207|sutun
65046255|Nausimahion||İstanbul|41.0594|29.0536|sutun
65046273|Nausikleia|Beykoz|İstanbul|41.0782|29.0655|sutun
65046326|Oksinas||Zonguldak|41.4071|31.6747|sutun
65046358|Mochadion|Beykoz|İstanbul|41.1985|29.1199|sutun
65046398|Koubaita|İzmit|Kocaeli|40.7911|29.9482|sutun
65046399|Kypra|Derince|Kocaeli|40.9006|29.9159|sutun
65046409|Nerola|Derince|Kocaeli|40.9061|29.8507|sutun
65046796|Mokata||Bartın|41.6129|32.1703|sutun
65047435|Naustathmus|Ondokuzmayıs İlçesi|Samsun|41.4976|36.1166|sutun
65048869|Philocaleia||Giresun|41.0344|38.9850|sutun
65048881|Libiopolis||Trabzon|41.0689|39.1982|sutun
65049033|Hermonassa||Trabzon|41.0342|39.5534|sutun
65050952|Kassa||Sakarya|40.6905|30.2635|sutun
65050974|Kabia|Geyve|Sakarya|40.5001|30.3000|sutun
65051022|Salmydessus|Vize|Kırklareli|41.6372|28.0911|sutun
65051041|Myrileion|Sarıyer|İstanbul|41.2146|29.1088|sutun
65051581|Ostreodes|Beyoğlu|İstanbul|41.0238|28.9766|sutun
65051620|Kampos|Bakırköy|İstanbul|40.9833|28.8787|sutun
65051855|Neonteichos||Tekirdağ|41.0179|27.8245|sutun
65051857|Mocasura|Süleymanpaşa|Tekirdağ|41.0389|27.6655|sutun
65051904|Cypasis|Gelibolu|Çanakkale|40.6251|26.8411|sutun
65051976|Beodizo|Çorlu|Tekirdağ|41.0871|27.8248|sutun
131139499|Polente Feneri|Bozcaada|Çanakkale|39.8365|25.9638|fener
20476952|Üsküdar Mevlevihanesi||İstanbul|41.0226|29.0107|cami
131050520|Deveboynu Feneri|Datça|Muğla|36.6868|27.3634|fener
131162565|Alanya Feneri||Antalya|36.5305|31.9917|fener
131384363|Tabaklar Hamamı||Bolu|40.7308|31.6053|hamam
131555490|Kale Hamamı|Vize|Kırklareli|41.5756|27.7662|sutun
131861582|İlhan Koman Heykel ve Resim Müzesi|Edirne|Edirne|41.6517|26.5227|muze
134875336|Briula||Aydın|37.9610|28.6496|sutun
65068099|Larisa|Efeler|Aydın|37.9055|27.8536|sutun
6015943|Hydas||Muğla|36.7061|28.0928|sutun
6019963|Kent Park||Eskişehir|39.7731|30.5492|plaj
6026552|Ferhad Paşa Camii||İstanbul|41.1407|28.4597|cami
6027466|Mindos Kapısı||Muğla|37.0377|27.4134|sutun
6030271|Dumlu Kalesi||Adana|37.1503|35.7015|kale
6031050|Ebulfazl Camii||İstanbul|41.0286|28.9820|cami
24915893|Hermokapelia|Akhisar|Manisa|38.9215|27.6150|sutun
25212004|Lunda|Çal|Denizli|38.0296|29.4550|sutun
27958593|Gordos||Manisa|38.8767|28.3142|sutun
28375645|Gelidonya Feneri|Kumluca|Antalya|36.2194|30.4099|fener
29654974|Limenia||Isparta|38.2602|30.8866|kale
30625593|İncirliin Mağarası|Milas|Muğla|37.1897|27.7619|magara
35702696|Gördes - Uşak Platosu||Manisa|38.6078|28.6378|dag
38251618|Melantias|Avcılar|İstanbul|41.0289|28.7647|sutun
49173696|Abdullah Yaylası||Çorum|41.0283|34.3714|dag
56435734|Hacettepe Sanat Müzesi||Ankara|39.9319|32.8623|muze
60789304|Kleitai||Bartın|41.6000|32.5000|sutun
60791436|Pisilis|Ortaca|Muğla|36.7030|28.6979|sutun
61073240|Sahaflar Çarşısı|Fatih|İstanbul|41.0102|28.9661|carsi
64825083|Astragon|Yatağan|Muğla|37.3817|28.2175|sutun
64825084|Aspaneus||Balıkesir|39.5707|26.8072|sutun
65043371|Bathys Limen|Erdek|Balıkesir|40.5056|27.7786|sutun
85793333|Pillitokome|Cihanbeyli ilçesi|Konya|38.6880|32.7179|sutun
85793338|Pimolisa||Çorum|41.0132|34.7098|sutun
85793445|Pissia|Yunak|Konya|38.2581|31.5429|sutun
85793456|Pithoi|Kadınhanı|Konya|38.2403|32.2132|sutun
85793927|Pontanena|Seyitgazi|Eskişehir|39.3523|30.5268|sutun
85795148|Pyrgoi||Karaman|37.2279|32.9571|sutun
85811341|Tynada||Isparta|37.7555|31.1607|sutun
87910977|Keçi Burcu|Sur|Diyarbakır|37.9056|40.2368|kale
87918305|Ulu Beden Burcu|Sur|Diyarbakır|37.9067|40.2265|kale
96372039|Anaua||Afyonkarahisar|37.8892|29.8094|sutun
97832914|Atlas Pasajı|Beyoğlu|İstanbul|41.0342|28.9793|avm
98091568|Birecik Ulu Camii|Birecik|Şanlıurfa|37.0295|37.9775|cami
103820118|Marmara Ereğlisi Feneri||Tekirdağ|40.9697|27.9553|fener
106858914|Osman Hamdi Bey Müzesi|Gebze|Kocaeli|40.7694|29.4268|muze
65072803|Gergita||Manisa|39.1936|27.6710|sutun
65089912|Orni|Süleymanpaşa|Tekirdağ|40.9144|27.2803|sutun
85759769|Euhippe|Efeler|Aydın|37.7876|28.0866|sutun
6004039|Oktapolis|Dalaman|Muğla|36.8153|28.9300|sutun
6007818|Aloanda|Seydikemer|Muğla|36.5498|29.2620|sutun
6008102|Sarpıncık Feneri|Karaburun|İzmir|38.6585|26.3626|fener
6011357|Melanippe||Antalya|36.2549|30.4050|sutun
6025907|Castabus|Marmaris|Muğla|36.7846|28.1567|sutun
6031359|Erymna|İbradı|Antalya|37.0734|31.5841|sutun
6032054|Medet Höyüğü|Tavas|Denizli|37.5063|29.0230|sutun
6033431|Anzer Yaylası||Rize|40.5914|40.5169|dag
6038772|Çakalburnu Lagünü|Balçova|İzmir|38.4100|27.0522|su
85774915|Koron||Niğde|38.0678|34.3172|sutun
85791288|Orthosia|Yenipazar|Aydın|37.8241|28.2280|sutun
85792295|Parsada|Kemalpaşa|İzmir|38.3931|27.6389|sutun
85792630|Pedaia|Beyşehir|Konya|37.6346|31.8737|sutun
85792890|Perta||Konya|38.1677|33.0767|sutun
65068372|Tymnos||Muğla|36.6905|28.0622|sutun
65068461|Pisye|Menteşe|Muğla|37.1865|28.2872|sutun
65068769|Passala|Milas|Muğla|37.2503|27.6496|sutun
65069013|Hypokremnos||İzmir|38.3273|26.6492|sutun
65070078|Kybeleia|Karaburun|İzmir|38.6106|26.3581|sutun
65070085|Erythrai||İzmir|38.1673|26.5140|sutun
65070118|Glauke|Kuşadası|Aydın|37.6610|27.0096|sutun
65070176|Skolopoeis||Aydın|37.6186|27.1808|sutun
65070185|Ortygia|Kuşadası|Aydın|37.8298|27.3392|sutun
65070461|Naulochon|Bayraklı|İzmir|38.4645|27.1710|sutun
65070474|Oroanna|Menderes|İzmir|38.1979|27.1460|sutun
65070884|Astyra||İzmir|39.1635|26.9067|sutun
65070895|Astyra Myisa||Balıkesir|39.5866|26.8886|sutun
65072140|Attea|Bigadiç|Balıkesir|39.2142|26.7666|sutun
65073212|Linus|Biga|Çanakkale|40.4311|27.1965|sutun
65089110|Ergasteria|Balya|Balıkesir|39.7276|27.5965|sutun
65089136|Morka||Antalya|37.1146|30.7952|sutun
65089329|Thynias|Demirköy|Kırklareli|41.8898|28.0275|sutun
65089817|Lillium||Düzce|41.0904|31.1866|sutun
65119484|Neapolis|Sarıyer|İstanbul|41.1219|29.0597|sutun
65122250|Kolbasa|Bucak|Burdur|37.4633|30.4107|sutun
65122572|Baris||Isparta|37.8575|30.3395|sutun
65122577|Magastara||Burdur|37.7162|30.3888|sutun
65122579|Bindaios||Isparta|37.8659|30.7213|sutun
65122827|Keraia|Bucak|Burdur|37.5146|30.6039|sutun
65122844|Hyia|Bucak|Burdur|37.4154|30.5618|sutun
65122848|Ouerbe|Korkuteli|Antalya|37.2394|30.2664|sutun
65122854|Nauloi|Alanya|Antalya|36.4750|32.1168|sutun
85742486|Appia||Kütahya|39.0246|29.9842|sutun
85742910|Arilla||Manisa|38.6278|28.0864|sutun
85743077|Aroma||Aydın|37.9122|28.1383|sutun
85745426|Bargasa|Bozdoğan|Aydın|37.6195|28.4107|sutun
85748204|Bonita||Kastamonu|41.4874|33.1250|sutun
85755497|Dadastana|Nallıhan|Ankara|40.1960|31.1095|sutun
85765491|Halae|Yumurtalık|Adana|36.8335|35.8757|sutun
85768814|İaza||Manisa|38.5870|28.6068|sutun
85768994|Ilistra||Karaman|37.1979|33.0272|sutun
85773513|Kanotala||Aksaray|38.3013|34.3468|sutun
85773754|Katapaspanas|Yenipazar|Bilecik|40.2383|30.6031|sutun
85773785|Kaualena||Uşak|38.5960|29.3846|sutun
85774783|Kodylessos|Güneysınır|Konya|37.2699|32.7647|sutun
85775713|Lalandos||Afyonkarahisar|39.0635|31.0833|sutun
85776223|Leimon||Aydın|37.9265|28.1100|sutun
85783512|Malos||Ankara|40.1265|33.3409|sutun
85783515|Malos|Han ilçesi|Eskişehir|39.0892|30.7536|sutun
85783517|Malus||Isparta|37.7013|30.9423|sutun
85784873|Melukome|Salihli|Manisa|38.5794|28.1911|sutun
85785981|Mnizos|Ayaş ilçesi|Ankara|40.0444|32.2490|sutun
85786428|Mossynea||Bilecik|40.3014|30.3759|sutun
85786492|Moumoustra||Osmaniye|37.2150|35.9575|sutun
85787135|Musbanda||Karaman|36.5405|32.5640|sutun
85787363|Mylae|Silifke|Mersin|36.3049|33.8519|sutun
85787365|Myloukome|Alaşehir|Manisa|38.4637|28.4266|sutun
85787667|Nais|Ulubey|Uşak|38.4270|29.2114|sutun
85789241|Nisyra|Kula|Manisa|38.5471|28.6030|sutun
85789244|Nitazi|Ortaköy|Aksaray|38.7096|33.9126|sutun
85790231|Ochras||Nevşehir|38.9301|34.8866|sutun
85790273|Odon|Köprübaşı|Manisa|38.7231|28.5072|sutun
85790384|Oka|İnhisar|Bilecik|40.1323|30.4112|sutun
85790603|Olosada|Taşkent|Konya|36.8916|32.5894|sutun
85790816|Ontoraita|Yenipazar|Bilecik|40.2644|30.5374|sutun
85791353|Otanada|Silifke|Mersin|36.6734|33.9115|sutun
85792106|Papirion||Karaman|36.9189|32.8409|sutun
85792628|Pedachtoë|Yıldızeli|Sivas|40.1087|36.8750|sutun
85793045|Phazemon||Samsun|40.9682|35.6670|sutun
85793238|Phyteia|Bolvadin|Afyonkarahisar|38.8946|31.0655|sutun
85793288|Pida|Erbaa ilçesi|Tokat|40.7199|36.4401|sutun
85775728|Lamatorma||Mersin|36.7349|33.0162|sutun
85775822|Lankena||Kütahya|38.8766|29.9064|sutun
85775869|Laroumada||Konya|37.0620|32.6639|sutun
85775907|Lasnedda||Manisa|38.6444|27.8707|sutun
85776685|Limnae||Nevşehir|38.2228|34.7786|sutun
85782755|Lyrnai||Muğla|36.8240|28.9240|sutun
85783241|Maiboza||Manisa|38.7104|27.9149|sutun
85783409|Malandasa||Aksaray|38.2111|34.3937|sutun
85783711|Mantineion||Bolu|40.8073|32.0192|sutun
85784810|Meiros||Eskişehir|39.2052|30.3762|sutun
85784812|Meiros Megale||Kütahya|39.2920|30.3095|sutun
85786772|Mourisa||Konya|37.4361|32.3757|sutun
85786778|Moutalaske||Kayseri|38.7069|35.4017|sutun
85792030|Panhormus||Mersin|37.2401|34.8102|sutun
85794106|Posala||Karaman|37.2515|32.8775|sutun
85794906|Pteria||Samsun|41.3215|35.1088|sutun
85817121|Zingotos Kome||Kütahya|39.2189|30.0977|sutun
96386747|Lagbe||Burdur|37.1430|29.9249|sutun
111503376|Mostene||Manisa|38.5104|27.5437|sutun
111526683|Cestrus||Antalya|36.2364|32.3294|sutun
111530747|Karallia||Antalya|36.6835|31.8858|sutun
6013858|Hippoukome||Muğla|36.8335|29.0270|sutun
6027500|Sillyos||İzmir|38.5013|27.0590|sutun
6028913|Taşeli Platosu||Mersin|36.4961|32.6269|dag
6050845|Amlakit Yaylası||Rize|40.9000|41.0725|dag
6077604|Huser Yaylası||Rize|40.9736|41.1131|dag
24915773|Apollonos Hieron||Denizli|38.0450|28.8306|sutun
60790228|Charadrus||Antalya|36.1099|32.5698|sutun
60790288|Panion||Tekirdağ|40.9071|27.4670|sutun
60791302|Kenchreai||Çanakkale|39.9635|26.6288|sutun
60791438|Panormos||Muğla|37.1167|27.2667|sutun
60793257|Crenides||Zonguldak|41.4907|31.8409|sutun
64211631|Atarneus Sub Pitanem||İzmir|38.9283|26.8596|sutun
64821739|Anticinolis||Kastamonu|41.9548|34.1730|sutun
65043475|Basilica Therma||Bursa|40.2057|29.0428|sutun
65043934|Germa||Manisa|39.3687|27.6907|sutun
65043983|Hadrianotherai||Balıkesir|39.6067|27.9107|sutun
65044501|Diocaesarea||Nevşehir|38.4303|34.7396|sutun
65044572|Charmidea||Bursa|40.4594|29.2945|sutun
65045162|Pratomysia||Yalova|40.6112|29.3439|sutun
65045277|Diolkides||Kocaeli|40.7227|29.8602|sutun
65045287|Libum||Bursa|40.6316|29.6861|sutun
65045298|Eribolum||Kocaeli|40.6939|29.8944|sutun
65045318|Arbeila||Kocaeli|40.7614|29.8852|sutun
65045330|Brunca||Kocaeli|40.7778|29.7010|sutun
65045360|Kosilaos||İstanbul|40.8740|29.2436|sutun
65045400|Rouphinianai||İstanbul|40.9646|29.0686|sutun
65046277|Phiela||İstanbul|41.0913|29.0674|sutun
65046279|Boradion||İstanbul|41.1021|29.0679|sutun
65046288|Amycus||İstanbul|41.1353|29.0915|sutun
65046294|Moukaporis||İstanbul|41.1388|29.0824|sutun
65046297|Daphne Mainomene||İstanbul|41.1533|29.0787|sutun
65046341|Argyronion||İstanbul|41.1652|29.0763|sutun
65046346|Chelae||Kocaeli|41.1830|30.3375|sutun
65046369|Artanes||İstanbul|41.1713|29.6042|sutun
65046390|Byzapena||Kocaeli|40.9066|29.6574|sutun
65046400|Kalasyrta||Kocaeli|40.7853|30.0264|sutun
65046406|Leptoia||Kocaeli|40.8145|29.9746|sutun
65046417|Baradendromia||Kocaeli|40.9817|30.0260|sutun
65046429|Morzapena||Kocaeli|41.0512|30.1476|sutun
65046437|Desa||Kocaeli|41.0690|30.1655|sutun
65046450|Chelae||İstanbul|41.1870|29.1197|sutun
65046689|Dia||Düzce|41.0875|31.1238|sutun
65046703|Kelesa||Düzce|41.1000|31.2150|sutun
65046705|Cales||Zonguldak|41.1820|31.3874|sutun
65046837|Callistratia||Kastamonu|42.0030|33.4056|sutun
65047065|Aiginetes||Kastamonu|41.9796|34.0441|sutun
65047431|Gadilon||Samsun|41.5713|35.8940|sutun
65047461|Eusene||Samsun|41.3730|36.2313|sutun
65048820|Ancon||Samsun|41.3740|36.6316|sutun
65048861|Ischopolis||Giresun|40.9380|38.1950|sutun
65048882|Hieron Oros||Trabzon|41.1000|39.4240|sutun
65049073|Ophis||Trabzon|40.9380|40.2643|sutun
65050961|Dekaton||Kocaeli|40.7211|30.0976|sutun
65050964|Dekaton||İstanbul|40.9745|28.8107|sutun
65050970|Terbos||Kocaeli|40.5095|30.0189|sutun
65050983|Kizoura||Sakarya|40.4695|30.2556|sutun
65050991|Embolos||Düzce|40.7724|31.1666|sutun
65051011|Aureliane||Bursa|40.4046|29.8088|sutun
65051205|Phosphorus||İstanbul|41.1966|29.0864|sutun
65051222|Chalcaea||İstanbul|41.1883|29.0798|sutun
65051227|Kalos Agros||İstanbul|41.1553|29.0366|sutun
65051540|Chelae||İstanbul|41.0780|29.0439|sutun
65051549|Kalamos||İstanbul|41.0567|29.0336|sutun
65051557|Iasonion||İstanbul|41.0436|29.0019|sutun
65051574|Delphin||İstanbul|41.0299|28.9864|sutun
65051578|Aianteion||İstanbul|41.0279|28.9829|sutun
65051591|Hierion||İstanbul|41.0312|28.9758|sutun
65051592|Bolos||İstanbul|41.0269|28.9759|sutun
65051593|Choiragria||İstanbul|41.0313|28.9666|sutun
65051595|Canopus||İstanbul|41.0328|28.9636|sutun
65051614|Ammoi||İstanbul|40.9802|28.8847|sutun
65051622|Henaton||İstanbul|40.9759|28.8307|sutun
65051823|Callum||İstanbul|41.0514|28.4184|sutun
65051829|Ad Statuas||İstanbul|41.1862|28.4032|sutun
65051866|Bitenas||Tekirdağ|40.9368|27.2808|sutun
65051890|Koila||Çanakkale|40.2071|26.3676|sutun
65052006|Tipaso||Tekirdağ|41.2403|27.6933|sutun
65053244|Aunesis||Antalya|36.5703|31.9205|sutun
65053258|Augai||Antalya|36.5712|31.8630|sutun
65053270|Pisarissos||Antalya|36.6609|31.7281|sutun
65053592|Kynosarion||Antalya|36.8625|31.1027|sutun
65057925|Moron Hydor||Antalya|36.2998|30.4646|sutun
65060450|Damasei||Antalya|36.2987|29.9834|sutun
65060459|Kendema||Antalya|36.2832|29.9828|sutun
65060460|Arnabanda||Antalya|36.3284|29.9020|sutun
65064172|Callimache||Muğla|36.7563|28.9468|sutun
65064498|Karkabo||Antalya|36.3291|30.0022|sutun
65064503|Öksin||Muğla|36.8373|28.7157|sutun
65065317|Kymnissa||Muğla|37.0086|27.2735|sutun
65066089|Larymna||Muğla|36.6085|28.0075|sutun
65067824|Pygela||Antalya|36.4550|30.3320|sutun
65067840|Korma||Antalya|36.5531|30.3003|sutun
65067937|Elbessos||Muğla|36.6895|29.6415|sutun
65068111|Bukolion||İzmir|38.1362|27.7147|sutun
65068391|Kallipolis||Muğla|36.9913|28.2723|sutun
65068709|Koraia||Muğla|37.3437|28.0065|sutun
65068712|Lobolda||Muğla|37.2932|27.9939|sutun
65068730|Kasossos||Muğla|37.2302|27.8125|sutun
65070074|Helos||İzmir|38.5740|26.3613|sutun
65070079|Embaton||İzmir|38.2538|26.3764|sutun
65070105|Gerriadai||İzmir|38.1960|26.7886|sutun
65070150|Heracleium||Kocaeli|40.7009|29.6630|sutun
65070184|Kadye||Aydın|37.8322|27.5686|sutun
65072726|Aianteion||Çanakkale|39.9936|26.2556|sutun
65072757|İlion Kome||Çanakkale|39.9491|26.3439|sutun
65072773|Kremaste||Çanakkale|40.0903|26.5296|sutun
65073206|Hermaion||Çanakkale|40.3263|27.0573|sutun
65088767|Delkos||İstanbul|41.3382|28.6767|sutun
65089314|Kepos||İstanbul|41.0221|28.9532|sutun
65089317|Anaplous||İstanbul|41.0679|29.0430|sutun
65090128|Argiza||Çanakkale|39.8435|27.4093|sutun
65121156|Pirra||Aydın|37.5569|27.3824|sutun
65122567|Agrae||Isparta|37.9514|30.6429|sutun
65122578|Legeita||Burdur|37.6821|30.3564|sutun
65122831|Moatra||Burdur|37.5487|30.2860|sutun
65122835|Kodroula||Burdur|37.4370|30.3516|sutun
79584937|Kaystros||Antalya|36.2363|32.3295|sutun
85739496|Abouadeineita||Eskişehir|39.5289|30.5423|sutun
85741445|Anabura||Isparta|37.9908|31.2851|sutun
85741449|Anadynata||Çankırı|40.8400|33.2600|sutun
85741828|Anniaca||Sivas|40.3126|37.8525|sutun
85741848|Ano Kotradis||Antalya|36.5308|32.4715|sutun
85742165|Anzoulada||Konya|38.3390|33.0753|sutun
85742505|Appolena||Afyonkarahisar|38.9595|31.1479|sutun
85742526|Apsoda||Bilecik|40.2146|30.7459|sutun
85742537|Aquae Saravenae||Kırşehir|39.1459|34.1580|sutun
85742574|Aragokome||Kütahya|39.0720|30.1695|sutun
85742583|Aralla||Konya|38.4350|32.1519|sutun
85742602|Arasaxa||Kayseri|38.6184|35.8757|sutun
85742605|Araukome||Kütahya|39.1546|30.0401|sutun
85742662|Archalla||Kayseri|38.8346|35.2953|sutun
85742835|Ardistama||Konya|37.9292|33.8565|sutun
85742986|Armaxa||Kayseri|39.1852|36.0750|sutun
85743373|Aspenzinsos||Niğde|37.9986|34.4534|sutun
85743509|Atenia||Isparta|37.9225|31.5360|sutun
85744131|Augusta||Adana|37.2452|35.3441|sutun
85744169|Aurokra||Afyonkarahisar|38.5320|31.1988|sutun
85745034|Balgatia||Ankara|40.1517|31.6126|sutun
85746800|Beudos||Afyonkarahisar|38.5478|30.6425|sutun
85747359|Birgena||Kütahya|39.0464|30.1854|sutun
85748208|Bonitai||İzmir|38.0100|27.4982|sutun
85748310|Borissos||Aksaray|38.3488|34.4426|sutun
85749301|Bruzus||Afyonkarahisar|38.5278|30.1719|sutun
85749987|Cabassus||Hatay|38.1346|36.1275|sutun
85750335|Campae||Nevşehir|38.8008|35.0243|sutun
85750423|Candara||Çankırı|40.9237|33.6507|sutun
85750845|Carus Vicus||Ankara|40.4824|32.2042|sutun
85752214|Choria||Manisa|38.7759|27.8783|sutun
85752652|İkizari||Samsun|40.8994|35.8749|sutun
85752676|Clannuda||Uşak|38.4952|29.6581|sutun
85753522|Comitanassus||Aksaray|38.1404|33.3634|sutun
85753832|Congustus||Konya|38.3078|32.8686|sutun
85753837|Conium||Kütahya|38.9475|30.0589|sutun
85754110|Corna||Konya|37.4891|32.4670|sutun
85754636|Cromen||Amasya|40.7007|35.5367|sutun
85755502|Dadokome||Bolu|40.7753|31.9008|sutun
85755698|Dareioukome||Manisa|38.6066|27.6242|sutun
85755773|Dasmenda||Niğde|38.1027|34.7259|sutun
85756736|Diacopa||Amasya|40.8865|35.2003|sutun
85756836|Dideiphyta||İzmir|38.0966|27.7886|sutun
85757231|Doara||Niğde|38.2046|34.4655|sutun
85758469|Ecdaumava||Konya|38.6229|32.5500|sutun
85758753|Eiokome||Eskişehir|39.3861|30.3104|sutun
85758757|Eirakla||Bilecik|40.3376|30.1805|sutun
85759179|Emoddi||Manisa|38.6734|28.5793|sutun
85759725|Etsyena||Afyonkarahisar|38.9906|30.9279|sutun
85759737|Euaissa||Yozgat|39.3120|35.1098|sutun
85759772|Eulepa||Kayseri|39.0279|35.8708|sutun
85766391|Herpha||Kayseri|38.6689|36.2205|sutun
85766483|Hieropotamon||Ankara|40.0827|31.6902|sutun
85767109|Homadena||Denizli|38.2364|29.9921|sutun
85767832|Hyde||Karaman|37.4408|33.5175|sutun
85769884|Ioudda||Manisa|38.6659|28.3858|sutun
85770122|İskome||Kütahya|39.0571|30.0277|sutun
85772450|Juliosebaste||Antalya|36.1778|32.4742|sutun
85773621|Karbala||Aksaray|38.2800|34.3324|sutun
85773714|Karza||Karabük|40.9960|32.5245|sutun
85773907|Keissia||Konya|38.5168|32.2451|sutun
85774361|Kilaraza||Denizli|37.8393|29.0342|sutun
85774419|Kimista||Karabük|40.9843|32.5855|sutun
85774430|Kindyria||Konya|38.1486|32.2140|sutun
85774571|Kirkota||Adana|36.9450|35.6820|sutun
85774679|Kleros Politike||Afyonkarahisar|38.5349|29.9583|sutun
85774751|Kobara||Çankırı|40.5665|33.6364|sutun
85774779|Koddinou Petra||Manisa|38.5856|27.5036|sutun
85774897|Korakoe||Manisa|38.4650|28.2576|sutun
85775550|Lageina||Konya|38.2812|31.9204|sutun
1492821|Mezraa - Teleilat Höyüğü|Birecik|Şanlıurfa|36.9775|37.9863|sutun
1269403|Kuruçay Höyüğü||Burdur|37.6344|30.1670|sutun
794733|Aşağı Pınar Höyüğü||Kırklareli|41.7217|27.2253|sutun
4705745|Alakilise||Antalya|36.3301|30.0026|kilise
4737074|Altındağ Tiyatrosu|Altındağ|Ankara|39.9525|32.8731|sahne
6026327|St. Antuan Katolik Kilisesi|Bayraklı|İzmir|38.4659|27.1643|kilise
6027194|Ahi Stadyumu||Kırşehir|39.1477|34.1558|stadyum
5995516|Latife Hanım Köşkü Anı Evi||İzmir|38.4584|27.1135|saray
5996935|Bakireler Anıtı|Maltepe|İstanbul|40.9261|29.1236|anit
5997427|Baltalıkapı|Milas|Muğla|37.3162|27.7855|sutun
5998707|Küçükkiremit Adası||Muğla|37.0883|27.2361|ada
5999946|Toptaşı||İstanbul|41.0199|29.0184|anit
6000577|Yeşil Ada||Isparta|37.8827|30.8681|ada
6003585|Tarsus Saat Kulesi||Mersin|36.9158|34.8977|kule
6004947|Yozgat Saat Kulesi||Yozgat|39.8221|34.8082|kule
6009286|Av Köşkü Saray Müzesi||Kocaeli|40.7631|29.9205|muze
6015348|Nazilli Şehir Stadyumu||Aydın|37.9197|28.3324|stadyum
6016399|Akbük Koyu||Aydın|37.3775|27.3869|plaj
6020788|Bakırköy Özgürlük Meydanı|Bakırköy|İstanbul|40.9810|28.8739|meydan
6021589|Keçilik Koyu||İstanbul|41.1833|29.1167|plaj
6022598|Kâzım Karabekir Paşa Müzesi|Kadıköy|İstanbul|40.9682|29.0786|muze
6022634|Eyüp Stadyumu||İstanbul|41.0474|28.9299|stadyum
6022835|Karaelmas Kemal Köksal Stadyumu||Zonguldak|41.4613|31.7933|stadyum
6023010|Uluumay Osmanlı Halk Kıyafetleri ve Takıları Müzesi||Bursa|40.1917|29.0461|muze
109452443|Çorum Şehir Stadyumu||Çorum|40.5345|34.9228|stadyum
109518435|Aşık Veysel Müzesi||Sivas|39.4610|36.1653|muze
109518626|Batı Cephesi Karargahı Müzesi||Konya|38.3581|31.4151|muze
109520332|Fethiye Müzesi||Muğla|36.6232|29.1171|muze
109530766|Tunceli Müzesi|Tunceli|Tunceli|39.1042|39.5478|muze
109803722|Şehit Kubilay Anıtı|Menemen|İzmir|38.6008|27.0703|anit
110272113|Mecidiyeköy Meydanı||İstanbul|41.0663|28.9952|meydan
110422209|26 Ağustos Tabiat Parkı||Afyonkarahisar|38.7883|30.3789|agac
110423280|Akgöl Tabiat Parkı||Sinop|41.7003|34.5962|agac
110423684|Akyokuş Tabiat Parkı|Meram|Konya|37.8803|32.4253|agac
110661070|Midas Anıtı||Eskişehir|39.2005|30.7137|sutun
112055971|Muhammed El-Ensari Türbesi|Fatih|İstanbul|41.0398|28.9427|cami
112231038|Hafıza 15 Temmuz||İstanbul|41.0371|29.0414|muze
7077211|Oda Tiyatrosu|Altındağ|Ankara|39.9385|32.8533|sahne
97320185|Ankara Han|Beyoğlu|İstanbul|41.0238|28.9745|carsi
98645213|Balabolu||Mersin|36.6489|33.1083|sutun
98690921|Çankırı Müzesi||Çankırı|40.6002|33.6167|muze
98743303|15 Temmuz Demokrasi Şehitleri Meydanı||İzmir|38.4081|27.1064|meydan
105959570|Sağlık Çalışanlarına Saygı Anıtı|Bakırköy|İstanbul|40.9938|28.8668|anit
106619418|Akça Koca Bey Anıt Mezarı|Kandıra|Kocaeli|41.1141|30.1913|cami
106810785|Çamlıdere Doğa ve Hayvan Müzesi||Ankara|40.4910|32.4760|muze
108227820|Kuğulu Tabiat Parkı||Konya|37.3900|31.8428|agac
108228122|Mesir Tabiat Parkı||Manisa|38.6030|27.3850|agac
108228123|Meryemana Tabiat Parkı||İzmir|37.9208|27.3281|agac
108228131|Ağaçbaşı Tabiat Parkı||Giresun|40.6925|38.3214|agac
108228143|Sıklık Boğazı Tabiat Parkı||Çorum|40.5852|35.0373|agac
108228144|Turgut Özal Tabiat Parkı|Battalgazi|Malatya|38.3528|38.3850|agac
108228229|Değirmenboğazı Tabiat Parkı||Balıkesir|39.6990|27.9650|agac
108228336|Musaözü Tabiat Parkı||Eskişehir|39.6974|30.3151|agac
108228467|Belemedik Tabiat Parkı|Pozantı|Adana|37.3458|34.9117|agac
108228468|Belen Geçidi Tabiat Parkı||Hatay|36.4764|36.2327|agac
108802041|Servetiye Müzesi||Kocaeli|40.6273|29.9376|muze
108816562|Cin Ali Müzesi||Ankara|39.9057|32.8628|muze
108915667|Küçükçekmece Meydanı|Küçükçekmece|İstanbul|40.9910|28.7713|meydan
109386249|Halime Hatun Kümbeti|Gevaş|Van|38.3106|43.1172|cami
6056682|Kossuth Evi Müzesi||Kütahya|39.4226|29.9870|muze
6061015|Damatris Sarayı|Sancaktepe|İstanbul|40.9852|29.2279|saray
6062588|Ziraat Bankası Müzesi|Altındağ|Ankara|39.9393|32.8541|muze
11036281|Tell Kurdu Höyüğü||Hatay|36.3303|36.4450|sutun
12808135|1 Eylül Stadyumu||Uşak|38.6726|29.4020|stadyum
12810531|Küçükada||Muğla|37.2500|27.5600|ada
12810831|Meryem Ana Manastırı|Şebinkarahisar|Giresun|40.2762|38.5063|kilise
15213996|Dikilitaş||Mersin|36.8500|34.6500|anit
6028680|Başpınar Stadyumu||Kırıkkale|39.8397|33.5386|stadyum
6033830|Akbeşe Sultan Mescidi||Antalya|36.5340|31.9917|cami
6037123|Yavuz Selim Stadyumu||Trabzon|41.0039|39.7067|stadyum
6040943|Bursa Kent Müzesi||Bursa|40.1823|29.0666|muze
6041336|Tepebaşı Tiyatrosu|Beyoğlu|İstanbul|41.0330|28.9746|sahne
6047039|Cumhuriyet Meydanı||Kastamonu|41.3764|33.7775|meydan
6048021|Hayrettin Çavuş Türbesi||İstanbul|41.0196|29.0182|cami
6048480|7 Eylül Stadyumu||Manisa|38.4984|27.6900|stadyum
6052650|Çetin Emeç Stadyumu|Bayrampaşa|İstanbul|41.0382|28.9053|stadyum
6033666|Karesi Türbesi||Balıkesir|39.6497|27.8794|cami
6036971|Kuva-yi Milliye ve Cumhuriyet Anıtı|Yunusemre|Manisa|38.6037|27.3599|anit
6040846|Tütün Hanı|Şahinbey|Gaziantep|37.0620|37.3871|carsi
6054013|İzzet Koyunoğlu Şehir Müzesi||Konya|37.8663|32.5107|muze
6055659|Ankara Saat Kulesi||Ankara|39.9378|32.8635|kule
6055841|Alagöz Karargâh Müzesi||Ankara|39.7466|32.4786|muze
6055954|Şamil Ekinci Müzesi||Trabzon|41.0061|39.7278|muze
6056589|Yumurtatepe Tümülüsü|Yenimahalle|Ankara|39.9531|32.7894|sutun
6098985|Çine - Tepecik Höyük||Aydın|37.6094|28.0123|sutun
6071320|Küçükçekmece Metin Oktay Stadyumu||İstanbul|40.9876|28.7710|stadyum
6079823|Hacı Paşa Saat Kulesi|Silifke|Mersin|36.3183|33.8803|kule
6080071|Büyük Utku Anıtı||Afyonkarahisar|38.7575|30.5377|anit
6082521|Yıldız Porselen Fabrikası|Beşiktaş|İstanbul|41.0481|29.0185|muze
6084143|Çamkoru Tabiat Parkı||Ankara|40.5786|32.5276|agac
6093972|Giricano Höyüğü||Diyarbakır|37.8170|40.7499|sutun
1920950|Menteşe Höyüğü||Bursa|40.2767|29.5240|sutun
6012177|Hasan Süzer Etnografya Müzesi|Şahinbey|Gaziantep|37.0614|37.3775|muze
6013457|Gaziantep Savaş Müzesi|Şahinbey|Gaziantep|37.0580|37.3910|muze
6021991|Bursa Yenişehir Şemaki Evi Müzesi||Bursa|40.2626|29.6515|muze
6027918|Ballıkayalar||Kocaeli|40.8392|29.5200|agac
6028115|Mithat Paşa Heykeli|Altındağ|Ankara|39.9389|32.8539|anit
109520896|Haleplibahçe Mozaik Müzesi||Şanlıurfa|37.1510|38.7830|muze
65068775|Hydai|Milas|Muğla|37.3033|27.7049|sutun
65072494|Polymedion|Ayvacık|Çanakkale|39.4616|26.1490|sutun
65122566|Konana||Balıkesir|37.9560|30.5150|sutun
68219486|İstanbul Üniversitesi Rıdvan Çelikel Arkeoloji Müzesi|Fatih|İstanbul|41.0095|28.9598|muze
69530818|Menemen İlçe Stadı|Menemen|İzmir|38.6019|27.0736|stadyum
71569009|Kırklareli Atatürk Stadyumu||Kırklareli|41.7301|27.2162|stadyum
83019225|Artvin Atatürk Heykeli||Artvin|41.1708|41.8291|anit
6081542|Atatürk Evi Müzesi|Meram|Konya|37.8702|32.4877|muze
6086051|İnsan Hakları Anıtı|Karşıyaka|İzmir|38.4494|27.1108|anit
6091815|Yörük Ali Efe Müzesi||Aydın|37.8221|28.1902|muze
6092349|Bitik Höyük|Kazan|Ankara|40.1214|32.6219|sutun
6094970|Hacıtuğrul Höyüğü||Ankara|39.7078|32.2211|sutun
6096416|Gedikli Karahöyük||Gaziantep|37.2199|36.8320|sutun
6098540|Kenan Tepe Höyüğü||Diyarbakır|37.8306|40.8132|sutun
6098641|Mada Adası||Isparta|37.8833|31.3667|ada
31187880|Gömeç Hatun Türbesi||Konya|37.8820|32.4944|cami
31188726|Abdullah Paşa Çeşmesi||Trabzon|41.0045|39.7170|anit
31189359|Kuzuyayla Tabiat Parkı||Kocaeli|40.6464|30.1173|agac
31189535|Posta ve Telgraf Nazırı İzzet Efendi Türbesi||İstanbul|41.0481|28.9352|cami
31189554|Günpınar Şelalesi|Darende|Malatya|38.5561|37.4226|selale
31190553|Mübadele Evi||Bursa|40.2324|28.8391|muze
31193111|Atatürk Evi Müzesi|Melikgazi|Kayseri|38.7191|35.4904|muze
34787841|Yılan Adası||Çanakkale|39.9183|26.0850|ada
85971952|Kartal Belediyesi Masal Müzesi|Kartal|İstanbul|40.9169|29.2203|muze
85973875|Panorama 1326 Bursa Fetih Müzesi||Bursa|40.1862|29.0756|muze
85975387|Tarsus İlçe Stadyumu||Mersin|36.9136|34.8861|stadyum
86093389|Mithras Tapınağı|Çınar|Diyarbakır|37.6098|40.4987|sutun
86835189|Hamiye Çolakoğlu Seramik Müzesi||Ankara|39.8918|32.7309|muze
87919271|Dağ Kapı|Sur|Diyarbakır|37.9162|40.2367|sutun
131403358|Kaz Ova Köprüsü||Edirne|41.3621|26.6311|kopru
132900662|Antik Luvi Kültür Merkezi|Seyhan|Adana|36.9840|35.3317|muze
21523968|Akçakoca Saat Kulesi||Düzce|41.0894|31.1243|kule
21524202|Batman Saat Kulesi||Batman|37.8878|41.1258|kule
56440080|Beypazarı Yaşayan Müze|Beypazarı|Ankara|40.1709|31.9178|muze
61074576|Ulus İş Hanı|Altındağ|Ankara|39.9416|32.8552|carsi
61076441|Rize Müzesi||Rize|41.0244|40.5159|muze
61076544|Pilavoğlu Hanı|Altındağ|Ankara|39.9371|32.8641|carsi
61076576|Pirinç Han|Altındağ|Ankara|39.9365|32.8634|carsi
61076972|Tuzla Belediyesi Sahası|Tuzla|İstanbul|40.8455|29.3061|stadyum
61077823|Karaahmetli Tabiat Parkı||Kırıkkale|39.6594|33.4531|agac
17512330|Sivrihisar Uçak Anıtı|Sivrihisar|Eskişehir|39.4339|31.5333|anit
28222031|Eğribük Koyu|Silifke|Mersin|36.2526|33.8072|plaj
89718384|Sebasteion Tapınağı||Aydın|37.7085|28.7258|sutun
96738974|Atatürk ve Gençlik Anıtı||Ankara|39.8681|32.7362|anit
130443078|Beşiktaş Kedi Müzesi||İstanbul|41.0436|29.0130|muze
131390755|Ahmed Bican Türbesi|Gelibolu|Çanakkale|40.4088|26.6773|cami
131390980|Merkez Efendi Türbesi|Zeytinburnu|İstanbul|41.0160|28.9201|cami
131391000|Şeyh Zafir Türbesi|Beşiktaş|İstanbul|41.0455|29.0084|cami
131391002|Tuz Baba Türbesi|Beşiktaş|İstanbul|41.0462|29.0039|cami
131391006|Ya Vedûd Türbesi||İstanbul|41.0406|28.9400|cami
131391016|Hüsrev Paşa Türbesi|Fatih|İstanbul|41.0186|28.9427|cami
131391020|Lohusa Sultan Türbesi|Beyoğlu|İstanbul|41.0284|28.9706|cami
131391022|Mahmud Paşa Türbesi|Fatih|İstanbul|41.0109|28.9713|cami
131391069|Valide Hafsa Sultan Türbesi|Fatih|İstanbul|41.0263|28.9518|cami
131391518|Hallac-ı Mansur Türbesi|Gelibolu|Çanakkale|40.4098|26.6781|cami
131391519|Yazıcızade Mehmet Efendi Türbesi|Gelibolu|Çanakkale|40.4089|26.6772|cami
131391812|Şerbetçi Baba Türbesi|Gelibolu|Çanakkale|40.4090|26.6769|cami
131406380|Pars Bey Türbesi||Bursa|40.1875|29.0608|cami
131744262|Atatürk Anı Müzesi|Şahinbey|Gaziantep|37.0615|37.3773|muze
131859942|Necmi İğe Evi||Edirne|41.6809|26.5619|muze
132681878|Panorama 25 Aralık Gaziantep Savunması Kahramanlık Panoraması ve Müzesi|Şahinbey|Gaziantep|37.0659|37.3793|muze
132682091|Şanlıurfa Geleneksel El Sanatları Müzesi||Şanlıurfa|37.1485|38.7837|muze
132682113|Denizli Kent Müzesi|Pamukkale|Denizli|37.7819|29.0853|muze
132899013|Bülent Ecevit Müzesi|Seyhan|Adana|36.9885|35.3308|muze
133163958|Muammer Karaca Tiyatrosu|Beyoğlu|İstanbul|41.0311|28.9765|sahne
133539662|Karahıdır Anıtı||Kırklareli|41.7161|27.1948|anit
134283245|Topkapı Kaleiçi Meydanı|Fatih|İstanbul|41.0212|28.9268|meydan
134727996|Milet Liman Anıtı|Didim|Aydın|37.5307|27.2790|anit
134961438|Gelibolu Rus Anıtı|Gelibolu|Çanakkale|40.4147|26.6627|anit
136026028|Otağ-ı Hümâyun|Esenler|İstanbul|41.0199|28.8938|saray
6099936|Demircihöyük||Eskişehir|39.8503|30.2705|sutun
6100419|Başur Höyük||Siirt|37.9800|41.7790|sutun
6100456|Müslümantepe Höyüğü||Diyarbakır|37.8044|40.9364|sutun
6101700|Yenibademli Höyük||Çanakkale|40.2172|25.8955|sutun
6102514|Fenerbahçe Müzesi|Kadıköy|İstanbul|40.9881|29.0374|muze
6374779|Gazi Stadyumu||Kastamonu|41.3655|33.7671|stadyum
112575255|Eyüpsultan Meydanı||İstanbul|41.0475|28.9334|meydan
112584921|Çatalca Mübadele Müzesi||İstanbul|41.1438|28.4572|muze
112865640|Zincirli Han|Fatih|İstanbul|41.0114|28.9690|carsi
6100053|Titriş Höyük||Şanlıurfa|37.4763|38.6773|sutun
6101780|Karagündüz Höyük||Van|38.6959|43.6446|sutun
34929634|Tahtalı Göleti||Kocaeli|40.9056|29.8897|su
49175319|Çağrankaya Yaylaları||Rize|40.8222|40.6983|dag
49632529|Bayrak Adası||Aydın|37.6919|27.0170|ada
49640199|Halilbey Adası||Bursa|40.1700|28.5844|ada
126892783|Anne Müzesi|Altındağ|Ankara|39.9360|32.8714|muze
127386167|Çanakkale Kent Müzesi||Çanakkale|40.1485|26.4008|muze
56435475|Çubuk Şehir Müzesi||Ankara|40.2387|33.0312|muze
56438446|MKE Sanayi ve Teknoloji Müzesi||Ankara|39.9386|32.8378|muze
56479480|Ankara Atatürk Evi Müzesi||Ankara|39.9361|32.7981|muze
61074659|Şehit Sancaktar Mehmetçik Anıtı||Kütahya|38.9155|30.0488|anit
64699469|Efes||İzmir|37.9292|27.3594|sutun
17471848|Gazi Mustafa Kemal Anıtı||Mersin|36.3803|33.9259|anit
19610576|Aslı Adacığı||Balıkesir|39.3933|26.7764|ada
20473519|Bursa Göç Tarihi Müzesi||Bursa|40.1995|29.0491|muze
20988469|Kızlar Kalesi||Mersin|37.1528|34.9256|kale
114809861|Türkocağı Sahnesi|Altındağ|Ankara|39.9333|32.8556|sahne
115777355|Ersele Yeraltı Şehri|Ortaköy|Aksaray|38.6781|34.2156|sutun
117472126|İzmir Kültür Sanat Fabrikası|Konak|İzmir|38.4363|27.1482|sahne
118671808|Manisa Sarayı|Şehzadeler|Manisa|38.6153|27.4335|saray
118929560|İznik Roma Tiyatrosu|İznik|Bursa|40.4267|29.7169|sahne
119727507|Cezayirli Gazi Hasan Paşa Anıtı|Beyoğlu|İstanbul|41.0305|28.9671|anit
119791227|Turabi Baba Türbesi|Beyoğlu|İstanbul|41.0323|28.9665|cami
121438501|Sekbanbaşı Abdurrahman Ağa Türbesi|Fatih|İstanbul|41.0279|28.9564|cami
123885615|Ege Üniversitesi Etnografya Müzesi|Bornova|İzmir|38.4609|27.2170|muze
126365298|Sarıkız Heykeli||Ankara|39.9272|32.8651|anit
127605760|Gaziantep Hamam Müzesi|Şahinbey|Gaziantep|37.0641|37.3825|muze
127689004|Kemal Sunal Müzesi|Kadıköy|İstanbul|40.9709|29.0578|muze
128034362|Antika Traktör Müzesi|Gelibolu|Çanakkale|40.4071|26.6668|muze
21528431|Şanlıurfa Saat Kulesi||Şanlıurfa|37.1513|38.7902|kule
115096165|Uşak Atatürk Anıtı||Uşak|38.6642|29.4068|anit
115611246|Cendere Sanat Müzesi|Sarıyer|İstanbul|41.1086|28.9892|muze
116051145|Sen Timur Türbesi||Tokat|40.3218|36.5514|cami
116616212|Konya Şehitler Anıtı||Konya|37.8726|32.4937|anit
116778920|Vezirsuyu Tabiat Parkı||Samsun|41.2149|35.3106|agac
116943418|Alman Köprüsü||Adıyaman|37.8450|37.6711|kopru
117148037|Armene||Sinop|42.0492|35.0419|sutun
118175365|Giritli Mustafa Paşa Hanı|Fatih|İstanbul|41.0138|28.9696|carsi
118188184|Sen Piyer Hanı|Beyoğlu|İstanbul|41.0248|28.9725|carsi
118188334|Torumtay Türbesi||Amasya|40.6498|35.8201|cami
118672482|Mattheys Köşkü|Bornova|İzmir|38.4631|27.2212|saray
118928405|Anadolu Yaşayan Köy Açık Hava Müzesi||Ankara|40.2089|32.0145|muze
118929317|Ahmet Pir Edirnevi Türbesi||İstanbul|41.0455|28.9359|cami
118929941|İstanbul Üniversitesi Atatürk ve Gençlik Anıtı|Fatih|İstanbul|41.0128|28.9639|anit
118957813|Halifet Gazi Türbesi||Amasya|40.6494|35.8232|cami
118957960|Sultan Mesud Türbesi||Amasya|40.6493|35.8244|cami
118957982|Kadılar Türbesi||Amasya|40.6492|35.8232|cami
121074395|Alaeddin Bey Türbesi||Karaman|37.1810|33.2081|cami
123249842|Türkiye İş Bankası Resim Heykel Müzesi|Beyoğlu|İstanbul|41.0315|28.9757|muze
123652871|İstanbul Robot Müzesi||İstanbul|40.9824|28.7287|muze
123784333|Yahya Kemal Müzesi|Fatih|İstanbul|41.0087|28.9677|muze
124363121|Beykoz Cam ve Billur Müzesi|Beykoz|İstanbul|41.1384|29.1035|muze
125400771|Gaziantep Fıstık Müzesi||Gaziantep|37.0584|37.3421|muze
19610433|Anayasa Meydanı|Karşıyaka|İzmir|38.4556|27.1239|meydan
19611037|Dur Yolcu|Eceabat ilçesi|Çanakkale|40.1562|26.3731|anit
19737976|Zeki Müren Sanat Müzesi||Muğla|37.0303|27.4398|muze
20470457|Hoca Ahmed Fakih Camii|Meram|Konya|37.8720|32.4665|cami
20471219|Sultan Dîvânî Mevlevîhâne Müzesi||Afyonkarahisar|38.7537|30.5335|muze
20471575|Tahir Paşa Konağı Kent Müzesi|Mudanya|Bursa|40.3763|28.8818|saray
20472190|Kayseri Saat Kulesi|Melikgazi|Kayseri|38.7223|35.4879|kule
20474511|Akbaba Sultan|Beykoz|İstanbul|41.1570|29.1164|cami
20476230|Ali Fuat Paşa Kuvayı Milliye Müzesi|Geyve|Sakarya|40.5355|30.2960|muze
20949599|Kevgürk Kalesi||Ordu|40.7841|36.8484|kale
20988316|Batman Yeni Şehir Stadyumu||Batman|37.8569|41.1328|stadyum
21524214|Bayburt Saat Kulesi||Bayburt|40.2605|40.2272|kule
21524223|Bayramyeri Saat Kulesi||İzmir|38.4109|27.1284|kule
21524555|Burdur Saat Kulesi||Burdur|37.7176|30.2863|kule
21524625|Büyükada Saat Kulesi|Adalar|İstanbul|40.8741|29.1286|kule
21524994|Dikilitaş||Bursa|40.4876|29.7019|sutun
21526074|Pakistan Pavyonu||İzmir|38.4300|27.1433|kule
21526366|Kastamonu Saat Kulesi||Kastamonu|41.3747|33.7787|kule
21526451|Konya Atatürk Anıtı|Meram|Konya|37.8677|32.4853|anit
21526496|Kütahya Saat Kulesi||Kütahya|39.4194|29.9863|kule
21526554|Manisa Saat Kulesi||Manisa|38.6084|27.4302|kule
21526741|Niğde Saat Kulesi||Niğde|37.9684|34.6794|kule
21526882|Safranbolu Saat Kulesi|Safranbolu|Karabük|41.2459|32.6904|kule
21527012|Sivrihisar Saat Kulesi|Sivrihisar|Eskişehir|39.4529|31.5371|kule
21527049|Sungurlu Saat Kulesi|Sungurlu|Çorum|40.1625|34.3741|kule
21527119|Tepsi Minare|Yakutiye|Erzurum|39.9075|41.2762|kule
21527137|Tokat Saat Kulesi||Tokat|40.3111|36.5535|kule
21527288|Vezirköprü Saat Kulesi|Vezirköprü|Samsun|41.1437|35.4572|kule
21527403|Çanakkale Saat Kulesi||Çanakkale|40.1496|26.4020|kule
21528347|Ürgüp Saat Kulesi||Nevşehir|38.6302|34.9104|kule
21528438|Şehitler Saat Kulesi||Tokat|40.5896|36.9507|kule
24234673|Aşağımollahasan Höyüğü|Özalp|Van|38.6537|43.8970|sutun
25212994|Sadabad Sarayı|Kağıthane|İstanbul|41.0716|28.9637|saray
25474208|İzmir Mask Müzesi||İzmir|38.4357|27.1421|muze
25477354|Yenikapı Meydanı|Fatih|İstanbul|40.9986|28.9456|meydan
6024719|Gölcük Şehir Stadyumu||Kocaeli|40.6979|29.8098|stadyum
6028408|18 Mart Stadyumu||Çanakkale|40.1502|26.4128|stadyum
6089719|Kınık Höyük||Bilecik|40.0179|29.8548|sutun
6098962|Kurban Höyük||Adıyaman|37.5043|38.5179|sutun
16878749|Muhsin Ertuğrul Sahnesi||Ankara|39.9344|32.8767|sahne
19610530|Antakya Atatürk Stadyumu||Hatay|36.2116|36.1583|stadyum
21036853|Ahmet Suat Özyazıcı Stadı||Trabzon|41.0006|39.7702|stadyum
24912121|Gençlik Stadyumu||Adana|36.9989|35.3311|stadyum
48780846|Başpınar Tabiat Parkı||Isparta|37.8333|31.1086|agac
61075807|Şahinkaya Kanyonu||Samsun|41.2680|35.4078|agac
61075941|Ölüdeniz-Kıdrak Tabiat Parkı||Muğla|36.5494|29.1209|agac
61076619|Güzeldere Şelalesi Tabiat Parkı||Düzce|40.7235|31.0497|agac
85774905|Koresa||Manisa|38.6241|28.5858|sutun
108228354|Tavşanburnu Tabiat Parkı||Aydın|37.4215|27.2201|agac
108228360|Suuçtu Tabiat Parkı||Bursa|39.9019|28.3854|agac
108228405|Tunca Vadisi Tabiat Parkı||Rize|41.0672|41.2774|agac
108915635|Halkalı Meydanı||İstanbul|41.0352|28.7890|meydan
118929486|Mercimekkale Höyüğü||Muş|38.9583|41.5231|sutun
123420693|Hababam Sınıfı Müzesi||İstanbul|41.0138|29.0420|muze
124159489|Alemşah Kümbeti||Eskişehir|39.4511|31.5374|cami
124621719|TESK Anıtı||Ankara|39.9129|32.8548|anit
125784037|Halit Kıvanç Şehir Stadyumu||İstanbul|41.0876|28.9166|stadyum
5303863|Doğan Seyfi Atlı Stadyumu||Denizli|37.7755|29.0378|stadyum
6100184|Çadır Köşkü|Beşiktaş|İstanbul|41.0476|29.0134|saray
12811358|Pembe Konak|Fatih|İstanbul|41.0121|28.9728|saray
15221493|Gazi Mustafa Kemal Bulvarı||Mersin|36.8128|34.6550|sokak
6077781|Çamlıca Kız Lisesi||İstanbul|41.0085|29.0486|saray
6078929|Or Hodeş Sinagogu|Beyoğlu|İstanbul|41.0248|28.9757|sinagog
6085630|Zülfaris Sinagogu|Beyoğlu|İstanbul|41.0234|28.9746|sinagog
85971896|Karanfil Sokak||Ankara|39.9134|32.8558|sokak
85972188|Konur Sokak||Ankara|39.9134|32.8569|sokak
97205834|Orhan Gazi Külliyesi|Orhangazi|Bursa|40.1842|29.0639|cami
112845133|CSO Ada Ankara Tarihi Salon|Altındağ|Ankara|39.9346|32.8495|sahne
115405764|Deli Gönül Konağı||Kahramanmaraş|37.5816|36.9342|saray
115786378|Glavany Köşkü||İstanbul|41.0697|29.0608|saray
110744303|Myrelaion Rotundası|Fatih|İstanbul|41.0087|28.9554|sarnic
111550156|Afyonkarahisar Şehir Garı||Afyonkarahisar|38.7671|30.5354|tren
112717779|Köprülü Camii|Fatih|İstanbul|41.0083|28.9717|cami
114521986|Erzincan Şehir Stadyumu||Erzincan|39.7508|39.4964|stadyum
115789189|Sarı Köşk||İstanbul|41.0415|29.0411|saray
6072745|Zeynep Hanım Konağı|Fatih|İstanbul|41.0100|28.9604|saray
6089537|Merkez Efendi Camii|Zeytinburnu|İstanbul|41.0158|28.9202|cami
2477844|Ulucak Höyüğü|Kemalpaşa|İzmir|38.4667|27.3522|sutun
4838511|Babylon Istanbul|Şişli|İstanbul|41.0583|28.9798|sahne
85961663|Cemil Paşa Konağı|Sur|Diyarbakır|37.9084|40.2337|saray
85967486|Acımusluk Sokağı Sarnıcı|Fatih|İstanbul|41.0137|28.9732|sarnic
85971804|Kaptanıderya İbrahim Paşa Camii|Fatih|İstanbul|41.0128|28.9623|cami
85974850|Sezenler Sokak||Ankara|39.9264|32.8517|sokak
87974937|Mardin Kapı|Sur|Diyarbakır|37.9061|40.2356|sutun
97320257|Atatürk Kent Ormanı|Sarıyer|İstanbul|41.1346|29.0323|agac
97320266|Davud Paşa Külliyesi|Fatih|İstanbul|41.0065|28.9378|cami
106727518|Portakal Hafız Konağı||Kocaeli|40.7676|29.9302|saray
107355665|Turgut Özal Anıt Mezarı|Zeytinburnu|İstanbul|41.0267|28.9252|anit
107442950|Koca Sinan Paşa Camii|Fatih|İstanbul|41.0090|28.9680|cami
108680788|Kaiser II. Wilhelm Köşkü||Kocaeli|40.7835|29.6153|saray
110255752|Antik Otel Sarnıcı|Fatih|İstanbul|41.0087|28.9628|sarnic
110716527|Adana Garı|Seyhan|Adana|36.9918|35.3169|tren
6038253|Yellice Dağı||Kütahya|39.3850|29.9504|dag
6039732|Bilecik Garı|Bilecik|Bilecik|40.1155|30.0004|tren
6041472|Keçecizade Mehmet Emin Fuat Paşa Konağı|Fatih|İstanbul|41.0110|28.9627|saray
6044488|Ilgar Dağı||Ardahan|41.4233|42.7583|dag
6045025|Kırkgöz Köprüsü|Bolvadin|Afyonkarahisar|38.6606|31.0649|kopru
6058867|Durmuş Yaşar Köşkü|Karşıyaka|İzmir|38.4502|27.1112|saray
6059029|İnciraltı Kent Ormanı|Balçova|İzmir|38.4106|27.0603|agac
6060799|Karacabey Camii||Ankara|39.9312|32.8656|cami
6065399|Bet Yaakov Sinagogu||İstanbul|40.8785|29.0986|sinagog
6073925|İştipol Sinagogu|Fatih|İstanbul|41.0308|28.9408|sinagog
19610508|Amisos Tepesi|Atakum|Samsun|41.3189|36.3231|sutun
20471823|Mecidiye Köşkü|Fatih|İstanbul|41.0138|28.9856|saray
20474544|Valla Kanyonu||Kastamonu|41.7490|33.0452|dag
20474966|Renda Köşkü||Ankara|39.9078|32.8561|saray
25475273|Selimiye Arasta Çarşısı||Edirne|41.6777|26.5582|carsi
134701035|Hızır Bey Arastası||Kırklareli|41.7355|27.2241|carsi
134706663|Doktor Hacı Yanaki Konağı|Kırklareli ilçesi|Kırklareli|41.7398|27.2235|saray
135959868|Seydiköy Tümülüsü|Gaziemir|İzmir|38.3371|27.1359|sutun
141064290|Kayacı Vadisi|Erdemli|Mersin|36.5849|34.1982|dag
798881|Bademağacı Höyüğü||Antalya|37.2231|30.4981|sutun
19361472|İstanbul Kadıköy Lisesi|Kadıköy|İstanbul|40.9830|29.0214|saray
31189585|Dibek Dağı||Hatay|38.1553|36.3863|dag
31505648|Susuz Dağlar||Antalya|36.5069|29.7383|dag
31510998|Manisa Dağı||Manisa|38.5567|27.4650|dag
31511896|Kurtik Dağı||Muş|38.6606|41.4612|dag
31512227|Kumalar Dağı||Afyonkarahisar|38.5225|30.3678|dag
31529089|Bulkaz Dağı||Uşak|38.4867|29.7722|dag
43398818|Amasya Garı||Amasya|40.6544|35.8141|tren
118946567|Bafra Asarkale ve Kaya Mezarları|Bafra ilçesi|Samsun|41.3707|35.7637|anit
119166486|Çakmaktepe||Şanlıurfa|37.0863|38.6302|sutun
129647284|Hastane Höyüğü|Akhisar|Manisa|38.9234|27.8373|sutun
132134404|Hatuniye Camii|Şehzadeler|Manisa|38.6128|27.4342|cami
5995605|Uşakizade Köşkü||İzmir|38.4031|27.0987|saray
6018887|Koramaz Dağı||Kayseri|38.8099|35.7866|dag
6024409|Cerrah Mehmed Paşa Camii|Fatih|İstanbul|41.0079|28.9449|cami
6027697|İdris Dağı||Ankara|40.0496|33.2864|dag
6029742|Siyavuşpaşa Kasrı|Bahçelievler|İstanbul|41.0007|28.8515|saray
31191094|Büyük Mabeyn Köşkü|Beşiktaş|İstanbul|41.0504|29.0110|saray
31191986|İnegöl Dağı||Amasya|40.9115|35.0693|dag
31507517|Şar Dağı||Kahramanmaraş|38.1783|37.1428|dag
31508894|Paşa Dağı||Ankara|39.2397|33.2567|dag
31515519|Keş Dağı||Kahramanmaraş|37.9752|36.6626|dag
31524369|Engizek Dağı||Kahramanmaraş|37.8268|37.0743|dag
31530091|Beydağı||Sivas|39.6817|37.8686|dag
31564556|Keltepe||Ankara|40.2567|31.8000|dag
31571918|Akdağ||Erzurum|40.8053|42.0308|dag
34823179|Çakmak Dağı||Erzurum|39.7604|42.2133|dag
49105436|Atatürk Cumhuriyet Kulesi|Keçiören|Ankara|39.9834|32.8649|kule
56440031|Jandarma Müzesi||Ankara|39.8427|32.7516|muze
61076464|Camlı Köşk||Ankara|39.8876|32.8624|saray
61076470|Bulut Şelalesi||Rize|40.9960|41.0791|selale
61076472|Palovit Şelalesi||Rize|40.9414|40.9932|selale
61076474|Gelintülü Şelalesi||Rize|40.9501|41.1106|selale
61076476|Ağaran Şelalesi||Rize|41.0450|40.8088|selale
5994182|Kushimoto Sokağı||Mersin|36.7833|34.6000|sokak
5995053|Aydın Garı|Efeler|Aydın|37.8482|27.8420|tren
5998024|İzmir Hükûmet Konağı|Konak|İzmir|38.4186|27.1297|saray
6007327|Bakırcılar Çarşısı|Şahinbey|Gaziantep|37.0628|37.3868|carsi
6022064|Adnan Menderes Anıt Mezarı|Zeytinburnu|İstanbul|41.0253|28.9269|anit
6025064|Kıbrıs Şehitleri Caddesi||İzmir|38.4376|27.1434|sokak
6026726|Ziverbey Köşkü|Kadıköy|İstanbul|40.9767|29.0828|saray
6028239|İznik Kalesi||Bursa|40.4229|29.7180|kale
6032910|İshak Fakih Camii||Kütahya|39.4198|29.9744|cami
6036038|Timurtaş Paşa Camii||Kütahya|39.4196|29.9761|cami
6036177|Katherina Köşkü||Kars|40.3266|42.5743|saray
6036561|Defterdar Yokuşu|Beyoğlu|İstanbul|41.0293|28.9818|sokak
105958505|İskinit Kalesi||Çanakkale|40.1357|25.7572|dag
109805400|Bestekar Sokak||Ankara|39.9128|32.8568|sokak
141133181|Fethiye-Kaş Deniz Millî Parkı||Antalya|36.0464|29.7914|agac
141133199|Kuzey Ege Deniz Millî Parkı||Çanakkale|40.3000|25.8200|agac
4843094|Bahçelievler İl Özel İdare Stadyumu||İstanbul|40.9966|28.8321|stadyum
6003127|MEB Şura Salonu||Ankara|39.9361|32.8251|sahne
6006306|Mescit Dağı||Erzurum|40.3704|41.1874|dag
6031100|İstiklâl Yolu Tarihî Millî Parkı||Ankara|40.4000|33.2200|agac
6033460|Verçenik Dağı||Rize|40.7181|40.9281|dag
6033964|Karacadağ||Konya|39.1772|32.8798|dag
6047111|Devrim Stadyumu||Ankara|39.8916|32.7855|stadyum
6347158|Hanefi Mahçiçek Stadyumu||Kahramanmaraş|37.5576|36.9345|stadyum
6760961|Elma Dağı||Hatay|36.5257|36.2528|dag
12810277|Kartepe Dağı||Kocaeli|40.6422|30.1004|dag
17182942|Ay-Yıldızlı Stadyum||Karabük|41.2054|32.6568|stadyum
20472213|Beylerbeyi 75. Yıl Stadyumu||İstanbul|41.0390|29.0459|stadyum
31189446|Maral Şelalesi||Artvin|41.5023|41.9578|selale
31592238|Avup Dağı||Rize|41.0303|40.9619|dag
61076484|Maselevat Şelalesi||Rize|41.0460|41.0047|selale
96473619|M.S.Ö. Hava ve Uzay Müzesi||Eskişehir|39.2998|31.4940|muze
116142628|Zeyrek Sarnıcı|Fatih|İstanbul|41.0198|28.9584|sarnic
116678078|Mıhlı Şelalesi|Ayvacık|Çanakkale|39.5842|26.6517|selale
116733809|Hazinedaroğlu Konağı||Ordu|41.0358|37.5915|saray
118119298|Ahır Köşkü||İstanbul|41.0409|29.0388|saray
118929768|Celâl Bayar Anıt Mezarı||Bursa|40.4161|29.1819|anit
118929833|Kızılelma Caddesi||İstanbul|41.0085|28.9372|sokak
119729870|Kasım Paşa Camii|Beyoğlu|İstanbul|41.0331|28.9686|cami
122860130|Yahya Efendi Camii|Beşiktaş|İstanbul|41.0459|29.0178|cami
123420731|Abdülaziz Av Köşkü||İstanbul|41.0171|29.0443|saray
125343879|Lazın Köşkü||İstanbul|41.0428|29.0452|saray
125471606|Takkeci İbrahim Ağa Camii|Zeytinburnu|İstanbul|41.0215|28.9196|cami
125522802|İbrahim Efendi Konağı|Fatih|İstanbul|41.0144|28.9622|saray
125524404|Pasquali Köşkü|Bornova|İzmir|38.4594|27.2167|saray
127418204|Çorlulu Ali Paşa Camii|Fatih|İstanbul|41.0092|28.9683|cami
131823656|La Fontaine Köşkü|Bornova|İzmir|38.4627|27.2243|saray
132089426|Doktor Celepoğlu Konağı||Kırklareli|41.7383|27.2228|saray
132182512|Tavşanlı Höyük||Kütahya|39.5296|29.4854|sutun
132182608|Kulaksızlar Höyüğü|Akhisar|Manisa|38.8131|27.8903|sutun
132560390|Kırklareli Garı||Kırklareli|41.7309|27.2144|tren
5995062|Başmelekler Kilisesi|Mudanya|Bursa|40.3853|28.8271|kilise
6000139|Sümbüllü Kilise||Aksaray|38.2541|34.3030|kilise
6000752|Zinav||Tokat|40.4483|37.2728|su
6005258|Koramaz Vadisi|Melikgazi|Kayseri|38.8028|35.6839|dag
6006336|Kurtuluş Parkı||Ankara|39.9266|32.8635|agac
6008970|Sokullu Mehmet Paşa Darülkurrası||İstanbul|41.0472|28.9346|cami
6009237|Pürenli Seki Kilisesi||Aksaray|38.2529|34.3054|kilise
6014179|Hafik Gölü||Sivas|39.8709|37.3783|su
6015442|Barış Heykeli||Ankara|39.9229|32.8549|anit
6017935|Kurşunlu Han||İstanbul|41.0225|28.9724|carsi
6018889|Tunalı Hilmi Caddesi||Ankara|39.9025|32.8605|sokak
6019831|Tahsin Bey Yalısı|Sarıyer|İstanbul|41.1158|29.0637|saray
6025724|Kuzguncuk İskelesi||İstanbul|41.0368|29.0298|vapur
6025910|Rıza Bey Yalısı|Beykoz|İstanbul|41.0838|29.0668|saray
6031466|Can Ada||Isparta|37.8808|30.8617|ada
6034196|Koçhisar Kalesi||Ankara|38.9453|33.5449|kale
6034731|İstanbul Kapısı||Bursa|40.4367|29.7205|sutun
6037935|İnönü Caddesi|Karabağlar|İzmir|38.4015|27.1050|sokak
87738382|Mesudiye Medresesi|Sur|Diyarbakır|37.9127|40.2360|cami
109803682|Tunus Caddesi||Ankara|39.9086|32.8582|sokak
110892017|Bozukkale||Rize|41.0588|40.6300|kale
112106266|Ali Paşa Hanı|Fatih|İstanbul|41.0191|28.9648|carsi
112234782|30 Ağustos Zafer Parkı|Yenimahalle|Ankara|39.9214|32.8066|agac
118133682|Silivrikapı_Hipojesi|Fatih|İstanbul|41.0065|28.9218|sutun
118151562|Ünye Kalesi|Ünye|Ordu|41.0972|37.2400|kale
118929975|İspir Kalesi||Erzurum|40.4839|40.9964|kale
118946773|Gökpınar Gölü||Sivas|38.6560|37.3044|su
118946782|Giresun Metamorfoz Kilisesi||Giresun|40.9228|38.3878|kilise
6414879|Kirazlıköprü Barajı ve Hidroelektrik Santrali||Bartın|41.8278|32.7499|baraj
6435179|Koyuntepe Barajı|İpsala|Edirne|40.7984|26.3739|baraj
6499382|Zofia Rizi Anı Evi|Beykoz|İstanbul|41.1099|29.2110|muze
6819632|Merkez Park||Adana|36.9956|35.3350|agac
8077835|Çıldır Barajı ve Hidroelektrik Santrali||Kars|40.9339|43.2926|baraj
12808980|Büdeyri Hanı|Şahinbey|Gaziantep|37.0655|37.3846|carsi
12812809|Çubuklu Gölü||Bolu|40.4821|30.8345|su
13054890|Surp Karasun Manuk Ermeni Kilisesi|İskenderun|Hatay|36.5893|36.1703|kilise
7400903|Eflatun Mescidi||Konya|37.8723|32.4918|kilise
12867731|Nuka Kilisesi||Artvin|41.2567|42.0882|kilise
12869560|Suhbeçi Kilisesi||Artvin|40.8248|41.7579|kilise
12869876|Parnaki Kale Kilisesi|Oltu|Erzurum|40.6841|42.1555|kilise
31188616|Osmaneli Aya Yorgi Kilisesi||Bilecik|40.3553|30.0125|kilise
31189333|Gazanfer Ağa Medresesi|Fatih|İstanbul|41.0162|28.9554|cami
31189381|Tütün İskelesi|İlkadım|Samsun|41.2929|36.3404|vapur
31190791|Samsam Gölü|Kulu|Konya|39.1044|32.7378|su
31193276|Akgöl||Burdur|37.6783|29.7703|su
31355007|Cmerki Manastırı||Artvin|41.1934|41.9698|kilise
31355020|Satle Kilisesi||Artvin|41.2593|42.3312|kilise
31355448|Zegani Kilisesi||Ardahan|41.2667|43.0871|kilise
32827667|Bağbaşı Barajı||Konya|37.1048|32.4382|baraj
96023275|Limni Gölü||Gümüşhane|40.6108|39.4131|su
97206355|Torul Kalesi||Gümüşhane|40.5560|39.2980|kale
97235960|John F. Kennedy Caddesi||Ankara|39.9087|32.8567|sokak
97321203|Ziya Gökalp Caddesi||Ankara|39.9208|32.8543|sokak
105340772|Ormanya||Kocaeli|40.7333|30.1625|agac
106727732|Namazgah Barajı|Kandıra|Kocaeli|41.0480|30.1120|baraj
106889487|Harikalar Sahili||Kocaeli|40.7490|29.8057|agac
107660623|Yüksel Caddesi||Ankara|39.9193|32.8556|sokak
109242335|Zübeyde Hanım Anıt Mezarı|Karşıyaka|İzmir|38.4611|27.1168|sutun
109392674|Eminönü İskelesi|Fatih|İstanbul|41.0181|28.9729|vapur
109393616|Harran Kalesi|Harran|Şanlıurfa|36.8596|39.0353|kale
111133741|Tordovat Kalesi|Pazar|Rize|41.1707|40.8359|kale
113407505|Ortaköy İskelesi|Beşiktaş|İstanbul|41.0474|29.0255|vapur
113407620|Ayvansaray İskelesi|Fatih|İstanbul|41.0408|28.9448|vapur
115114296|Yağıbasan Medresesi||Tokat|40.3157|36.5462|cami
116060549|Balat İskelesi|Fatih|İstanbul|41.0349|28.9492|vapur
116098828|Fener İskelesi|Fatih|İstanbul|41.0309|28.9525|vapur
116163897|Hasköy İskelesi|Beyoğlu|İstanbul|41.0406|28.9492|vapur
116166762|Kasımpaşa İskelesi|Beyoğlu|İstanbul|41.0305|28.9663|vapur
116922072|Taşhan||Amasya|40.6505|35.8321|carsi
31188243|Karagöl||Artvin|41.3082|42.4839|su
6103480|Işıklı Gölü Barajı|Çivril|Denizli|38.2146|29.8294|baraj
25474761|Taşbaşı Kilisesi||Ordu|40.9919|37.8754|kilise
55030033|Germuş Kilisesi||Şanlıurfa|37.2015|38.8510|kilise
56438546|Satıkadın Müzesi|Kazan|Ankara|40.2073|32.6851|muze
56439206|Panorama Samsun Dijital Gösterim Merkezi|İlkadım|Samsun|41.2918|36.3362|stadyum
61076536|Ciha Kalesi|Arhavi ilçesi|Artvin|41.3597|41.3434|kale
64214968|Klarceti Kalesi|Ardanuç İlçesi|Artvin|41.0753|41.9644|kale
65220056|Ulus Anıtı|Tepebaşı|Eskişehir|39.7805|30.5114|anit
65293102|Kamhisi Kilisesi|Şenkaya İlçesi|Erzurum|40.7125|42.2692|kilise
65293183|Cicori||Ardahan|40.9608|42.5358|kilise
87738983|Zinciriye Medresesi|Sur|Diyarbakır|37.9123|40.2351|cami
93392457|Niğde Kalesi||Niğde|37.9682|34.6796|kale
97125006|Beğendik Köprüsü||Siirt|37.9647|42.6492|kopru
97208934|Tabakhane Köprüsü||Trabzon|41.0049|39.7220|kopru
97321105|Kaz Gölü||Tokat|40.2761|36.1508|su
99689244|Taşhan||Mersin|36.6430|33.4357|carsi
106223671|Kepenekçi Sinan Medresesi|Fatih|İstanbul|41.0181|28.9649|cami
106858944|Hereke Kalesi||Kocaeli|40.7842|29.6129|kale
107596744|Panaya Kilisesi|Ayvalık|Balıkesir|39.3360|26.6616|kilise
108123015|Bostancı İskelesi|Kadıköy|İstanbul|40.9520|29.0944|vapur
109392672|Eski Kadıköy İskelesi|Kadıköy|İstanbul|40.9916|29.0218|vapur
109392673|İDO Sirkeci Terminali|Fatih|İstanbul|41.0167|28.9775|vapur
6049420|Yılanlı Kilise||Aksaray|38.2558|34.3016|kilise
6053924|Hıdrellez Kilisesi||Antalya|36.5707|31.9755|kilise
6054945|Kale-i Bala||Rize|40.8136|40.9438|kale
6082319|Mithatpaşa Caddesi||İzmir|38.3926|27.0270|sokak
6087825|Çengel Han|Altındağ|Ankara|39.9370|32.8635|carsi
6091380|Kızlarağası Hanı||İzmir|38.4214|27.1331|carsi
6098580|Kemah Kalesi||Erzincan|39.6033|39.0392|kale
123945649|Nihahi Kilisesi||Artvin|40.6846|41.3357|kilise
123945722|Kiskimi Kalesi||Artvin|40.6869|41.3962|kale
123945732|Kiskimi Şapeli||Artvin|40.6925|41.4038|kilise
124261546|Fidan Han||Bursa|40.1851|29.0641|carsi
124304860|Bayezid Paşa Medresesi|Yıldırım|Bursa|40.1813|29.0770|cami
124720015|Anafartalar Caddesi||İzmir|38.4204|27.1379|sokak
124727774|Eşrefpaşa Caddesi||İzmir|38.4148|27.1345|sokak
124806254|Atatürk Viyadüğü||Gaziantep|37.1787|36.7047|kopru
125223015|Tuya Kalesi||Ardahan|41.5150|42.7853|kale
20988515|Bilişim Vadisi||Kocaeli|40.7864|29.5056|agac
21524103|Aya Fotini Kilisesi||İzmir|38.4247|27.1347|kilise
21524295|Beykoz İskelesi|Beykoz|İstanbul|41.1346|29.0904|vapur
21526486|Elçi Hanı||İstanbul|41.0082|28.9712|carsi
21526912|Sarıkum Gölü||Sinop|42.0156|34.9204|su
21527099|Taşhan||Bolu|40.7331|31.6090|carsi
21695305|Lavaş Gölü||Kars|40.9361|43.2611|su
22952115|Avrasya Anı Evi||İzmir|38.4092|27.1175|muze
25472339|Germiyan Kilisesi||İstanbul|41.1317|28.0297|kilise
25472378|Aziz Theodoros Trion Kilisesi|Derinkuyu ilçesi|Nevşehir|38.3722|34.7338|kilise
25474778|Bayındır Ermeni Kilisesi||İzmir|38.2231|27.6502|kilise
25474880|Yeniköy Aya Nikola Rum Ortodoks Kilisesi|Sarıyer|İstanbul|41.1203|29.0681|kilise
25477760|Edirnekapı Aya Yorgi Kilisesi|Fatih|İstanbul|41.0303|28.9358|kilise
30634838|Hafsa Sultan Kervansarayı||Muğla|36.8514|28.2736|carsi
4644194|7. Cadde||Ankara|39.9209|32.8266|sokak
115804608|Kayseri Atatürk Anıtı|Melikgazi|Kayseri|38.7221|35.4883|anit
116260117|Merzifon Taşhan|Merzifon İlçesi|Amasya|40.8728|35.4646|carsi
117301809|Kaledibi Kilisesi||Trabzon|41.0079|39.7150|kilise
117487013|Gönülaçan Köyü Camii||Ardahan|41.5733|42.7290|kilise
117488407|Şuatzkali Kilisesi||Ardahan|41.5733|42.7290|kilise
118372333|Çakaloğlu Hanı||İzmir|38.4216|27.1321|carsi
118869476|Yason Kilisesi||Ordu|41.1338|37.6824|kilise
118947584|Altunapa Hanı||Konya|37.8886|32.3035|carsi
118955936|Çançahi Kalesi||Ardahan|41.4636|42.8543|kale
118956637|Hortokop Kalesi|Maçka|Trabzon|40.7963|39.5930|kale
6038736|Kokar Kilise||Aksaray|38.2529|34.3079|kilise
6040759|Ağaçaltı Kilisesi||Aksaray|38.2532|34.3037|kilise
6043333|Gaga Gölü||Ordu|40.9728|37.5037|su
48989391|İDO Bostancı Terminali|Kadıköy|İstanbul|40.9523|29.0925|vapur
49301350|Dalyan Gölü||Edirne|40.7167|26.0667|su
49313166|Tersakan Gölü||Konya|38.5884|33.0856|su
54915757|Balibey Hanı||Bursa|40.1849|29.0586|carsi
54935354|Taşhan||Tokat|40.3177|36.5516|carsi
56438830|Altınköy Açık Hava Müzesi|Altındağ|Ankara|39.9771|32.9564|muze
60788759|Kuzucubelen Kalesi|Mezitli|Mersin|36.8418|34.4327|kale
61071758|Akgöl||Sakarya|41.0472|30.5653|su
61076306|Kalecik Köprüsü||Ankara|40.0414|33.4441|kopru
61076555|Çukur Han|Altındağ|Ankara|39.9374|32.8632|carsi
65220544|Seka Park||Kocaeli|40.7598|29.9042|agac
65285310|Çarnesi Kalesi||Erzurum|40.4170|41.3530|kale
65286089|Vardosani Kalesi||Ardahan|41.2667|42.7391|kale
85968999|Bodrum Aya Nikola Kilisesi||Muğla|37.0334|27.4315|kilise
86669830|Çifte Han|Sur|Diyarbakır|37.9120|40.2375|carsi
87719527|Latifiye Medresesi|Sur|Diyarbakır|37.9117|40.2414|cami
15253164|Mersin Cimnastik Salonu||Mersin|36.7844|34.5506|stadyum
19312065|Zeytinova Barajı||İzmir|38.2150|27.7311|baraj
19613865|Opera İzmir|Karşıyaka|İzmir|38.4689|27.0831|sahne
120176523|Kvatetrisi Kalesi||Artvin|41.2044|42.3289|kale
120533489|İskenderun Aziz Nicholas Kilisesi|İskenderun|Hatay|36.5874|36.1706|kilise
120861828|Melo Kalesi||Artvin|41.0746|41.7625|kale
121539362|Goraşeti Kalesi|Ardanuç İlçesi|Artvin|41.2173|42.2008|kale
122050898|Panayia Suda Kilisesi|Fatih|İstanbul|41.0368|28.9400|kilise
122425724|Bice Kalesi|Ardanuç İlçesi|Artvin|41.1624|42.1140|kale
122705743|Ayios Nikolaos Kilisesi|Fatih|İstanbul|41.0221|28.9274|kilise
123120275|Mglinavi Kalesi||Ardahan|41.1999|42.8398|kale
123223837|Tanzot Ermeni Kilisesi||Artvin|41.0428|42.0950|kilise
120761952|Eğrigöl|Gündoğmuş ilçesi|Antalya|36.9310|32.2040|su
125783454|Aya Elenia Kilisesi||Konya|37.9254|32.4139|kilise
126097465|Enez Kalesi||Edirne|40.7243|26.0810|kale
126113846|Aya Stefanos Kilisesi||Isparta|37.8840|30.8688|kilise
131228576|Rumeli Caddesi|Şişli|İstanbul|41.0535|28.9878|sokak
131351734|Hisar Camii||Aydın|37.3859|27.2560|kilise
131437249|Kurşunlu Han|Şehzadeler|Manisa|38.6126|27.4343|carsi
131527174|Mor Kuryakos Kilisesi|Midyat|Mardin|37.4565|41.4596|kilise
131527192|Mor Mihail Kilisesi||Mardin|37.3076|40.7333|kilise
131690731|Atlı İnönü Heykeli|Beşiktaş|İstanbul|41.0421|28.9969|anit
131741384|Çorlulu Ali Paşa Medresesi|Fatih|İstanbul|41.0090|28.9684|cami
131741395|Güzelşeyh Kasrı ve Medresesi|Çınar|Diyarbakır|37.7822|40.3984|cami
132752814|Tuz Han||Bursa|40.1845|29.0657|carsi
132752833|Dombaycıoğlu Hanı|Akhisar|Manisa|38.9208|27.8423|carsi
132752942|Issız Han||Bursa|40.2203|28.4777|carsi
132752944|Cinci Han||Karabük|41.2447|32.6935|carsi
133236672|Gençağa Kalesi||Ordu|41.0807|37.0829|kale
133468006|Pityussa||Mersin|36.1913|33.7745|vapur
133822747|Havuzbaşı Parkı||İstanbul|41.0470|29.0536|agac
134499768|Mor Sobo Kilisesi|Midyat|Mardin|37.4764|41.6101|kilise
137787535|Konstantinos ve Eleni Kilisesi||Nevşehir|38.5836|34.8972|kilise
4875359|Başköy Barajı||Muş|39.4088|41.6574|baraj
4928677|Blucium||Ankara|40.1972|32.6032|kale
5255424|Demirözü Barajı||Bayburt|40.1293|39.8993|baraj
5262599|Derinöz Barajı||Samsun|40.8483|35.8411|baraj
5626820|Gülbahar Barajı||Bingöl|38.9183|40.6847|baraj
5627192|Güzelce Barajı||Tokat|40.1038|36.5661|baraj
5680957|Hatap Barajı||Çorum|40.3712|34.8018|baraj
6031409|Çakmak Barajı||Edirne|41.3771|26.6815|baraj
6051934|Tödürge Gölü||Sivas|39.8825|37.5998|su
6367422|Kapıkaya Barajı||Malatya|38.3532|38.6073|baraj
6432756|Koruluk Barajı||Gümüşhane|40.2419|39.1174|baraj
6445903|Kureyşler Barajı||Kütahya|39.2972|29.8490|baraj
6453999|Köse Barajı||Gümüşhane|40.2349|39.6303|baraj
6912013|Morgedik Barajı||Van|39.1620|43.6367|baraj
7092217|Ondokuzmayıs Barajı||Samsun|41.4590|36.0298|baraj
8052313|Yenidere Barajı||Denizli|37.6063|28.8985|baraj
8054909|Yoncalı Barajı||Sivas|39.0066|38.2594|baraj
8080038|İbrala Barajı||Karaman|37.2170|33.3958|baraj
15206608|CNR Yenişehir Fuar Merkezi||Mersin|36.7667|34.5500|stadyum
20476911|Yaşmaklı Barajı ve Hidroelektrik Santrali||Gümüşhane|40.6981|38.9241|baraj
20717669|Dörtayak||Mersin|36.1486|33.3272|anit
31190277|Çatak Kanyonu||Kastamonu|41.6559|33.2330|dag
61076446|Fevkani Kilisesi||Gaziantep|37.0118|37.7873|kilise
4899893|Beylikova Barajı||Eskişehir|39.7272|31.2049|baraj
4900345|Bezirgan Barajı|Daday|Kastamonu|41.3945|33.4070|baraj
5303718|Doyduk Barajı||Nevşehir|39.2052|34.7382|baraj
5646525|Hamzadere Barajı||Edirne|40.7548|26.3934|baraj
15253417|Millî Piyango Körling Salonu||Erzurum|39.9158|41.2871|stadyum
18713516|Acıgöl||Konya|37.7133|33.6660|su
19610632|Aziz Klemens Kilisesi|Altındağ|Ankara|39.9392|32.8599|kilise
19611309|Garipçe Kalesi|Sarıyer|İstanbul|41.2142|29.1105|kale
19612665|Taşkısığı Gölü|Adapazarı|Sakarya|40.8721|30.4015|su
20470881|Avlan Gölü||Antalya|36.5799|29.9430|su
20471265|Surp Hagop Kilisesi|Fatih|İstanbul|41.0081|28.9347|kilise
20471341|Surp Yergodasan Arakelots Kilisesi||İstanbul|41.0719|29.0603|kilise
20471345|Surp Yerits Mangants Kilisesi|Sarıyer|İstanbul|41.1023|29.0512|kilise
20471610|Mardin Surp Kevork Kilisesi|Derik|Mardin|37.3689|40.2706|kilise
20472145|Kayabeyi Barajı||Ardahan|41.1679|42.9558|baraj
20473482|Geyve Han||Bursa|40.1851|29.0630|carsi
20474582|Hatay Surp Krikor Lusavoriç Kilisesi||Hatay|36.4972|36.3645|kilise
112034268|Sultan Süleyman Çeşmesi|Fatih|İstanbul|41.0043|28.9693|cesme
116207208|Tatlı Memba Sokak Çeşmesi|Fatih|İstanbul|41.0309|28.9450|cesme
116207353|Kalpakçı Çeşmesi|Fatih|İstanbul|41.0312|28.9462|cesme
116283317|Hasan Ağa Camii Çeşmesi|Fatih|İstanbul|41.0039|28.9747|cesme
116298429|Rakım Paşa Çeşmesi|Sarıyer|İstanbul|41.0886|29.0567|cesme
116508507|Acıbadem Musevi Mezarlığı|Kadıköy|İstanbul|41.0004|29.0456|anit
116860382|Vezirköprü Arastalı Bedesten||Samsun|41.1433|35.4572|carsi
116884558|Amasya Bedesteni||Amasya|40.6511|35.8317|carsi
117472127|İzmir İktisat Kongre Merkezi||İzmir|38.4211|27.1311|carsi
118151509|Büyük Karaosmanoğlu Hanı||İzmir|38.4223|27.1342|carsi
118151524|Mirkelamoğlu Hanı||İzmir|38.4222|27.1339|carsi
118378337|Selvili Han||İzmir|38.4222|27.1336|carsi
118383770|Çınçınlı Çeşme|Fatih|İstanbul|41.0352|28.9441|cesme
118402326|Yakup Kethüda Çeşmesi|Fatih|İstanbul|41.0257|28.9333|cesme
118402646|Ahmet Ağa Çeşmesi|Fatih|İstanbul|41.0269|28.9339|cesme
118405541|Sofalı Çeşme|Fatih|İstanbul|41.0265|28.9360|cesme
118406339|Öküz Mehmed Paşa Çeşmesi|Fatih|İstanbul|41.0242|28.9380|cesme
118491913|Ahmet Galip Paşa Çeşmesi|Fatih|İstanbul|41.0282|28.9335|cesme
118495216|Cağalizade İbrahim Bey Çeşmesi|Fatih|İstanbul|41.0290|28.9367|cesme
118581407|Peribleptos Manastırı||İstanbul|41.0019|28.9334|kilise
106009519|Erenköy İstasyon Çeşmesi|Kadıköy|İstanbul|40.9740|29.0750|cesme
106035131|Hüseyin Ağa Çeşmesi|Kadıköy|İstanbul|40.9899|29.0258|cesme
106090932|İbrahim Ağa Çeşmesi|Kadıköy|İstanbul|41.0012|29.0295|cesme
106151902|Ladikli Ahmed Ağa Çeşmesi|Kadıköy|İstanbul|40.9958|29.0240|cesme
106152643|II. Mahmud Çeşmesi|Kadıköy|İstanbul|40.9531|29.0956|cesme
106175113|Osman Ağa Çeşmesi|Kadıköy|İstanbul|40.9955|29.0433|cesme
106179307|Emine Hanım Çeşmesi|Kadıköy|İstanbul|40.9862|29.0779|cesme
106889470|Kartepe Kayak Merkezi||Kocaeli|40.6534|30.0964|kayak
107008652|Hoşyar Kadın Çeşmesi|Beyoğlu|İstanbul|41.0403|28.9735|cesme
108132621|Kabataş İskelesi|Beyoğlu|İstanbul|41.0333|28.9937|vapur
108915970|Vezir Mehmet Paşa Çeşmesi|Küçükçekmece|İstanbul|40.9909|28.7707|cesme
108916446|Ayazma Sokak Çeşmesi|Küçükçekmece|İstanbul|40.9898|28.7712|cesme
108916880|Küçükçekmece Hamidiye Çeşmesi|Küçükçekmece|İstanbul|40.9903|28.7720|cesme
109173337|Çoban Çeşmesi|Bahçelievler|İstanbul|40.9938|28.8195|cesme
109389737|15 Temmuz Millet Bahçesi|Esenler|İstanbul|41.0582|28.8803|agac
109389893|Urla Mermerli Çeşme||İzmir|38.3222|26.7679|cesme
111697638|Mehmet Efendi Çeşmesi|Fatih|İstanbul|41.0032|28.9721|cesme
111993288|Beşikçizade Çeşmesi|Fatih|İstanbul|41.0086|28.9377|cesme
112024386|Tevfik Bey Çeşmesi|Fatih|İstanbul|41.0042|28.9726|cesme
112032441|Hazinedar Usta Çeşmesi|Fatih|İstanbul|41.0051|28.9453|cesme
112033501|Kazım Bey Çeşmesi|Fatih|İstanbul|41.0073|28.9433|cesme
112035812|Mehmet Ağa Çeşmesi|Fatih|İstanbul|41.0056|28.9704|cesme
112036478|Nefise Hanım Çeşmesi|Fatih|İstanbul|41.0033|28.9418|cesme
112055676|Cerrahpaşa Camii Sokak Çeşmesi|Fatih|İstanbul|41.0073|28.9455|cesme
112065331|Ferruh Kethüda Çeşmesi|Fatih|İstanbul|41.0346|28.9455|cesme
112065537|Yukarı Sinan Ağa Çeşmesi|Fatih|İstanbul|41.0356|28.9449|cesme
112065936|Aşağı Sinan Ağa Çeşmesi|Fatih|İstanbul|41.0362|28.9449|cesme
112066672|Hacı İsa Camii Çeşmesi|Fatih|İstanbul|41.0334|28.9447|cesme
112080709|Hafize Hanım Çeşmesi|Fatih|İstanbul|41.0345|28.9469|cesme
112123303|Emine Hanım Çeşmesi|Fatih|İstanbul|41.0133|28.9573|cesme
112147683|İskender Bey Çeşmesi|Fatih|İstanbul|41.0394|28.9433|cesme
112830145|Ali Paşa Çeşmesi|Kadıköy|İstanbul|40.9910|29.0259|cesme
112845065|Baba-Oğul Çeşmesi|Kadıköy|İstanbul|41.0013|29.0404|cesme
112845302|Kethüda Yahya Ağa Çeşmesi|Beyoğlu|İstanbul|41.0226|28.9701|cesme
112845324|Laleli Çeşme|Beyoğlu|İstanbul|41.0257|28.9726|cesme
112865286|Selâmi Çeşme|Kadıköy|İstanbul|40.9756|29.0519|cesme
112865707|Sürmeli Ali Paşa Çeşmesi|Kadıköy|İstanbul|40.9906|29.0251|cesme
113407492|Serkavas Ahmet Ağa Lahanacılar Çeşmesi||İstanbul|41.0508|29.0526|cesme
113638822|Tıflıgül Hanım Çeşmesi||İstanbul|41.0243|29.0159|cesme
115972501|Şemsi Cemal Usta Çeşmesi||İstanbul|41.0405|28.9401|cesme
6026433|Taşhanlar|Şebinkarahisar|Giresun|40.2858|38.4252|carsi
131368496|Berberbaşı Ali Ağa Çeşmesi|Fatih|İstanbul|41.0327|28.9390|cesme
131523702|Aziz Nikolas Manastırı||Nevşehir|38.5769|34.8954|kilise
131859927|Bademlik Su Terazisi ve Çeşmesi||Edirne|41.6875|26.5399|cesme
134500889|Mor Abay Manastırı|Savur|Mardin|37.5574|40.9584|kilise
134978988|Gelibolu Şehitliği|Gelibolu|Çanakkale|40.4201|26.6816|anit
135004710|Mihrişah Sultan Çeşmesi|Beykoz|İstanbul|41.0789|29.0653|cesme
135677474|Atatürk Havalimanı Millet Bahçesi|Bakırköy|İstanbul|40.9843|28.8082|agac
124259375|Üskübiye Mescidi|Fatih|İstanbul|41.0091|28.9775|cami
126722877|Dört Yüzlü Çeşme|Babaeski|Kırklareli|41.4284|27.0948|cesme
88273428|Palu Kalesi||Elazığ|38.7024|39.9544|kale
90563022|Derman Çeşmesi||Ankara|39.8958|32.7336|cesme
118946559|Ünye Kalesi Kaya Mezarı|Ünye|Ordu|41.0965|37.2396|sutun
118957366|Kazlı Çeşme|Zeytinburnu|İstanbul|40.9907|28.9147|cesme
119424396|Mahmud Efendi Çeşmesi|Beyoğlu|İstanbul|41.0490|28.9413|cesme
119439395|Abdi Kaptan Çeşmesi|Beyoğlu|İstanbul|41.0373|28.9660|cesme
119512759|Yahya Efendi Çeşmesi|Beşiktaş|İstanbul|41.0459|29.0173|cesme
119680818|Kayışdağı Suyu Çeşmesi|Kadıköy|İstanbul|40.9933|29.0302|cesme
119716768|Kayışdağı Suyu Çeşmesi|Kadıköy|İstanbul|40.9802|29.0774|cesme
119726731|Kethüda Mehmet Efendi Çeşmesi|Beyoğlu|İstanbul|41.0285|28.9712|cesme
119729640|Cezayirli Gazi Hasan Paşa Çeşmesi|Beyoğlu|İstanbul|41.0322|28.9688|cesme
119805523|Güzelce Ali Paşa Çeşmesi|Beyoğlu|İstanbul|41.0367|28.9638|cesme
120118723|Balvana Harabeleri||Ardahan|41.2431|42.7202|sutun
121423214|Cumhuriyet Çeşmesi|Fatih|İstanbul|41.0278|28.9564|cesme
121436052|Haraççı Çeşmesi|Fatih|İstanbul|41.0233|28.9602|cesme
121438717|İhramcı Mehmed Sadık Efendi Çeşmesi|Fatih|İstanbul|41.0269|28.9561|cesme
121466582|Nalıncı Kasım Sokak Çeşmesi|Fatih|İstanbul|41.0254|28.9580|cesme
121944252|İvaz Efendi Çeşmesi|Fatih|İstanbul|41.0379|28.9412|cesme
121944526|İshak Ağa Çeşmesi|Beykoz|İstanbul|41.1404|29.0861|cesme
122050868|Eğrikapı Çeşmesi|Fatih|İstanbul|41.0364|28.9397|cesme
122382690|Çavuşzade Ahmet Efendi Çeşmesi|Fatih|İstanbul|41.0048|28.9312|cesme
122705303|Hasan Ağa Çeşmesi|Fatih|İstanbul|41.0216|28.9300|cesme
122706031|Gazi Ahmed Paşa Çeşmesi|Fatih|İstanbul|41.0206|28.9293|cesme
122706407|Arpa Emini Çeşmesi|Fatih|İstanbul|41.0207|28.9325|cesme
123114578|Abbas Ağa Çeşmesi|Beşiktaş|İstanbul|41.0450|29.0059|cesme
123253216|Hasan Rıza Paşa Çeşmesi|Beşiktaş|İstanbul|41.0483|29.0054|cesme
123399293|Ali Bey Çeşmesi|Fatih|İstanbul|41.0176|28.9280|cesme
123468028|Zevki Kadın Çeşmesi|Beyoğlu|İstanbul|41.0300|28.9885|cesme
124175362|Kültürpark||Konya|37.8749|32.4892|agac
124363035|Fevzipaşa Bulvarı||İzmir|38.4225|27.1375|sokak
124378162|Halil Ağa Çeşmesi|Fatih|İstanbul|41.0316|28.9485|cesme
124978304|Kamil Ocak Millet Bahçesi|Şehitkâmil|Gaziantep|37.0671|37.3774|agac
125458002|Derviş Paşa Çeşmesi|Zeytinburnu|İstanbul|41.0229|28.9213|cesme
125474552|Hasan Ağa Çeşmesi|Beyoğlu|İstanbul|41.0255|28.9751|cesme
125548354|İbrahim Hakkı Paşa ve Tiryal Hanım Çeşmesi|Fatih|İstanbul|41.0092|28.9498|cesme
126365047|Kayyumoğlu Çeşmesi||Kırklareli|41.7343|27.2293|cesme
126373374|Hapishane Çeşmesi||Kırklareli|41.7329|27.2243|cesme
126373402|Kocahıdır Çeşmesi||Kırklareli|41.7346|27.2265|cesme
126472183|Paşa Çeşmesi||Kırklareli|41.7353|27.2269|cesme
126500932|Hacı Hasan Çeşmesi||Kırklareli|41.7371|27.2226|cesme
126538418|Kuru Paşa Çeşmesi||Kırklareli|41.7335|27.2263|cesme
126539372|Gerdanlı Çeşmesi||Kırklareli|41.7380|27.2280|cesme
126544788|Salı Yeri Çeşmesi||Kırklareli|41.7343|27.2252|cesme
126902168|Avcı Mehmet Çeşmesi|Lüleburgaz|Kırklareli|41.4092|27.3539|cesme
126902621|Şehzade Cemaleddin Efendi Çeşmesi|Lüleburgaz|Kırklareli|41.4059|27.3538|cesme
126902746|Zafer Çeşmesi|Lüleburgaz|Kırklareli|41.4088|27.3509|cesme
126907927|Ferhat Bey Çeşmesi|Vize|Kırklareli|41.5769|27.7647|cesme
126910418|Kale Çeşmesi|Vize|Kırklareli|41.5765|27.7659|cesme
5627154|Gürsöğüt Barajı||Eskişehir|39.8904|31.7850|baraj
5994960|Aşık Veysel Rekreasyon Alanı|Bornova|İzmir|38.4675|27.2097|agac
6013884|Kordon||İzmir|38.4356|27.1394|agac
6015778|Buca Yedigöller|Buca|İzmir|38.3967|27.1900|agac
6020014|Ahmet Kemali Efendi Çeşmesi|Sarıyer|İstanbul|41.1690|29.0584|cesme
6022256|Kütahya Kalesi||Kütahya|39.4195|29.9697|kale
20471785|Karasu Kalesi||Sakarya|41.0775|30.6415|kale
20473668|Nevşehirli Damat İbrahim Paşa Çeşmesi||İstanbul|41.0188|29.0172|cesme
20474472|Harmantepe Kalesi||Sakarya|40.8912|30.4361|kale
20474865|Divanyolu Çeşmesi|Fatih|İstanbul|41.0083|28.9733|cesme
130683894|Hatıroğlu Çeşmesi||Niğde|37.9663|34.6789|cesme
130683946|Karakaş Çeşmesi||Kırklareli|41.7310|27.2213|cesme
130683950|Örtülü Çeşme|Vize|Kırklareli|41.5800|27.7697|cesme
130722354|Sare Hanım Çeşmesi||Karabük|41.2435|32.6921|cesme
130722412|Şükrü Efendi Çeşmesi||Karabük|41.2447|32.6919|cesme
130725522|Necibe Hatun Çeşmesi||Edirne|41.6752|26.5609|cesme
130725523|Nazır Mehmet Bey Çeşmesi||Edirne|41.6694|26.5685|cesme
130725524|Feyzullah Paşa İmaret Çeşmesi||Edirne|41.6701|26.5637|cesme
130725525|Ebe Çeşmesi||Edirne|41.6687|26.5632|cesme
130725529|Papazoğlu Çeşmesi||Edirne|41.6720|26.5611|cesme
130725530|Parsana Çeşmesi||Edirne|41.6826|26.5626|cesme
130725533|Yeniçeriler Çeşmesi||Edirne|41.6816|26.5634|cesme
130725534|Küçük Pazar Çeşmesi||Edirne|41.6691|26.5579|cesme
130725535|Hacı Müslim Çeşmesi||Edirne|41.6712|26.5635|cesme
130725536|Amcazade Hüseyin Paşa Çeşmesi||Edirne|41.6772|26.5650|cesme
130725539|Mehmet Ağa Çeşmesi||Edirne|41.6727|26.5573|cesme
130725540|Musalla Çeşme||Edirne|41.6749|26.5659|cesme
130725544|Tavanlı Çeşme||Edirne|41.6681|26.5645|cesme
130725545|Abdurrahman Bin Seyit Ali Çeşmesi||Edirne|41.6672|26.5658|cesme
130725546|Hatip Sokak Çeşmesi||Edirne|41.6809|26.5624|cesme
130725547|Şair Hayali Çeşmesi||Edirne|41.6661|26.5631|cesme
130725549|Solak Hacı Ali Ağa Çeşmesi||Edirne|41.6651|26.5630|cesme
130725552|Merzifonlu Kara Mustafa Paşa Çeşmesi||Edirne|41.6784|26.5579|cesme
130725553|Sinan Ağa Çeşmesi||Edirne|41.6863|26.5438|cesme
130725554|Saraçhane Çeşmesi||Edirne|41.6837|26.5555|cesme
130725557|Ticaret Lisesi Çeşmesi||Edirne|41.6769|26.5610|cesme
130725559|Hacı Yusuf Çeşmesi||Edirne|41.6808|26.5535|cesme
130725562|Hacı Ali Çeşmesi||Edirne|41.6667|26.5653|cesme
130725563|Selimiye Külliyesi Duvar Çeşmesi||Edirne|41.6790|26.5591|cesme
130725565|Edirne Eski Cami Minare Çeşmesi||Edirne|41.6767|26.5555|cesme
130725566|Sarı Selim Camii Çeşmesi||Edirne|41.6810|26.5621|cesme
130725568|Askeri Hastane Çeşmesi||Edirne|41.6768|26.5552|cesme
130725571|Çamaşırcılar Sokağı Çeşmesi||Edirne|41.6786|26.5542|cesme
130725575|Beylerbeyi Çeşmesi||Edirne|41.6828|26.5556|cesme
130725584|Ömer Efendizade Çeşmesi||Edirne|41.6776|26.5553|cesme
130725586|Hatip Çeşmesi||Edirne|41.6799|26.5617|cesme
130725588|Külahtoz Çeşmesi||Edirne|41.6704|26.5651|cesme
130725589|Keresteci Sait Efendi Çeşmesi||Edirne|41.6778|26.5521|cesme
130725590|Hacı Hüseyin Çeşmesi||Edirne|41.6695|26.5548|cesme
130725595|Dertli Mustafa Paşa Çeşmesi||Edirne|41.6882|26.5517|cesme
105819804|Horhor Çeşmesi|Fatih|İstanbul|41.0113|28.9477|cesme
105840441|Mısırlı Osman Ağa Çeşmesi|Kadıköy|İstanbul|40.9911|29.0267|cesme
6032179|Samsun Millet Bahçesi|Canik|Samsun|41.2700|36.3558|agac
6041469|Telli Tabya|Sarıyer|İstanbul|41.1819|29.0745|kale
6045732|Soğanlı Hayvanat Bahçesi||Bursa|40.2185|29.0471|agac
6047798|Ahmet Piriştina Kent Arşivi ve Müzesi||İzmir|38.4250|27.1381|muze
6048639|Şehzade Numan Çeşmesi||İstanbul|41.0196|29.0183|cesme
6052827|Sultan III. Mustafa Çeşmesi||İstanbul|41.0246|29.0091|cesme
6058464|Malatyalı İsmail Ağa Çeşmesi||İstanbul|41.0187|29.0169|cesme
6063427|Abbas Ağa Çeşmesi||İstanbul|41.0218|29.0181|cesme
6097714|Bereketzade Çeşmesi|Beyoğlu|İstanbul|41.0258|28.9742|cesme
6772115|Marmaris Barajı||Muğla|36.9483|28.2898|baraj
19610585|Atatürk Orman Çiftliği Hayvanat Bahçesi||Ankara|39.9465|32.7918|agac
19613310|Çanakkale Televizyon Kulesi||Çanakkale|40.1063|26.4346|kule
85972072|Kemal Sonunur Parkı|Etimesgut|Ankara|39.9963|32.6215|agac
97205150|II. Abdülhamit Çeşmesi|Şişli|İstanbul|41.0450|28.9941|cesme
105702718|Sineperver Valide Sultan Çeşmesi|Fatih|İstanbul|41.0231|28.9413|cesme
105758760|Hasan Rıza Paşa Çeşmesi|Kadıköy|İstanbul|40.9895|29.0278|cesme
28219863|Aydıntepe Yeraltı Şehri||Bayburt|40.3883|40.1506|sutun
31189993|Saliha Sultan Çeşmesi|Beyoğlu|İstanbul|41.0254|28.9686|cesme
31190981|Abbas Ağa Parkı|Beşiktaş|İstanbul|41.0461|29.0060|agac
31191088|Çit Kasrı|Beşiktaş|İstanbul|41.0506|29.0111|saray
53844808|Tarihî Havagazı Fabrikası||İzmir|38.4400|27.1525|sahne
60659496|Akkale|Altındağ|Ankara|39.9417|32.8656|kale
61071689|Ayrılık Çeşmesi|Kadıköy|İstanbul|40.9984|29.0300|cesme
61074631|Sanasaryan Han||İstanbul|41.0157|28.9747|carsi
63349559|Sülüklü Han|Sur|Diyarbakır|37.9116|40.2374|carsi
85694471|Deliller Hanı|Sur|Diyarbakır|37.9071|40.2361|carsi
28220921|Yelbiz Kalesi||Mersin|36.1447|33.0139|kale
29831291|Kandilli Kayak Merkezi||Erzurum|39.9053|40.8444|kayak
106333372|Özgürlük Parkı||İstanbul|40.9786|29.0528|agac
111088411|Eskipazar Kalesi||Rize|40.9710|40.3123|kale
111942875|Yedikuyular Kayak Merkezi||Kahramanmaraş|37.6481|37.0417|kayak
6049093|Beşiktaş Barbaros Hayrettin Paşa İskelesi|Beşiktaş|İstanbul|41.0400|29.0056|vapur
6050764|Seyifler Kalesi|Ferizli|Sakarya|40.9689|30.4994|kale
6061261|İbnü’l-Emin Ahmed Ağa Çeşmesi||İstanbul|41.0179|29.0177|cesme
6071250|Dumlupınar Şehitliği||Kütahya|38.8432|29.9586|anit
12811583|Rumeli Mecidiye Tabyası|Eceabat ilçesi|Çanakkale|40.1429|26.3770|kale
12812584|Yaşam Vadisi||İstanbul|41.0078|28.6356|agac
12813019|Kız Kulesi|Kemalpaşa|İzmir|38.4294|27.4133|sutun
131402661|Zağnos Paşa Köprüsü||Trabzon|41.0045|39.7176|kopru
131402697|Kale Köyü Köprüsü||Rize|40.7953|40.9608|kopru
131402699|Güroluk Kale Köprüsü||Rize|41.0209|41.0496|kopru
31188758|Samsun Bedesteni|İlkadım|Samsun|41.2923|36.3335|carsi
31189264|Kaşgari Murtaza Efendi Camii||İstanbul|41.0519|28.9319|cami
31189501|Afife Hatun Tekkesi||İstanbul|41.0458|28.9345|cami
131402775|Başoba Köyü Köprüsü|Hopa|Artvin|41.4143|41.4894|kopru
132735498|Değirmendere Köprüsü||Trabzon|40.9975|39.7563|kopru
134615665|Kaygusuz Tekkesi|Fatih|İstanbul|41.0083|28.9767|cami
139420848|Teraziler Köprüsü|Maçka|Trabzon|40.8640|39.6827|kopru
6051682|Babaeski Köprüsü|Babaeski|Kırklareli|41.4277|27.0988|kopru
97387344|Yavedüd Camii||İstanbul|41.0407|28.9407|cami
110885689|Esenkıyı Köprüsü|Hopa|Artvin|41.4382|41.4599|kopru
123137312|I. Mahmut Su Kemeri|Sarıyer|İstanbul|41.1708|28.9913|sutun
127060253|Alpullu Köprüsü|Babaeski|Kırklareli|41.3644|27.1419|kopru
128494288|Büyükkarıştıran Köprüsü|Lüleburgaz|Kırklareli|41.2937|27.5446|kopru
20473361|Haramidere Köprüsü||İstanbul|41.0051|28.6791|kopru
24882920|Kravga Köprüsü||Mersin|36.7820|33.1850|kopru
38251685|Devegeçidi Köprüsü||Diyarbakır|38.0533|40.0692|kopru
61076450|Mikron Köprüsü||Rize|41.0457|41.0252|kopru
61076451|Timisvat Köprüsü||Rize|41.1234|41.0400|kopru
61076461|Çağlayan Köprüsü||Rize|41.2565|41.2309|kopru
85968057|Apivanak Köprüsü||Rize|40.8392|41.0987|kopru
85968196|Aslandere Köprüsü||Rize|41.2509|41.2490|kopru
85971967|Kavak Köprüsü||Rize|41.0445|41.0112|kopru
85972764|Makrevis Köprüsü||Rize|41.0335|41.0080|kopru
85975127|Suçatı 1 Köprüsü||Rize|41.1004|40.8954|kopru
85975131|Suçatı 2 Köprüsü||Rize|41.0975|40.8949|kopru
6480962|Lamas Su Kemeri||Mersin|36.4824|34.1688|sutun
6653195|Kadıini Mağarası||Antalya|36.5866|32.0790|magara
20988330|Zeus Mağarası||Aydın|37.7114|27.2158|magara
24914845|15 Temmuz Şehitler Köprüsü||Adana|37.0314|35.3361|kopru
97207580|Demirciler Köprüsü||Artvin|41.4330|42.2196|kopru
97386940|Emir Buhari Tekkesi|Fatih|İstanbul|41.0384|28.9418|cami
107751521|Saatçi Ali Efendi Konağı||Kocaeli|40.7681|29.9225|saray
108929136|Menekşe Deresi Köprüsü|Küçükçekmece|İstanbul|41.0353|28.7679|kopru
110207143|Uzun Kemer||İstanbul|41.1712|28.9027|sutun
110762885|Sandal Bedesteni|Fatih|İstanbul|41.0104|28.9696|carsi
110885492|Köprücü Köprüsü|Hopa|Artvin|41.4737|41.5487|kopru
110887372|Yücehisar Köprüsü||Rize|41.1173|40.9019|kopru
110887468|Erenler Köprüsü||Rize|41.0905|40.8311|kopru
110955105|Şenköy Köprüsü||Rize|40.9414|40.9681|kopru
110975606|Örenkit Köprüsü||Rize|41.0619|41.0077|kopru
116201086|Alçak Köprü||Amasya|40.6519|35.8305|kopru
116455520|Boğazkesen Köprüsü||Tokat|40.7673|36.5106|kopru
118946523|Hıdırlık Köprüsü||Tokat|40.3305|36.5559|kopru
118958140|Leylekli Yılanlı Köprü||Tokat|40.5895|36.9552|kopru
125462733|Erikli Baba Tekkesi|Zeytinburnu|İstanbul|40.9911|28.9147|cami
127418093|Akbıyık Mescidi|Fatih|İstanbul|41.0033|28.9794|cami
128262145|Sokullu Mehmed Paşa Köprüsü|Lüleburgaz|Kırklareli|41.4078|27.3459|kopru
6001249|Taşköprü||Kastamonu|41.5136|34.2114|kopru
6006591|Suluin Mağarası||Antalya|36.2819|30.1501|magara
6018353|Eskişehir Mevlevîhânesi||Eskişehir|39.7628|30.5261|cami
6022313|Kesik Köprü||Sivas|39.7221|36.9626|kopru
6032063|Tulumtaş Mağarası||Ankara|39.7743|32.6835|magara
6038397|Uşak Bedesteni||Uşak|38.6790|29.4046|carsi
6047459|Tınaztepe Mağarası||Konya|37.2648|31.9267|magara
6080791|Yahya Efendi Tekkesi|Beşiktaş|İstanbul|41.0457|29.0180|cami
20471828|Taşkuyu Mağarası||Mersin|36.9503|34.7874|magara
12810909|Molla Hüsrev Camii||İstanbul|41.0134|28.9487|cami
19613015|Yahşihan Demir Köprü|Yahşihan|Kırıkkale|39.8429|33.4480|kopru
20470439|Aqua Vega|Mamak|Ankara|39.8883|32.9349|muze
6055680|Manisa Mevlevihanesi|Şehzadeler|Manisa|38.6084|27.4399|cami
6100345|Süberde / Görüklük Tepe Höyüğü|Seydişehir|Konya|37.3497|31.9453|sutun
106889431|Bağırganlı Plajı||Kocaeli|41.1344|30.0192|plaj
106889452|Kerpe Plajı||Kocaeli|41.1564|30.1965|plaj
106889464|Cebeci Plajı||Kocaeli|41.1902|30.2544|plaj
106963778|Kocaeli Kartepe Hipodromu||Kocaeli|40.7428|30.0313|sutun
106978970|Şanlıurfa Hipodromu||Şanlıurfa|37.1739|38.9757|sutun
107012305|Elazığ Hipodromu||Elazığ|38.6539|39.3608|sutun
107013326|Bursa Osmangazi Hipodromu||Bursa|40.2167|28.9333|sutun
107033848|Diyarbakır Hipodromu||Diyarbakır|37.7800|40.3460|sutun
107357274|Menekşe Plajı|Küçükçekmece|İstanbul|40.9786|28.7725|plaj
107357505|Güneş Plajı|Bakırköy|İstanbul|40.9714|28.7878|plaj
109518458|Astım Mağarası||Mersin|36.4491|34.1032|magara
110548972|Antalya Hipodromu||Antalya|37.0755|30.5873|sutun
116298062|Erikbeli Yaylası||Trabzon|40.7380|39.2235|dag
116298068|Adisa Yaylası||Gümüşhane|40.4828|39.1824|dag
118947462|Lazbükü|Arhavi ilçesi|Artvin|41.3197|41.2420|plaj
123344756|Veli Kalesi Kilisesi||Ardahan|41.1559|42.9782|kilise
123574701|Volçan Köprüsü|Demirköy|Kırklareli|41.9442|27.6002|kopru
123651934|Hacılar Köprüsü||Ankara|40.1703|31.9253|kopru
124024458|Adakale Hamamı||Artvin|41.1279|42.0578|hamam
125797576|Güray Müze||Nevşehir|38.7104|34.8349|muze
130640532|Tirebolu Hamamı||Giresun|41.0069|38.8152|hamam
130978477|Bafra Feneri|Bafra ilçesi|Samsun|41.7302|35.9468|fener
6041899|Gazi Üniversitesi Resim Heykel Müzesi|Altındağ|Ankara|39.9333|32.8557|muze
6043868|Burmalı Minare Camii||Amasya|40.6502|35.8324|cami
6061282|Abdurrahman Paşa Camii||Kastamonu|41.0186|34.0388|cami
6090071|Physkos||Muğla|36.8631|28.2769|sutun
6095706|Beynam Ormanları||Ankara|39.6706|32.9186|agac
6099232|İshaklı Kervansarayı||Afyonkarahisar|38.5328|31.2283|carsi
6102393|Çoşkuntepe|Ayvacık|Çanakkale|39.4724|26.1628|sutun
131139301|Sivrice Feneri|Ayvacık|Çanakkale|39.4648|26.2399|fener
131690762|Hasan Paşa Hamamı|Altındağ|Ankara|39.9428|32.8559|hamam
131987469|Koskinia|Efeler|Aydın|37.7945|28.0772|sutun
137126771|Neapolis||Antalya|36.9147|30.5139|sutun
142395981|Çifte Hamam|Merzifon İlçesi|Amasya|40.8732|35.4636|hamam
142471756|Eski Hamam|Merzifon İlçesi|Amasya|40.8731|35.4654|hamam
131000414|Gerze Feneri|Gerze İlçesi|Sinop|41.8022|35.2070|fener
131108149|Yoroz Feneri|Çarşıbaşı|Trabzon|41.1066|39.4191|fener
131151596|Mehmetçik Feneri|Eceabat ilçesi|Çanakkale|40.0443|26.1753|fener
131258080|Akıncı Burnu Feneri||Hatay|36.3200|35.7824|fener
131329211|Kepez Feneri||Çanakkale|40.0939|26.3633|fener
131445576|Yelkenkaya Feneri|Darıca|Kocaeli|40.7558|29.3544|fener
132859542|Arymaxa|Dalaman|Muğla|36.6400|28.8550|sutun
133493319|Hopa Feneri|Hopa|Artvin|41.3725|41.3438|fener
134405694|Keraitae|Bucak|Burdur|37.5144|30.6028|sutun
5998377|Agrilion|Bilecik|Bilecik|40.1328|29.9377|sutun
6023117|Meydan İstanbul Alışveriş Merkezi|Ümraniye|İstanbul|41.0244|29.1255|avm
87900285|Yedi Kardeşler Burcu|Sur|Diyarbakır|37.9044|40.2292|kale
96003142|Müze Evliyagil||Ankara|39.7925|32.6979|muze
96032579|Meteoroloji Müzesi|Keçiören|Ankara|39.9716|32.8627|muze
97462458|Alazeytin Kalesi||Muğla|37.0194|27.5412|kale
105838485|Karacabey Longoz Ormanları||Bursa|40.3807|28.4270|agac
106097718|TCDD 3. Bölge Müze ve Sanat Galerisi||İzmir|38.4384|27.1473|muze
106113405|TCDD Eskişehir Müzesi|Tepebaşı|Eskişehir|39.7787|30.5064|muze
106628345|Süleyman Paşa Hamamı||Kocaeli|40.7670|29.9207|hamam
85773338|Kaira|Tire|İzmir|38.0890|27.8838|sutun
6005930|Bigalı Kalesi|Eceabat ilçesi|Çanakkale|40.2134|26.3893|kale
65073531|Mylios|Bucak|Burdur|37.3034|30.7544|sutun
97386769|Ankara Hipodromu||Ankara|39.9445|32.8383|sutun
111263524|Tatsikeri Yaylası||Rize|41.0424|41.0929|dag
116297814|Kadınlar Yaylası||Rize|40.7158|40.4043|dag
116297815|Büyük Harman Yaylası||Rize|40.7708|40.4053|dag
116297889|Dikme Yaylası||Artvin|40.9780|42.1885|dag
128996554|Polemonium||Ordu|41.0266|37.4940|sutun
6018846|Kito Yaylası||Rize|40.9028|40.9242|dag
61076331|Badara Yaylası||Rize|40.9308|40.9175|dag
85774675|Kleimaks||İzmir|38.0506|27.8937|sutun
5999175|Pazar İlçe Stadyumu||Rize|41.1767|40.8929|stadyum
6003016|Termessos Minor||Muğla|36.8263|29.5627|sutun
6005407|Dünya Barış Anıtı|Bayraklı|İzmir|38.4943|27.1465|anit
6007535|Selime Sultan Türbesi||Aksaray|38.3004|34.2592|cami
6010620|Medusa Cam Eserler Müzesi|Şahinbey|Gaziantep|37.0669|37.3818|muze
6017883|Sadık Atakan Özel Çini Müzesi||Kütahya|39.4171|29.9751|muze
6018363|Muhsin Yazıcıoğlu Stadı||Sivas|39.7329|37.0263|stadyum
6018650|Çubuk Şehir Stadı||Ankara|40.2167|33.0167|stadyum
6018989|7 Ocak Stadyumu||Osmaniye|37.0733|36.2396|stadyum
6021092|Üsküdar Meydanı||İstanbul|41.0267|29.0150|meydan
6022151|Adıyaman Atatürk Stadyumu||Adıyaman|37.7572|38.2821|stadyum
6022366|Odeon Tiyatrosu||İstanbul|41.0350|28.9800|sahne
6022433|21 Kasım Stadyumu||Mardin|37.3155|40.7270|stadyum
6024672|Karikatür ve Mizah Müzesi|Beyoğlu|İstanbul|41.0331|28.9738|muze
109389732|Kadıköy Meydanı|Kadıköy|İstanbul|40.9912|29.0216|meydan
109393444|Baba Sahne||İstanbul|40.9875|29.0279|sahne
109518476|Uşak Atatürk ve Etnografya Müzesi||Uşak|38.6838|29.4027|muze
109518520|Aydın Etnografya Müzesi||Aydın|37.7297|28.6086|muze
109521301|Marmaris Müzesi||Muğla|36.8507|28.2744|muze
97236144|Minerva Han|Beyoğlu|İstanbul|41.0239|28.9751|carsi
97387037|Generali Han|Beyoğlu|İstanbul|41.0237|28.9737|carsi
99827407|CerModern Sahnesi|Altındağ|Ankara|39.9316|32.8495|sahne
106940357|Tire Gazi Mustafa Kemal Atatürk Stadyumu||İzmir|38.1069|27.7192|stadyum
108228195|İncüvez Çamlığı||Zonguldak|41.1859|31.3907|agac
108228211|Ahatlar Tabiat Parkı|Amasra İlçesi|Bartın|41.7416|32.4184|agac
108788128|Kahin Tepe||Kastamonu|41.2301|33.3919|sutun
108824671|İzmir Ticaret Tarihi Müzesi||İzmir|38.4269|27.1328|muze
108889718|Neşe ve Karikatür Müzesi||İzmir|38.4380|27.1437|muze
6059246|Mimar Sinan Anıtı|Altındağ|Ankara|39.9304|32.8551|anit
6060451|Hashöyük||Kırşehir|39.4521|34.1837|sutun
6060754|Naile Sultan Korusu|Beşiktaş|İstanbul|41.0519|29.0297|agac
12812767|Bağcılar Meydan||İstanbul|41.0344|28.8567|meydan
12813068|Şeyh Şehabettin Türbesi||Eskişehir|39.7625|30.5247|cami
6033289|Bilkent Odeon||Ankara|39.8755|32.7529|sahne
6035037|Ses Tiyatrosu|Beyoğlu|İstanbul|41.0345|28.9792|sahne
6037229|Bozok Stadyumu||Yozgat|39.8216|34.8163|stadyum
6037885|Ortahisar Etnoğrafya Müzesi||Nevşehir|38.6212|34.8649|muze
6041331|Akatlar Kültür Merkezi|Beşiktaş|İstanbul|41.0804|29.0278|sahne
6043114|Yalova Atatürk Stadyumu||Yalova|40.6526|29.2607|stadyum
6043801|Porselen Müzesi||Kütahya|39.4741|30.0290|muze
6045633|Hünkâr Köşkü||Bursa|40.1742|29.0649|muze
6047641|Ayazağa Korusu|Sarıyer|İstanbul|41.1318|28.9876|agac
6051929|Beykoz Stadyumu||İstanbul|41.1395|29.0828|stadyum
6052246|Ladik Saat Kulesi|Ladik|Samsun|40.9129|35.8957|kule
6052345|Küçükçamlıca Korusu||İstanbul|41.0186|29.0670|agac
6045109|Derebahçe Halim Batur Stadyumu|İlkadım|Samsun|41.2595|36.3293|stadyum
6048671|Cevdet Sunay Müzesi||Trabzon|40.7001|40.2294|muze
6048873|Delikliçınar Meydanı|Merkezefendi|Denizli|37.7734|29.0871|meydan
6054121|General Basri Saran Stadyumu||Tekirdağ|41.1582|27.8102|stadyum
6055963|Panaztepe|Menemen|İzmir|38.6215|26.9411|sutun
6056525|Bilecik Saat Kulesi|Bilecik|Bilecik|40.1378|29.9834|kule
6098662|Korucutepe Höyüğü||Elazığ|38.6288|39.5428|sutun
6098698|Resuloğlu Höyük||Çorum|40.4299|34.1756|sutun
6098987|Hanay Tepe Höyüğü||Çanakkale|39.8332|26.2303|sutun
6099594|Barcın Höyük||Bursa|40.2666|29.6021|sutun
138060295|Akmar Pasajı|Kadıköy|İstanbul|40.9890|29.0234|carsi
6069700|Muğla Saat Kulesi|Muğla|Muğla|37.2179|28.3656|kule
6081680|Akalan Kalesi||Samsun|41.2720|36.1570|sutun
6083618|Kerküşti Höyük|Derik|Mardin|37.2053|40.1784|sutun
6085378|Danişment Ahmet Gazi Türbesi||Tokat|40.5911|36.9654|cami
6085641|Kelleha Tarlası II||Diyarbakır|37.9636|41.1016|sutun
6087357|Tepebağları Höyük||Niğde|37.9592|34.6346|sutun
6089485|Mercimektepe Höyüğü||Yozgat|39.8268|34.8255|sutun
6090987|Kaynarca Mevkii|Gelibolu|Çanakkale|40.3798|26.6152|sutun
6091056|Çengeltepe Höyüğü||Yozgat|39.8226|34.8231|sutun
6091199|Yüğücek Höyük||Bursa|40.4190|29.7207|sutun
6093268|Pulur / Sakyol Höyük||Tunceli|38.9033|38.8629|sutun
6093803|Boztepe Höyüğü||Diyarbakır|37.8413|40.7790|sutun
6094638|Çavdarlı Höyük||Afyonkarahisar|38.7258|30.6680|sutun
6094790|Pazarlı Höyük||Çorum|40.3253|34.9516|sutun
6095727|Kuriki Höyük||Batman|37.7913|41.0128|sutun
6097378|Tilkitepe Höyüğü||Van|38.4677|43.3354|sutun
12812883|Çağlayan Kasrı|Kağıthane|İstanbul|41.0716|28.9637|saray
6002476|Ulaş Baba Türbesi||Konya|37.8797|32.4914|cami
6010193|Cumhuriyet Meydanı|Melikgazi|Kayseri|38.7219|35.4872|meydan
6020439|Bozcaada Yerel Tarih Müzesi|Bozcaada|Çanakkale|39.8350|26.0695|muze
6028362|Ortaoyuncular|Beyoğlu|İstanbul|41.0345|28.9792|sahne
6028442|Ayşe Sıdıka Erke Etnografya Müzesi||Balıkesir|39.5916|27.0200|muze
97320313|Ters Tepe Höyüğü|Selendi|Manisa|38.7372|28.8415|sutun
65220446|Etimesgut Belediyesi Atatürk Stadyumu||Ankara|39.9393|32.6571|stadyum
65220448|Gümüşhane Yenişehir Stadyumu||Gümüşhane|40.4725|39.4619|stadyum
65220522|Niğde 5 Şubat Stadyumu||Niğde|37.9673|34.6843|stadyum
65220550|TCDD Ankara Demirspor Stadyumu||Ankara|39.9422|32.7723|stadyum
66712105|Ahmet Hamdi Ishakoğlu Doğal Yaşam Müzesi||Rize|41.0829|40.7196|muze
71564567|Mustafa Kemal Atatürk Stadyumu||Tekirdağ|41.2580|27.8857|stadyum
71566278|Şırnak Şehir Stadyumu||Şırnak|37.5103|42.4635|stadyum
71566530|Genç Osman Stadyumu||Bayburt|40.2484|40.2289|stadyum
71566820|Van Atatürk Stadyumu||Van|38.4960|43.3730|stadyum
71739914|Vali Lütfü Yiğenoğlu Stadyumu||Ağrı|39.7206|43.0408|stadyum
71824335|Dağılgan Stadyumu||Aksaray|38.3528|34.0388|stadyum
72285140|Selçuk Üniversitesi 15 Temmuz Stadyumu||Konya|38.0143|32.5122|stadyum
72285196|Muğla Atatürk Std.|Muğla|Muğla|37.2121|28.3638|stadyum
72285217|Fatsa İlçe Stadı||Ordu|41.0382|37.4889|stadyum
77780889|Türk Eczacılık Tarihi İhtisas Müzesi|Fatih|İstanbul|41.0109|28.9629|muze
6066730|Bolvadin Müzesi|Bolvadin|Afyonkarahisar|38.7188|31.0400|muze
6078064|Kalanuro Tepesi||Çanakkale|40.3676|26.6292|sutun
6078100|Kayışlar Höyük|Saruhanlı|Manisa|38.8551|27.7063|sutun
6078592|Buca Stadyumu|Buca|İzmir|38.3842|27.1697|stadyum
6079726|Merzifon Saat Kulesi|Merzifon İlçesi|Amasya|40.8741|35.4618|kule
6083245|Sumaki Höyük||Batman|37.9171|41.3042|sutun
6086465|Arpalı Höyükleri||Manisa|38.7605|27.7023|sutun
6088715|Tell Dhahab Höyüğü||Hatay|36.2671|36.5302|sutun
6089162|Alibeyli Höyük||Manisa|38.6902|27.7154|sutun
6091565|Arvalya Höyük||İzmir|37.9314|27.3056|sutun
6092334|Büyüktepe Höyük||Bayburt|40.2062|39.9148|sutun
6093345|Zank Höyük||Nevşehir|38.9522|34.7943|sutun
6095128|Levzin Höyük||Adıyaman|37.5820|37.9224|sutun
6097131|Sos Höyük||Erzurum|39.9937|41.5222|sutun
6097245|Temenye Höyüğü|Pendik|İstanbul|40.8726|29.2538|sutun
6097607|Ahlatlı Tepecik Höyüğü||Manisa|38.6040|27.9626|sutun
6097817|Karaağaçtepe Höyüğü|Eceabat ilçesi|Çanakkale|40.0582|26.1929|sutun
6098044|Maydos Kilisetepe Höyüğü|Eceabat ilçesi|Çanakkale|40.1849|26.3560|sutun
6098096|Kırışkal Höyüğü||Gaziantep|37.2440|36.8501|sutun
6098464|Kanlıtaş Höyük||Eskişehir|39.6974|30.0830|sutun
6098499|Karaoğlan Mevkii||Afyonkarahisar|38.9339|30.5042|sutun
6098522|Fatmaören Höyüğü||Çorum|40.3100|34.2410|sutun
31189597|Ferah Tiyatrosu|Fatih|İstanbul|41.0125|28.9591|sahne
31193398|Ankara Palas||Aydın|37.9146|28.3265|muze
85968412|Aznavur Pasajı|Beyoğlu|İstanbul|41.0334|28.9767|carsi
85970246|Eskişehir Cumhuriyet Tarihi Müzesi||Eskişehir|39.7656|30.5240|muze
85972958|Mehmet Akif Ersoy Şiir Müzesi||İstanbul|41.1337|29.0928|muze
85974608|Sebahattin Yıldız Müzesi||Ankara|39.8932|32.8126|muze
85975256|TCMB Para Müzesi|Altındağ|Ankara|39.9402|32.8536|muze
21523972|Alaca Saat Kulesi||Çorum|40.1694|34.8418|kule
21524139|Ayvalık Saat Kulesi|Ayvalık|Balıkesir|39.3190|26.6941|kule
21524154|Aziziye Tiyatrosu||İstanbul|41.0264|29.0379|sahne
21524173|Bahadın Saat Kulesi||Yozgat|39.6760|35.3041|kule
56439314|Bafra Tütün Müzesi||Samsun|41.5637|35.8980|muze
56439966|Bafra Arkeoloji ve Etnografya Müzesi|İlkadım|Samsun|41.5669|35.8972|muze
56439981|Türk Telekom Telekomünikasyon Müzesi|Altındağ|Ankara|39.9586|32.8665|muze
56479494|Topçu ve Füze Okulu Sınıf Müzesi||Ankara|39.5840|32.1509|muze
61072574|Eyüp Sultan Türbesi||İstanbul|41.0483|28.9335|cami
61073532|75. Yıl Sahnesi||Ankara|39.9242|32.8565|sahne
61076556|Kıbrıs Hanı|Altındağ|Ankara|39.9369|32.8642|carsi
61076964|Zindan Mağarası||Isparta|37.8118|31.0850|magara
71565117|Mümin Özkasap Stadyumu|Yunusemre|Manisa|38.6138|27.4657|stadyum
131390865|Liman Baba Türbesi|Demirköy|Kırklareli|41.8888|28.0296|cami
131391083|Mahmud Şevket Paşa Türbesi|Şişli|İstanbul|41.0687|28.9818|cami
131391329|Hasan Efendi Türbesi||Rize|41.1437|41.0337|cami
131535497|Dr. Ceyhun İrgil Sağlık Müzesi||Bursa|40.2150|28.9831|muze
131744435|Erzincan Müzesi||Erzincan|39.7527|39.4886|muze
131811690|Bursa Oyuncak Müzesi||Bursa|40.2183|28.9333|muze
132195019|Hüdâvent Hatun Türbesi|Yakutiye|Erzurum|39.9052|41.2784|cami
132655068|Havuz-Aslantaş||Sivas|39.1758|37.1137|sutun
132681847|Soba Müzesi||Ankara|40.4896|32.4693|muze
132682074|Uşak Kent Tarihi Müzesi||Uşak|38.6786|29.4077|muze
132682131|Atatürk ve Çocuk Müzesi||Yalova|40.6581|29.2478|muze
133825177|Türk İnşaat ve Sanat Eserleri Müzesi||İstanbul|41.0153|28.9521|muze
134428681|Saraçhane Meydanı|Fatih|İstanbul|41.0147|28.9544|meydan
135410131|Yedi Sekiz Hasan Paşa Türbesi|Beşiktaş|İstanbul|41.0420|29.0070|cami
6099723|Tatarlı Höyük||Adana|37.1228|36.0517|sutun
6099866|Gavurtepe Höyük||Manisa|38.3391|28.5200|sutun
6099931|Kusura Höyük||Afyonkarahisar|38.3654|30.2242|sutun
6100060|İmamoğlu Höyüğü|Battalgazi|Malatya|38.4752|38.4543|sutun
6100243|Kinet Höyük||Hatay|36.8537|36.1570|sutun
6100397|Güvercinkayası Höyüğü||Aksaray|38.4018|34.1966|sutun
6100609|Şemsiyetepe Höyüğü||Elazığ|38.5754|38.3742|sutun
6100842|Dilkaya Höyüğü||Van|38.3597|43.1414|sutun
6100874|Hayaz Höyük||Adıyaman|37.5195|38.4944|sutun
6100978|Hakemi Use Tepe||Diyarbakır|37.8029|40.7427|sutun
6101059|Salat Tepe Höyüğü||Diyarbakır|37.8395|40.9020|sutun
6101067|Kanlıgeçit Höyük||Kırklareli|41.7177|27.2211|sutun
6101569|Boyalı Höyük||Çorum|40.3211|34.2922|sutun
6101667|Gırnavaz Höyüğü||Mardin|37.1051|41.2306|sutun
6101802|Türbe Höyük||Siirt|37.7744|41.8110|sutun
6101929|Fikirtepe Höyüğü|Kadıköy|İstanbul|40.9896|29.0479|sutun
6102126|Ahlatlıbel Düz Yerleşmesi||Ankara|39.8398|32.8102|sutun
6102624|Salat Cami Yanı||Diyarbakır|37.8396|40.9017|sutun
6102818|Gre Virike Höyüğü|Birecik|Şanlıurfa|36.9227|38.0154|sutun
112845108|Meçhul Kadın Anıtı|Bornova|İzmir|38.4644|27.2183|anit
112845226|Edirne Atatürk Anıtı||Edirne|41.6768|26.5535|anit
6099102|Dündartepe Höyüğü|İlkadım|Samsun|41.2695|36.3400|sutun
6099910|Girharrin Höyüğü||Mardin|37.2254|40.7843|sutun
6103584|Bakla Tepe Höyüğü||İzmir|38.1647|27.1449|sutun
56436587|Türk Hamam Müzesi|Beypazarı|Ankara|40.1698|31.9169|muze
56436641|Veteriner Anatomi Müzesi|Altındağ|Ankara|39.9578|32.8629|muze
56438696|TCDD Müzesi ve Sanat Galerisi|Altındağ|Ankara|39.9355|32.8447|muze
126509641|Cumhuriyet Müzesi|Beyoğlu|İstanbul|41.0053|28.9745|muze
56260284|Emine Göğüş Mutfak Müzesi|Şahinbey|Gaziantep|37.0645|37.3826|muze
56434564|Hukuk Müzesi||Ankara|39.8985|32.8201|muze
56434709|Ülker Zaim Müzesi||Ankara|39.8143|32.7258|muze
56435747|Profesör Doktor Ülker Muncuk Müzesi||Ankara|39.9356|32.8237|muze
56438712|TED Ankara Koleji Okul Müzesi||Ankara|39.8311|32.7757|muze
56438730|TRT Yayıncılık Tarihi Müzesi||Ankara|39.8445|32.8426|muze
56438811|Anadolu Mimarlık ve Mobilya Kültürel Miras Müzesi||Ankara|39.8614|32.7640|muze
56439278|Ambarköy Açık Hava Müzesi|Ladik|Samsun|40.9333|35.8997|muze
56440054|Ekmek Müzesi|Yenimahalle|Ankara|39.9567|32.7701|muze
56479475|Atatürk Eğitim Müzesi|Yenimahalle|Ankara|39.9372|32.8260|muze
56479507|Mustafa Ayaz Vakfı Plastik Sanatlar Müzesi||Ankara|39.9114|32.8213|muze
61073534|Ziraat Sahnesi||Ankara|39.9189|32.8595|sahne
6098644|Yassıhöyük||Kırşehir|39.3191|34.0755|sutun
19613795|İsmet Gürbüz Civelek Stadyumu||Trabzon|40.9089|40.1092|stadyum
20472221|İnegöl İlçe Stadyumu||Bursa|40.0813|29.5015|stadyum
28599952|Florence Nightingale Müzesi||İstanbul|41.0052|29.0161|muze
116896375|Ersele Höyük|Ortaköy|Aksaray|38.6797|34.2147|sutun
117192585|Ukkaşe Türbesi||Gaziantep|37.0804|36.8380|cami
118869756|Balvana Manastırı||Artvin|41.2673|42.5137|kilise
118929469|MTA Tabiat Tarihi Müzesi||Ankara|39.9021|32.7987|muze
121345065|Şeyh Şami Camii ve Türbesi||Kırıkkale|40.1554|33.7160|cami
123912868|Polos Kalesi||Kırklareli|41.8331|27.0627|kale
124519548|Gerdekkaya Mezar Anıtı|Seyitgazi|Eskişehir|39.2256|30.6973|anit
130294428|Çine Kuvayı Milliye Müzesi||Aydın|37.6094|28.0649|muze
130301803|Çine Arıcılık Müzesi||Aydın|37.5784|28.0587|muze
21527186|Turgutlu Saat Kulesi||Manisa|38.4977|27.7058|kule
21888113|Hopa Şehir Stadyumu|Hopa|Artvin|41.3885|41.4286|stadyum
25472223|Atatürk Kent Meydanı|Efeler|Aydın|37.8469|27.8447|meydan
116739730|Minyatür Amasya Müzesi||Amasya|40.6505|35.8256|muze
118188330|Sunguriye Türbesi||Tokat|40.5897|36.9619|cami
118359387|Arkas Deniz Tarihi Merkezi|Bornova|İzmir|38.4635|27.2200|muze
118780469|Süleyman Paşa Sarayı|Ünye|Ordu|41.1318|37.2859|saray
118781512|Kvabi Sarayı||Erzurum|40.5555|42.2653|saray
118929293|Maya Sanat Galerisi|Beyoğlu|İstanbul|41.0325|28.9759|muze
118929563|İstanbul Su Müzesi|Başakşehir|İstanbul|41.0927|28.7896|muze
118929814|Caferiye Han|Fatih|İstanbul|41.0126|28.9670|carsi
118946485|Fransız Geçidi|Beyoğlu|İstanbul|41.0245|28.9794|carsi
118946533|Kızlar Sarayı||Amasya|40.6534|35.8300|saray
118947913|Çamlıdere Terazi Müzesi||Ankara|40.4904|32.4757|muze
118947924|Çamlıdere Kutsal Emanetler Müzesi||Ankara|40.4859|32.4693|muze
118955894|Kocaeli Basın Müzesi||Kocaeli|40.7647|29.9198|muze
118957497|Ane Hatun Türbesi||Erzurum|39.9042|41.2700|cami
118957760|Gazi Osman Paşa Müzesi||Tokat|40.3071|36.5591|muze
118957850|Tokat Kültür Evi||Tokat|40.3155|36.5486|muze
118957979|Burgaç Hatun Türbesi||Tokat|40.3145|36.5506|cami
118958132|Erbaa Müzesi||Tokat|40.6723|36.5672|muze
118958141|Niksar Müzesi||Tokat|40.5901|36.9516|muze
118958363|Zonguldak Maden Müzesi||Zonguldak|41.4474|31.8146|muze
124363634|İmren Erşen Oya Müzesi||Eskişehir|39.7643|30.5256|muze
19611543|Hüsnü Uğural Stadyumu||Balıkesir|39.3115|26.6902|stadyum
19612686|Tekkeköy Atatürk Evi|Tekkeköy|Samsun|41.2125|36.4589|muze
19612788|Turan Emeksiz Anıtı||İstanbul|41.0096|28.9631|anit
19612938|Vakfıkebir İlçe Stadyumu||Trabzon|41.0442|39.2778|stadyum
19613701|İkinci Sadabad Sarayı|Kağıthane|İstanbul|41.0716|28.9637|saray
20470528|Silifke Şehir Stadyumu||Mersin|36.3825|33.9378|stadyum
20471920|18 Temmuz Stadyumu||Düzce|40.8430|31.1532|stadyum
20472403|Mihrabad Korusu|Beykoz|İstanbul|41.0954|29.0701|agac
20473935|Abdurrahman Gazi Türbesi|Palandöken|Erzurum|39.8782|41.3126|cami
20476394|Amasya 12 Haziran Stadyumu||Amasya|40.6529|35.8116|stadyum
21524299|Beypazarı Saat Kulesi|Beypazarı|Ankara|40.1686|31.9190|kule
21525044|Düzce Saat Kulesi||Düzce|40.8419|31.1517|kule
21526093|Gelibolu Saat Kulesi|Gelibolu|Çanakkale|40.4071|26.6714|kule
21526100|Gerede Saat Kulesi||Bolu|40.8016|32.1967|kule
21526129|Göynük Saat Kulesi||Bolu|40.4003|30.7855|kule
21526148|Gümüşhacıköy Saat Kulesi||Amasya|40.8730|35.2167|kule
21526339|Karabük Saat Kulesi||Karabük|41.1981|32.6179|kule
21526471|Kurtalan Saat Kulesi||Siirt|37.9271|41.6997|kule
21526530|Maden Saat Kulesi|Maden|Elazığ|38.3934|39.6665|kule
21526615|Mersin Saat Kulesi||Mersin|36.8011|34.6342|kule
21526655|Mudurnu Saat Kulesi||Bolu|40.4648|31.2126|kule
21526984|Siirt Saat Kulesi||Siirt|37.9293|41.9403|kule
21526999|Sinop Saat Kulesi||Sinop|42.0258|35.1509|kule
21527004|Sivas Saat Kulesi||Sivas|39.7457|37.0151|kule
21527118|Tepebaşı Deneme Sahnesi|Beyoğlu|İstanbul|41.0325|28.9745|sahne
21527338|Yenişehir Saat Kulesi||Bursa|40.2611|29.6498|kule
21527340|Yerköy Saat Kulesi||Yozgat|39.6379|34.4698|kule
21527346|Yeşilli Saat Kulesi||Mardin|37.3391|40.8201|kule
21527407|Çankırı Saat Kulesi|Çankırı|Çankırı|40.6033|33.6149|kule
21528301|Çerikli Saat Kulesi||Kırıkkale|39.8942|34.0006|kule
21528436|Şefaatli Saat Kulesi||Yozgat|39.4994|34.7581|kule
25472614|Kazlıçeşme Meydanı|Zeytinburnu|İstanbul|40.9900|28.9169|meydan
25472821|Moda Sahnesi|Kadıköy|İstanbul|40.9870|29.0286|sahne
25474071|Osmaniye Saat Kulesi||Osmaniye|37.0718|36.2515|kule
25475820|Yalova Kent Müzesi||Yalova|40.6588|29.2701|muze
25475838|İbrahim Müteferrika Kağıt Müzesi||Yalova|40.6514|29.2624|muze
25476726|Arhavi Şehir Stadyumu|Arhavi ilçesi|Artvin|41.3442|41.3007|stadyum
25478703|Domuztepe Höyüğü||Osmaniye|37.2900|36.2551|sutun
6031070|Alibeyköy Stadyumu||İstanbul|41.0776|28.9487|stadyum
6066783|Bursa Merinos Stadyumu||Bursa|40.2005|29.0479|stadyum
6095813|Gritille||Adıyaman|37.5745|38.5795|sutun
19613315|Çankırı Atatürk Stadyumu||Çankırı|40.5961|33.6175|stadyum
61076675|Rize Atatürk Anıtı||Rize|41.0291|40.5151|anit
71561765|Dr. Turhan Kılıççıoğlu Stadyumu||Çorum|40.5556|34.9652|stadyum
85968852|Beypazarı Tarih ve Kültür Müzesi||Ankara|40.1697|31.9162|muze
97232558|Uzungöl Dursun Ali İnan Müzesi||Trabzon|40.6177|40.3040|muze
108228240|Çamlıca Tabiat Parkı||Kütahya|39.4364|29.9132|agac
108228269|Üçtepeler Tabiat Parkı||Yozgat|39.7810|35.1951|agac
115604971|Karesi Atatürk Evi||Balıkesir|39.6567|27.8522|muze
125536786|Mardin Yaşayan Müze||Mardin|37.3143|40.7416|muze
126112761|Erzurum Atatürk Evi Müzesi||Erzurum|40.4408|41.3152|muze
133817719|Kanuni Evi||Trabzon|41.0049|39.7190|muze
6100328|Tülintepe Höyüğü||Elazığ|38.6406|39.4103|sutun
6102300|Kavuşan Höyük||Diyarbakır|37.8254|40.7171|sutun
6103870|Lifos Dağı||Kayseri|38.5910|35.4795|dag
12809858|Geben Vadisi Millî Parkı|Andırın İlçesi|Kahramanmaraş|37.8754|36.5333|agac
6075682|Pol Yaşan Sinagogu|Fatih|İstanbul|41.0351|28.9465|sinagog
6078289|Kasturya Sinagogu|Fatih|İstanbul|41.0340|28.9416|sinagog
6082592|Selaniko Sinagogu|Fatih|İstanbul|41.0340|28.9466|sinagog
85971495|Hüseyin Avni Paşa Köşkü||İstanbul|41.0303|29.0242|saray
106654657|Güniz Sokak||Ankara|39.9038|32.8616|sokak
6069143|Şaar Aşamayim Sinagogu||İstanbul|41.1770|28.8873|sinagog
6069839|Sinyaro Sinagogu|Beyoğlu|İstanbul|41.0407|28.9515|sinagog
6077566|Parmakkapı Sinagogu|Beyoğlu|İstanbul|41.0404|28.9522|sinagog
6081884|Ezger Sinagogu|Beyoğlu|İstanbul|41.0393|28.9511|sinagog
86518170|Erdebil Köşkü|Sur|Diyarbakır|37.8896|40.2278|saray
86917623|Kuşdili Köşkü|Sur|Diyarbakır|37.8937|40.2291|saray
87977277|Yeni Kapı|Sur|Diyarbakır|37.9103|40.2451|sutun
97211591|Gürcüdüzü Şelalesi||Rize|41.1880|41.3110|selale
97211789|Karaali Şelalesi||Rize|41.2134|41.1475|selale
97212083|Movri Şelalesi||Rize|41.0621|41.2644|selale
97212552|Salma Şelaleleri||Rize|41.1573|41.3452|selale
97213092|Çatak Üçgöl Şelalesi||Rize|41.1133|41.2760|selale
97233373|Alacadağ,||Konya|37.4868|32.1189|dag
97320217|Gürgendibi Şelalesi||Rize|40.9681|41.0797|selale
97320229|Lakubar Şelalesi||Rize|40.8662|40.9845|selale
98124895|Bursa Yüksek Hızlı Tren Garı||Bursa|40.2736|28.9239|tren
109385903|Yenişehir Yüksek Hızlı Tren Garı||Bursa|40.2493|29.6606|tren
110584001|Bon Marché|Beyoğlu|İstanbul|41.0347|28.9802|carsi
6038858|ODTÜ Tarih Müzesi||Ankara|39.8970|32.7825|muze
6057616|Somut Olmayan Kültürel Miras Müzesi||Ankara|39.9342|32.8641|muze
6063972|Çanakkale Piri Reis Müzesi ve Galerisi||Çanakkale|40.1525|26.4072|muze
6073017|Darülaceze Sinagogu|Şişli|İstanbul|41.0596|28.9676|sinagog
6073799|Kenesset Sinagogu|Beyoğlu|İstanbul|41.0272|28.9722|sinagog
6074828|Çana Sinagogu|Fatih|İstanbul|41.0328|28.9472|sinagog
6075039|Unkapanı Sinagogu|Fatih|İstanbul|41.0236|28.9613|sinagog
6075508|Verya Sinagogu|Fatih|İstanbul|41.0334|28.9457|sinagog
6075524|Çıksalın Sinagogu|Beyoğlu|İstanbul|41.0502|28.9498|sinagog
19610335|14 Eylül Stadyumu|Bergama|İzmir|39.1128|27.1753|stadyum
19612188|Of İlçe Stadyumu||Trabzon|40.9399|40.2544|stadyum
20474440|Uçansu Şelalesi||Antalya|37.1990|30.9075|selale
25476229|Ertokuş Medresesi||Isparta|37.9513|30.6451|cami
6101616|İmikuşağı Höyüğü||Elazığ|38.5254|38.4504|sutun
6102167|Sızma Höyük||Konya|38.0907|32.4050|sutun
134562291|Osmaneli Yüksek Hızlı Tren Garı||Bilecik|40.3726|29.9586|tren
134562305|Yenişehir Havalimanı Yüksek Hızlı Tren Garı||Bursa|40.2626|29.5497|tren
134592335|Erikli Şelalesi||Yalova|40.5850|29.0215|selale
135917743|Muradiye İpek Fabrikası||Bursa|40.1886|29.0466|saray
140389754|Serindere Şelalesi||Kocaeli|40.6418|30.0240|selale
140965570|Büyükkarıştıran Yüksek Hızlı Tren Garı||Kırklareli|41.3105|27.5651|tren
140965731|Lüleburgaz Yüksek Hızlı Tren Garı||Kırklareli|41.3664|27.3474|tren
140965809|Babaeski Yüksek Hızlı Tren Garı||Kırklareli|41.3982|27.1036|tren
6094088|Tiladir Tepe Höyüğü|Birecik|Şanlıurfa|36.8654|38.0380|sutun
6096529|Ilıcapınar Höyüğü||Konya|38.5529|32.9362|sutun
6096768|Zeytinlibahçe Höyüğü|Birecik|Şanlıurfa|36.9956|37.9778|sutun
6098573|Karahöyük 1|Meram|Konya|37.8204|32.4486|sutun
6099159|Mezraa Höyük|Birecik|Şanlıurfa|36.9704|37.9977|sutun
29877998|Hayal Kahvesi|Beyoğlu|İstanbul|41.0356|28.9835|sahne
118957504|Mahmut Arif-i Paşa Konağı||Kahramanmaraş|37.5919|36.9248|saray
6033788|İzmir Kent Ormanı||İzmir|38.4808|27.2797|agac
31190853|Tomara Şelalesi||Gümüşhane|40.0785|39.0442|selale
56275008|Samsun Kent Ormanı||Samsun|41.5022|36.0420|agac
56439995|Ankara Üniversitesi Ziraat Fakültesi Müzesi|Keçiören|Ankara|39.9618|32.8617|muze
61075536|Kaleiçi|Merkezefendi|Denizli|37.7866|29.0841|kale
61076486|Manle Şelalesi||Rize|40.7775|40.5553|selale
61076492|Koçkabanı Şelalesi||Rize|40.9682|40.6041|selale
61076495|Katarahte Şelalesi||Rize|40.9682|40.6041|selale
61076497|Eskitoğlu Şelalesi||Rize|41.0167|40.4160|selale
61076502|Çarkıruba Şelalesi||Rize|41.0286|41.2308|selale
61077177|Cinis Höyüğü||Erzurum|39.8846|40.8544|sutun
6008276|Ilısu Şelalesi||Mersin|36.5527|33.0688|selale
6011742|Namık Kemal Stadyumu||Tekirdağ|40.9650|27.5008|stadyum
6016590|Şeyh Cemil Nardalı Konağı|Seyhan|Adana|36.9606|35.3028|saray
6025789|Yıldırım Külliyesi|Yıldırım|Bursa|40.1878|29.0819|cami
6032905|İTÜ Stadyumu|Sarıyer|İstanbul|41.1016|29.0233|stadyum
6034369|Gebze Alaettin Kurt Stadyumu||Kocaeli|40.8030|29.4369|stadyum
6034431|Rees Köşkü|Buca|İzmir|38.3866|27.1690|saray
6036071|Forbes Köşkü|Buca|İzmir|38.3847|27.1647|saray
97320234|Paslakum Şelalesi||Rize|40.9218|40.9595|selale
97320235|Rüzgarlı Şelalesi||Rize|40.7430|40.5310|selale
97320238|Sudüşen Şelalesi||Yalova|40.5760|29.1471|selale
97320246|Çopuni Şelalesi||Rize|41.0627|41.1274|selale
108822575|Hesarek Kayak Merkezi||Bingöl|38.9121|40.2798|dag
109387417|Anduk Dağı||Muş|38.5976|41.2588|dag
111365417|Elazığ Doğukent Stadyumu||Elazığ|38.6793|39.2664|stadyum
112748145|Faso Şelalesi||Rize|40.7837|40.6074|selale
116281583|Nurhak Dağı||Adıyaman|38.0276|37.4847|dag
118947349|Adaçal||Afyonkarahisar|39.0345|31.1326|dag
119168335|Ulubaba Dağı||Adıyaman|37.9501|38.1549|dag
130366737|Çamlıhemşin Şelalesi||Rize|41.0460|41.0039|selale
130366756|Ayder Şelalesi||Rize|40.9558|41.1256|selale
130366770|Anzer Şelalesi||Rize|40.5481|40.5075|selale
131694118|Tutak Dağı||Giresun|40.3888|38.2961|dag
6013803|Kato Dağı||Van|37.5777|43.0486|dag
6018623|Şehit Hamdibey Stadyumu||Balıkesir|39.5965|27.0029|stadyum
6019628|Çır Şelalesi||Bingöl|39.0487|40.6625|selale
6026643|Ahır Dağı||Afyonkarahisar|38.6689|30.1036|dag
6026795|Burdur Gazi Atatürk Stadyumu||Burdur|37.7203|30.2786|stadyum
6049974|Salda Kayak Merkezi||Burdur|37.4668|29.6525|dag
6085190|Koru Dağları||Çanakkale|40.7542|26.9064|dag
12812674|Yıldız Dağı||Sivas|40.1216|36.9126|dag
19611028|Dr. Fehmi Öncel Stadyumu||Antalya|36.5089|30.5150|stadyum
20476539|Sapadere Kanyonu||Antalya|36.5300|32.3141|dag
21526811|Paşaca Şelalesi||Giresun|40.9216|39.0983|selale
25472534|Melendiz Dağı||Niğde|38.0713|34.5266|dag
25479189|Aydos Dağı||Çankırı|40.4776|33.1163|dag
31193201|Karacadağ||Konya|37.7475|33.7781|dag
61073064|İlyas Bey Camii||Aydın|37.5264|27.2778|cami
61076478|Vandri Şelalesi||Rize|40.9267|40.4639|selale
61076482|Akırger Şelalesi||Rize|40.7449|40.7033|selale
61076488|Mulona Şelalesi||Rize|41.0686|41.2523|selale
61076498|Çetekalevi Şelalesi||Rize|41.0406|41.1866|selale
61076917|Çimen Dağları||Erzincan|39.9337|39.2466|dag
96623212|Karakaş Şelalesi||Rize|40.9036|40.7583|selale
97207090|Alişor Şelaleleri||Rize|40.8618|40.5577|selale
97207469|Ciro Şelalesi||Rize|41.0351|41.3644|selale
97207625|Değirmendere Şelalesi||Rize|40.8923|40.5779|selale
97207856|Gürdere Şelalesi||Rize|40.8067|40.5540|selale
97207997|Karap Şelaleleri||Rize|40.8920|40.7477|selale
97208089|Köprülü Şelalesi||Rize|40.9851|40.5181|selale
97211185|Beyazgöz Şelalesi||Rize|41.1008|41.0424|selale
97212596|Senavat Şelalesi||Rize|41.0870|41.0913|selale
97213387|Şoltoğuri Şelalesi||Rize|41.0631|41.3070|selale
97233362|Alacadağ||Antalya|36.4149|29.9982|dag
97320201|Akyamaç Şelalesi||Rize|41.0444|40.9093|selale
97320206|Askoroz Şelalesi||Rize|40.8680|40.5840|selale
97320208|Ağlayansu Şelalesi||Rize|40.9574|41.1378|selale
97320209|Bebedes Şelalesi||Rize|40.9412|41.0775|selale
97320213|Eğvane Şelalesi||Rize|40.7815|40.6487|selale
97320220|Hacızeni Şelalesi||Rize|40.9590|41.1454|selale
116680660|Belisarius Kulesi||İstanbul|41.0043|28.9830|kule
118182155|Böget Höyüğü||Aksaray|38.3207|33.4548|sutun
118928685|Kabaceviz Şelaleri||Samsun|41.0634|36.5224|selale
118956045|Ulukaya Şelalesi||Bartın|41.6712|32.7633|selale
118957758|Zile Gül Konağı|Zile|Tokat|40.3049|35.8855|saray
119167446|Artvin İskender Paşa Camisi||Artvin|41.1280|42.0581|cami
119167492|Kurttepesi||Şanlıurfa|37.2349|39.2414|sutun
119167992|Taşlıtepe||Şanlıurfa|37.3689|39.2805|sutun
122570988|Maarif Vekâleti Kültür Pavyonu||İzmir|38.4270|27.1430|saray
123784370|Hazarbaba||Elazığ|38.4092|39.3328|dag
124362688|Karabük Garı||Karabük|41.1958|32.6103|tren
124540239|Çankırı Garı||Çankırı|40.5957|33.6147|tren
126472925|Hacı Abdullah Halife Külliyesi||Giresun|40.7569|38.6191|cami
128801939|Şairler Sokağı||Nevşehir|38.7180|34.8440|sokak
130058037|Baltazzi Köşkü|Buca|İzmir|38.3844|27.1767|saray
130308183|Dedekuyusu Höyüğü|Efeler|Aydın|37.8581|27.8092|sutun
130366621|Şimadoz Şelalesi||Rize|40.8981|40.5307|selale
130366633|Peçamçoy Şelalesi||Rize|41.0474|41.0031|selale
130640522|Çeç Tümülüsü||Nevşehir|38.7178|34.7675|sutun
131819662|Fuat Tosyalı Stadyumu|İskenderun|Hatay|36.6764|36.2180|stadyum
132134580|Karahamza Köyü Eski Camii||Kırklareli|41.8725|27.0141|cami
132182282|Ballı Dağ|Ezine|Çanakkale|39.8758|26.2902|sutun
132182459|Aşağısöğütönü Höyük|Tepebaşı|Eskişehir|39.8022|30.4364|sutun
132182748|Tepebağ Höyüğü|Seyhan|Adana|36.9882|35.3282|sutun
132182806|Toygar Höyüğü|Nazilli|Aydın|37.8444|28.3419|sutun
133475703|Ahmediye Kütüphanesi||İstanbul|41.0204|29.0163|cami
6000241|Nasreddin Hoca Heykeli|Karabağlar|İzmir|38.3561|27.0953|anit
6007001|Kara Mustafa Paşa Kervansarayı||Kayseri|38.6237|35.1814|carsi
6009493|Rahmanlar Barajı|Ödemiş|İzmir|38.2744|27.9311|baraj
6015922|Beydağ Kalesi|Beydağ|İzmir|38.0822|28.2090|kale
6018968|Sivişli Kilise||Aksaray|38.2749|34.3720|kilise
6019451|Atça Parkı|Sultanhisar İlçesi|Aydın|37.8889|28.2151|agac
6020580|Akhan Kervansarayı|Pamukkale|Denizli|37.8182|29.1354|carsi
6023590|Dipsiz Göl||Sivas|40.0921|37.5667|su
109393687|İDO Pendik Terminali|Pendik|İstanbul|40.8748|29.2362|vapur
109394000|İDO Beşiktaş Terminali|Beşiktaş|İstanbul|41.0413|29.0098|vapur
117318119|Hınıs Kanyonu||Erzurum|39.3692|41.6865|dag
117319159|Tazı Kanyonu||Antalya|37.1480|31.1896|dag
118134251|Paşa Hanı||Uşak|38.6800|29.4039|carsi
118180511|Çorum Kalesi||Çorum|40.5455|34.9572|kale
118188189|Nevşehir Kalesi||Nevşehir|38.6197|34.7129|kale
118869202|Pekraşeni Kilisesi||Kars|40.9907|43.2229|kilise
118869466|Yalı Kilisesi|Ünye|Ordu|41.1353|37.2878|kilise
118929728|Okrobageti Kilisesi||Artvin|41.2667|42.4459|kilise
118929966|Fısırik Kalesi||Erzurum|40.5585|41.2580|kale
118946673|Şavmta Kilisesi||Artvin|41.3755|42.3744|kilise
118957763|Hacı Çıkrık Türbesi||Tokat|40.5898|36.9500|cami
118957855|Veli Paşa Hanı||Çorum|40.5496|34.9529|carsi
118957981|Yazmacılar Hanı||Tokat|40.3167|36.5506|carsi
118958033|Kaleköy Kalesi||Amasya|40.6044|35.9342|kale
118958180|Niksar Kalesi||Tokat|40.5921|36.9591|kale
118958250|Bobisgeri Kilisesi||Erzurum|40.5673|42.2371|kilise
119166160|Kinzi Kalesi||Ardahan|41.0637|42.3758|kale
119166396|Paşa Hanı||Tokat|40.3157|36.5442|carsi
12812079|Taraççı Höyük||Balıkesir|40.2337|27.6395|sutun
12812960|İnözü Vadisi||Ankara|40.1883|31.9133|dag
31188929|Bozköy Barajı|Karaburun|İzmir|38.6264|26.4653|baraj
106998025|Mezarlık Kilisesi|Mudanya|Bursa|40.3865|28.7896|kilise
108602823|Akyarlar|Bodrum|Muğla|36.9805|27.3174|dag
109324215|Eğiste Hadimi Viyadüğü|Bozkır|Konya|37.1068|32.4648|kopru
109962211|Bozkır Barajı|Bozkır|Konya|37.1100|32.3058|baraj
112845083|Bornova Aşık Veysel Heykeli|Bornova|İzmir|38.4657|27.2076|anit
113701299|Yağıbasan Medresesi||Tokat|40.5914|36.9528|cami
117222875|Çermikler Barajı ve Hidroelektrik Santrali||Sivas|39.4003|36.2800|baraj
20477232|Santa Maria Katolik Kilisesi||Trabzon|41.0072|39.7320|kilise
21526782|Ortaköy Tarihi Camii|Silivri|İstanbul|41.1013|28.3747|kilise
61073675|Kıreli Kervansarayı||Isparta|38.0039|31.4719|carsi
61076634|Çukurluhoca Medresesi||Rize|40.9447|40.7726|cami
65220271|Adasu Barajı|Erenler|Sakarya|40.7433|30.4204|baraj
85969506|Daba Manastırı||Artvin|41.1975|41.9834|kilise
91642562|Çankırı Caddesi|Altındağ|Ankara|39.9469|32.8552|sokak
97320366|Elazığ Meryem Ana Kilisesi||Elazığ|38.7035|39.2585|kilise
107266660|İsabeyli Barajı||Aydın|37.9419|28.2529|baraj
107286030|Güvendik Barajı||Aydın|37.9210|28.1708|baraj
109383855|Oltu Kalesi||Erzurum|40.5431|41.9934|kale
109391284|İDO Kabataş Terminali|Beyoğlu|İstanbul|41.0338|28.9942|vapur
6047218|Licese Kilisesi|Şebinkarahisar|Giresun|40.4020|38.4475|kilise
6048464|Hacı Gedik Hanı||Uşak|38.6797|29.4064|carsi
6049094|Bedrama Kalesi||Giresun|40.9534|38.8698|kale
6050694|Tatvan Kalesi||Bitlis|38.5160|42.2978|kale
6053142|Salman Barajı|Karaburun|İzmir|38.5839|26.3889|baraj
6057334|Canayer Kalesi|Araklı|Trabzon|40.9431|40.0331|kale
6058760|Ankaravî Mehmed Efendi Medresesi|Fatih|İstanbul|41.0129|28.9540|cami
6070199|Zinciriye Medresesi||Aksaray|38.3729|34.0251|cami
6096055|Karaoğlan Höyüğü||Ankara|39.7347|32.8334|sutun
6099398|Aktopraklık Höyüğü||Bursa|40.1732|28.7710|sutun
6101472|Veli Kalesi||Ardahan|41.1561|42.9791|kale
123585606|Bergi Kilisesi||Ardahan|41.2034|42.9675|kilise
123585630|Kalacuk Kilisesi||Ardahan|41.1419|42.9154|kilise
123735009|Kopadzeler Kilisesi||Artvin|41.3024|42.4582|kilise
123735034|Tzinobani Kilisesi||Artvin|41.3225|42.4970|kilise
123735078|Tavzeti Kilisesi||Artvin|41.2865|42.4755|kilise
123860069|Koditzkaro Kilisesi||Ardahan|41.0851|42.5801|kilise
123945871|İsi Kilisesi|Uzundere|Erzurum|40.5760|41.6164|kilise
123945882|Koziri Şapeli||Artvin|41.4052|41.6932|kilise
123945892|Koziri Kilisesi||Artvin|41.4051|41.6934|kilise
123946238|Orcohi Kilisesi||Erzurum|40.5144|41.8016|kilise
124024470|Kalkosi Kilisesi|Şenkaya İlçesi|Erzurum|40.6088|42.3425|kilise
124024474|Pancureti Kilisesi|Şenkaya İlçesi|Erzurum|40.7769|42.3040|kilise
124024477|Tortum Kalesi Kilisesi|Tortum ilçesi|Erzurum|40.3406|41.4699|kilise
124024483|Ahiza Piskoposluk Kilisesi||Artvin|41.1433|42.0091|kilise
124024490|Vaiziye Medresesi Çarşısı||Bursa|40.1840|29.0612|cami
124024492|Ahiza Kilisesi||Artvin|41.1403|41.9975|kilise
124024502|Meria Kilisesi||Artvin|41.2989|42.4481|kilise
124024509|Dabaketili Kilisesi||Artvin|41.2893|42.3677|kilise
124024571|Okami Kilisesi||Ardahan|40.8756|42.6288|kilise
124024573|Muzareti Kilisesi||Ardahan|40.8013|42.5666|kilise
124055215|Sihçeki Kilisesi|Oltu|Erzurum|40.6155|42.0161|kilise
124130782|Çamhusi Kilisesi|Şenkaya İlçesi|Erzurum|40.7430|42.3892|kilise
124363545|Tzepta Kalesi Kilisesi||Artvin|41.2925|42.1906|kilise
124370544|Bazgireti Kilisesi||Artvin|41.3707|42.1168|kilise
124370589|Tzepta Kalesi||Artvin|41.2925|42.1906|kale
124370639|Şavşat Ahaldaba Kilisesi||Artvin|41.3023|42.3171|kilise
124370653|Cvarebi Kilisesi||Artvin|41.3514|42.3388|kilise
124611322|Svirevani Kilisesi||Artvin|41.3657|42.2850|kilise
124611402|Uri Kalesi||Ardahan|41.1606|42.8817|kale
124611440|Uri Kilisesi||Ardahan|41.1615|42.8731|kilise
124611506|Çala Kilisesi|Uzundere|Erzurum|40.5604|41.5489|kilise
124621684|Hozabiri Kilisesi||Artvin|41.2546|42.1557|kilise
124728094|Dasamobi Kilisesi||Artvin|41.3260|42.2356|kilise
124740341|Sakire Kilisesi||Ardahan|41.4878|42.7996|kilise
125152283|Atatürk Parkı||Adana|36.9969|35.3232|agac
125221255|Skarebi Kilisesi||Ardahan|41.1606|43.0390|kilise
125221589|Mgeltsihe Kilisesi||Ardahan|41.2637|43.1331|kilise
125221686|Kagari Kilisesi||Ardahan|41.0909|43.3442|kilise
125222203|Karapi Kilisesi|İspir|Erzurum|40.5468|41.0440|kilise
125222930|Kvartshana Kalesi||Artvin|41.2352|41.8061|kale
125458423|Gurcani Kilisesi||Artvin|41.0825|41.8855|kilise
125474769|Heosmani Kilisesi||Ardahan|41.5063|42.8040|kilise
125548511|Oşkisori Kilisesi|Uzundere|Erzurum|40.5421|41.6231|kilise
125564238|Mollakent Medresesi||Muş|38.9527|42.0693|cami
125748018|Abrnesi Kilisesi|Tortum ilçesi|Erzurum|40.4540|41.5126|kilise
125748215|Arseniseuli Kilisesi||Artvin|40.8142|41.4572|kilise
21527391|Zile Kalesi|Zile|Tokat|40.3041|35.8900|kale
25472309|Asar Kalesi|Yenice|Çanakkale|39.8972|27.2176|kale
116266062|Karagöl||Artvin|41.2248|41.6088|su
118133746|Seddülbahir Kalesi|Eceabat ilçesi|Çanakkale|40.0420|26.1879|kale
118869725|Andaval Kilisesi||Niğde|38.0187|34.7409|kilise
118929248|Horhor Medresesi||Van|38.5024|43.3343|cami
118929636|Suagara Kalesi|Ardanuç İlçesi|Artvin|41.1602|41.9915|kale
118929638|Cuğo Kalesi||Artvin|41.1614|42.0314|kale
118929715|Eruşeti Kilisesi||Ardahan|41.2565|42.9645|kilise
118929735|Samtskaro Kilisesi||Artvin|41.1803|42.1816|kilise
118929922|Mağlisa||Ardahan|41.2100|43.0020|kule
118929959|Agaraki Manastırı|Şenkaya İlçesi|Erzurum|40.6230|42.3583|kilise
118946373|Artanuci Kilisesi|Ardanuç İlçesi|Artvin|41.1293|42.0577|kilise
118946561|Mahperi Hatun Kervansarayı||Tokat|40.2815|36.2909|carsi
118946810|Sinkoti Kilisesi||Artvin|41.2949|42.2599|kilise
118947330|Azize Nino Kilisesi||Nevşehir|38.6201|34.8620|kilise
118947583|Akbaş Hanı||Konya|38.0469|32.9384|carsi
118947587|Derinkuyu Cumhuriyet Camii|Derinkuyu ilçesi|Nevşehir|38.3763|34.7347|kilise
118955873|Mere Kalesi||Ardahan|41.4961|42.7176|kale
118956219|Kvamçereti Kalesi|Murgul ilçesi|Artvin|41.3051|41.5826|kale
118957354|Arila Kalesi||Ardahan|41.4633|42.8677|kale
118957766|Taşhan||Samsun|41.1442|35.4558|carsi
118957804|Osmancık Kandiber Kalesi||Çorum|40.9729|34.8021|kale
118958256|Pertusi Kilisesi|Şenkaya İlçesi|Erzurum|40.5502|42.2246|kilise
118958347|Merenisi Kilisesi|Şenkaya İlçesi|Erzurum|40.6036|42.2383|kilise
6039452|Karareis Barajı|Karaburun|İzmir|38.4997|26.4422|baraj
6044027|Divlit Yanardağı||Manisa|38.6204|28.4308|dag
56438577|Şefik Bursalı Müze Evi|Altındağ|Ankara|39.8842|32.8532|muze
61076390|Koyunbaba Barajı||Çankırı|40.3387|33.3056|baraj
85970210|Esbeki Kalesi||Artvin|40.7226|41.7981|kale
85972441|Pammegiston Taksiarhon Kilisesi||Kütahya|39.4228|29.9696|kilise
87719491|Ali Paşa Medresesi|Sur|Diyarbakır|37.9058|40.2302|cami
20473700|Bandırma Vapuru ve Millî Mücadele Parkı Açık Hava Müzesi|Canik|Samsun|41.2735|36.3675|muze
119361854|Gunatle Manastırı||Artvin|41.2449|42.2987|kilise
119442910|Aya Nikola Kilisesi|Ünye|Ordu|41.1463|37.2807|kilise
119572901|Ampuri Kilisesi||Ardahan|41.2865|43.1665|kilise
119583816|Meredisi Kilisesi||Ardahan|41.0514|43.1313|kilise
119610305|Kotasi Kilisesi||Ardahan|41.3057|43.1152|kilise
119651327|Vaşlobi Kilisesi||Ardahan|41.2710|43.1598|kilise
119651939|Çamardo Kilisesi||Ardahan|41.2787|43.1521|kilise
119723148|Tataleti Kilisesi||Ardahan|41.3328|43.1190|kilise
119820617|Samtzubi Kilisesi||Ardahan|41.2974|43.1371|kilise
119843983|Hunamisi Kilisesi||Ardahan|41.4759|42.6796|kilise
119844004|Hunamisi Kalesi||Ardahan|41.4759|42.6796|kale
119974867|Tzurtzkabi Kilisesi||Ardahan|41.4319|42.6625|kilise
119975521|Parnaki Kalesi||Erzurum|40.6842|42.1557|kale
120096128|Muriana Kilisesi||Ardahan|41.0360|42.3850|kilise
120096687|Cocorta Kilisesi||Ardahan|41.2198|43.0948|kilise
120117136|Orbuha Kalesi||Ardahan|41.2674|42.7440|kale
120123026|Cuğo Kilisesi||Artvin|41.1593|42.0322|kilise
120123072|Suagara Kilisesi||Artvin|41.1674|42.0058|kilise
120123095|Gasadinari Manastırı||Artvin|41.2516|42.5094|kilise
120123114|Tsihisdziri Kilisesi||Artvin|41.2983|42.3687|kilise
120123137|Mamanelisi Kalesi||Artvin|41.2152|42.3914|kale
120134633|Tsihia Kilisesi||Artvin|41.3566|42.4336|kilise
120177824|Tagureti Kilisesi||Ardahan|41.0301|42.3569|kilise
120178599|Şindoba Kilisesi||Artvin|41.2617|42.2867|kilise
120187170|Urumi Kilisesi||Artvin|41.0649|42.3519|kilise
120322246|Korideti Kilisesi||Artvin|41.2963|41.6013|kilise
120323368|Bagini Kilisesi||Artvin|41.3146|41.8739|kilise
120325043|Thilazori Kalesi|Borçka ilçesi|Artvin|41.2977|41.7187|kale
120406803|Sabauri Kilisesi|Borçka ilçesi|Artvin|41.4506|41.7178|kilise
120407312|Monasteri Kilisesi||Artvin|41.4217|41.6557|kilise
120671611|Akria Kilisesi||Artvin|41.4820|41.9802|kilise
120671631|Hertvisi Manastırı||Artvin|41.4875|41.9094|kilise
120847161|Ahoti Kilisesi||Artvin|40.8837|41.6580|kilise
120860217|Utavi Kalesi||Artvin|40.9448|41.5012|kale
120861484|Tzoibari Kalesi||Artvin|40.9639|41.5669|kale
120861636|İtlieti Kalesi||Artvin|41.1623|41.7396|kale
121544253|Kargluhi Kilisesi|Şenkaya İlçesi|Erzurum|40.6321|42.2918|kilise
121544364|Küçük Kargluhi Kilisesi|Şenkaya İlçesi|Erzurum|40.6417|42.2921|kilise
121544539|Yukarı Samtzkaro Kilisesi||Artvin|41.2007|42.1849|kilise
121544947|Karsnia Kilisesi||Artvin|41.1788|42.2275|kilise
121545073|Leksori Kilisesi|Şenkaya İlçesi|Erzurum|40.6180|42.3263|kilise
121545626|Küçük Vank Kilisesi|Şenkaya İlçesi|Erzurum|40.5442|42.3062|kilise
121545936|Sananesi Kilisesi|Oltu|Erzurum|40.4288|41.7449|kilise
121546087|Bardisi Kilisesi|Şenkaya İlçesi|Erzurum|40.4275|42.3448|kilise
121598427|Oltisi Kilisesi||Erzurum|40.5434|41.9934|kilise
122730483|Kardzveli Kilisesi||Artvin|41.1829|41.8326|kilise
122818981|Heviskari Kalesi||Artvin|41.0035|41.7010|kale
122819123|Petobani Kilisesi||Ardahan|41.5676|42.7612|kilise
122949410|Gelaşeni Kilisesi||Artvin|41.0400|42.2032|kilise
122975892|Ahalşeni Kilisesi||Ardahan|41.2887|42.9534|kilise
123087494|Lisgavi Kalesi||Erzurum|40.3249|41.5902|kale
123087612|Sohtoroti Kilisesi|Tortum ilçesi|Erzurum|40.3773|41.4268|kilise
123101966|Parehi Kalesi||Artvin|41.4268|42.2355|kale
123120308|Mglinavi Kilisesi||Ardahan|41.2059|42.8350|kilise
123155887|Ğvime Kilisesi||Ardahan|41.5696|42.7806|kilise
123168758|Bebereki Kilisesi||Artvin|41.1401|42.5226|kilise
123183718|Çihireti Kilisesi||Ardahan|41.2767|42.8598|kilise
123223769|Tanzot Kilisesi||Artvin|41.0432|42.0944|kilise
123244871|Şagora Kilisesi||Artvin|41.1104|41.9541|kilise
123244977|Longothevi Kilisesi||Artvin|41.0706|42.1728|kilise
123314004|Heva Kilisesi||Ardahan|40.9138|42.6309|kilise
123358184|Tzkarostavi Köyü Kilisesi||Ardahan|41.2400|43.1649|kilise
123413033|İrsa Kilisesi||Artvin|41.2741|41.7895|kilise
123413230|Erkinis Kilisesi||Erzurum|40.8768|41.8021|kilise
123413300|Aşağı Hers Kilisesi||Erzurum|40.9212|41.8119|kilise
123413315|Maskuri Kilisesi|Tortum ilçesi|Erzurum|40.4279|41.3896|kilise
123413435|Mukeri Kilisesi||Artvin|41.0920|42.0580|kilise
123413596|Kisha Kilisesi|Tortum ilçesi|Erzurum|40.4312|41.4233|kilise
123413623|Kishakapı Kilisesi|Tortum ilçesi|Erzurum|40.4378|41.4824|kilise
123422078|Çarnesi Kilisesi|Tortum ilçesi|Erzurum|40.4195|41.3621|kilise
123479543|Hoşvan Kilisesi|Olur|Erzurum|40.7951|42.1270|kilise
123479561|Hoşureti Kilisesi||Ardahan|41.1859|42.9455|kilise
123491312|Tetrtsihe Kilisesi||Ardahan|41.0788|43.2852|kilise
123535897|Uğurtaşı Dörtkilise Kilisesi||Ardahan|40.9339|42.4706|kilise
123536057|Dörtkilise Çifte Kilisesi||Ardahan|40.9325|42.4632|kilise
120322895|Murgul Kalesi|Murgul ilçesi|Artvin|41.2664|41.5581|kale
120484135|Kintshureti Kilisesi|Borçka ilçesi|Artvin|41.4252|41.7166|kilise
122674768|Odeki Kilisesi|Tortum ilçesi|Erzurum|40.5041|41.3582|kilise
122677573|Odeki Kale Kilisesi|Tortum ilçesi|Erzurum|40.4902|41.3671|kilise
126472932|Çamönü Barajı|Akhisar|Manisa|38.9498|27.9059|baraj
126489830|Petrisi Kalesi||Ardahan|41.2412|43.0627|kule
126489861|Sveti Kalesi||Artvin|41.3219|42.3680|kale
126959441|Mecidiye Kalesi||Çanakkale|40.1635|26.4044|kale
129503757|Turkaşeni Kiliseleri||Ardahan|40.9678|42.5847|kilise
129900008|Mindieti Kalesi|Borçka ilçesi|Artvin|41.4912|41.9111|kale
129909663|Taoskari Kilisesi|Olur|Erzurum|40.8173|41.9432|kilise
129915233|Tahtakrani Kilisesi||Ardahan|40.8909|42.5990|kilise
129917446|Taoskari Kalesi||Erzurum|40.7859|41.9474|kale
130391147|Anadolu Oyuncak Müzesi|Kepez|Antalya|36.9128|30.6769|muze
130525279|Begrahatuni Kilisesi||Ardahan|41.1226|42.9544|kilise
130640553|Nif Kalesi|Kemalpaşa|İzmir|38.4233|27.4143|kale
131290103|Mindaşeni Kilisesi||Ardahan|41.1021|42.7254|kilise
131539204|Meryem Ana Kilisesi||Nevşehir|38.6143|34.7141|kilise
131741415|Ak Medrese||Niğde|37.9665|34.6749|cami
131765309|Kvabistsihe|Ardahan|Ardahan|41.1484|42.7900|kale
131903356|Duduna Kilisesi||Ardahan|41.1510|42.8392|kilise
132134367|Çınarlı Camii|Ayvalık|Balıkesir|39.3179|26.6955|kilise
132134466|Arnavutköy Boğazköy Camii|Arnavutköy|İstanbul|41.1807|28.7722|kilise
132134490|Selimpaşa Tarihi Eski Camii||İstanbul|41.0538|28.3666|kilise
132134579|Kıyıköy Camii|Vize|Kırklareli|41.6337|28.0948|kilise
132752839|Rahva Kervansarayı||Bitlis|38.4908|42.1932|carsi
132752964|Raziye Sultan Hanı|Kadınhanı|Konya|38.2402|32.2100|carsi
132752971|Döğer Kervansarayı||Afyonkarahisar|39.1276|30.3919|carsi
133467960|Burgazada İskelesi|Adalar|İstanbul|40.8811|29.0706|vapur
134433346|Kamilet Vadisi|Arhavi ilçesi|Artvin|41.2526|41.3554|dag
136486618|İdeli Kilisesi|Oltu|Erzurum|40.5445|41.8389|kilise
136530122|Pankisi Kilisesi||Ardahan|41.0763|42.8529|kilise
137732125|Sarıca Kilise||Nevşehir|38.6096|34.8963|kilise
139419155|Seyitler Köyü Kilisesi||Artvin|41.2007|41.8437|kilise
139429253|Ğvinia Kilisesi||Ardahan|41.4984|42.6838|kilise
139431711|Öjeni Kilisesi||Ardahan|41.1761|42.7004|kilise
5423531|Eşmekaya Barajı||Aksaray|38.3034|33.4350|baraj
6006575|Dalyan Gölü||Bursa|40.3854|28.4831|su
6008681|Kestel Gölü||Burdur|37.4056|30.4743|su
6035403|Simav Gölü||Manisa|39.1556|28.9090|su
6067162|Kâmil Abduş Gölü||İstanbul|40.8305|29.2870|su
20472105|Melen Barajı ve Hidroelektrik Santrali||Düzce|41.0044|30.9641|baraj
20473685|Gökçebel Barajı||Gümüşhane|40.6450|38.8790|baraj
61077756|Eşen 2 Barajı ve Hidroelektrik Santrali||Muğla|36.7680|29.4017|baraj
97229781|Afşar Barajı||Konya|36.9241|32.5595|baraj
97232518|Turnaçayırı Barajı||Erzincan|39.8480|39.7231|baraj
106730213|Gölkay Park||Kocaeli|40.8070|29.9886|agac
118230581|Şeyh Yunus Emre Türbesi||Ordu|41.1194|37.2436|sutun
118378334|Batıpark||Samsun|41.3237|36.3207|agac
118946534|Kilise Tepe Rum Kilisesi||Ordu|41.1364|37.2892|kilise
118957572|Tigran Honents Kilisesi||Kars|40.5060|43.5787|kilise
124654403|Kızılçan Gölü||Sivas|39.8475|37.5598|su
125537781|Mşehi Kilisesi||Erzurum|40.7149|42.5098|kilise
5626584|Güneşli Barajı||Manisa|39.0547|28.3617|baraj
19611352|Gölköy Kalesi||Ordu|40.6908|37.5885|kale
20471148|Kadıköy Süryani Kilisesi|Kadıköy|İstanbul|40.9837|29.0255|kilise
112829677|Acı Çeşme|Altındağ|Ankara|39.9366|32.8604|cesme
116208226|Kemer Aynalı Çeşme|Fatih|İstanbul|41.0168|28.9589|cesme
118180639|Çeşka Kalesi Yer Altı Şehri||Yozgat|39.8664|34.8403|sutun
118188018|Bahçeliler Hanı||İzmir|38.4222|27.1321|carsi
118928462|Vedat Dalokay Parkı|Yenimahalle|Ankara|39.9625|32.7342|agac
118946504|Kazancılar Mescidi||Tokat|40.3156|36.5476|cami
106151918|Çatal Çeşme|Kadıköy|İstanbul|40.9564|29.0863|cesme
108916671|Küçükçekmece Köprüsü Çeşmesi|Küçükçekmece|İstanbul|40.9901|28.7701|cesme
109251104|Mecidiye Çeşmesi|Altındağ|Ankara|39.9442|32.8555|cesme
131403417|Kurtdere Köprüsü||Edirne|41.5384|26.8446|sutun
131406207|Abdal Tahıl Deposu||Bursa|40.1866|29.0678|sahne
131727527|Doğramacı Mehmed Ağa Çeşmesi|Fatih|İstanbul|41.0197|28.9450|cesme
131901869|Çanakkale Hisarı||Çanakkale|40.1187|26.5293|kale
131901947|Mesudiye Kalesi||Ordu|40.4960|37.7456|kale
131901984|Turhal Kalesi||Tokat|40.3884|36.0925|kale
131902110|Of Kalesi||Trabzon|40.9350|40.2459|kale
131902334|Kite Kalesi||Bursa|40.1988|28.8783|kale
131902350|Çaykara Kalesi||Trabzon|40.7450|40.2565|kale
131902412|Kilye Kalesi|Eceabat ilçesi|Çanakkale|40.2008|26.3570|kale
132134411|Üçler Mescidi|Fatih|İstanbul|41.0055|28.9743|cami
132134443|Cankurtaran Camii|Fatih|İstanbul|41.0049|28.9808|sutun
132134495|Değirmenköy Eski Cami||İstanbul|41.1307|28.0293|sutun
132134506|Aynül Hayat Hatun Mescidi|Fatih|İstanbul|41.0042|28.9680|cami
132134511|Hatice Usta Camii|Fatih|İstanbul|41.0101|28.9622|cami
133259766|Atça Çomaklı Ovası Şehitliği ve Şehitler Abidesi||Aydın|37.8710|28.2344|anit
135004653|Fan Fan Hasan Efendi Çeşmesi||Edirne|41.6804|26.5666|cesme
135004654|Lüleli Çeşme||Edirne|41.6657|26.5647|cesme
136462676|Özlüce Kilisesi||Bursa|40.2381|28.9076|sahne
137767184|Sincan Hayvanat Bahçesi|Sincan|Ankara|39.9741|32.5874|agac
138827747|Matbah-ı Âmire Çeşmesi||Edirne|41.6900|26.5545|cesme
138847644|Rıfat Ağa Çeşmesi||Edirne|41.6655|26.5613|cesme
139425037|Çukurpınar Çeşmesi||Kırklareli|41.8359|27.4682|cesme
139425323|Aslıhan Çeşmesi|Uzunköprü ilçesi|Edirne|41.4119|26.7944|cesme
139431726|Kineposi Manastırı|Oltu|Erzurum|40.7013|41.8717|kilise
118956205|Haşim İşcan Kültür Merkezi||Antalya|36.9002|30.7029|sahne
119443098|Canfeda Kethüda Hâtun Çeşmesi|İzmit|Kocaeli|40.7687|29.9194|cesme
123413651|Kartsha Harabeleri|Tortum ilçesi|Erzurum|40.3701|41.3530|sutun
123479480|Lelusi Manastırı||Kars|40.9656|43.2847|kilise
126901776|Sinanlı Çeşmesi|Babaeski|Kırklareli|41.3466|27.1491|cesme
126910610|Meydan Çeşmesi|Pınarhisar ilçesi|Kırklareli|41.7359|27.6376|cesme
126912716|İkiz Çeşme|Pınarhisar ilçesi|Kırklareli|41.7362|27.6391|cesme
126947094|Tek Kemerli Çeşme|Vize|Kırklareli|41.6519|27.7136|cesme
118946857|Seyyid Paşa Çeşmesi|Kadıköy|İstanbul|40.9704|29.0840|cesme
118957761|Hacı Turhan Mescidi||Tokat|40.3152|36.5460|cami
118957837|Hüseyin Bey Çeşmesi||Samsun|41.5683|35.9088|cesme
119767371|Galib Paşa Camii Çeşmesi|Kadıköy|İstanbul|40.9660|29.0698|cesme
119974998|Avçala Kalesi||Erzurum|40.6791|42.1555|kale
120299711|Sofalı Çeşme|Mudanya|Bursa|40.3924|28.7961|cesme
120492024|Şubani Kalesi||Artvin|41.4431|41.7115|kale
126726985|Çarşı Çeşmesi|Mudanya|Bursa|40.3920|28.7960|cesme
130725611|Geçkinli Köyü Çeşmesi||Edirne|41.7298|26.8474|cesme
6012842|Aziziye Tabyası|Palandöken|Erzurum|39.9138|41.3091|kale
6021244|Cumalıkızık Etnografya Müzesi|Yıldırım|Bursa|40.1751|29.1719|muze
20470812|Atatürk Kongre Kültür Merkezi|Osmangazi|Bursa|40.1998|29.0502|sahne
20472214|Merinos Parkı|Osmangazi|Bursa|40.1989|29.0531|agac
6001881|Bayıldım Kasrı|Beyoğlu|İstanbul|41.0381|28.9935|saray
126960680|Üç Kemerli Çeşme|Vize|Kırklareli|41.6499|27.7145|cesme
126960772|Sofular Çeşmesi|Vize|Kırklareli|41.6419|27.7172|cesme
127598743|Bursa Millet Bahçesi||Bursa|40.1922|29.0492|agac
130683891|Nalbantlar Çeşmesi||Niğde|37.9652|34.6768|cesme
130683958|Evrencik Köyiçi Çeşmesi|Vize|Kırklareli|41.6485|27.7144|cesme
130725526|Cavidan Hanım Çeşmesi||Edirne|41.6885|26.5415|cesme
130725528|II. Selim Çeşmesi||Edirne|41.6739|26.5633|cesme
130725531|Tirit Baba Çeşmesi||Edirne|41.6835|26.5650|cesme
130725538|Atlar Çeşmesi||Edirne|41.6769|26.5680|cesme
130725541|Çanaklı Çeşme||Edirne|41.6830|26.5610|cesme
130725542|Nimet Hanım Çeşmesi||Edirne|41.6796|26.5648|cesme
130725548|İbrahim Çeşme||Edirne|41.6776|26.5331|cesme
130725550|Sultan Süleyman Çeşmesi||Edirne|41.6816|26.5654|cesme
130725551|İsmail Ağa Çeşmesi||Edirne|41.6783|26.5453|cesme
130725558|Muhammed İbn-i Ahmet Çelebi Çeşmesi||Edirne|41.6825|26.5539|cesme
130725560|Mahmut Baba Çeşmesi||Edirne|41.2697|26.6840|cesme
130725567|Meşalecibaşı Çeşmesi||Edirne|41.6721|26.5502|cesme
130725569|Hacı Mehmet Ağa Çeşmesi||Edirne|41.6762|26.5443|cesme
130725573|Hacılar Ezanı Çeşmesi||Edirne|41.6601|26.5817|cesme
130725574|Selvili Hadım Ağa Çeşmesi||Edirne|41.6342|26.6135|cesme
130725576|Damat Sokağı Çeşmesi||Edirne|41.6663|26.5599|cesme
130725577|Dibek Çeşmesi||Edirne|41.6891|26.5441|cesme
130725578|Gülbahar Hatun Çeşmesi||Edirne|41.6816|26.5612|cesme
130725580|Hacer Hanım Çeşmesi||Edirne|41.6802|26.5638|cesme
130725581|Hasan Efendi Çeşmesi||Edirne|41.6787|26.5498|cesme
130725582|Küpeli Minare Çeşmesi||Edirne|41.6781|26.5506|cesme
130725583|Ortabayır Çeşmesi||Edirne|41.6802|26.5645|cesme
130725585|Saksağan Çeşme||Edirne|41.6666|26.5611|cesme
130725591|Ulu Çeşme||Edirne|41.3686|26.6496|cesme
130725592|Bayramlı Çeşmesi||Edirne|41.3094|26.8223|cesme
130725593|Yusuf Hoca Çeşmesi||Edirne|41.6794|26.5568|cesme
130725596|Kadı Asker Maarif Efendi Çeşmesi||Edirne|41.6744|26.5569|cesme
130725598|Rüstem Baba Çeşmesi||Edirne|40.6279|26.4972|cesme
130725599|Telli Çeşme||Edirne|41.2686|26.6854|cesme
130725600|Üçüncü Çeşme||Edirne|41.2680|26.6836|cesme
130725601|Dördüncü Çeşme||Edirne|41.2670|26.6861|cesme
130725602|İkinci Çeşme||Edirne|41.2644|26.6865|cesme
130725603|Habib Hoca Meydan Çeşmesi||Edirne|41.2627|26.6839|cesme
130725604|İsmail Ağa Çeşmesi||Edirne|41.2628|26.6842|cesme
130725605|Mehmet Ağa Çeşmesi||Edirne|41.2657|26.6811|cesme
130725606|Hacı İbrahim Ağa Çeşmesi||Edirne|41.2660|26.6848|cesme
130725608|Köseç Balaban Çeşmesi||Edirne|41.6733|26.5619|cesme
130725609|Sülüklü Çeşme||Edirne|41.6690|26.5793|cesme
130725615|Çömlekakpınar Meydan Çeşmeleri||Edirne|41.8374|26.6449|cesme
130725616|Uzgaç Çeşmesi||Edirne|41.7866|26.4399|cesme
130725617|Şerbettar Köyü Çeşmesi||Edirne|41.4605|26.7602|cesme
130725619|Büyükdöllük Köyü Çeşmesi||Edirne|41.7548|26.5842|cesme
130725620|Soğuk Çeşme||Edirne|41.6837|26.5566|cesme
130725621|Karanfiloğlu Duvar Çeşmesi||Edirne|41.6805|26.5548|cesme
130725622|Kutluca Çeşmesi||Edirne|41.6698|26.5563|cesme
130725623|İbrahim Paşa Çeşmesi||Edirne|41.6757|26.5693|cesme
130725624|Afife Hatun Çeşmesi||Edirne|41.6720|26.5689|cesme
130725626|Abdülaziz Çeşmesi||Edirne|41.6856|26.5041|cesme
130725627|Asker Çeşmesi||Edirne|41.6744|26.5795|cesme
130725628|Valide Sultan Çeşmesi||Edirne|41.7093|26.5642|cesme
6028430|Hasanağa Bahçesi|Buca|İzmir|38.3828|27.1794|agac
6032665|Hatay Kalesi||Hatay|36.2043|36.1818|kale
6070391|Sadri Alışık Kültür Merkezi||İstanbul|41.0317|28.9820|sahne
97387392|İmera Manastırı||Gümüşhane|40.5354|39.5868|kilise
98767771|Uzundere Rekreasyon Alanı|Karabağlar|İzmir|38.3575|27.0947|agac
20476811|Çiğiltepe Şehitliği||Afyonkarahisar|38.6894|30.2621|anit
21523973|Aladereçam Barajı||Gümüşhane|40.6384|38.7999|baraj
21526197|Hamidiye Saatli Çeşmesi||Diyarbakır|37.9171|40.2412|cesme
21526198|Hamidiye Saatli Çeşmesi||Yozgat|39.8218|34.8059|cesme
31189542|Şuhut Şehitliği|Şuhut|Afyonkarahisar|38.5352|30.5486|anit
31189561|Büyük Taarruz Şehitliği||Afyonkarahisar|38.7909|30.3858|anit
31190761|Homeros Vadisi|Bornova|İzmir|38.5094|27.2314|agac
33120165|Bandırma Santral Kültür Merkezi||Balıkesir|40.3525|27.9746|sahne
61076529|Bala Hanı|Altındağ|Ankara|39.9363|32.8636|carsi
61076537|Yıldız Han|Altındağ|Ankara|39.9372|32.8645|carsi
112845234|Fenerbahçe Çeşmeleri||İstanbul|40.9693|29.0365|cesme
126472969|Anaksagoras Heykeli||İzmir|38.3228|26.7671|anit
130645188|ENKA Sanat||İstanbul|41.1121|29.0368|sahne
19611224|Fatih Reşat Nuri Sahnesi|Fatih|İstanbul|41.0159|28.9562|sahne
19611314|Gaziosmanpaşa Sahnesi||İstanbul|41.0576|28.9160|sahne
97207342|Berta Köprüsü||Artvin|41.1660|41.9714|kopru
131402666|Mercanköy A Köprüsü||Edirne|40.7591|26.6023|kopru
131402687|Sinanköy Köprüsü||Rize|41.1046|41.0925|kopru
131402688|Tunca Köyü Köprüsü – 2||Rize|41.1225|41.1236|kopru
131402689|Zendi Köprüsü||Rize|41.1294|41.1422|kopru
131402694|Goboş Köprüsü||Rize|41.0072|40.9898|kopru
131402701|Güroluk Köprüsü 1||Rize|41.0199|41.0590|kopru
131402703|Boğaziçi Köyü Köprüsü||Rize|41.0571|40.9589|kopru
131402725|Ortaköy Piç Köprüsü||Rize|41.0427|40.9014|kopru
131402728|Ortayol Kocataş Köprüsü||Rize|41.0926|40.9177|kopru
131402730|Akbucak Köyü Köprüsü||Rize|41.0958|40.9380|kopru
97207135|Aralık Köprüsü||Artvin|41.3988|41.7325|kopru
131402732|Derinsu Köyü Köprüsü||Rize|41.0951|40.8742|kopru
131402733|Tütüncüler Köyü Köprüsü||Rize|41.1228|40.8869|kopru
131402740|Madenli Köprüsü||Rize|41.0324|40.7772|kopru
131402741|Uzundere Köprüsü||Rize|40.9089|40.7972|kopru
131402743|Gürgen Köprüsü Güneysu||Rize|40.9521|40.6586|kopru
131402746|Muradiye Kömürcüler Köprüsü||Rize|40.9453|40.5353|kopru
131402754|Çağlayan Köyü Köprüsü|Kalkandere|Rize|40.9266|40.4639|kopru
131402755|Dağdibi Köprüsü Kalkandere|Kalkandere|Rize|40.9198|40.4521|kopru
131402757|Vancel Köprüsü||Rize|40.8190|40.4748|kopru
131402776|Yoldere Köyü Köprüsü|Hopa|Artvin|41.3988|41.4748|kopru
131402843|Çanlı Köprüsü||Uşak|38.6364|29.4528|kopru
131403164|Yıldırım Köprüsü||Edirne|41.6772|26.5348|kopru
131403238|Halı Pazarı Köprüsü||Uşak|38.6798|29.4067|kopru
131403304|Kazan Köprüsü||Edirne|41.6861|26.4756|kopru
131403316|Servetiye Taş Köprü|Başiskele İlçesi|Kocaeli|40.6426|29.9417|kopru
131403334|Taşgeçit Köprüsü|Araklı|Trabzon|40.6977|39.8930|kopru
131403359|Yıkık Dere Köprüsü||Edirne|41.3002|26.7322|kopru
131403360|Nafia Köprüsü||Edirne|41.3392|26.6326|kopru
131403408|İzzetiye Köprüsü||Edirne|40.8095|26.6467|kopru
131403409|Mercan Köprüsü B||Edirne|40.7686|26.6013|kopru
131403413|Gelin Hanım Köprüsü||Edirne|41.7219|26.7474|kopru
131403414|Uzgaç Kocayapılı Köprüsü||Edirne|41.8130|26.4290|kopru
131403415|Nalbur Köprüsü||Edirne|41.5749|26.7841|kopru
131403416|Işıklı Köprüsü||Edirne|40.7166|26.3115|kopru
131403418|Öksüzdere Köprüsü||Edirne|41.7490|26.5319|kopru
131403419|Sarıkız Köprüsü||Edirne|40.8373|26.6310|kopru
131403420|Elçili Köprüsü||Edirne|41.4556|26.6177|kopru
131403421|Altıntaş Köprüsü||Edirne|41.0118|26.7067|kopru
131403423|Kemalköy Köprüsü||Edirne|41.7351|26.4038|kopru
132735359|Kanatlı Köprü||Edirne|41.6716|26.5613|kopru
132735400|Roma Köprüsü||Edirne|40.7712|26.6542|kopru
132735406|Taş Köprü||Edirne|41.2976|26.6086|kopru
132735427|Taş Köprü||Edirne|41.6822|26.5655|kopru
132735480|Köprü|Esenyurt|İstanbul|41.0801|28.6455|kopru
132735499|Maçka Köprüsü||Trabzon|40.8113|39.6126|kopru
132735500|Tonik Köprüsü|Kalkandere|Rize|40.9315|40.4509|kopru
132735501|Yalıköy Köprüsü||Rize|41.0191|40.3809|kopru
132735502|Yapraklar Köprüsü||Rize|40.9950|40.3726|kopru
132735504|Tar Deresi Köprüsü||Rize|40.9970|41.0593|kopru
132735505|Vaniti Köprüsü||Artvin|41.3679|41.6436|kopru
132735508|Çilar Köprüsü||Rize|40.8188|40.4749|kopru
132735509|Çaybaşı Köprüsü||Rize|40.9211|40.5484|kopru
132735523|Karaköprü||Diyarbakır|38.0670|40.1415|kopru
132735641|Kalkandere Köprüsü|Kalkandere|Rize|40.9282|40.4412|kopru
132735642|Köşklü Değirmen Köprüsü||Rize|40.9965|40.3633|kopru
132735650|Nehri Köprüsü||Van|37.2673|44.5164|kopru
139422165|Kocaali Köprüsü|Enez|Edirne|40.6659|26.3469|kopru
139425363|Üç Şehitler Köprüsü|Lalapaşa ilçesi|Edirne|41.8369|26.7330|kopru
139428056|Şükrüpaşa Köprüsü||Edirne|41.6692|26.5839|kopru
139428913|Yenice Köyü Tarihi Ahşap Köprüsü|Dernekpazarı ilçesi|Trabzon|40.7864|40.2080|kopru
139429181|Cevizlik Köprüsü|Keşan ilçesi|Edirne|40.8621|26.6102|kopru
6008190|Adana Bedesteni|Seyhan|Adana|36.9845|35.3270|carsi
109119944|Çobançeşme Köprüsü|Bahçelievler|İstanbul|40.9939|28.8199|kopru
113464224|Derevenk Viyadüğü|Talas ilçesi|Kayseri|38.6858|35.5847|kopru
118955996|Direkli Mağarası||Kahramanmaraş|37.8631|36.6443|magara
119805754|Saçlı Emir Tekkesi|Beyoğlu|İstanbul|41.0366|28.9637|cami
121769311|Tokat Kasrı|Beykoz|İstanbul|41.1592|29.0928|saray
125934937|Çakı Bedesteni|Konak|İzmir|38.4231|27.1331|carsi
19611665|Kağıthane Sadabad Sahnesi|Kağıthane|İstanbul|41.0799|28.9717|sahne
21526998|Singeç Köprüsü||Tunceli|38.9129|39.2500|kopru
61076302|Çankırıkapı Köprüsü|Altındağ|Ankara|39.9452|32.8502|kopru
61076347|Aynalı Köprü|Altındağ|Ankara|39.9820|32.8914|kopru
61076444|Dörtgözlü Köprü||Rize|41.1315|40.9028|kopru
61076456|Yeşiltepe Kaptanpaşa Köprüsü||Rize|40.9671|40.7944|kopru
61076463|Diktaş Köprüsü|İkizdere|Rize|40.6408|40.5279|kopru
61076466|Dereköy Köprüsü||Rize|40.7269|40.5979|kopru
85967431|Abdullahhoca Köprüsü||Rize|41.0777|40.7822|kopru
85967465|Abu Yaylası Köprüsü||Rize|41.1017|41.2005|kopru
85967693|Akbucak Köprüsü||Rize|41.0840|40.9590|kopru
85968072|Aptioğlu Köprüsü||Rize|41.0476|40.9244|kopru
85968520|Badoğlu Köprüsü||Rize|41.0657|41.1158|kopru
85968733|Başkaya-Karemiş Köprüsü||Rize|41.0677|40.8932|kopru
85968741|Başköy Köprüsü||Rize|41.0860|40.8904|kopru
85969575|Davitoğlu Köprüsü||Rize|41.1118|41.0881|kopru
85969660|Derbent Köprüsü||Rize|41.2862|41.2445|kopru
85969666|Derecik Hanlar Köprüsü||Rize|40.9944|40.6914|kopru
85971051|Gürsu Köprüsü||Rize|41.1939|41.1965|kopru
85971777|Kamçitona Köprüsü||Rize|41.1313|41.1656|kopru
85971788|Kantarlı Köprüsü||Rize|40.9962|40.8810|kopru
85972101|Kemerköy Köprüsü||Rize|41.1219|40.7667|kopru
85972268|Kulaber Köprüsü||Rize|41.1154|41.0817|kopru
85972522|Kırmızı Sırt Köprüsü||Rize|41.0763|40.8855|kopru
85972625|Levent Köprüsü||Rize|41.0717|40.8869|kopru
85972866|Marvaya Köprüsü||Rize|41.0738|40.7377|kopru
85973712|Okumuş Köprüsü||Rize|41.1309|41.1771|kopru
85974809|Seslikaya Köprüsü||Rize|41.1484|41.0344|kopru
85975139|Suçatı 3 Köprüsü||Rize|41.0969|40.8943|kopru
85975617|Tunca Köprüsü||Rize|41.1230|41.1240|kopru
85975649|Tutinoğ Köprüsü||Rize|41.0812|40.8524|kopru
85976024|Uğrak Köprüsü||Rize|41.0785|40.9305|kopru
85976309|Yamaç-Etheni Köprüsü||Rize|41.0647|40.7595|kopru
85976350|Yanivat Köprüsü||Rize|41.1250|41.0935|kopru
85976366|Yanıkdağ Köprüsü||Rize|41.0880|40.7455|kopru
85976585|Yukarıdurak Köprüsü||Rize|41.0886|41.1008|kopru
85976781|Zisto Köprüsü||Rize|41.0627|41.1273|kopru
85976851|Çaneva Köprüsü||Rize|41.0403|40.9029|kopru
85977006|Çukurluhoca Köprüsü||Rize|40.9451|40.7727|kopru
85977010|Çumayida Köprüsü||Rize|41.1329|41.1645|kopru
85977403|İncesırt Köprüsü||Rize|41.0646|40.7733|kopru
85977652|Şendere-Tektaş Köprüsü||Rize|41.1165|40.8141|kopru
91773482|Halilviran Köprüsü||Diyarbakır|38.1039|40.2080|kopru
91773889|Ambar Çayı Köprüsü|Kocaköy|Diyarbakır|38.2648|40.4601|kopru
91788299|Kara Köprü|Çınar|Diyarbakır|37.8092|40.2731|kopru
91900257|Çüngüş Köprüsü||Diyarbakır|38.2125|39.2880|kopru
91901799|Sinek Köprüsü|Çermik|Diyarbakır|38.1734|39.4549|kopru
31188834|Mencilis Mağarası||Karabük|41.2748|32.6243|magara
85973988|Pileki Mağarası||Rize|40.9899|40.3750|magara
97220855|Damlataş Mağarası||Hatay|36.7267|36.2824|magara
97321172|Maraspoli Mağarası||Mersin|36.6453|32.9075|magara
97209322|Çal Mağarası|Düzköy|Trabzon|40.8650|39.3794|magara
97236748|Şahkulu Sultan Tekkesi|Kadıköy|İstanbul|40.9884|29.0752|cami
97237567|Birkleyn Mağaraları||Diyarbakır|38.5305|40.5466|magara
97387317|Toğumoğlu Köprüsü||Gümüşhane|40.4006|39.6382|kopru
109391685|Vijne Köprüsü||Adıyaman|37.8337|37.8326|kopru
109393165|Şebekdüzü Köprüsü||Rize|40.8227|40.9391|kopru
109393169|Yukarı Çamlıca Köprüsü||Rize|41.0534|40.9993|kopru
109393170|Çamlıhemşin Ham Köprüsü||Rize|41.0428|41.0070|kopru
115859687|Beğlevan Köprüsü||Artvin|41.4513|41.6441|kopru
116149511|Merzifon Bedesteni|Merzifon İlçesi|Amasya|40.8725|35.4645|carsi
117059094|Hacaloğlu Köprüsü||Rize|41.0196|41.0089|kopru
118133945|Şairler 2 Köprüsü||Rize|41.0667|40.7486|kopru
118176673|Derecik Köyü Merkez Köprüsü||Rize|41.0005|40.6844|kopru
118187984|Ambarlık Köprüsü||Rize|40.9174|40.5465|kopru
118929742|Banakna Köprüsü|Borçka ilçesi|Artvin|41.3416|41.7358|kopru
118929839|Dörtyol Çıhpır Köprüsü||Rize|40.9949|40.5517|kopru
118929842|Veliköy Köprüsü||Rize|41.0223|40.6175|kopru
118929844|Köprülü Köyü Köprüsü||Rize|40.9850|40.5180|kopru
118946305|Muradiye Memetoğlu Köprüsü||Rize|40.9387|40.5443|kopru
118946726|Şangul Köprüsü||Rize|41.1250|41.0679|kopru
118947343|Güneyce Köprüsü||Rize|40.8219|40.4765|kopru
118947352|Yukarışimşirli Keçman Köprüsü||Rize|41.0205|41.0675|kopru
118947353|Yukarışimşirli Regadin Köprüsü||Rize|41.0199|41.0639|kopru
118956594|Papes Demirkapı Köprüsü||Rize|40.7729|40.5641|kopru
118956626|Kesiktaş Köprüsü||Artvin|41.4544|41.6503|kopru
118956801|Büyük Agonya Köprüsü|Yenice|Çanakkale|39.8340|27.3314|kopru
118957321|Çanakçeşme Köprüsü||Rize|41.0078|40.3716|kopru
118957322|Denizgören Köprüsü||Rize|40.9696|40.3657|kopru
118957329|İslahiye Küçükdere Köprüsü||Rize|40.9831|40.6456|kopru
118957331|Şeytan Köprüsü|Kalkandere|Rize|40.9129|40.4535|kopru
118957332|Kayabaşı Köprüsü|Kalkandere|Rize|40.8635|40.4689|kopru
118957736|İltekin Gazi Köprüsü||Amasya|40.6182|35.8113|kopru
118957983|Tarihi Çarşamba Köprüsü||Samsun|41.1985|36.7245|kopru
119167322|Yeşilköy Köprüsü||Rize|40.9576|40.5992|kopru
122957758|Nazilli Büyük Menderes Köprüsü||Aydın|37.8759|28.3275|kopru
123193106|Harosman Mağaraları||Ardahan|41.1840|42.8924|magara
127699305|Akçay Köprüsü||Aydın|37.8072|28.3160|kopru
128426017|Akarca Köprüsü||Kırklareli|41.3352|26.9220|kopru
6001188|Mazul Kemeri|Esenler|İstanbul|41.0709|28.8512|sutun
6006716|Altınlı Köprü||Adıyaman|37.8302|37.6352|kopru
6016284|Geyve II. Beyazıt Köprüsü|Geyve|Sakarya|40.5350|30.2968|kopru
6022474|Talazan Köprüsü||Tokat|40.6205|36.8141|kopru
6025637|Beylerhan Köprüsü||Uşak|38.6952|29.1644|kopru
6050267|Oyun Atölyesi|Kadıköy|İstanbul|40.9863|29.0259|sahne
`;
export const known = rows.trim().split('\n').map((row) => {
  const [id, name, district, city, lat, lng, mark] = row.split('|');
  return { key: `wiki:${id}`, name, district: district || null, city, lat: +lat, lng: +lng, radius: RADIUS[mark], mark };
});
