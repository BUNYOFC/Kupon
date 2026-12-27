// Türkiye dışındaki bilinen yerler: Türkçe Vikipedi'de maddesi olan yapılar, müzeler, ören yerleri, doğal alanlar…
// Kaynak: Wikidata (CC0). En çok bilinenden aza sıralıdır. Satır: numara|ad|şehir|ülke kodu|enlem|boylam|damga simgesi
import { RADIUS } from './known.js';
const rows = `
513|Everest Dağı||NP|27.9881|86.9250|dag
5484|Hazar Denizi||TM|42.0000|50.5000|su
12501|Çin Seddi|Pekin|CN|40.4314|116.5644|kale
243|Eyfel Kulesi|Paris|FR|48.8583|2.2945|kule
7296|Kilimanjaro Dağı||TZ|-3.0667|37.3592|dag
9141|Tac Mahal|Agra|IN|27.1750|78.0419|anit
5513|Baykal Gölü|İrkutsk Oblastı|RU|53.3028|108.0047|su
4156|Dong Hoi Havalimanı|Quảng Bình|VN|17.5150|106.5906|ucak
19675|Louvre Müzesi|Paris|FR|48.8611|2.3358|muze
478595|Tan Son Nhat Uluslararası Havalimanı|Ho Chi Minh Kenti|VN|10.8188|106.6520|ucak
5505|Victoria Gölü||UG|-1.0000|33.0000|su
23883|Lut Gölü||PS|31.5207|35.4845|su
9202|Özgürlük Heykeli|New York|US|40.6892|-74.0444|anit
5511|Tanganika Gölü||CD|-6.1000|29.5000|su
10285|Kolezyum||IT|41.8903|12.4922|sutun
39231|Fuji Dağı|Shizuoka|JP|35.3606|138.7275|dag
35525|Beyaz Saray|Washington|US|38.8978|-77.0367|saray
12495|Burç Halife|Dubai|AE|25.1972|55.2742|kule
35883|Aral Gölü||UZ|45.0000|60.0000|su
5086|Berlin Duvarı|Doğu Berlin|DD|52.5044|13.4411|anit
43473|Angkor Vat|Siem Reap|KH|13.4125|103.8667|sutun
10288|Partenon|Atina|GR|37.9715|23.7266|sutun
39671|Stonehenge|Amesbury|GB|51.1789|-1.8261|sutun
524|Vezüv Yanardağı|Napoli|IT|40.8226|14.4292|dag
34221|Niagara Şelalesi|New York|US|43.0800|-79.0710|selale
12512|San Pietro Bazilikası|Vatikan|VA|41.9022|12.4534|kilise
35342|Titikaka Gölü||BO|-15.8250|-69.3250|su
40846|Tenerife|Santa Cruz de Tenerife İli|ES|28.2686|-16.6056|ada
7341|Auschwitz toplama kampı|Oświęcim|PL|50.0358|19.1783|anit
583|Mont Blanc|Courmayeur|FR|45.8328|6.8650|dag
23513|Phong Nha-Ke Bang Ulusal Parkı|Quảng Trị|VN|17.5333|106.1500|agac
37200|Keops Piramidi|Gize|EG|29.9792|31.1342|anit
26273|Sint Maarten||NL|18.0319|-63.0678|ada
9188|Empire State Binası|New York|US|40.7483|-73.9856|kule
2981|Notre Dame Katedrali|Paris|FR|48.8530|2.3498|kilise
16990|Etna Yanardağı|Zafferana Etnea|IT|37.7508|14.9932|dag
42000|Tahiti|Fransız Polinezyası|FR|-17.6667|-149.4667|ada
23402|Musée d'Orsay|Paris|FR|48.8600|2.3265|muze
39054|Pisa Kulesi|Pisa|IT|43.7230|10.3966|kule
351|Yellowstone Millî Parkı|Idaho|US|44.6000|-110.5000|agac
773330|Da Nang Uluslararası Havaalanı||VN|16.0439|108.1994|ucak
14056|Jan Mayen||NO|70.9830|-8.5336|ada
1066|Superior Gölü|Michigan|US|47.5288|-87.7600|su
43105|Elbruz Dağı|Karaçay-Çerkesya|RU|43.3525|42.4379|dag
44440|Golden Gate Köprüsü|San Francisco|US|37.8197|-122.4786|kopru
43278|Victoria Şelalesi|Kuzey Matabeleland|ZW|-17.9248|25.8581|selale
43512|K2|Taşkurgan Tacik Özerk İlçesi|PK|35.8811|76.5133|dag
80344|Olimpos Dağı|Orta Makedonya|GR|40.0833|22.3500|dag
48435|Sagrada Família|Barselona|ES|41.4037|2.1743|kilise
2946|Versay Sarayı|Versailles|FR|48.8047|2.1203|saray
6373|British Museum|Camden, Londra|GB|51.5194|-0.1269|muze
428858|Mescid-i Haram|Mekke|SA|21.4225|39.8261|cami
80290|Yasak Şehir|Pekin|CN|39.9158|116.3908|saray
1062|Ontario Gölü|New York|US|43.7289|-78.1064|su
549267|Laach Gölü|Glees|DE|50.4125|7.2700|su
43296|Wake Adası||US|19.3000|166.6333|ada
12514|Üç Boğaz Barajı|Yichang|CN|30.8239|111.0037|baraj
725591|Bazardüzü Dağı|Dağıstan|AZ|41.2205|47.8583|dag
1169|Michigan Gölü|Michigan|US|44.0079|-86.7565|su
5532|Malavi Gölü||MZ|-12.1833|34.3667|su
129677|Çernobil||UA|51.2667|30.2167|sutun
38954|Teide Yanardağı|Santa Cruz de Tenerife İli|ES|28.2726|-16.6436|dag
125309|Çad Gölü||NG|13.0979|14.5338|su
1027830|Gotland|Gotland ili|SE|57.5000|18.5500|ada
52631|İbiza||ES|38.9800|1.4300|ada
82019|Kançencunga|Sikkim|NP|27.7030|88.1474|dag
42798|Borobudur||ID|-7.6079|110.2038|sutun
12192963|Mescid-i Aksa Camii|Kudüs|PS|31.7761|35.2358|cami
25226|Cam Ranh Uluslararası Havaalanı||VN|11.9981|109.2194|ucak
6403|Cenevre Gölü|Valais|FR|46.4500|6.5500|su
5492|Erie Gölü|New York|US|42.2500|-80.9997|su
41116|Kızıl Meydan|Moskova|RU|55.7542|37.6200|meydan
23408|Bouvet Adası|Norveç|NO|-54.4200|3.3600|ada
25359|Navassa Adası||US|18.4027|-75.0126|ada
45328|Elba Adası|Livorno ili|IT|42.7800|10.2750|ada
9679|Wight Adası|Güney Doğu İngiltere|GB|50.7000|-1.3000|ada
121378|Korfu|İyon Adaları|GR|39.6000|19.8700|ada
13706|Sealand||GB|51.8944|1.4825|ada
1143049|Montsoreau Şatosu|Montsoreau|FR|47.2156|0.0622|saray
900492|Ca Mau Havaalanı|Vietnam|VN|9.1756|105.1794|ucak
45178|Sidney Opera Evi|Sidney Şehri|AU|-33.8571|151.2149|sahne
38891|Asvan Barajı|Asvan|EG|23.9714|32.8802|baraj
130018|Denali Dağı||US|63.0691|-151.0063|dag
1383|Huron Gölü|Michigan|US|44.5926|-82.7563|su
4127|Konstanz Gölü|Bodenseekreis|DE|47.6500|9.3167|su
36332|Iguazú Şelalesi|Paraná|AR|-25.6953|-54.4367|selale
8691|Heathrow Havalimanı|Hillingdon|GB|51.4775|-0.4614|ucak
15288|Ladoga Gölü|Karelya Cumhuriyeti|RU|60.8428|31.4597|su
133274|Kremlini|Moskova|RU|55.7517|37.6178|kale
6383|Balaton Gölü|Macaristan|HU|46.8500|17.7200|su
29294|Willis Kulesi|Şikago|US|41.8786|-87.6358|kule
126982|Taberiye Gölü|Taberiye|IL|32.8189|35.5900|su
25596|Saint Martin|Sint Maarten|SX|18.0600|-63.0500|ada
43244|İskenderiye Feneri|İskenderiye|EG|31.2142|29.8850|fener
47476|Elhamra Sarayı|Granada|ES|37.1763|-3.5882|saray
83497|Rushmore Dağı|Güney Dakota|US|43.8789|-103.4592|dag
769680|Bornholm||DK|55.1250|14.9167|ada
42182|Buckingham Sarayı|Westminster|GB|51.5010|-0.1420|saray
80299|Angel Şelalesi||VE|5.9701|-62.5362|selale
33910|Uluru|Kuzey Toprakları|AU|-25.3450|131.0361|dag
41553|Rodos Heykeli|Rodos|GR|36.4511|28.2278|anit
79961|Kurtarıcı İsa heykeli|Rio de Janeiro|BR|-22.9519|-43.2105|anit
134140|Ebu Simbel|Asvan|EG|22.3369|31.6256|sutun
128087|Midilli|Kuzey Ege|GR|39.2100|26.2800|ada
82613|Karakatau||ID|-6.1020|105.4230|ada
4152|Neuschwanstein Şatosu|Schwangau|DE|47.5575|10.7494|saray
47672|Toprak Askerler|Xi'an|CN|34.3850|109.2731|muze
1374|Matterhorn|Zermatt|CH|45.9764|7.6586|dag
46239|Zeus Heykeli|Antik Olimpos|GR|37.6379|21.6300|anit
46879|Baker Adası||US|0.1947|-176.4794|ada
160236|Metropolitan Museum of Art|New York|US|40.7794|-73.9633|muze
46280|Paris-Charles de Gaulle Havalimanı|Tremblay-en-France|FR|49.0097|2.5478|ucak
229107|Kailaş Dağı|Ngari|CN|31.0669|81.3128|dag
12508|Gize Piramitleri|Gize|EG|29.9761|31.1328|sutun
5933|Westminster Manastırı|Westminster|GB|51.4994|-0.1274|kilise
130736|Nanga Parbat Dağı|Gilgit-Baltistan|PK|35.2392|74.5900|dag
165440|Dhaulagiri|Gandaki|NP|28.6967|83.4900|dag
178925|Gran Canaria|Las Palmas|ES|27.9586|-15.5925|ada
173292|Capri Adası|Napoli|IT|40.5500|14.2333|ada
52636|Minorka||ES|39.9667|4.0833|ada
2943|Sistina Şapeli|Vatikan|VA|41.9030|12.4544|kilise
83063|Petronas İkiz Kuleleri|Kuala Lumpur|MY|3.1578|101.7117|kule
46815|İsrail Müzesi|Kudüs|IL|31.7725|35.2042|muze
377485|Sina Dağı|Güney Sina|EG|28.5384|33.9752|dag
600614|Okinawa Adası|Okinawa|JP|26.4833|127.9500|ada
159848|Camp Nou|Barselona|ES|41.3808|2.1228|stadyum
155174|Maracanã Stadyumu|Rio de Janeiro|BR|-22.9122|-43.2303|stadyum
46033|Frankfurt Havalimanı|Frankfurt|DE|50.0333|8.5705|ucak
169986|Makalu||NP|27.8892|87.0886|dag
172070|Kenya Dağı||KE|-0.1000|37.2000|dag
42191|Issık Göl|Issık-Göl İli|KG|42.4167|77.2500|su
127091|Pearl Harbor||US|21.3619|-157.9536|su
125888|Albert Gölü||UG|1.6833|30.9167|su
134485|Balkaş Gölü||KZ|46.5408|74.8789|su
133423|Krallar Vadisi||EG|25.7402|32.6024|sutun
161258|Clipperton Adası|Fransa|FR|10.2939|-109.2172|ada
129296|Santorini|Santorin|GR|36.4150|25.4325|ada
62378|Londra Kalesi|Tower Hamlets|GB|51.5082|-0.0762|kale
41225|Big Ben|Westminster|GB|51.5007|-0.1246|kule
132783|Ermitaj Müzesi|Sankt-Peterburg|RU|59.9406|30.3136|muze
15523|Como Gölü|Lombardiya|IT|46.0000|9.2667|su
6414|Garda Gölü|Desenzano del Garda|IT|45.6333|10.6667|su
160409|Central Park|New York|US|40.7825|-73.9661|agac
172077|Kubbetü's-Sahre|Kudüs|PS|31.7781|35.2353|cami
71229|Potala Sarayı|Lhasa, Tibet|CN|29.6578|91.1169|saray
168702|Lhotse|Sagarmatha Zon|NP|27.9617|86.9333|dag
131230|Mauna Kea||US|19.8206|-155.4681|dag
130321|Aynoroz||GR|40.1583|24.3272|dag
484458|Bamyan Buda heykelleri|Bamyan ili|AF|34.8320|67.8268|anit
180422|Harmandir Sahib|Amritsar|IN|31.6200|74.8767|sutun
13217298|Gize Nekropolü|Gize|EG|29.9833|31.1333|sutun
180402|Yosemite Ulusal Parkı|Kaliforniya|US|37.7425|-119.5375|agac
3237|Rügen|Landkreis Vorpommern-Rügen|DE|54.4500|13.4000|ada
486080|Mescid-i Nebevi|Medine|SA|24.4683|39.6108|cami
4176|Köln Katedrali|Köln|DE|50.9414|6.9583|kilise
83125|Tower Köprüsü|Tower Hamlets|GB|51.5056|-0.0753|kopru
1865480|Bastille Hapishanesi|Paris|FR|48.8533|2.3692|kale
178167|Kosciuszko Dağı|Yeni Güney Galler|AU|-36.4558|148.2635|dag
82425|Brandenburg Kapısı|Berlin|DE|52.5163|13.3777|anit
64436|Zafer Takı|Paris|FR|48.8738|2.2950|anit
42646|Windsor Sarayı|Windsor and Maidenhead|GB|51.4839|-0.6044|saray
83101|Taipei 101|Taipei|TW|25.0336|121.5647|kule
83457|Old Trafford|İngiltere|GB|53.4631|-2.2914|stadyum
182719|Turkana Gölü||ET|4.0500|36.0167|su
130958|Büyük Gize Sfenksi|Gize|EG|29.9753|31.1377|anit
170456|Pripyat|Kiev Oblastı|UA|51.4061|30.0572|sutun
131148|Stromboli|Lipari|IT|38.8040|15.2233|ada
125006|Brooklyn Köprüsü|New York|US|40.7057|-73.9963|kopru
44889|Son Doong|Quảng Bình|VN|17.4572|106.2876|magara
170089|Cho Oyu|Sagarmatha Zon|NP|28.0942|86.6608|dag
14081|Chimborazo|Chimborazo|EC|-1.4692|-78.8175|dag
166162|Onega Gölü|Petrozavodsk|RU|61.6906|35.6556|su
134821|Ağlama Duvarı|Kudüs|PS|31.7769|35.2343|sutun
62218|Jarvis Adası||US|-0.3721|-159.9970|ada
951302|Saaremaa||EE|58.4167|22.5000|ada
184427|Ajanta Mağaraları|Evrengabad ili|IN|20.5534|75.7005|magara
1030463|Mode Gakuen Cocoon Tower|Tokyo|JP|35.6917|139.6969|kule
57357|Hadrian Duvarı|Cumbria|GB|55.0242|-2.2925|kale
131305|Howland Adası||US|0.8067|-176.6164|ada
29151|Jejudo|Jeju|KR|33.3800|126.5500|ada
28471|El Escorial|San Lorenzo de El Escorial|ES|40.5892|-4.1478|kilise
181479|Ben Gurion Uluslararası Havaalanı|Merkez Bölge|IL|32.0094|34.8828|ucak
4675|St. Helens Yanardağı|Washington|US|46.2003|-122.1894|dag
170070|Manaslu Dağı||NP|28.5500|84.5597|dag
199551|Urmiye Gölü|Batı Azerbaycan Eyaleti|IR|37.6620|45.4050|su
125912|Kivu Gölü|belediye binası|RW|-1.8531|29.1353|su
179900|Davut|Firenze|IT|43.7767|11.2594|anit
168159|Anglesey|Galler|GB|53.2939|-4.3767|ada
131347|Oahu||US|21.4850|-157.9650|ada
99309|Panteon|Roma|IT|41.8986|12.4769|kilise
160112|Prado Müzesi|Madrid|ES|40.4139|-3.6922|muze
164027|Santiago Bernabéu Stadyumu|Madrid|ES|40.4531|-3.6883|stadyum
8685|John F. Kennedy Uluslararası Havalimanı|New York|US|40.6400|-73.7800|ucak
186614|Domodedovo Havalimanı||RU|55.4086|37.9061|ucak
14379|Maggiore Gölü|Lombardiya|CH|46.0981|8.7147|su
123076|Palmyra Atolü||US|5.8833|-162.0833|ada
182432|Lanzarote|Las Palmas|ES|29.0350|-13.6350|ada
134883|CN Kulesi|Toronto|CA|43.6428|-79.3871|kule
127429|Allianz Arena|Münih|DE|48.2188|11.6248|stadyum
40758|Demavend Dağı|Mazenderan Eyaleti|IR|35.9553|52.1092|dag
134108|Merapi Yanardağı|Orta Cava|ID|-7.5414|110.4461|dag
49650|Loch Ness|Highland|GB|57.3000|-4.4500|su
172613|Teotihuacan|Meksika|MX|19.6925|-98.8439|anit
3906600|Beytü'l-Makdis|Kudüs|PS|31.7778|35.2356|sutun
26503|Fyn||DK|55.3503|10.3558|ada
3405693|Sark|Guernsey Kraliyet Muhafızlığı|GB|49.4331|-2.3608|ada
192534|Fuerteventura|Las Palmas|ES|28.4000|-14.0000|ada
173148|Delos|Mikonos|GR|37.3911|25.2711|ada
188527|Nakşa|Nakşa-Barre|GR|37.0833|25.4667|ada
129846|Aziz Vasil Katedrali|Moskova|RU|55.7525|37.6231|kilise
188754|Himeji Kalesi|Himeji|JP|34.8394|134.6936|kale
173596|Vänern Gölü|Mellerud|SE|58.9167|13.5000|su
164055|Tiananmen Meydanı|Pekin|CN|39.9046|116.3914|meydan
223589|Virunga Milli Parkı|Kuzey Kivu|CD|-0.5000|29.5000|agac
130895|Kingman Resifi||US|6.3833|-162.4167|ada
170488|Gozo||MT|36.0450|14.2589|ada
183562|Emevi Camii|Şam|SY|33.5114|36.3067|cami
18068|Duomo di Milano|Milano|IT|45.4640|9.1906|kilise
130206|Londra Köprüsü|Londra|GB|51.5081|-0.0878|kopru
177549|Şövalyeler Kalesi|Suriye|SY|34.7569|36.2947|kale
45671|Anfield|Liverpool|GB|53.4308|-2.9608|stadyum
128468|Wembley Stadyumu|Brent, Londra|GB|51.5556|-0.2794|stadyum
192733|Şeremetyevo Uluslararası Havalimanı|Moskova Oblastı|RU|55.9728|37.4147|ucak
193439|Dubai Uluslararası Havalimanı||AE|25.2528|55.3644|ucak
105124|Shishapangma|Xigazê|CN|28.3522|85.7797|dag
104674|Ben Nevis|Highland|GB|56.7969|-5.0037|dag
159762|Mauna Loa Dağı||US|19.4833|-155.6000|dag
183360|Toba Gölü|Kuzey Sumatra|ID|2.6700|98.8875|su
173862|Nikaragua Gölü|Rivas|NI|11.5742|-85.3563|su
171857|Agra Kalesi|Agra|IN|27.1796|78.0213|kale
41150|Camino de Santiago||ES|42.8806|-8.5439|anit
221716|Kiyomizu Tapınağı|Kyoto|JP|34.9948|135.7850|sutun
11812902|Serengeti Milli Parkı||TZ|-2.4000|34.6000|agac
181185|Disneyland|Anaheim|US|33.8090|-117.9190|agac
238752|Barbuda|Antigua ve Barbuda|AG|17.6400|-61.8100|ada
239276|Öland|Kalmar ili|SE|56.7333|16.6667|ada
187027|İstanköy|İstanköy|GR|36.8959|27.2905|ada
187702|Kutsal Kabir Kilisesi|Kudüs|PS|31.7784|35.2298|kilise
189616|Ellora Mağaraları|Evrengabad ili|IN|20.0264|75.1792|magara
11274|Chrysler Binası|New York|US|40.7514|-73.9757|kule
32159|Singapur Changi Havalimanı|Singapur|SG|1.3592|103.9894|ucak
107635|Baekdu Dağı|Samjiyon|KP|41.9928|128.0772|dag
180996|Broad Peak|Kaşgar İli|PK|35.8106|76.5681|dag
1045888|Puncak Jaya||ID|-4.0833|137.1833|dag
192770|Saimaa Gölü|Güney Karelya|FI|61.2500|28.2500|su
116685|Tana Gölü||ET|12.0000|37.2500|su
71719|Hollywood Bulvarı|Los Angeles|US|34.1014|-118.3450|anit
185562|Harappa||PK|30.6333|72.8667|sutun
192764|Kaziranga Ulusal Parkı|Assam|IN|26.6667|93.3500|agac
131008|Johnston Atolü||US|16.7500|-169.5167|ada
146530|Hiiumaa|Hiiumaa|EE|58.8842|22.6444|ada
178488|Kefalonia||GR|38.2650|20.5525|ada
193163|Tapınak Tepesi|Kudüs|PS|31.7778|35.2356|cami
133575|Altamira mağarası|Santillana del Mar|ES|43.3833|-4.1167|magara
182147|Kışlık Saray|Sankt-Peterburg|RU|59.9398|30.3146|saray
192981|Cam Minaresi||AF|34.3964|64.5159|kule
171458|Stamford Bridge|Fulham|GB|51.4817|-0.1911|stadyum
163995|Emirates Stadyumu||GB|51.5550|-0.1083|stadyum
32190|Pekin Havaalanı|Pekin|CN|40.0800|116.5844|ucak
138908|Bolşoy Tiyatrosu|Moskova|RU|55.7603|37.6186|sahne
120306|Logan Dağı|Yukon|CA|60.5672|-140.4053|dag
3375|Zugspitze Dağı|Garmisch-Partenkirchen|DE|47.4211|10.9854|dag
181932|Sevan Gölü|Geğarkunik|AM|40.3106|45.3492|su
45957|Kızıl Kale||IN|28.6558|77.2403|kale
107338|Lampedusa Adası|Lampedusa e Linosa|IT|35.5150|12.5800|ada
105967|La Gomera|Santa Cruz de Tenerife İli|ES|28.1150|-17.2250|ada
185362|Aziz Katherina Manastırı|Güney Sina|EG|28.5558|33.9756|kilise
5539|Büyük Esir Gölü|Kuzeybatı Toprakları|CA|61.6667|-114.0000|su
3272|Winnipeg Gölü|Manitoba|CA|52.1167|-97.2500|su
125211|Edward Gölü||UG|-0.3333|29.6000|su
47721|Prambanan|Orta Cava|ID|-7.7520|110.4912|sutun
156093|Taxila||PK|33.7457|72.8152|sutun
173882|St Paul Katedrali|Londra|GB|51.5138|-0.0983|kilise
99236|Millau Viyadüğü|Millau|FR|44.0803|3.0225|kopru
51252|Uffizi|Firenze|IT|43.7683|11.2553|saray
187635|Kutub Minar|Delhi|IN|28.5244|77.1852|kule
11245|Özgürlük Kulesi|New York|US|40.7130|-74.0135|kule
166276|Madrid Barajas Uluslararası Havalimanı|Madrid|ES|40.4722|-3.5608|ucak
5471|La Scala|Milano|IT|45.4675|9.1892|sahne
5525|Büyük Ayı Gölü|Kuzeybatı Toprakları|CA|66.0000|-121.0000|su
180274|Chartres Katedrali|Chartres|FR|48.4478|1.4878|kilise
216243|Nalanda||IN|25.1368|85.4438|kilise
159884|Stadio Olimpico|Roma|IT|41.9339|12.4547|stadyum
204853|Tokyo Uluslararası Havalimanı|Tokyo|JP|35.5533|139.7811|ucak
172822|Hoover Barajı||US|36.0158|-114.7378|baraj
216059|Tai Dağı|Şantung|CN|36.2667|117.1000|dag
233836|Ojos del Salado|Departamento Tinogasta|AR|-27.1097|-68.5414|dag
168714|Tambora||ID|-8.2453|117.9928|dag
11259|Times Square|New York|US|40.7575|-73.9858|meydan
129143|Trafalgar Meydanı|Westminster|GB|51.5081|-0.1281|meydan
151952|Venus de Milo||FR|48.8599|2.3373|anit
297871|Öresund Köprüsü|Tårnby|DK|55.5764|12.8216|kopru
57965|Tokyo Skytree|Tokyo|JP|35.7101|139.8107|kule
13205|Fransa Stadyumu|Saint-Denis|FR|48.9244|2.3600|stadyum
181157|Popocatépetl Yanardağı|Morelos|MX|19.0234|-98.6234|dag
213360|Tafelberg|City of Cape Town|ZA|-33.9622|18.4135|dag
201294|Koko Nor|Çinghay|CN|37.0000|100.0000|su
182137|Maracaibo Gölü||VE|9.8158|-71.5567|su
186312|Masada||IL|31.3156|35.3539|kale
180212|Roma Forumu|Roma|IT|41.8922|12.4852|meydan
7604504|Birlik Heykeli|Gucerat|IN|21.8380|73.7191|anit
231140|Hiroşima Barış Anıtı|Hiroşima|JP|34.3956|132.4536|anit
125445|Cennet Tapınağı|Pekin|CN|39.8822|116.4066|sutun
274131|Everglades Ulusal Parkı||US|25.3125|-80.6875|agac
191739|Floransa Katedrali|Firenze|IT|43.7731|11.2569|kilise
184213|Akashi Kaikyō Köprüsü|Kobe|JP|34.6164|135.0203|kopru
42258|Mirante do Vale|São Paulo|BR|-23.5422|-46.6354|kule
180788|National Gallery|Westminster|GB|51.5089|-0.1283|muze
214861|Atlanta Uluslararası Havalimanı|Atlanta|US|33.6367|-84.4281|ucak
193682|Kansai Havalimanı|Tajiri|JP|34.4306|135.2303|ucak
8703|Londra Gatwick Havalimanı||GB|51.1472|-0.1903|ucak
60967|Kinabalu Dağı|Sabah|MY|6.0750|116.5586|dag
187138|Gaşerbrum I|Kaşgar İli|PK|35.7244|76.6964|dag
1484|Mayon Yanardağı||PH|13.2567|123.6850|dag
179970|Eyre Gölü|Güney Avustralya|AU|-28.6667|137.1667|su
178741|Büyük Tuz Gölü||US|41.1667|-112.5833|su
190048|Tassili n'Ajjer|İlizi Vilayeti|DZ|25.6667|9.0000|sutun
26732|Hampi||IN|15.3345|76.4622|sutun
189849|Plitvice Gölleri|Lika-Senj|HR|44.8804|15.6160|agac
41858|Banff Ulusal Parkı|Banff|CA|51.1667|-115.5500|agac
183536|Tokyo Kulesi|Tokyo|JP|35.6586|139.7456|kule
131626|Smithsonian Enstitüsü||US|38.8889|-77.0260|muze
172190|Londra Stadyumu|Stratford|GB|51.5386|-0.0164|stadyum
28934|Brüksel Havalimanı|Zaventem|BE|50.9014|4.4844|ucak
1451|Pinatubo Yanardağı|Tarlac|PH|15.1300|120.3500|dag
5059|Cook Dağı||NZ|-43.5950|170.1419|dag
186853|Gaşerbrum II|Kaşgar İli|PK|35.7575|76.6528|dag
178114|Washington Anıtı|Washington|US|38.8895|-77.0352|anit
189648|Hümayun Türbesi||IN|28.5933|77.2506|anit
4513|Mahabodhi Tapınağı|Bodh Gaya|IN|24.6960|84.9914|sutun
2181|Aysen bölgesi|Şili|CL|-45.5700|-72.0661|sutun
2652980|Kırım Köprüsü|Kerç|UA|45.3086|36.5061|kopru
54495|Sidney Liman Köprüsü|Sidney|AU|-33.8522|151.2107|kopru
172125|Lascaux Mağarası|Montignac-Lascaux|FR|45.0538|1.1710|magara
186309|Madame Tussauds|Westminster|GB|51.5228|-0.1552|muze
32999|Viyana Uluslararası Havalimanı|Schwechat|AT|48.1103|16.5697|ucak
386864|Haydar Aliyev Uluslararası Havalimanı|Bakü|AZ|40.4675|50.0467|ucak
194057|Rainier Dağı|Washington|US|46.8517|-121.7603|dag
203568|Alagöz Dağı|Alagöz|AM|40.5231|44.1953|dag
504433|Mweru Gölü||CD|-9.1667|28.5000|su
193093|Platon Akademisi|Antik Atina|GR|37.9924|23.7081|sutun
330872|Badşahi Camii|Lahor|PK|31.5881|74.3094|cami
242711|Kiev-Pechersk Manastırı|Kiev|UA|50.4341|30.5583|kilise
179199|Guggenheim Müzesi Bilbao|Bilbao|ES|43.2688|-2.9341|muze
8731|Los Angeles Uluslararası Havalimanı|Los Angeles|US|33.9425|-118.4081|ucak
17704|Hong Kong Uluslararası Havalimanı|Hong Kong|CN|22.3089|113.9144|ucak
185382|Trevi Çeşmesi|Roma|IT|41.9009|12.4833|cesme
4519|Nakş-ı Cihan Meydanı|İsfahan|IR|32.6582|51.6773|meydan
131397|Willendorf Venüsü||AT|48.3167|15.3833|anit
2620036|Nazca çizgileri||PE|-14.6975|-75.1350|sutun
43171|Thien Duong||VN|17.5195|106.2230|magara
16318627|Abeno Harukas|Osaka|JP|34.6459|135.5143|kule
188740|Museum of Modern Art|New York|US|40.7617|-73.9775|muze
202163|Lujniki Stadyumu|Moskova|RU|55.7158|37.5536|stadyum
213717|O'Hare Uluslararası Havalimanı|Şikago|US|41.9786|-87.9047|ucak
500253|Kuala Lumpur Uluslararası Havalimanı|Sepang|MY|2.7456|101.7097|ucak
36454|Narita Uluslararası Havalimanı|Narita|JP|35.7649|140.3885|ucak
131402|Münih Franz Josef Strauss Havalimanı|Freising|DE|48.3538|11.7861|ucak
194316|Suvarnabhumi Uluslararası Havaalanı||TH|13.6811|100.7472|ucak
5595|Kuron Dili|Kaliningrad Oblastı|RU|55.2744|20.9708|plaj
205976|Zeytindağı||IL|31.7779|35.2457|dag
200239|Biwa Gölü|Hikone|JP|35.2550|136.0800|su
522862|Karnak tapınak kompleksi|Karnak|EG|25.7183|32.6583|sutun
24451|Kruger Ulusal Parkı|Mpumalanga|ZA|-24.0114|31.4853|agac
4520|Komodo Ulusal Parkı||ID|-8.6516|119.5766|agac
29265|Canterbury Katedrali|Canterbury|GB|51.2798|1.0830|kilise
205136|Santiago de Compostela Katedrali||ES|42.8806|-8.5444|kilise
43286|Mogao Mağaraları|Jiuquan|CN|40.0372|94.8042|magara
188190|Élysée Sarayı|Paris|FR|48.8703|2.3164|saray
193369|Prag Kalesi|Prag|CZ|50.0900|14.4000|kale
19101|Fiumicino – Leonardo da Vinci Havalimanı|Fiumicino|IT|41.7956|12.2499|ucak
36420|Şanghay Pudong Uluslararası Havalimanı|Şanghay|CN|31.1433|121.8053|ucak
821275|İndira Gandi Uluslararası Havalimanı||IN|28.5574|77.0833|ucak
181476|Cotopaxi|Cotopaxi|EC|-0.6806|-78.4378|dag
105261|Parnassos Dağı||GR|38.5330|22.6167|dag
207690|Poyang Gölü|Çongçing|CN|29.0667|116.3833|su
83425|San Pietro Meydanı|Vatikan|VA|41.9022|12.4572|meydan
205131|Büyük Leshan Budası|Leshan|CN|29.5469|103.7692|anit
192134|Sakkara piramidi||EG|29.8500|31.2333|sutun
189657|Kakadu Ulusal Parkı|Kuzey Toprakları|AU|-13.0055|132.5195|agac
4516|Lorentz Milli Parkı|Papua|ID|-4.6297|137.9727|agac
172988|San Marco Bazilikası|Venedik|IT|45.4344|12.3397|kilise
830054|Aziz Sofya Katedrali|Kiev|UA|50.4528|30.5144|kilise
82941|São Paulo Sanat Müzesi|São Paulo|BR|-23.5611|-46.6558|muze
182955|Vatikan Müzeleri|Vatikan|VA|41.9064|12.4544|muze
1423325|Phu Quoc Uluslararası Havaalanı|Phu Quoc|VN|10.1717|103.9911|ucak
15114|Zürih Havalimanı|Zürih|CH|47.4581|8.5481|ucak
219986|Gangkhar Puensum|Gasa District|BT|28.0469|90.4550|dag
194215|İle Amsterdam|Saint Paul ve Amsterdam Adaları|FR|-37.8258|77.5547|dag
1024|Triglav|Kranjska Gora|SI|46.3783|13.8367|dag
188698|Kilauea Dağı||US|19.4211|-155.2868|dag
14418|Lugano Gölü|Lombardiya|CH|46.0000|9.0000|su
188195|Vättern Gölü|Ödeshög|SE|58.4000|14.6000|su
76122|Salar de Uyuni Gölü|Potosi Departmanı|BO|-20.3333|-67.7000|su
5908|Aachen Katedrali|Aachen|DE|50.7747|6.0839|kilise
9278|Abu Mena|İskenderiye|EG|30.8410|29.6635|kilise
201219|Kahire Mısır Müzesi|Kahire|EG|30.0478|31.2333|muze
126130|İncil Müzesi Lands|Kudüs|IL|31.7750|35.2025|muze
133525|Pekin Ulusal Stadyumu|Pekin|CN|39.9915|116.3905|stadyum
20932|Incheon Uluslararası Havalimanı|İncheon|KR|37.4625|126.4392|ucak
223416|Paris-Orly Havalimanı|Orly|FR|48.7233|2.3794|ucak
211529|Han Tengri Dağı|Rayımbek|KG|42.2108|80.1750|dag
199938|Tonlé Sap|Kamboçya|KH|12.8833|104.0667|su
184492|Mälaren Gölü|Södermanland ili|SE|59.5000|17.2000|su
14407|Zürih Gölü|Schwyz|CH|47.2475|8.6775|su
216344|Arlington Ulusal Mezarlığı||US|38.8781|-77.0688|anit
213232|Uxmal tapınağı|Yucatán|MX|20.3594|-89.7714|sutun
84090|San Giovanni in Laterano Bazilikası|Roma|IT|41.8859|12.5062|kilise
194504|Doğuş Kilisesi|Beytüllahim|PS|31.7043|35.2076|kilise
231606|Sevilla Katedrali|Sevilla|ES|37.3857|-5.9931|kilise
156591|Yad Vashem|Kudüs|IL|31.7744|35.1772|muze
179191|Rock and Roll Hall of Fame|Cleveland|US|41.5086|-81.6956|muze
200642|Palatino Tepesi|I. Municipio|IT|41.8883|12.4869|muze
651392|Melilla Havalimanı|Melilla|ES|35.2797|-2.9564|ucak
187840|Palais Garnier|Paris|FR|48.8719|2.3317|sahne
207680|Kazbek Dağı|Kuzey Osetya-Alanya|RU|42.6969|44.5189|dag
235539|Whitney Dağı||US|36.5786|-118.2919|dag
192215|Hövsgöl Gölü|Hövsgöl|MN|51.1000|100.5000|su
6396|Neusiedl Gölü|Burgenland|AT|47.8333|16.7500|su
156258|Ohri Gölü||AL|41.0333|20.7167|su
219562|Bryce Kanyonu||US|37.6400|-112.1700|agac
220289|Büyük Kanyon Ulusal Parkı||US|36.0553|-112.1220|agac
123738|Hyde Park|Westminster|GB|51.5086|-0.1636|agac
33200|Kurtuba Camii|Córdoba|ES|37.8789|-4.7793|cami
194474|Kurtarıcı İsa Katedrali|Moskova|RU|55.7444|37.6056|kilise
204871|Karl Köprüsü|Prag|CZ|50.0864|14.4119|kopru
211818|Belvedere Sarayı|Viyana|AT|48.1934|16.3805|saray
4132|Yazlık Saray|Pekin|CN|39.9975|116.2689|saray
42049|Balmoral Kalesi|Aberdeenshire|GB|57.0407|-3.2302|muze
36698440|Montsoreau Şatosu - Çağdaş Sanat Müzesi|Montsoreau|FR|47.2156|0.0622|muze
9219|ABD Kara Harp Okulu||US|41.3925|-73.9575|muze
722970|Yeni Zenit Stadyumu|Sankt-Peterburg|RU|59.9730|30.2205|stadyum
175339|Villa Park|Birmingham|GB|52.5092|-1.8847|stadyum
206277|Kopenhag Havalimanı|Tårnby|DK|55.6181|12.6561|ucak
202730|Copacabana|Rio de Janeiro|BR|-22.9670|-43.1807|plaj
210252|Klyuçevskaya Sopka|Kamçatka Krayı|RU|56.0667|160.6333|dag
216894|Arafat Dağı||SA|21.3548|39.9839|dag
76309|Pelée Dağı|Martinique|FR|14.8131|-61.1656|dag
184975|Hekla|Rangárþing ytra|IS|63.9922|-19.6658|dag
233627|Manasarovar Gölü||CN|30.6667|81.5000|su
189503|Concorde Meydanı|Paris|FR|48.8656|2.3212|meydan
191414|Lenin'in Mozolesi|Moskova|RU|55.7536|37.6197|anit
270983|Kinkaku-ji|Kyoto|JP|35.0395|135.7285|sutun
715124|Teide Ulusal Parkı|Kanarya Adaları|ES|28.2765|-16.6427|agac
107370|Þingvellir|Bláskógabyggð|IS|64.2581|-21.1250|agac
309276|Kuzeydoğu Grönland Ulusal Parkı||GL|77.0000|-31.0000|agac
1075023|Chitwan Milli Parkı||NP|27.5000|84.3333|agac
276569|Kuba Mescidi|Medine|SA|24.4392|39.6172|cami
233678|Delhi Cuma Camii||IN|28.6508|77.2331|cami
188856|Panthéon|Paris|FR|48.8462|2.3461|kilise
610961|Catedral Metropolitana de la Ciudad de México|Meksiko|MX|19.4342|-99.1331|kilise
28785|Sacré-Cœur Bazilikası|Paris|FR|48.8867|2.3430|kilise
232771|Şaolin rahipleri|Çengçou|CN|34.5071|112.9357|kilise
188528|Mostar Köprüsü|Hersek-Neretva Kantonu|BA|43.3373|17.8150|kopru
181324|Ostankino Kulesi|Moskova|RU|55.8197|37.6117|kule
18536|The Shard|Londra|GB|51.5044|-0.0867|kule
80852|Şanghay Dünya Finans Merkezi|Şanghay|CN|31.2367|121.5028|kule
157298|Bergama Müzesi|Berlin|DE|52.5210|13.3960|muze
201469|Solomon R. Guggenheim Müzesi|New York|US|40.7831|-73.9589|muze
463179|Şelale Evi|Stewart Township|US|39.9064|-79.4681|muze
213322|Victoria ve Albert Müzesi|Kensington ve Chelsea|GB|51.4969|-0.1716|muze
193375|Tate Modern|Southwark Londra|GB|51.5078|-0.0994|muze
192988|Greenwich Gözlemevi||GB|51.4778|-0.0014|muze
150928|Signal Iduna Park|Dortmund|DE|51.4925|7.4517|stadyum
163521|Soccer City|Johannesburg|ZA|-26.2348|27.9824|stadyum
1190634|Otkrytie Arena|Moskova|RU|55.8178|37.4403|stadyum
17581|Sydney Havalimanı|Yeni Güney Galler|AU|-33.9483|151.1761|ucak
477677|Borispil Havalimanı|Boryspil|UA|50.3447|30.8933|ucak
273462|Vnukovo Havalimanı|Moskova|RU|55.5961|37.2675|ucak
169962|Tahoe Gölü|Kaliforniya|US|39.0833|-120.0333|su
182796|Nasır Gölü|Asvan|SD|22.5000|31.8600|su
14381|Dört kanton Gölü|Schwyz|CH|47.0194|8.4011|su
203137|İnari gölü|Inari|FI|68.9597|27.6017|su
237128|Mesa Verde Milli Parkı||US|37.2604|-108.4944|sutun
215992|Los Glaciares Millî Parkı|Departamento Lago Argentino|AR|-50.3305|-73.2342|agac
206823|Reims Katedrali|Reims|FR|49.2539|4.0342|kilise
184407|Saint-Denis Bazilikası|Saint-Denis|FR|48.9356|2.3597|kilise
5949|Aziz Vitus Katedrali|Prag|CZ|50.0908|14.4006|kilise
5943|Aziz Stephan Katedrali|Viyana|AT|48.2084|16.3733|kilise
145093|Apostolik Sarayı|Vatikan|VA|41.9036|12.4564|saray
189883|Doc Sarayı|Venedik|IT|45.4337|12.3404|saray
210610|Gülistan Sarayı|Tahran|IR|35.6797|51.4203|saray
189476|Ebrac el-Beyt|Mekke|SA|21.4189|39.8264|kule
214867|Ulusal Sanat Galerisi|Washington|US|38.8914|-77.0200|muze
183334|Tretyakov Devlet Galerisi|Moskova|RU|55.7414|37.6209|muze
152802|Buchenwald Toplama Kampı|Weimar|DE|51.0212|11.2490|muze
217717|Amerikan Doğa Tarihi Müzesi|New York|US|40.7808|-73.9744|muze
191774|St James' Park|Newcastle upon Tyne|GB|54.9756|-1.6217|stadyum
968420|Goodison Park||GB|53.4389|-2.9664|stadyum
643562|Abu Dabi Havalimanı|Abu Dabi|AE|24.4331|54.6511|ucak
749497|Soekarno-Hatta Uluslararası Havalimanı|Bentem|ID|-6.1274|106.6538|ucak
8709|Londra Stansted Havalimanı|Stansted Mountfitchet|GB|51.8850|0.2350|ucak
215327|Helsinki-Vantaa Havalimanı|Vantaa|FI|60.3172|24.9633|ucak
465071|Varşova Chopin Havalimanı|Varşova|PL|52.1658|20.9672|ucak
501344|Comoé Milli Parkı||CI|9.1636|-3.7725|agac
2211959|Sagarmatha Ulusal Parkı||NP|27.8911|86.6930|agac
308893|Garamba Ulusal Parkı||CD|4.1956|29.4809|agac
679891|Niokolo-Koba Ulusal Parkı|Kédougou|SN|13.0742|-12.7222|agac
189764|Pont du Gard|Vers-Pont-du-Gard|FR|43.9473|4.5355|kopru
374096|Chauvet Mağarası|Vallon-Pont-d'Arc|FR|44.3881|4.4161|magara
331603|Bhimbetka kaya barınakları||IN|22.9386|77.6144|magara
234364|Tuileries Palace|Paris|FR|48.8622|2.3311|saray
208559|Drottningholm Sarayı|Ekerö|SE|59.3217|17.8864|saray
151545|Wartburg Kalesi|Eisenach|DE|50.9661|10.3064|kale
29286|Pitti Sarayı|Firenze|IT|43.7652|11.2500|muze
8012|Derby Müzesi ve Sanat Galerisi|Derby Şehri|GB|52.9229|-1.4800|muze
623578|Avustralya Ulusal Kütüphanesi||AU|-35.2964|149.1294|muze
33993|Kazan Arena|Kazan|RU|55.8210|49.1610|stadyum
320454|Estadio Azteca|Meksiko|MX|19.3031|-99.1506|stadyum
8688|San Francisco Uluslararası Havalimanı|Kaliforniya|US|37.6189|-122.3750|ucak
319654|LaGuardia Havalimanı|New York|US|40.7750|-73.8750|ucak
627508|Hoverla|İvano-Frankivsk Oblastı|UA|48.1603|24.5000|dag
207323|Vulcano Adası|Lipari|IT|38.4042|14.9658|dag
193785|Tabor Dağı||IL|32.6863|35.3929|dag
272463|Athabasca Gölü|Alberta|CA|59.2667|-109.4500|su
502371|Batı Gölü|Hangzhou|CN|30.2375|120.1408|su
188487|Trasimeno Gölü|Perugia ili|IT|43.1400|12.1000|su
204392|Prespa Gölü|Resne|AL|40.9000|21.0500|su
319841|Luksor Tapınağı|Uksur|EG|25.7000|32.6392|sutun
27356|Medain Salih||SA|26.8142|37.9475|sutun
373567|Buzullar Millî Parkı||US|48.7550|-113.8000|agac
205325|Zion Ulusal Parkı||US|37.2026|-112.9878|agac
328488|Salonga Ulusal Parkı|Batı Kasai|CD|-1.7652|21.4972|agac
4111|Jiuzhaigou|Siçuan|CN|33.2000|103.9000|agac
834893|Kinebalu Ulusal Parkı|Sabah|MY|6.1500|116.6500|agac
683632|Jenne Büyük Camii|Cenne|ML|13.9053|-4.5556|cami
186282|Santa Maria Maggiore Bazilikası|Roma|IT|41.8975|12.4986|kilise
193193|Sainte Chapelle|Paris|FR|48.8554|2.3450|kilise
231699|San Paolo fuori le mura Bazilikası||IT|41.8586|12.4772|kilise
244947|Segovia Su Kemeri|Segovia|ES|40.9479|-4.1178|kopru
486382|Sant'Angelo Kalesi|Roma|IT|41.9030|12.4663|kale
71279|Malbork Kalesi|Malbork|PL|54.0397|19.0278|kale
212065|Edinburgh Kalesi||GB|55.9487|-3.2007|kale
151356|Berliner Fernsehturm|Berlin|DE|52.5208|13.4094|kule
18547|Şanghay Kulesi|Şanghay|CN|31.2355|121.5010|kule
29272|Ryugyong Oteli|Pyongyang|KP|39.0367|125.7308|kule
215897|Castel del Monte|Andria|IT|41.0848|16.2709|muze
168713|Avrora|Sankt-Peterburg|RU|59.9557|30.3375|muze
150961|Veltins-Arena|Gelsenkirchen|DE|51.5545|7.0676|stadyum
242066|Toronto Pearson Uluslararası Havalimanı|Toronto|CA|43.6767|-79.6306|ucak
60910|Milan-Malpensa Havalimanı|Ferno|IT|45.6300|8.7231|ucak
151846|Pleiku Havalimanı|Pleiku|VN|14.0044|108.0172|ucak
270158|Semeru Yanardağı|Malang|ID|-8.1000|112.9167|dag
617511|Śnieżka|Aşağı Silezya Voyvodalığı|CZ|50.7361|15.7403|dag
271700|Noşak|Hayber Pahtunhva|AF|36.4317|71.8283|dag
4425|Eiger Dağı|Bern|CH|46.5776|8.0053|dag
201843|Khanka Gölü|Primorskiy Krayı|RU|45.0167|132.4167|su
201679|Volta Gölü||GH|7.4000|0.2000|su
4138|Chiemsee||DE|47.8900|12.4700|su
1373583|Registan|Semerkant|UZ|39.6547|66.9756|meydan
18201640|Vikipedi Anıtı|Słubice|PL|52.3493|14.5604|anit
205711|Solovetsky Adaları||RU|65.0244|35.7106|anit
194450|Thermopylae|İzdin|GR|38.7956|22.5367|sutun
235878|Keoladeo Milli Parkı||IN|27.1667|77.5167|agac
532440|Sundarbans Ulusal Parkı||IN|21.7500|88.7500|agac
206521|Disneyland Paris|Bailly-Romainvilliers|FR|48.8687|2.7818|agac
215423|Saint Isaac Katedrali|Sankt-Peterburg|RU|59.9340|30.3059|kilise
106934|Amiens Katedrali|Amiens|FR|49.8946|2.3021|kilise
22720|Speyer Katedrali||DE|49.3172|8.4425|kilise
649384|Elephanta Mağaraları||IN|18.9633|72.9314|magara
2854543|Katerina Sarayı|Sankt-Peterburg|RU|59.7160|30.3956|saray
215003|Belém Kulesi|Lizbon|PT|38.6914|-9.2158|kule
910370|Mineirão|Belo Horizonte|BR|-19.8658|-43.9708|stadyum
186425|White Hart Lane|Tottenham|GB|51.6033|-0.0658|stadyum
1186333|Luseyl Stadyumu|Luseyl|QA|25.4209|51.4904|stadyum
193651|Hampden Park||GB|55.8259|-4.2520|stadyum
461793|Kahire Uluslararası Havalimanı|Kahire|EG|30.1219|31.4056|ucak
99172|Václav Havel Havalimanı|Prag|CZ|50.1008|14.2600|ucak
55018|Royal Opera House|Londra|GB|51.5131|-0.1228|sahne
244169|İtaipu Barajı|Foz do Igacu|PY|-25.4078|-54.5900|baraj
210722|Kesmeşeker Dağı|Rio de Janeiro|BR|-22.9494|-43.1567|dag
231620|Paricutín|Michoacán|MX|19.4930|-102.2510|dag
672936|Rysy|Brzegi|SK|49.1794|20.0881|dag
204821|Saint-Paul Adası|Saint Paul ve Amsterdam Adaları|FR|-38.7300|77.5222|dag
207468|Kotor Körfezi|Karadağ|ME|42.4500|18.6700|su
199903|Taupo Gölü||NZ|-38.8167|175.9167|su
14375|Neuchâtel Gölü|Bern|CH|46.9000|6.8500|su
192784|Traianus Sütunu|Roma|IT|41.8958|12.4842|anit
309426|Kasubi Mezarları|Kampala|UG|0.3292|32.5533|anit
752091|Konark Güneş Tapınağı||IN|19.8874|86.0946|sutun
192268|Abidos|Sevhac|EG|26.1852|31.9189|sutun
217925|Champ de Mars|Paris|FR|48.8561|2.2980|agac
372093|Olympic Ulusal Parkı||US|47.7000|-123.7500|agac
4522|Ujung Kulon Milli Parkı|Lampung|ID|-6.7500|105.3333|agac
242111|Death Valley Ulusal Parkı||US|36.4500|-116.8500|agac
457324|Kahuzi-Biéga Milli Parkı|Güney Kivu|CD|-2.3148|28.7587|agac
1244337|Canaima Ulusal Parkı|Bolivar|VE|5.3193|-61.7954|agac
695604|Şeyh Zayed Camii|Abu Dabi|AE|24.4120|54.4740|cami
223385|Cueva de las Manos||AR|-47.1500|-70.6667|magara
309388|Londra Doğal Tarih Müzesi|Kensington ve Chelsea|GB|51.4961|-0.1761|muze
201428|Fontainebleau Sarayı|Fontainebleau|FR|48.4022|2.7006|muze
4439101|Rostov Arena|Rostov-na-Donu|RU|47.2094|39.7378|stadyum
131610|Münih Olimpiyat Stadyumu|Münih|DE|48.1731|11.5467|stadyum
202150|Stade Vélodrome|Marsilya|FR|43.2692|5.3949|stadyum
620031|Leicester City Stadium||GB|52.6203|-1.1422|stadyum
235884|Chhatrapati Shivaji Maharaj Terminus||IN|18.9398|72.8355|tren
56973|Barcelona Uluslararası Havalimanı|El Prat de Llobregat|ES|41.2969|2.0783|ucak
44868|Guangzhou Baiyun Uluslararası Havalimanı|Guangzhou|CN|23.3925|113.2989|ucak
127955|Belgrad Nikola Tesla Havalimanı|Belgrad|RS|44.8194|20.3069|ucak
210559|Oslo-Gardermoen Havalimanı|Ullensaker|NO|60.2028|11.0839|ucak
160094|Phu Bai Uluslararası Havalimanı|Kuzey Merkez Sahili|VN|16.4017|107.7028|ucak
8712|Londra Luton Havalimanı||GB|51.8747|-0.3683|ucak
60789|Âdem Tepesi|Ratnapura District|LK|6.8094|80.4997|dag
332762|Zafer Doruğu|Aksu İli|KG|42.0347|80.1287|dag
15312|Jungfrau Dağı|Fieschertal|CH|46.5369|7.9625|dag
214916|Llullaillaco|Departamento de Los Andes|AR|-24.7197|-68.5367|dag
134927|Emei Dağı|Leshan|CN|29.5197|103.3325|dag
81213|Gerlachovský štít|Vysoké Tatry|SK|49.1642|20.1339|dag
214011|Kebnekaise Dağları||SE|67.9046|18.5284|dag
41413|Somoni Zirvesi||TJ|38.9427|72.0153|dag
81150|Ubsa Gölü|Uvs|RU|50.3000|92.7000|su
150039|Neuf-Brisach|Haut-Rhin|FR|48.0181|7.5283|kale
215429|Grand-Place|Brüksel Şehri|BE|50.8467|4.3525|meydan
391406|Mỹ Sơn|Đà Nẵng|VN|15.7632|108.1244|anit
192418|Basamaklı piramit|Gize|EG|29.8711|31.2167|sutun
503835|Manovo-Gounda St Floris Milli Parkı|Bamingui-Bangoran|CF|8.9638|21.4534|agac
205952|Hawaii Yanardağlar Milli Parkı||CA|19.4008|-155.1236|agac
504315|Simien Dağları Millî Parkı||ET|13.1833|38.0667|agac
500983|Faysal Camii|İslamabad|PK|33.7297|73.0372|cami
744420|Burgos Katedrali|Burgos|ES|42.3408|-3.7045|kilise
244952|Santa Maria delle Grazie|Milano|IT|45.4658|9.1711|kilise
125673|Verrazano-Narrows Köprüsü|New York|US|40.6064|-74.0456|kopru
275|Forth Köprüsü|Fife|GB|55.9984|-3.3876|kopru
242681|Mamut Mağarası Ulusal Parkı||US|37.1869|-86.1011|magara
46242|Hofburg İmparatorluk Sarayı|Viyana|AT|48.2064|16.3653|saray
189358|Kronborg||DK|56.0386|12.6219|saray
737945|Kraliyet Kulesi|Cidde|SA|21.7340|39.0828|kule
212867|Güell Parkı|Barselona|ES|41.4136|2.1528|muze
131617|Deutsches Museum|Münih|DE|48.1300|11.5833|muze
540668|Taipei Ulusal Saray Müzesi|Taipei|TW|25.1022|121.5486|muze
4533552|Mordovya Arena|Saransk|RU|54.1828|45.2014|stadyum
165146|Liên Khương Uluslararası Havalimanı|Vietnam|VN|11.7506|108.3736|ucak
459096|Dallas/Fort Worth Uluslararası Havalimanı|Irving|US|32.8969|-97.0381|ucak
8982|Londra Şehir Havalimanı|Newham|GB|51.5053|0.0553|ucak
160556|Berlin Brandenburg Havalimanı|Schönefeld|DE|52.3622|13.5007|ucak
178021|Dublin Havalimanı|Fingal|IE|53.4214|-6.2700|ucak
8694|Manchester Havalimanı|Ringway, Greater Manchester|GB|53.3539|-2.2750|ucak
209341|Musala|Sofya ili|BG|42.1792|23.5853|dag
208926|Lomond Gölü|Argyll and Bute|GB|56.1482|-4.6515|su
648902|Bled Gölü|Kranjska|SI|46.3644|14.0947|su
203811|İşkodra Gölü||ME|42.1814|19.3090|su
26082|İştar Kapısı|Hilla|IQ|32.5433|44.4222|kale
503823|Askia|Gao|ML|16.2897|-0.0444|anit
208379|Megido||IL|32.5853|35.1844|anit
189113|L'Anse aux Meadows|Newfoundland ve Labrador|CA|51.5953|-55.5312|sutun
308807|Acacus Dağları|Gât|LY|24.8334|10.3333|sutun
72356|Poggiomarino|Napoli|IT|40.8000|14.5500|sutun
223665|Angkor Thom||KH|13.4433|103.8597|sutun
242148|Mehrgarh||PK|29.2125|67.6708|sutun
217136|Denali Ulusal Parkı ve Koruma Bölgesi|Alaska|US|63.2000|-150.3000|agac
61757|Hortobágy Millî Parkı|Hajdú-Bihar ili|HU|47.5946|21.1568|agac
726863|W Milli Parkı||NE|12.3500|2.3550|agac
41346|II. Hasan Camii|Kazablanka|MA|33.6073|-7.6326|cami
1256501|İsfahan Ulu Camii|İsfahan|IR|32.6697|51.6853|cami
499285|Geğard Manastırı|Yelkovan|AM|40.1405|44.8186|kilise
679979|Gelati Manastırı|Kutaisi|GE|42.2947|42.7681|kilise
245151|Herkül Kulesi|A Coruña|ES|43.3858|-8.4064|fener
207385|Kensington Sarayı|Kensington ve Chelsea|GB|51.5053|-0.1883|saray
208181|Blenheim Sarayı|Blenheim, Oxfordshire|GB|51.8414|-1.3609|muze
62149|Juventus Stadium|Torino|IT|45.1096|7.6412|stadyum
190779|Merkez Yekaterinburg Stadı|Yekaterinburg|RU|56.8324|60.5736|stadyum
4439099|Samara Stadı|Samara|RU|53.2775|50.2377|stadyum
150933|Volksparkstadion|Hamburg|DE|53.5869|9.8986|stadyum
4439098|Kaliningrad Stadyumu|Kaliningrad|RU|54.6981|20.5339|stadyum
173559|Cape Town Stadyumu|City of Cape Town|ZA|-33.9035|18.4112|stadyum
1362236|Arena Corinthians|São Paulo|BR|-23.5456|-46.4740|stadyum
152349|MHPArena|Stuttgart|DE|48.7922|9.2319|stadyum
157273|Commerzbank-Arena|Frankfurt|DE|50.0686|8.6453|stadyum
466786|Newark Liberty Uluslararası Havalimanı|Newark|US|40.6925|-74.1686|ucak
500945|Budapeşte Ferenc Liszt Havalimanı|Budapeşte|HU|47.4394|19.2619|ucak
223499|Stockholm-Arlanda Havalimanı|Sigtuna|SE|59.6519|17.9186|ucak
44856|Tayvan Taoyuan Uluslararası Havalimanı|Taoyuan|TW|25.0764|121.2239|ucak
217457|Şhara|Kabardino-Balkarya|SU|42.9994|43.1117|dag
233351|Nevado del Ruiz|Caldas|CO|4.8953|-75.3225|dag
503433|Cebel Tubkal|El-Havuz (il)|MA|31.0619|-7.9161|dag
6812419|Melilla la Vieja|Melilla|ES|35.2940|-2.9340|kale
1292442|Suomenlinna|Helsinki|FI|60.1436|24.9844|kale
217527|San Marco Meydanı|Venedik|IT|45.4340|12.3380|meydan
863759|Bağımsızlık Meydanı|Kiev|UA|50.4502|30.5239|meydan
1601986|Anavatan Çağırıyor|Volgograd|RU|48.7423|44.5371|anit
216402|Semadirek Kanatlı Zaferi||FR|40.4998|25.5298|anit
261932|Hōryū-ji|Ikaruga|JP|34.6144|135.7342|sutun
45949|Preah Vihear|Preah Vihear|KH|14.3906|104.6803|sutun
499527|Şalemar Bahçeleri|Lahor|PK|31.5858|74.3819|agac
464942|Garajonay Ulusal Parkı|Kanarya Adaları|ES|28.1262|-17.2372|agac
222695|Grand Teton Ulusal Parkı||US|43.8333|-110.7008|agac
272781|Jerónimos Manastırı|Lizbon|PT|38.6978|-9.2056|kilise
223079|Quirinal Sarayı|Roma|IT|41.9000|12.4875|saray
151330|Sanssouci|Potsdam|DE|52.4042|13.0385|saray
205666|Hampton Court Sarayı|Richmond upon Thames|GB|51.4034|-0.3375|saray
477157|Changdeokgung|Seul|KR|37.5794|126.9917|saray
329852|Lüksemburg Sarayı|Paris|FR|48.8483|2.3375|saray
168400|Kanton Kulesi|Guangzhou|CN|23.1092|113.3191|kule
1538826|Musée des Arts et Métiers|Paris|FR|48.8661|2.3553|muze
38646|Petro ve Pavel Kalesi|Sankt-Peterburg|RU|59.9500|30.3167|muze
160139|Mauthausen-Gusen toplama kampı|Mauthausen|AT|48.2575|14.5004|muze
336088|Mané Garrincha Brezilya Ulusal Stadyumu|Brasília|BR|-15.7835|-47.8992|stadyum
4366184|Volgograd Arena|Volgograd|RU|48.7346|44.5481|stadyum
175289|Moses Mabhida Stadyumu|Durban|ZA|-29.8290|31.0303|stadyum
1327235|Estádio Couto Pereira|Curitiba|BR|-25.4211|-49.2595|stadyum
612227|BC Place Stadyumu|Vancouver|CA|49.2767|-123.1119|stadyum
1066373|Selhurst Park|South Norwood|GB|51.3983|-0.0856|stadyum
151893|RheinEnergieStadion|Köln|DE|50.9336|6.8750|stadyum
179693|Ulusal Stadyum|Varşova|PL|52.2394|21.0456|stadyum
772988|Halife Stadyumu||QA|25.2636|51.4481|stadyum
33003|Parken Stadyumu||DK|55.7025|12.5722|stadyum
59669|Thọ Xuân Havalimanı|Kuzey Merkez Sahili|VN|19.9017|105.4678|ucak
330015|Denver Uluslararası Havalimanı|Denver|US|39.8617|-104.6731|ucak
321224|Vancouver Uluslararası Havalimanı|Richmond|CA|49.1947|-123.1840|ucak
170343|Can Tho Havaalanı|Cần Thơ|VN|10.0853|105.7119|ucak
207028|Mariinski Tiyatrosu|Sankt-Peterburg|RU|59.9256|30.2961|sahne
180615|Kodak Tiyatrosu|Los Angeles|US|34.1028|-118.3403|sahne
724367|Beluça|Doğu Kazakistan Eyaleti|RU|51.2667|116.8333|dag
158526|Monte Titano|San Marino|SM|43.9283|12.4522|dag
76925|Venedik Lagünü|Venedik|IT|45.4131|12.2972|su
206942|Lough Neagh|Kuzey İrlanda|GB|54.6183|-6.3953|su
216083|Dongting Gölü|Hunan|CN|29.3167|112.9500|su
1130771|Sivaş|Herson Oblastı|UA|46.0833|34.3333|su
319412|Lop Nur|Çakılık İlçesi|CN|40.1667|90.5833|su
329266|Krater Gölü||US|42.9436|-122.1067|su
464945|Poopó Gölü|Oruro Departmanı|BO|-18.7819|-67.0247|su
81239|Asal Gölü||DJ|11.6500|42.4167|su
191146|Peñón de Vélez|Melilla|ES|35.1722|-4.2997|kale
190060|Ho Hanedanı'nın Kalesi|Thanh Hóa|VN|20.0781|105.6047|kale
12061|Tahrir Meydanı|Kahire|EG|30.0444|31.2358|meydan
213559|Lincoln Anıtı|Washington|US|38.8893|-77.0501|anit
208358|Kefren Piramidi|Gize|EG|29.9760|31.1310|sutun
214007|Tsodilo||BW|-18.7717|21.7542|sutun
272771|Calakmul|Calakmul|MX|18.1050|-89.8106|sutun
277540|Chan Chan||PE|-8.1106|-79.0750|sutun
846967|Nan Madol||FM|6.8419|158.3322|sutun
463141|Doñana Ulusal Parkı|Endülüs|ES|37.0200|-6.4400|agac
328577|Taï Milli Parkı|Bas-Sassandra District|CI|5.7500|-7.1200|agac
651314|Pirin Ulusal Parkı|Yukarı Cuma ili|BG|41.6722|23.4878|agac
391338|Wood Buffalo Ulusal Parkı||CA|59.3833|-112.9830|agac
838359|İmam Ali Türbesi|Necef|IQ|31.9961|44.3142|cami
43282|Aleksandr Nevski Katedrali|Sofya|BG|42.6958|23.3330|kilise
52505|Rialto Köprüsü|Venedik|IT|45.4380|12.3356|kopru
210055|Sokollu Mehmed Paşa Köprüsü|Sırp Cumhuriyeti|BA|43.7825|19.2879|kopru
233737|Vasco da Gama Köprüsü|Lizbon|PT|38.7622|-9.0433|kopru
273195|Carlsbad Mağaraları Ulusal Parkı||US|32.1753|-104.4439|magara
15903|Postojna Mağarası|Postojna|SI|45.7828|14.2037|magara
273834|Longmen Mağaraları|Luoyang|CN|34.5556|112.4697|magara
308805|Yungang Mağaraları|Datong|CN|40.1097|113.1222|magara
202902|Kristal Saray|Londra|GB|51.4223|-0.0758|saray
322287|Diocletianus Sarayı|İspelet|HR|43.5081|16.4383|saray
732489|Mariinskyi Sarayı|Kiev|UA|50.4483|30.5375|saray
321242|Osaka Kalesi|Osaka|JP|34.6872|135.5258|kale
223207|Doğu'nun İncisi Kulesi|Şanghay|CN|31.2417|121.4947|kule
80813|Jin Mao Kulesi|Şanghay|CN|31.2372|121.5014|kule
272777|Hadrianus Villası|Tivoli|IT|41.9419|12.7753|muze
653433|Tokyo Ulusal Müzesi|Tokyo|JP|35.7189|139.7764|muze
95569|Kunsthistorisches Museum|Viyana|AT|48.2039|16.3616|muze
131631|Nymphenburg Sarayı|Münih|DE|48.1581|11.5036|muze
10862290|MetLife Stadyumu|East Rutherford|US|40.8136|-74.0744|stadyum
19520501|SoFi Stadyumu|Inglewood|US|33.9504|-118.3380|stadyum
185741|Ernst Happel Stadyumu|Viyana|AT|48.2072|16.4208|stadyum
182081|Ellis Park Stadyumu||ZA|-26.1975|28.0608|stadyum
204496|Millennium Stadyumu||GB|51.4781|-3.1825|stadyum
11290|Grand Central Terminali|New York|US|40.7528|-73.9772|tren
27706|Hamburg Havalimanı|Hamburg|DE|53.6304|9.9882|ucak
847711|Vilnius Uluslararası Havalimanı|Vilnius|LT|54.6369|25.2878|ucak
206349|Jomo Kenyatta Uluslararası Havalimanı|Nairobi|KE|-1.3192|36.9275|ucak
744802|Hamid Karzai Uluslararası Havalimanı|Kabil|AF|34.5659|69.2123|ucak
217226|Tiran Uluslararası Havalimanı|Kamza|AL|41.4147|19.7206|ucak
289972|Cenevre Havalimanı|Meyrin|CH|46.2383|6.1094|ucak
384788|Ministro Pistarini Uluslararası Havalimanı|Partido de Ezeiza|AR|-34.8222|-58.5358|ucak
505421|Riga Uluslararası Havalimanı||LV|56.9208|23.9708|ucak
28964|Auditorio de Tenerife|Santa Cruz de Tenerife|ES|28.4561|-16.2513|sahne
193639|Royal Albert Hall|Westminster|GB|51.5010|-0.1775|sahne
209528|Mulhacén Dağı|Trevélez|ES|37.0533|-3.3114|dag
208081|Aneto|Benasque|ES|42.6310|0.6567|dag
242730|Asama Dağı|Tsumagoi|JP|36.4071|138.5198|dag
203942|Galdhøpiggen Dağı|Lom|NO|61.6333|8.3000|dag
207284|Ruapehu Dağı||NZ|-39.2817|175.5686|dag
500275|Yushan||TW|23.4700|120.9573|dag
818475|Taal Yanardağı||PH|14.0100|120.9975|dag
203462|İlmen Gölü|Novgorod Oblastı|RU|58.2667|31.2833|su
140712|Tai Gölü|Jiangsu|CN|31.1667|120.1500|su
210957|Antonine Duvarı|İskoçya|GB|55.9670|-4.0670|kale
613720|Lahor Kalesi|Lahor|PK|31.5903|74.3097|kale
207808|Circus Maximus|Roma|IT|41.8859|12.4857|sutun
154828|Berlin Zoolojik Bahçesi|Berlin|DE|52.5083|13.3375|agac
188617|Kew Bahçeleri|Richmond upon Thames|GB|51.4789|-0.2936|agac
464004|Büyük Smoky Dağları Ulusal Parkı|Tennessee|US|35.6111|-83.4250|agac
223969|Arches Ulusal Parkı||US|38.7281|-109.5400|agac
332381|Jaú Ulusal Parkı|Barcelos|BR|-2.1703|-62.6172|agac
61535|Gugung Mulu Ulusal Parkı|Saravak|MY|4.0425|114.8125|agac
824602|Puerto-Princesa Yeraltı Nehri Milli Parkı|Puerto Princesa|PH|10.1667|118.9167|agac
901646|Torres del Paine Millî Parkı|Torres del Paine|CL|-50.9831|-72.9664|agac
503429|Jasper Millî Parkı|Improvement District No. 12 (Jasper National Park)|CA|52.8000|-117.9000|agac
738015|Helsinki Katedrali|Helsinki|FI|60.1704|24.9522|kilise
745460|Strazburg Notre Dame Katedrali|Strazburg|FR|48.5819|7.7511|kilise
721817|San Vitale Kilisesi|Ravenna|IT|44.4206|12.1964|kilise
44562|Ulm Katedrali|Ulm|DE|48.3986|9.9925|kilise
207985|Bourges Katedrali|Bourges|FR|47.0822|2.3992|kilise
154563|Berlin Katedrali|Berlin|DE|52.5192|13.4011|kilise
37222|Bagrati Katedrali|Kutaisi|GE|42.2773|42.7043|kilise
207945|Rila Manastırı|Rila|BG|42.1344|23.3396|kilise
220301|Cluny Abbey|Cluny|FR|46.4341|4.6592|kilise
52517|Ahlar Köprüsü|Venedik|IT|45.4341|12.3409|kopru
208633|Ponte Vecchio|Firenze|IT|43.7680|11.2532|kopru
125821|George Washington Köprüsü|New York|US|40.8517|-73.9525|kopru
167566|Kültür ve Bilim Sarayı|Varşova|PL|52.2317|21.0064|saray
272162|Saint James Sarayı|Westminster|GB|51.5047|-0.1378|saray
500367|Beni Hammad Kalesi|M'Sila Vilayeti|DZ|35.8139|4.7933|kale
115253|Taht-ı Süleyman||IR|36.6047|47.2342|kale
266698|Karlštejn Kalesi||CZ|49.9395|14.1879|kale
4706020|Alamut Kalesi||IR|36.4447|50.5861|kale
622796|Milad Kulesi|Tahran|IR|35.7446|51.3753|kule
216357|Arche de la Défense|La Défense|FR|48.8928|2.2358|kule
181439|Free State Stadyumu|Bloemfontein|ZA|-29.1172|26.2089|stadyum
958185|Castelão|Fortaleza|BR|-3.8073|-38.5225|stadyum
690122|Pulkovo Havalimanı|Sankt-Peterburg|RU|59.8003|30.2625|ucak
1198791|Hamad Uluslararası Havalimanı|Doha|QA|25.2731|51.6081|ucak
1139574|Pekin Daxing Uluslararası Havalimanı|Pekin|CN|39.5119|116.4106|ucak
517873|Orio al Serio Uluslararası Havalimanı|Orio al Serio|IT|45.6655|9.6995|ucak
630524|Lennart Meri Tallinn Havalimanı|Tallinn|EE|59.4164|24.7992|ucak
86446|Ninoy Aquino Uluslararası Havalimanı|Metro Manila|PH|14.5086|121.0194|ucak
44877|Paro Havaalanı|Paro|BT|27.4088|89.4206|ucak
403671|Humberto Delgado Havalimanı|Lizbon|PT|38.7742|-9.1342|ucak
156971|EuroAirport Basel-Mulhouse-Freiburg|Saint-Louis|DE|47.5997|7.5316|ucak
777855|Minsk Ulusal Havalimanı|Minsk|BY|53.8825|28.0325|ucak
849347|Venedik Marco Polo Havalimanı|Venedik|IT|45.5053|12.3519|ucak
58226|Düsseldorf Uluslararası Havalimanı|Düsseldorf|DE|51.2809|6.7573|ucak
3403|Dufourspitze|Valais|CH|45.9369|7.8668|dag
306201|Devils Tower||US|44.5903|-104.7153|dag
733710|Aso Dağı|Kumamoto|JP|32.8850|131.1042|dag
128841|sakurajima yanardağı|Kagoşima|JP|31.5806|130.6581|dag
182913|Grímsvötn|Þingeyjarsveit|IS|64.4200|-17.3300|dag
272593|Nevado Sajama||BO|-18.1081|-68.8831|dag
344569|İçeri Şehir|Bakü|AZ|40.3650|49.8360|kale
242803|Yasukuni Tapınağı|Tokyo|JP|35.6940|139.7427|anit
740104|Bahreyn Kalesi|Mename|BH|26.2336|50.5206|sutun
464899|Monte Albán|Santa Cruz Xoxocotlán|MX|17.0439|-96.7678|sutun
318422|Quiriguá|Izabel Departmanı|GT|15.2694|-89.0403|sutun
190542|Costa Concordia||IT|44.4150|8.7800|sutun
223399|Kumran||PS|31.7419|35.4599|sutun
309458|Lüksemburg Bahçesi|Paris|FR|48.8469|2.3372|agac
506511|Manas Milli Parkı|Assam|IN|26.7167|90.9333|agac
474205|Iguazú Ulusal Parkı|Misiones eyaleti|AR|-25.7050|-54.2483|agac
539518|Banc d'Arguin Ulusal Parkı|Nouadhibou|MR|20.2347|-16.1089|agac
739391|Shiretoko Millî Parkı|Rausu|JP|44.1619|145.2356|agac
276553|Boyana Kilisesi|Sofya|BG|42.6447|23.2662|kilise
390150|Salisbury Katedrali|Salisbury|GB|51.0647|-1.7975|kilise
391229|Tournai Katedrali|Tournai|BE|50.6065|3.3889|kilise
595768|Danyang-Kunshan Köprüsü|Jiangsu|CN|31.6378|120.2459|kopru
213962|Büyük Kemer Köprüsü|Nyborg|DK|55.3333|10.9667|kopru
338889|Şirvanşahlar Sarayı|Bakü|AZ|40.3661|49.8333|saray
390275|Bran Kalesi|Bran|RO|45.5150|25.3671|kale
169420|Altino Arantes Binası|São Paulo|BR|-23.5457|-46.6341|kule
501851|Yeni İskenderiye Kütüphanesi|İskenderiye|EG|31.2089|29.9092|muze
160135|Majdanek|Lublin|PL|51.2228|22.5986|muze
632682|Brooklyn Müzesi|New York|US|40.6712|-73.9636|muze
182385|PGE Arena Gdańsk|Gdańsk|PL|54.3900|18.6403|stadyum
275429|Estadio Ramón Sánchez Pizjuán|Sevilla|ES|37.3839|-5.9705|stadyum
181398|Loftus Versfeld Stadyumu|Pretoria|ZA|-25.7532|28.2230|stadyum
567339|St Mary's Stadyumu|Southampton|GB|50.9058|-1.3911|stadyum
187042|Peter Mokaba Stadyumu|Polokwane|ZA|-23.9247|29.4688|stadyum
153592|Kral Abdülaziz Uluslararası Havalimanı|Cidde|SA|21.6617|39.1730|ucak
628201|Coney Adası|New York|US|40.5750|-73.9825|plaj
200935|Huascarán Dağı||PE|-9.1167|-77.6000|dag
68467|Champlain Gölü|Québec|US|44.5300|-73.3300|su
651294|Namtso|Nagqu|CN|30.7208|90.4681|su
211516|Võrtsjärv|Viljandi (kırsal belediye)|EE|58.2667|26.0333|su
750245|Piazza dei Miracoli|Pisa|IT|43.7234|10.3948|meydan
152252|Potsdamer Platz|Berlin|DE|52.5089|13.3763|meydan
5786|Konstantin takı|Roma|IT|41.8898|12.4906|anit
46069|Hoca Ahmed Yesevi Türbesi|Türkistan Eyaleti|KZ|43.2976|68.2710|anit
242741|Erekhtheion|Atina|GR|37.9721|23.7265|sutun
648705|Nakş-ı Rüstem|Mervdeşt şehristanı|IR|29.9889|52.8747|sutun
251999|Uluṟu-Kata Tjuṯa Ulusal Parkı|Kuzey Toprakları|AU|-25.3221|130.9857|agac
605657|Gates of the Arctic Ulusal Parkı|Yukon–Koyukuk Census Area|US|67.7833|-153.3000|agac
647777|Lençóis Maranhenses Ulusal Parkı|Santo Amaro do Maranhão|BR|-2.4833|-43.1333|agac
643098|Mescid-i Şah|İsfahan|IR|32.6548|51.6778|cami
207486|Assisili Francesco Bazilikası|Assisi|IT|43.0748|12.6058|kilise
1294648|Eçmiyazin Katedrali|Eçmiadzin|AM|40.1619|44.2910|kilise
210678|Urnes Stave Kilisesi|Luster|NO|61.2981|7.3225|kilise
209705|Roskilde Katedrali||DK|55.6427|12.0803|kilise
390169|Lincoln Katedrali||GB|53.2344|-0.5361|kilise
211962|Aziz Sergius'un Teslis Manastırı||RU|56.3103|38.1307|kilise
456960|Westminster Köprüsü|Westminster|GB|51.5008|-0.1219|kopru
205558|Spiš Kalesi|Žehra|SK|49.0006|20.7683|kale
209643|Mir Kalesi||BY|53.4513|26.4729|kale
215315|Kernavė||LT|54.8833|24.8500|kale
154996|Charlottenburg Sarayı|Berlin|DE|52.5211|13.2958|muze
272560|USS Missouri||US|21.3622|-157.9533|muze
211043|Rus Devlet Müzesi|Sankt-Peterburg|RU|59.9387|30.3324|muze
190010|St. Jakob-Park|Basel|CH|47.5414|7.6200|stadyum
8507|OL Arena|Lyon Metropolü|FR|45.7652|4.9821|stadyum
4439075|Nijniy Novgorod Stadı|Nijni Novgorod|RU|56.3375|43.9633|stadyum
7875112|Estádio da Luz|Lizbon|PT|38.7528|-9.1847|stadyum
1134439|Stadyum 974|Doha|QA|25.2887|51.5665|stadyum
210466|Zentralstadion|Leipzig|DE|51.3458|12.3481|stadyum
838284|AT&T Stadyumu|Arlington|US|32.7477|-97.0929|stadyum
202762|Estadio Mestalla|Valensiya|ES|39.4747|-0.3583|stadyum
181445|Nelson Mandela Bay Stadyumu|Port Elizabeth|ZA|-33.9378|25.5989|stadyum
127530|Miami Uluslararası Havalimanı|Florida|US|25.7933|-80.2906|ucak
860559|Benito Juárez Uluslararası Havalimanı|Meksiko|MX|19.4361|-99.0719|ucak
257631|Henri Coandă International Airport||RO|44.5707|26.0822|ucak
733738|Melbourne Havalimanı|Melbourne|AU|-37.6733|144.8433|ucak
335585|Mono Gölü||US|38.0166|-119.0093|su
131615|Starnberg Gölü||DE|47.9039|11.3072|su
153491|Führerbunker|Berlin|DE|52.5125|13.3815|kale
603622|Kazan Kremlini|Kazan|RU|55.7974|49.1072|kale
152339|Porta Nigra|Trier|DE|49.7597|6.6439|kale
464695|Fasil Ghebbi|Gondar|ET|12.6081|37.4697|kale
155188|Rohtas Kalesi||PK|32.9653|73.5764|kale
152783|Alexanderplatz|Berlin|DE|52.5217|13.4136|meydan
321697|Juche Kulesi|Pyongyang|KP|39.0176|125.7636|anit
63724|Stećak||RS|43.6550|18.2369|anit
216862|Ġgantija|Xaghra|MT|36.0473|14.2691|sutun
385086|Hirokitya|Larnaka kazası|CY|34.7967|33.3437|sutun
816437|Skara Brae|Orkney Adaları|GB|59.0487|-3.3417|sutun
685414|Dahshur||EG|29.8000|31.2333|sutun
740804|Mâlule||SY|33.8442|36.5467|sutun
817250|Pattadakal||IN|15.9483|75.8167|sutun
209626|Boulogne Ormanı|Paris|FR|48.8647|2.2508|agac
3046409|Singapur Botanik Bahçeleri|Singapur|SG|1.3151|103.8162|agac
679568|Purnululu Milli Parkı|Batı Avustralya|AU|-17.4488|128.5461|agac
202845|Tongariro Milli Parkı||NZ|-39.2000|175.5833|agac
675633|Etosha Ulusal Parkı|Oshana|NA|-18.7853|16.2639|agac
1481968|Halep Ulucamii|Halep|SY|36.1995|37.1569|cami
157229|Frauenkirche|Dresden|DE|51.0519|13.7417|kilise
645157|Poblet Manastırı||ES|41.3808|1.0825|kilise
44057|Millennium Köprüsü|Londra Şehri|GB|51.5102|-0.0984|kopru
214924|Rheinfall Şelalesi|Zürih|CH|47.6772|8.6158|selale
500376|Škocjan Mağaraları|Divača|SI|45.6650|13.9947|magara
46313|Budin Kalesi|Budapeşte|HU|47.4961|19.0397|saray
873769|Grand Palace|Bangkok|TH|13.7501|100.4920|saray
372647|Chillon Şatosu|Veytaux|CH|46.4142|6.9275|kale
842822|Kız Kulesi|Bakü|AZ|40.3662|49.8372|kule
170610|Edifício Itália|São Paulo|BR|-23.5454|-46.6436|kule
323767|Tour Montparnasse|Paris|FR|48.8421|2.3220|kule
1322278|Matenadaran|Erivan|AM|40.1921|44.5211|muze
2559128|Azerbaycan Ulusal Güzel Sanatlar Müzesi|Bakü|AZ|40.3632|49.8317|muze
674773|Londra Bilim Müzesi|Westminster|GB|51.4975|-0.1747|muze
238587|Ulusal Portre Galerisi|Westminster|GB|51.5094|-0.1281|muze
505617|Casale Villası|Piazza Armerina|IT|37.3647|14.3346|muze
820892|Petit Palais|Paris|FR|48.8660|2.3146|muze
1074318|Çin Ulusal Müzesi|Pekin|CN|39.9036|116.3950|muze
4872|Puşkin Müzesi|Moskova|RU|55.7470|37.6060|muze
641527|Arena Amazônia|Manaus|BR|-3.0831|-60.0281|stadyum
380823|Molineux Stadium|Wolverhampton|GB|52.5903|-2.1303|stadyum
401643|Ahmed bin Ali Stadyumu|Er Reyyan|QA|25.3305|51.3413|stadyum
1048774|Eğitim Şehri Stadyumu|Er Reyyan|QA|25.3106|51.4243|stadyum
1050220|El-Beyt Stadyumu|Al Khor|QA|25.6522|51.4878|stadyum
373355|Gillette Stadyumu|Foxborough|US|42.0909|-71.2643|stadyum
187087|Mbombela Stadyumu||ZA|-25.4619|30.9298|stadyum
189337|Royal Bafokeng Stadyumu||ZA|-25.5786|27.1608|stadyum
216037|Celtic Park||GB|55.8497|-4.2056|stadyum
330136|Melbourne Cricket Ground||AU|-37.8199|144.9834|stadyum
1097|Berlin Merkez Tren İstasyonu|Berlin|DE|52.5251|13.3694|tren
4076080|Bakü Garı|Bakü|AZ|40.3802|49.8504|tren
501083|Cebelitarık Havalimanı|Cebelitarık|GB|36.1511|-5.3497|ucak
61066|Tribhuvan Uluslararası Havaalanı|Katmandu|NP|27.6972|85.3578|ucak
650285|Ufa Uluslararası Havalimanı|Başkurdistan|RU|54.5575|55.8742|ucak
912916|Phoenix Sky Harbor Uluslararası Havalimanı|Phoenix|US|33.4342|-112.0117|ucak
158732|Stuttgart Havalimanı|Filderstadt|DE|48.6899|9.2220|ucak
14295|Seattle-Tacoma Uluslararası Havaalanı|SeaTac|US|47.4489|-122.3094|ucak
821557|Nice Havalimanı|Nice|FR|43.6653|7.2150|ucak
828386|Linate Havalimanı|Segrate|IT|45.4609|9.2800|ucak
734729|Uluslararası İmam Humeyni Havalimanı|Tahran Eyaleti|IR|35.4161|51.1522|ucak
127951|Sofya Havalimanı||BG|42.6950|23.4083|ucak
1124922|Zvartnots Uluslararası Havalimanı|Zvartnots (Ermenistan)|AM|40.1472|44.3958|ucak
821750|O. R. Tambo Uluslararası Havalimanı|Kempton Park|ZA|-26.1392|28.2461|ucak
139921|Keflavík Uluslararası Havalimanı|Reykjanesbær|IS|63.9850|-22.6056|ucak
8716|Edinburgh Havalimanı||GB|55.9500|-3.3725|ucak
44923|Bole Uluslararası Havalimanı|Addis Ababa|ET|8.9778|38.7994|ucak
503301|Salton Denizi||US|33.3377|-115.8391|su
156715|Königssee|Schönau am Königssee|DE|47.5500|12.9750|su
257416|Sarıkamış Gölü||TM|42.0000|57.3333|su
625149|Aurelianus Surları|Roma|IT|41.8733|12.4990|kale
379080|İsa Kalesi|Mombasa|KE|-4.0712|39.6821|kale
523489|Terezín||CZ|50.5111|14.1506|kale
465811|National Mall|Washington|US|38.8894|-77.0231|meydan
870258|Küpler Vadisi|Sīang Khwāng|LA|19.4311|103.1525|anit
339503|Newgrange|County Meath|IE|53.6947|-6.4756|anit
382500|Nevski Bulvarı|Sankt-Peterburg|RU|59.9367|30.3150|anit
29019|Dendera|Kina, Mısır|EG|26.1422|32.6697|sutun
390028|Independence Hall|Philadelphia|US|39.9489|-75.1500|sutun
690035|Kadeş|Suriye|SY|34.5576|36.5200|sutun
393841|Kuzey Suriye'nin Antik Köyleri|Suriye|SY|36.3342|36.8442|sutun
117623|Takht-i-Bahi||PK|34.3208|71.9458|sutun
9468|Dholavira||IN|23.8861|70.2167|sutun
818517|Tuileries Bahçesi|Paris|FR|48.8639|2.3261|agac
390264|Manu Milli Parkı||PE|-12.1400|-71.6600|agac
305949|Petrified Forest Ulusal Parkı||US|35.0881|-109.8060|agac
152660|Sekoya Ulusal Parkı||US|36.5647|-118.7728|agac
337396|Acadia Ulusal Parkı||US|44.3500|-68.2167|agac
1353292|Vatnajökull Ulusal Parkı||IS|64.5000|-17.0000|agac
500397|Bwindi Geçilmez Milli Parkı|Kanungu District|UG|-1.0500|29.7167|agac
838928|Rwenzori Dağları Milli Parkı|Kabarole District|UG|0.4000|29.9500|agac
391391|Nahanni Milli Parkı||CA|61.5971|-125.8520|agac
953021|Neverland||US|34.7454|-120.0883|agac
121198|Kul Şerif Camii|Kazan|RU|55.7983|49.1052|cami
392564|Paris Büyük Camii|Paris|FR|48.8419|2.3550|cami
215208|Voskresenia Khristova Kilisesi|Sankt-Peterburg|RU|59.9400|30.3286|kilise
51177|Santa Croce Bazilikası|Firenze|IT|43.7685|11.2627|kilise
815584|Notre-Dame de la Paix Bazilikası|Yamoussoukro|CI|6.8111|-5.2969|kilise
330385|Aziz Sava Katedrali|Belgrad|RS|44.7981|20.4686|kilise
270725|Novodeviçi Manastırı|Moskova|RU|55.7260|37.5566|kilise
331996|Vizcaya Köprüsü|Portugalete|ES|43.3231|-3.0169|kopru
210280|Dettifoss||IS|65.8219|-16.3882|selale
525811|Generalife|Granada|ES|37.1769|-3.5853|saray
593311|Bratislava Kalesi|Bratislava|SK|48.1422|17.1000|kale
156457|Hohenzollern Kalesi|Bisingen|DE|48.3236|8.9674|kale
729370|Prag Astronomik Saati|Prag|CZ|50.0870|14.4207|kule
317034|Uluslararası Ticaret Merkezi|Hong Kong|CN|22.3034|114.1602|kule
148554|National Museum of Natural History|Washington|US|38.8913|-77.0259|muze
371908|Albertina|Viyana|AT|48.2047|16.3683|muze
28924|Paris Yeraltı Mezarlığı|Paris|FR|48.8340|2.3325|muze
2583681|Büyük Mısır Müzesi|Gize|EG|29.9936|31.1197|muze
746063|Villa d'Este|Tivoli|IT|41.9625|12.7961|muze
157316|Neues Museum|Berlin|DE|52.5202|13.3976|muze
31678|The Hawthorns|West Bromwich|GB|52.5092|-1.9639|stadyum
55074091|Tottenham Hotspur Stadyumu|Tottenham|GB|51.6044|-0.0664|stadyum
180479|Donbas Arena|Donetsk|UA|48.0208|37.8097|stadyum
208811|Panathinaiko Stadyumu|Atina|GR|37.9683|23.7411|stadyum
155351|Merkur Spielarena|Düsseldorf|DE|51.2615|6.7331|stadyum
188699|Poznań Şehir Stadyumu||PL|52.3972|16.8581|stadyum
745942|Kuzey Garı|Paris|FR|48.8811|2.3553|tren
219867|King's Cross Tren İstasyonu|Camden, Londra|GB|51.5310|-0.1233|tren
672289|Malta Uluslararası Havaalanı|Luqa|MT|35.8575|14.4775|ucak
128016|Zagreb Havalimanı|Velika Gorica|HR|45.7431|16.0689|ucak
643783|Priştine Uluslararası Havalimanı|Kosova Ovası|XK|42.5728|21.0358|ucak
1547|Lyon-Saint Exupéry Havalimanı|Colombier-Saugnieu|FR|45.7256|5.0811|ucak
860952|Taşkent Uluslararası Havalimanı|Taşkent ili|UZ|41.2579|69.2812|ucak
421811|Şanghay Hongqiao Uluslararası Havalimanı|Şanghay|CN|31.1981|121.3364|ucak
8719|Birmingham Havaalanı||GB|52.4539|-1.7481|ucak
226221|Lido di Venezia|Venedik|IT|45.3833|12.3500|plaj
468540|Ipanema District|Rio de Janeiro|BR|-22.9838|-43.2045|plaj
5606|Hel Yarımadası|Pomeranya Voyvodalığı|PL|54.6417|18.7814|plaj
845868|Taymır Gölü|Krasnoyarsk Krayı|RU|74.5333|101.6333|su
216621|Zaysan Gölü|Doğu Kazakistan Eyaleti|KZ|48.0000|84.0000|su
1032254|Pangong Gölü|Ladakh|IN|33.7047|78.7500|su
946194|Ritsa Gölü|Gudauta rayonu|GE|43.4811|40.5415|su
212051|Mývatn|Þingeyjarsveit|IS|65.6003|-16.9850|su
334761|Ülemiste Gölü|Tallinn|EE|59.3993|24.7689|su
43277|Arg-ı Bem|Kirman Eyaleti|IR|29.1169|58.3685|kale
211295|Foro di Traiano|Roma|IT|41.8954|12.4859|meydan
463400|Navona Meydanı|Roma|IT|41.8987|12.4732|meydan
153430|Bryggen|Bergen|NO|60.3975|5.3233|carsi
157341|King's Lynn||GB|52.7543|0.3976|carsi
1256223|Gur-i Emir|Semerkant|UZ|39.6483|66.9689|anit
755514|Ħal-Saflieni Katakompu|Paola|MT|35.8696|14.5069|anit
208175|Novodevichy Mezarlığı|Moskova|RU|55.7247|37.5542|anit
613037|Edfu Tapınağı|Edfu|EG|24.9778|32.8733|sutun
724484|M'Zab|Gardaye Vilayeti|DZ|32.4872|3.6814|sutun
253208|Dur-Şarrukin|Nineve ili|IQ|36.5095|43.2293|sutun
499019|Gebel Barkal|Kuzey Eyaleti|SD|18.5368|31.8276|sutun
271639|Vincennes Ormanı|Paris|FR|48.8281|2.4331|agac
733676|Djoudj Kuş Barınağı|Saint-Louis|SN|16.3585|-16.2741|agac
267394|Serra da Capivara Milli Parkı|Canto do Buriti|BR|-8.6667|-42.5500|agac
337028|Gir Forest Ulusal Parkı|Cunagerh|IN|21.1356|70.7967|agac
839603|Sangay Ulusal Parkı|Chimborazo|EC|-1.8333|-78.3333|agac
915413|Tolunoğulları Camii|Kahire|EG|30.0288|31.2495|cami
739364|Westminster Katedrali|Londra|GB|51.4958|-0.1395|kilise
52531|Santa Maria della Salute Bazilikası|Venedik|IT|45.4306|12.3347|kilise
476529|Winchester Katedrali|Winchester|GB|51.0607|-1.3133|kilise
404571|Kazan Katedrali|Sankt-Peterburg|RU|59.9342|30.3246|kilise
155699|Aziz Gall Manastırı|St. Gallen|CH|47.4231|9.3772|kilise
2209873|Kaplan Yuvası Manastırı|Paro|BT|27.4917|89.3633|kilise
724970|Wat Arun||TH|13.7437|100.4889|kilise
465534|Széchenyi Köprüsü|Budapeşte|HU|47.4989|19.0435|kopru
850602|Hira Mağarası|Mekke|SA|21.4576|39.8594|magara
156316|Rezidans Würzburg|Würzburg|DE|49.7928|9.9389|saray
143463|Palais des Papes|Avignon|FR|43.9508|4.8075|saray
498261|Sevilla Alkazarı|Sevilla|ES|37.3844|-5.9912|saray
500681|Tokyo İmparatorluk Sarayı|Tokyo|JP|35.6825|139.7521|saray
456817|Amer Kalesi||IN|26.9859|75.8507|saray
1055311|Livadya Sarayı||UA|44.4678|34.1436|saray
752266|Durham Kalesi||GB|54.7749|-1.5756|kale
5317|Space Needle|Seattle|US|47.6204|-122.3491|kule
333906|Capitol Müzesi|Roma|IT|41.8931|12.4828|muze
460889|Kraliçe Sofia Ulusal Sanat Müzesi|Madrid|ES|40.4086|-3.6940|muze
636400|Ashmolean Müzesi||GB|51.7556|-1.2606|muze
749556|Yasnaya Polyana||RU|54.0751|37.5264|muze
194479|Stadion Wankdorf|Bern|CH|46.9628|7.4650|stadyum
796351|BMO Field|Toronto|CA|43.6328|-79.4186|stadyum
244402|Aviva Stadyumu|Dublin|IE|53.3350|-6.2283|stadyum
478000|Kızılyıldız Stadı|Belgrad|RS|44.7833|20.4647|stadyum
612736|Lumen Field|Seattle|US|47.5953|-122.3317|stadyum
6499360|Itaipava Arena Fonte Nova|Salvador|BR|-12.9788|-38.5043|stadyum
544553|Arrowhead Stadyumu|Kansas City|US|39.0489|-94.4839|stadyum
864339|Hard Rock Stadyumu|Miami Gardens|US|25.9581|-80.2389|stadyum
498245|Estadio Centenario||UY|-34.8944|-56.1528|stadyum
500922|Britannia Stadium||GB|52.9883|-2.1756|stadyum
47157|Kral Halid Uluslararası Havalimanı|Riyad|SA|24.9576|46.6988|ucak
853886|McCarran Uluslararası Havalimanı|Nevada|US|36.0853|-115.1506|ucak
635826|Şârika Uluslararası Havalimanı|Şarika|AE|25.3286|55.5172|ucak
654636|Larnaka Uluslararası Havalimanı|Larnaka|CY|34.8789|33.6303|ucak
193408|Phù Cát Havalimanı|Binh Dinh|VN|13.9550|109.0422|ucak
679345|Chūbu Centrair Uluslararası Havalimanı|Tokoname|JP|34.8583|136.8053|ucak
385406|São Paulo-Guarulhos Uluslararası Havalimanı|Guarulhos|BR|-23.4356|-46.4731|ucak
1109558|Ljubljana Jože Pučnik Havalimanı||SI|46.2244|14.4561|ucak
272434|Globe Tiyatrosu|Southwark Londra|GB|51.5067|-0.0947|sahne
14429|Biel Gölü|Neuchâtel|CH|47.0856|7.1742|su
217109|Altın Göl|Altay Cumhuriyeti|RU|51.5292|87.7147|su
673169|Bangweulu Gölü||ZM|-11.0833|29.7500|su
299973|Kahramanlar Meydanı|Budapeşte|HU|47.5153|19.0781|meydan
2635530|Kiros'un Mezarı|Pasargad şehristanı|IR|30.1939|53.1672|anit
695229|Büyük Yaşayan Chola Tapınakları|Tamil Nadu|IN|10.7831|79.1325|anit
238623|Mikerinos Piramidi|Gize|EG|29.9725|31.1283|sutun
32378|Thugga|Bace ili|TN|36.4233|9.2203|sutun
499552|Zhoukoudian|Pekin|CN|39.6890|115.9248|sutun
753383|Malta'daki Megalit Tapınaklar|Tarxien|MT|36.0492|14.2694|sutun
260386|Kraliçeler Vadisi||EG|25.7275|32.5931|sutun
373909|Deir el-Bahari||EG|25.7375|32.6075|sutun
27985|Joya de Cerén||SV|13.8275|-89.3562|sutun
261577|Glacier Bay Ulusal Parkı ve Koruma Bölgesi|Alaska|US|58.7000|-137.0000|agac
650710|Noel Kempff Mercado Ulusal Parkı|Santa Cruz Departmanı|BO|-14.2303|-60.8467|agac
257598|Gros Morne Milli Parkı||CA|49.6894|-57.7381|agac
693254|Mana Havuzları Millî Parkı||ZW|-15.7500|29.3333|agac
1639468|Kenya Dağı Ulusal Parkı||KE|-0.1239|37.3367|agac
1255269|Sidi Ukbe Camii|Kayrevan|TN|35.6814|10.1039|cami
1962312|Nasır el-Mülk Camii||IR|29.6086|52.5485|cami
736587|Peter ve Paul Katedrali|Sankt-Peterburg|RU|59.9503|30.3167|kilise
282554|Siena Katedrali|Siena|IT|43.3176|11.3287|kilise
638519|Wawel Katedrali|Kraków|PL|50.0546|19.9354|kilise
156675|Wies Hac Kilisesi||DE|47.6806|10.9004|kilise
157886|Maulbronn Manastırı|Maulbronn|DE|49.0011|8.8129|kilise
500444|Dafni Manastırı|Haydar|GR|38.0131|23.6358|kilise
1045876|Vat Phrakeo|Bangkok|TH|13.7514|100.4928|kilise
125050|Manhattan Köprüsü|New York|US|40.7072|-73.9908|kopru
335277|Pont Neuf|Paris|FR|48.8575|2.3417|kopru
687629|Batu Mağaraları||MY|3.2374|101.6839|magara
170119|Berlin Kent Sarayı|Berlin|DE|52.5175|13.4028|saray
171517|Madrid Kraliyet Sarayı|Madrid|ES|40.4180|-3.7143|saray
164150|Parlamento Sarayı, Bükreş|Bükreş|RO|44.4275|26.0875|saray
750444|Stokholm Sarayı|Stockholm|SE|59.3267|18.0717|saray
277531|Selahaddin Kalesi||SY|35.5958|36.0572|kale
192680|New York Times Binası|New York|US|40.7561|-73.9900|kule
214855|Çin Bankası Kulesi|Hong Kong|CN|22.2792|114.1614|kule
217652|Woolworth Building|New York|US|40.7124|-74.0082|kule
49133|Boston Güzel Sanatlar Müzesi|Boston|US|42.3394|-71.0942|muze
23868|Brest Kalesi|Byerastsye|BY|52.0833|23.6528|muze
11993457|Kraliyet İspanyol Akademisi||ES|40.4150|-3.6909|muze
39049425|Es-Sümame Stadyumu|Doha|QA|25.2351|51.5321|stadyum
7007552|Mercedes-Benz Stadyumu|Atlanta|US|33.7553|-84.4008|stadyum
1052370|Lincoln Financial Field|Philadelphia|US|39.9009|-75.1678|stadyum
1058864|NRG Stadyumu|Teksas|US|29.6847|-95.4108|stadyum
188706|Wrocław Şehir Stadyumu|Wrocław|PL|51.1411|16.9436|stadyum
746559|Astana Arena|Astana|KZ|51.1082|71.4026|stadyum
854122|Stade Félix-Bollaert|Lens|FR|50.4329|2.8149|stadyum
641448|Arena Pantanal|Cuiabá|BR|-15.6040|-56.1216|stadyum
318043|Craven Cottage|Fulham|GB|51.4750|-0.2217|stadyum
205309|Arsenal Stadyumu||GB|51.5577|-0.1030|stadyum
867902|Cardiff City Stadium||GB|51.4728|-3.2031|stadyum
214788|Londra Paddington Tren İstasyonu|Westminster|GB|51.5167|-0.1772|tren
157741|Köln Bonn Havalimanı|Köln|DE|50.8659|7.1427|ucak
326268|Şarm El Şeyh Uluslararası Havalimanı|Şarm El-Şeyh|EG|27.9772|34.3947|ucak
778213|Tiflis Uluslararası Havalimanı|Tiflis|GE|41.6692|44.9547|ucak
637639|Bahreyn Uluslararası Havalimanı|Al-Muharrak|BH|26.2708|50.6336|ucak
9689|Berlin-Schönefeld Havalimanı|Schönefeld|DE|52.3786|13.5206|ucak
744748|George Bush Kıtalararası Havalimanı|Houston|US|29.9844|-95.3414|ucak
872186|Lüksemburg-Findel Havalimanı|Niederanven|LU|49.6233|6.2044|ucak
844825|Podgorica Havalimanı|Golubovci|ME|42.3594|19.2519|ucak
651190|Marsilya Provence Havalimanı|Marignane|FR|43.4367|5.2150|ucak
212209|Mjøsa|Stange|NO|60.6667|11.0000|su
14426|Thun Gölü|Bern|CH|46.6833|7.7167|su
337|Chaubunagungamaug Gölü|Webster|US|42.0425|-71.8433|su
387256|Śniardwy||PL|53.7500|21.7167|su
1408909|Bahla Kalesi||OM|22.9644|57.3007|kale
835309|Tutankhamun'un mezarı|Uksur|EG|25.7404|32.6014|anit
154987|Berlin Zafer Sütunu|Berlin|DE|52.5145|13.3501|anit
216185|Charing Cross|Westminster|GB|51.5073|-0.1275|anit
924174|Buda İlkbahar Tapınağı|Pingdingshan|CN|33.7753|112.4511|anit
380384|Pashupatinath Tapınağı|Katmandu|NP|27.7105|85.3486|sutun
654024|Bayon|Angkor Thom|KH|13.4413|103.8587|sutun
538061|Kerkouane|Nabil ili|TN|36.9464|11.0992|sutun
651278|Dazu Kaya Oymaları|Çongçing|CN|29.7133|105.7069|sutun
4141623|Gulkunde|Haydarabad|IN|17.3833|78.4042|sutun
458167|Ambohimanga||MG|-18.7592|47.5628|sutun
619707|Sippar||IQ|33.0667|44.2500|sutun
156308|Muskau Park|Bad Muskau|DE|51.5476|14.7232|agac
738582|Kluane Millî Parkı ve Koruma Alanı|Yukon|CA|60.4536|-137.8292|agac
386420|Khao Yai Millî Parkı|Orta Tayland|TH|14.3500|101.4400|agac
1080683|Tatra Millî Parkı||SK|49.1803|19.9194|agac
1979112|Gök Camii|Erivan|AM|40.1781|44.5056|cami
138388|Mavi Cami, Afganistan|Mezarışerif|AF|36.7089|67.1108|cami
2047700|Lala Mustafa Paşa Camii|Gazimağusa|CY|35.1249|33.9427|cami
668710|Washington Ulusal Katedrali|Washington|US|38.9306|-77.0706|kilise
849711|Almudena Katedrali|Madrid|ES|40.4156|-3.7144|kilise
1123180|Toledo Katedrali|Toledo|ES|39.8571|-4.0239|kilise
746207|Durham Katedrali||GB|54.7735|-1.5762|kilise
157550|Lorsch Manastırı|Lorsch|DE|49.6539|8.5689|kilise
143042|Studenica Manastırı|Raska District|RS|43.4867|20.5316|kilise
482423|Hwaseong Kalesi|Suwon|KR|37.2807|127.0102|saray
505950|Holyrood Sarayı||GB|55.9527|-3.1723|saray
23354|Sforzesco Şatosu|Milano|IT|45.4710|9.1797|kale
141012|Hotin Kalesi|Hotin|UA|48.5219|26.4983|kale
834479|Giralda|Sevilla|ES|37.3861|-5.9924|kule
4255374|Lakhta Center|Sankt-Peterburg|RU|59.9870|30.1781|kule
206435|Turning Torso|Malmö|SE|55.6133|12.9764|kule
304037|Avusturya Millî Kütüphanesi|Viyana|AT|48.2054|16.3653|muze
641556|Verona Arenası|Verona|IT|45.4389|10.9944|muze
850268|Tuol Sleng Soykırım Müzesi|Phnom Penh|KH|11.5494|104.9178|muze
156722|Altes Museum|Berlin|DE|52.5194|13.3989|muze
157825|Bode Müzesi|Berlin|DE|52.5219|13.3947|muze
503387|Ivanovo Kaya-Oyma Kiliseleri|Rusçuk ili|BG|43.6956|25.9881|muze
652464|Kolomenskoye|Moskova|RU|55.6677|37.6666|muze
936884|Engelsberg Demir Fabrikası||SE|59.9692|16.0103|muze
28500|Renzo Barbera Stadyumu|Palermo|IT|38.1528|13.3423|stadyum
271568|Stadio Luigi Ferraris|Cenova|IT|44.4164|8.9524|stadyum
3585|Metalist Oblast Spor Kompleksi|Harkiv|UA|49.9809|36.2617|stadyum
276354|Estadio Antonio Vespucio Liberti|Buenos Aires|AR|-34.5453|-58.4497|stadyum
127372|Allianz Riviera|Nice|FR|43.7051|7.1926|stadyum
215399|Arena Lviv|Lviv|UA|49.7753|24.0278|stadyum
207623|Letzigrund Stadion|Zürih|CH|47.3828|8.5038|stadyum
271454|Estádio do Dragão|Porto|PT|41.1618|-8.5839|stadyum
213508|Karaiskakis Stadyumu|Pire|GR|37.9462|23.6645|stadyum
1343986|Arena das Dunas|Natal|BR|-5.8268|-35.2124|stadyum
683112|Turf Moor|Burnley|GB|53.7891|-2.2302|stadyum
619505|Elland Road|Leeds Şehri|GB|53.7778|-1.5722|stadyum
152633|HDI-Arena|Hannover|DE|52.3600|9.7311|stadyum
720102|St Pancras Uluslararası Tren İstasyonu|Camden, Londra|GB|51.5300|-0.1253|tren
628491|San Carlo Tiyatrosu|Napoli|IT|40.8374|14.2497|sahne
223942|Fenice Tiyatrosu|Venedik|IT|45.4337|12.3339|sahne
662102|Cezayir Kasbahı||DZ|36.7833|3.0603|kale
2486263|Bulgar, Tataristan||RU|54.9774|49.0543|kale
750209|Dev Memnon Heykelleri|Teb|EG|25.7206|32.6106|anit
661855|Avebury|Avebury|GB|51.4286|-1.8542|anit
147881|Çar Topu|Moskova|RU|55.7515|37.6179|anit
460367|Tōdai-ji|Nara|JP|34.6892|135.8397|sutun
672056|Kōtoku-in|Kamakura|JP|35.3169|139.5357|sutun
283680|Karkamış|Asurlular|SY|36.8297|38.0150|sutun
339489|Brú na Bóinne|County Meath|IE|53.6928|-6.4493|sutun
943327|Tamgalı|Jambıl (ilçe, Almatı)|KZ|43.8033|75.5350|sutun
215692|HMHS Britannic||GR|37.7014|24.2839|sutun
584125|Ban Chiang||TH|17.5486|103.3583|sutun
29223|Teb Nekropolü||EG|25.7333|32.6000|sutun
270263|Londra Hayvanat Bahçesi|Westminster|GB|51.5356|-0.1558|agac
735202|Joshua Tree Ulusal Parkı||US|33.8734|-115.9010|agac
48153|Alejandro de Humboldt Milli Parkı|Guantánamo ili|CU|20.4967|-74.8579|agac
777183|Rocky Dağı Ulusal Parkı|Colorado|US|40.3500|-105.6833|agac
741636|Coiba|Veraguas|PA|7.4800|-81.7900|agac
917369|Huascarán Milli Parkı||PE|-9.4000|-77.4000|agac
750251|Chapada dos Veadeiros Milli Parkı|Cavalcante|BR|-13.9500|-47.4000|agac
216914|St. James's Park|Westminster|GB|51.5025|-0.1350|agac
289466|Dinozor Eyalet Parkı|County of Newell|CA|50.7617|-111.4850|agac
679218|Bibi Hanım Camii|Semerkant|UZ|39.6606|66.9797|cami
1137533|Kutubiye Camii|Merakeş|MA|31.6241|-7.9935|cami
593115|Samarra Ulu Camii|Samarra|IQ|34.2062|43.8798|cami
475379|İstiklal Camii|Cakarta|ID|-6.1697|106.8308|cami
1133059|Riga Katedrali|Riga|LV|56.9492|24.1044|kilise
153951|Kaiser-Wilhelm-Gedächtniskirche|Berlin|DE|52.5047|13.3353|kilise
174779|Batalha Manastırı|Batalha|PT|39.6592|-8.8261|kilise
733069|Horezu Manastırı|Japonia|RO|45.1686|24.0069|kilise
48353|Rion-Antirion Köprüsü|Batı Yunanistan|GR|38.3214|21.7728|kopru
936633|Bourbon Sarayı|Paris|FR|48.8621|2.3187|saray
756268|Stirling Kalesi|Stirling (konsey alanı)|GB|56.1239|-3.9478|kale
859010|Toompea Kalesi|Tallinn|EE|59.4356|24.7372|kale
1048381|Shanhai Geçidi|Qinhuangdao|CN|40.0092|119.7536|kale
328505|Bank of America Kulesi|New York|US|40.7553|-73.9842|kule
745016|Menara Kuala Lumpur|Kuala Lumpur|MY|3.1528|101.7037|kule
151765|Commerzbank Kulesi|Frankfurt|DE|50.1112|8.6744|kule
301815|Kazanlık Trak Mezarı|Kazanlık|BG|42.6256|25.3992|muze
506234|Vittorio Emanuele II Abidesi|Roma|IT|41.8947|12.4831|muze
573656|Schwerin Kalesi|Schwerin|DE|53.6242|11.4189|muze
688704|Viyana Doğa Tarihi Müzesi|Viyana|AT|48.2051|16.3599|muze
213958|HMS Victory|Portsmouth|GB|50.8018|-1.1096|muze
171255|Cutty Sark||GB|51.4828|-0.0097|muze
332219|Helsinki Olimpiyat Stadyumu|Helsinki|FI|60.1869|24.9261|stadyum
580480|Liberty Stadium, Swansea|Galler|GB|51.6422|-3.9351|stadyum
7419343|Levi's Stadyumu|Santa Clara|US|37.4034|-121.9700|stadyum
270474|Stadio Artemio Franchi|Firenze|IT|43.7808|11.2823|stadyum
152599|Stadion Nürnberg|Nürnberg|DE|49.4262|11.1256|stadyum
738044|Stadium Municipal|Toulouse|FR|43.5833|1.4341|stadyum
318851|II. Louis Stadı|Monako|MC|43.7278|7.4156|stadyum
116601|Nissan Stadyumu|Yokohama|JP|35.5100|139.6062|stadyum
1542454|Rönesans Barajı||ET|11.2142|35.0931|baraj
206219|Thăng Long İmparatorluk Kalesi|Hanoi|VN|21.0325|105.8397|kale
623345|Aquincum|Budapeşte|HU|47.5641|19.0495|kale
4243|Şeyh Safi Kompleksi|Erdebil şehristanı|IR|38.2486|48.2914|anit
650531|Sveshtari Trak Mezarı|Razgrad ili|BG|43.7450|26.7663|anit
147875|Çar Çanı|Moskova|RU|55.7508|37.6183|anit
337179|Özgürlük Anıtı|Riga|LV|56.9516|24.1132|anit
384813|Athena-Nike Tapınağı|Atina|GR|37.9715|23.7249|sutun
684072|Garni Tapınağı|Baş Gerni|AM|40.1120|44.7290|sutun
96401169|Ram Mandir|Ayodhya|IN|26.7956|82.1943|sutun
217043|Olduvai Geçidi|Arusha Region|TZ|-2.9833|35.3500|sutun
931434|Pantalica Nekropolü|Siraküza ili|IT|37.1333|14.9833|sutun
1160664|Lykeion|Atina|GR|37.9740|23.7433|sutun
541856|Canyonlands Ulusal Parkı|Utah|US|38.1669|-109.7600|agac
305169|Los Katíos Milli Parkı|Antioquia|CO|7.8000|-77.1500|agac
306216|Badlands Ulusal Parkı||US|43.7500|-102.5000|agac
281900|Sankt-Peterburg Camii|Sankt-Peterburg|RU|59.9552|30.3240|cami
732511|Aziz Giovanni Baptisteri|Firenze|IT|43.7731|11.2550|kilise
624556|Aziz Patrik Katedrali, New York|New York|US|40.7586|-73.9764|kilise
252575|York Katedrali|York|GB|53.9619|-1.0819|kilise
338665|Aziz Stefan Bazilikası|Budapeşte|HU|47.5008|19.0539|kilise
435829|Petäjävesi Eski Kilisesi|Petäjävesi|FI|62.2501|25.1839|kilise
748910|Uspenski Katedrali|Moskova|RU|55.7509|37.6171|kilise
1144626|Hor Virap Kilisesi|Şıklar|AM|39.8783|44.5761|kilise
827735|Kral Fehd Köprüsü|Bahreyn|SA|26.1825|50.3358|kopru
158822|Pontcysyllte Su kemeri||GB|52.9702|-3.0878|kopru
489820|Seokguram|Gyeongju|KR|35.7950|129.3492|magara
909799|Şanidar Mağarası|Erbil ili|IQ|36.8006|44.2433|magara
494577|Mavi Saray|Seul|KR|37.5867|126.9749|saray
743881|Hansaray|Bahçesaray|UA|44.7490|33.8821|saray
639208|Bodiam Kalesi|Bodiam|GB|51.0023|0.5435|kale
18640924|Landmark 81|Ho Chi Minh Kenti|VN|10.7950|106.7219|kule
656743|Kingdom Centre|Riyad|SA|24.7114|46.6744|kule
245246|CITIC Plaza|Guangzhou|CN|23.1444|113.3194|kule
125846|Q1|Queensland|AU|-28.0061|153.4294|kule
273593|École des Beaux-Arts|Paris|FR|48.8568|2.3333|muze
254156|Berlin Mısır Müzesi|Berlin|DE|52.5202|13.3977|muze
338330|Accademia|Venedik|IT|45.4311|12.3281|muze
463874|Darjeeling Himalaya Demiryolu||IN|27.0450|88.2672|muze
844427|Champaner-Pavagadh Arkeolojik Parkı||IN|22.4833|73.5333|muze
368737|Sevilla Olimpiyat Stadyumu|Sevilla|ES|37.4172|-6.0046|stadyum
155603|Volkswagen Arena|Wolfsburg|DE|52.4319|10.8039|stadyum
182864|San Mamés Stadyumu|Bilbao|ES|43.2642|-2.9494|stadyum
741157|Seramik Stadyumu|Vila-real|ES|39.9442|-0.1036|stadyum
123017|Carrow Road|Norwich|GB|52.6222|1.3092|stadyum
666183|Chivas Stadyumu|Zapopan|MX|20.6817|-103.4628|stadyum
754502|Stade Olympique Yves-du-Manoir|Colombes|FR|48.9314|2.2496|stadyum
278923|A. Le Coq Arena|Tallinn|EE|59.4213|24.7321|stadyum
619409|Falmer Stadium|Brighton & Hove|GB|50.8618|-0.0833|stadyum
642557|Hillsborough Stadyumu||GB|53.4114|-1.5006|stadyum
653535|Azadi Stadyumu|Tahran|IR|35.7244|51.2755|stadyum
464257|Omaha Sahili|Normandiya|FR|49.3689|-0.8686|plaj
778784|Bastille Meydanı|Paris|FR|48.8531|2.3691|meydan
643520|Vendôme Meydanı|Paris|FR|48.8675|2.3294|meydan
390243|Charles-de-Gaulle Meydanı|Paris|FR|48.8739|2.2947|meydan
160700|Katledilen Avrupalı Yahudiler Anıtı|Berlin|DE|52.5139|13.3789|anit
282275|Kosta Rika'nın taş küreleri|Puntaneras|CR|8.9114|-83.4775|sutun
677659|Maison carrée|Nîmes|FR|43.8382|4.3561|sutun
839456|Fustat|Kahire|EG|30.0050|31.2375|sutun
842328|Sangiran|Orta Cava|ID|-7.4500|110.8500|sutun
12193567|El-Mağtas|Balqa Yönetimi|JO|31.8372|35.5503|sutun
83397|İsviçre Ulusal Parkı|Graubünden|CH|46.7000|10.0950|agac
742315|Iguaçu Ulusal Parkı|Foz do Igacu|BR|-25.5000|-53.8000|agac
752218|Emas Ulusal Parkı|Chapadão do Céu|BR|-18.0833|-52.9167|agac
458423|Amboseli Ulusal Parkı||KE|-2.6500|37.2500|agac
1077596|Malavi Gölü Ulusal Parkı||MW|-14.0333|34.8833|agac
2605019|Khangchendzonga Ulusal Parkı||IN|27.6563|88.3123|agac
159144|Europa-Park|Rust|DE|48.2683|7.7208|agac
739341|Regent's Park|Westminster|GB|51.5322|-0.1567|agac
312342|Ezher|Kahire|EG|30.0457|31.2627|cami
312220|Zagreb Katedrali|Zagreb|HR|45.8144|15.9797|kilise
34562|San Cristóbal de La Laguna Katedrali|San Cristóbal de La Laguna|ES|28.4889|-16.3161|kilise
823412|Azize Margaret Kilisesi|Westminster|GB|51.4999|-0.1267|kilise
408847|Karl Kilisesi|Viyana|AT|48.1983|16.3719|kilise
217452|Vézelay Manastırı|Vézelay|FR|47.4664|3.7483|kilise
568214|Aleksandr Nevski Katedrali|Tallinn|EE|59.4358|24.7394|kilise
593147|Alcobaça Manastırı|Alcobaça e Vestiaria|PT|39.5486|-8.9786|kilise
69513|Pena Sarayı||PT|38.7878|-9.3906|kilise
209710|Russki Köprüsü|Vladivostok|RU|43.0636|131.9081|kopru
501003|Waterloo Köprüsü|Westminster|GB|51.5086|-0.1169|kopru
491677|Yosemite Şelaleleri||US|37.7550|-119.5973|selale
777882|Seljalandsfoss|Rangárþing eystra|IS|63.6155|-19.9883|selale
162052|Linderhof Sarayı|Ettal|DE|47.5716|10.9608|saray
322183|Riga Kalesi|Riga|LV|56.9509|24.1006|kale
694782|Vaduz Şatosu|Vaduz|LI|47.1394|9.5244|kale
606763|Kabus Anıtı|Gülistan Eyaleti|IR|37.2581|55.1690|kule
59483|Mercury City Tower|Moskova|RU|55.7506|37.5394|kule
382121|Nanjing Greenland Finans Merkezi|Nankin|CN|32.0625|118.7781|kule
236201|Shun Hing Square|Shenzhen|CN|22.5453|114.1056|kule
623612|Ara Pacis|Roma|IT|41.9064|12.4756|muze
239303|Art Institute of Chicago|Şikago|US|41.8794|-87.6239|muze
177174|İzlanda Penis Müzesi|Reykjavík|IS|64.1485|-21.9358|muze
270920|Royal Academy of Arts|Westminster|GB|51.5092|-0.1394|muze
637187|Ulusal Arkeoloji Müzesi|Atina|GR|37.9892|23.7322|muze
524249|Ulusal Antropoloji Müzesi|Meksiko|MX|19.4261|-99.1861|muze
1140429|Devlet Tarih Müzesi|Moskova|RU|55.7550|37.6181|muze
622671|Kral Baudouin Stadyumu|Brüksel Şehri|BE|50.8957|4.3341|stadyum
156630|BayArena|Leverkusen|DE|51.0383|7.0022|stadyum
1138684|Friends Arena|Solna|SE|59.3725|18.0000|stadyum
154475|Weserstadion|Bremen|DE|53.0664|8.8375|stadyum
619094|Dean Court|Bournemouth|GB|50.7353|-1.8383|stadyum
727078|Stockholm Olimpiyat Stadyumu|Stockholm|SE|59.3453|18.0789|stadyum
285531|El-Vakrah Stadyumu|El Vakra|QA|25.1598|51.5741|stadyum
206135|Red Bull Arena||AT|47.8162|12.9982|stadyum
208709|Ibrox Stadyumu||GB|55.8531|-4.3092|stadyum
593446|City Ground||GB|52.9400|-1.1328|stadyum
897533|Bramall Lane||GB|53.3703|-1.4708|stadyum
3058827|BBVA Stadyumu||MX|25.6702|-100.2437|stadyum
127097|Semperoper|Dresden|DE|51.0544|13.7353|sahne
638423|Bastille Opera Binası|Paris|FR|48.8519|2.3706|sahne
2914326|El Cem Amfitiyatrosu|El Cem|TN|35.2964|10.7069|sahne
623684|Arabat Dili||UA|45.7000|35.0000|plaj
733610|Erebuni Kalesi|Erivan|AM|40.1406|44.5379|kale
155093|Mannerheim Hattı|Leningrad eyaleti|RU|60.5000|29.4167|kale
622500|Château d'If|Marsilya|FR|43.2799|5.3251|kale
848912|Leicester Meydanı|Westminster|GB|51.5103|-0.1303|meydan
847613|Vaclav Meydanı|Prag|CZ|50.0823|14.4261|meydan
326183|Thomas Jefferson Anıtı|Washington|US|38.8814|-77.0367|anit
495276|Joseon Hanedanı Kraliyet Mezarları|Seul|KR|37.1972|128.4528|anit
820002|Mamayev Kurgan|Volgograd|RU|48.7414|44.5353|anit
408318|Bulguksa|Gyeongju|KR|35.7900|129.3322|anit
1143887|Somnat||IN|20.8880|70.4014|sutun
797120|Xochicalco|Miacatlán|MX|18.8043|-99.2966|sutun
753895|El Tajín|Veracruz|MX|20.4481|-97.3782|sutun
822842|Umm ar-Rasas||JO|31.4997|35.9197|sutun
739792|Bronx Hayvanat Bahçesi|New York|US|40.8503|-73.8783|agac
1046818|Chengde Dağ Konutu|Chengde|CN|40.9875|117.9375|agac
398108|Talampaya Millî Parkı|La Rioja Eyaleti|AR|-29.7958|-67.8112|agac
6870388|Białowieża Millî Parkı|Hajnówka|PL|52.7667|23.8667|agac
702489|Berchtesgaden Millî Parkı|Berchtesgaden|DE|47.5700|12.9600|agac
847690|Gran Paradiso Millî Parkı|Piyemonte|IT|45.5028|7.3100|agac
48608|Darién Millî Parkı|Darién|PA|7.7361|-77.5472|agac
877719|Fiordland Millî Parkı||NZ|-45.3860|167.3470|agac
856665|Gombe Deresi Ulusal Parkı||TZ|-4.6667|29.6333|agac
3076575|Pamir Millî Parkı||TJ|38.7412|72.1198|agac
842921|Sultan Ömer Ali Seyfeddin Camii|Bandar Seri Begavan|BN|4.8896|114.9391|cami
1476251|Selimiye Camii|Lefkoşa|CY|35.1764|33.3644|cami
820842|Şian Ulu Camii|Xi'an|CN|34.2634|108.9367|cami
334303|St. Augustine Manastırı|Canterbury|GB|51.2781|1.0882|kilise
167321|Aziz Andreas Kilisesi|Kiev|UA|50.4589|30.5181|kilise
391973|Šibenik Katedrali|Šibenik|HR|43.7356|15.8892|kilise
645105|Euphrasian Bazilikası|Piranse|HR|45.2286|13.5936|kilise
936285|Pannonhalma Manastırı|Pannonhalma|HU|47.5528|17.7611|kilise
464918|Fontenay Manastırı|Marmagne|FR|47.6397|4.3893|kilise
2423898|Hağpat Manastırı|Ağpat|AM|41.0937|44.7121|kilise
530129|Aranjuez Kraliyet Sarayı|Aranjuez|ES|40.0364|-3.6082|saray
935116|Sandringham House|Sandringham, Norfolk|GB|52.8297|0.5139|saray
940733|Christiansborg Sarayı||DK|55.6758|12.5789|saray
865913|Edo Kalesi|Tokyo|JP|35.6883|139.7544|kale
153426|Eltz Kalesi|Wierschem|DE|50.2050|7.3367|kale
648629|Nagoya Kalesi|Nagoya|JP|35.1856|136.8986|kale
660001|Hermann Kalesi||EE|59.3758|28.2014|kale
1407274|Bakü Televizyon Kulesi|Bakü|AZ|40.3514|49.8233|kule
57900|U.S. Bank Kulesi|Los Angeles|US|34.0510|-118.2544|kule
7969454|Merdeka 118|Kuala Lumpur|MY|3.1417|101.7007|kule
838780|Almas Kulesi|Dubai|AE|25.0688|55.1411|kule
217727|John Hancock Merkezi|Şikago|US|41.8989|-87.6231|kule
271695|Aon Merkezi|Şikago|US|41.8853|-87.6214|kule
546221|Trump International Hotel and Tower|Şikago|US|41.8891|-87.6267|kule
336246|Torre Glòries|Barselona|ES|41.4035|2.1895|kule
156198|Messeturm|Frankfurt|DE|50.1122|8.6528|kule
731126|J. Paul Getty Müzesi|Los Angeles|US|34.0775|-118.4750|muze
326193|Stutthof Toplama Kampı|Sztutowo|PL|54.3289|19.1539|muze
2664428|Azerbaycan Ulusal Tarih Müzesi|Bakü|AZ|40.3695|49.8401|muze
388448|Bargello|Firenze|IT|43.7704|11.2580|muze
595802|Plantin-Moretus Müzesi|Anvers|BE|51.2183|4.3982|muze
838691|Ulusal Doğa Tarihi Müzesi|Paris|FR|48.8422|2.3561|muze
165631|Gemäldegalerie, Berlin|Berlin|DE|52.5086|13.3647|muze
901371|Vasa Müzesi|Stockholm|SE|59.3281|18.0914|muze
857276|Musée d'Art Moderne de Paris|Paris|FR|48.8643|2.2978|muze
162077|Glyptothek|Münih|DE|48.1466|11.5658|muze
215295|Stade de Genève|Cenevre|CH|46.1778|6.1275|stadyum
639975|United Center|Illinois|US|41.8806|-87.6742|stadyum
841384|Stadion Poljud|İspelet|HR|43.5194|16.4317|stadyum
209725|Twickenham Stadyumu|Richmond upon Thames|GB|51.4561|-0.3417|stadyum
1164804|Toše Proeski Arena|Centar|MK|42.0057|21.4256|stadyum
619558|Portman Road|Ipswich|GB|52.0550|1.1453|stadyum
747541|Lyon Garı|Paris|FR|48.8447|2.3736|tren
36833|Macar Devlet Operası Konağı|Budapeşte|HU|47.5028|19.0583|sahne
913334|Nurek Barajı||TJ|38.3712|69.3482|baraj
616334|Vyšehrad|Prag|CZ|50.0644|14.4176|kale
524253|Batı Şeria duvarı||IL|31.8907|35.1617|kale
15124814|Spagna Meydanı|Roma|IT|41.9059|12.4821|meydan
421678|Eski Kent Meydanı|Prag|CZ|50.0875|14.4214|meydan
252648|Marienplatz|Münih|DE|48.1372|11.5753|meydan
770847|Augustus Anıt Mezarı|Roma|IT|41.9061|12.4764|anit
2027162|Gateway Arch|St. Louis|US|38.6246|-90.1850|anit
672444|Bronz Atlı|Sankt-Peterburg|RU|59.9364|30.3022|anit
239748|Sammallahdenmäki|Rauma|FI|61.1177|21.7752|anit
631104|Arc de Triomphe du Carrousel|Paris|FR|48.8617|2.3328|anit
742362|Olomouc'taki Kutsal Teslis Sütunu|Olomouc|CZ|49.5940|17.2505|anit
1791841|İmam Rıza Türbesi||IR|36.2880|59.6157|anit
45690|Dambulla mağara tapınağı|Matale District|LK|7.8567|80.6492|sutun
753791|Vesta Tapınağı|Roma|IT|41.8917|12.4862|sutun
1123019|Olimpos Zeus Tapınağı|Atina|GR|37.9694|23.7331|sutun
735914|Jokhang Tapınağı|Lhasa, Tibet|CN|29.6531|91.1322|sutun
422929|Sarazm|Sogd|TJ|39.5167|67.5667|sutun
392725|Shuruppak|Kadisiye ili|IQ|31.7774|45.5098|sutun
613676|Moskova Hayvanat Bahçesi|Moskova|RU|55.7619|37.5772|agac
598892|Padova Botanik Bahçesi|Padova|IT|45.3995|11.8807|agac
3895620|Zhangjiajie Ulusal Orman Parkı|Zhangjiajie|CN|29.3274|110.4160|agac
306193|Channel Adaları Ulusal Parkı||US|33.6600|-119.6400|agac
13220079|Ichkeul Gölü|Binzert ili|TN|37.1234|9.6554|agac
1474363|Pendjari Ulusal Parkı|Atakora Departmanı|BJ|11.2500|1.5181|agac
944329|Mount Rainier Ulusal Parkı||US|46.8500|-121.7500|agac
1763364|Rapa Nui Millî Parkı|Paskalya Adası (il)|CL|-27.0729|-109.3486|agac
828404|Yoho Millî Parkı||CA|51.3953|-116.4870|agac
165401|Mainau Adası|Constance|DE|47.7050|9.1953|agac
639503|Ischigualasto Millî Parkı|San Juan eyaleti|AR|-30.1168|-67.9118|agac
119892|Green Park|Westminster|GB|51.5042|-0.1436|agac
843997|Tokyo Disneyland|Urayasu|JP|35.6328|139.8806|agac
309484|El-Askeri Camii|Samarra|IQ|34.1989|43.8736|cami
810139|Padovalı Antonio Bazilikası|Padova|IT|45.4014|11.8805|kilise
51175|Santa Maria Novella Bazilikası|Firenze|IT|43.7743|11.2494|kilise
5901|Meryem Ana Katedrali|Anvers|BE|51.2203|4.4002|kilise
638250|Notre-Dame du Haut|Ronchamp|FR|47.7045|6.6206|kilise
493133|Matthias Kilisesi|Budapeşte|HU|47.5019|19.0342|kilise
752318|Nepomuklu Aziz John Hac Kilisesi|Žďár nad Sázavou|CZ|49.5800|15.9419|kilise
56004|Corvey İmparatorluk Manastırı|Höxter|DE|51.7778|9.4100|kilise
1975614|Sanahin Manastırı|Alaverdi|AM|41.0872|44.6661|kilise
740076|Nea Moni|Sakız|GR|38.3739|26.0556|kilise
1137661|Graçaniçe Manastırı|Graçaniçe|XK|42.5983|21.1933|kilise
334186|Saint-Germain-des-Prés Manastırı|Paris|FR|48.8539|2.3344|kilise
849517|Visoki Dečani|Deçani|RS|42.5469|20.2664|kilise
736692|Mesih Manastırı, Tomar|Tomar e Santa Maria dos Olivais|PT|39.6036|-8.4193|kilise
844841|Hosios Lukas Manastırı|Distomo-Arahova-Antikira|GR|38.3951|22.7463|kilise
838256|Ferapontov Manastırı||RU|59.9564|38.5675|kilise
919184|Krubera mağarası|Abhazya Özerk Cumhuriyeti|GE|43.4097|40.3622|magara
2425839|Abomey Kraliyet Sarayları|Abomey|BJ|7.1864|1.9940|saray
848394|Lateran Sarayı|Roma|IT|41.8867|12.5053|saray
203797|Eggenberg Şatosu|Graz|AT|47.0739|15.3913|saray
197889|Zhongnanhai|Pekin|CN|39.9114|116.3806|saray
852429|Mukden Sarayı|Shenyang|CN|41.7958|123.4500|saray
742767|Dublin Kalesi|Dublin|IE|53.3431|-6.2674|kale
613355|Kumamoto Kalesi|Kumamoto|JP|32.8061|130.7060|kale
907052|Shuri Kalesi|Naha|JP|26.2170|127.7195|kale
2375603|Kamaniçe Kalesi|Kamaniçe|UA|48.6733|26.5625|kale
1353643|Kırlangıç Yuvası|Gaspra|UA|44.4306|34.1285|kale
739612|Matsumoto Kalesi|Matsumoto|JP|36.2389|137.9692|kale
1768091|Kuressaare Kalesi||EE|58.2469|22.4793|kale
852032|Burana kulesi|Çüy İli|SU|42.7465|75.2504|kule
216865|Transamerica Piramidi|San Francisco|US|37.7951|-122.4027|kule
754321|CCTV Genel Merkezi|Pekin|CN|39.9138|116.4580|kule
1327886|Musée Marmottan Monet|Paris|FR|48.8593|2.2674|muze
637248|Napoli Ulusal Arkeoloji Müzesi|Napoli|IT|40.8536|14.2506|muze
494407|Kore Ulusal Müzesi|Seul|KR|37.5239|126.9803|muze
157003|Berlin Yahudi Müzesi|Berlin|DE|52.5023|13.3954|muze
155921|Bletchley Park|Milton Keynes|GB|51.9981|-0.7411|muze
942713|National Gallery||GB|55.9509|-3.1957|muze
10626|Vicarage Road|Watford|GB|51.6499|-0.4016|stadyum
330731|Boleyn Ground|Upton Park|GB|51.5319|0.0394|stadyum
39069592|Puskás Arena|Budapeşte|HU|47.5030|19.0979|stadyum
780526|Stadio Atleti Azzurri d'Italia|Bergamo|IT|45.7089|9.6808|stadyum
1132413|Soldier Field|Şikago|US|41.8625|-87.6167|stadyum
499855|La Bombonera|Buenos Aires|AR|-34.6356|-58.3646|stadyum
126844|Estadio Benito Villamarín|Sevilla|ES|37.3564|-5.9816|stadyum
757182|Stadio Renato Dall'Ara|Bologna|IT|44.4922|11.3098|stadyum
328698|Stadio San Nicola|Bari|IT|41.0847|16.8401|stadyum
1053455|Stade de la Beaujoire|Nantes|FR|47.2561|-1.5247|stadyum
753529|Yankee Stadium|New York|US|40.8296|-73.9264|stadyum
216167|Hypo-Arena|Klagenfurt|AT|46.6088|14.2783|stadyum
287359|José Alvalade Stadyumu|Lizbon|PT|38.7612|-9.1608|stadyum
245085|Ewood Park|Blackburn|GB|53.7286|-2.4892|stadyum
822886|Riverside Stadium|Middlesbrough|GB|54.5783|-1.2169|stadyum
754485|Roma Termini İstasyonu|Roma|IT|41.9006|12.5018|tren
801193|Milano Merkez Tren İstasyonu|Milano|IT|45.4857|9.2040|tren
757180|Doğu Garı|Paris|FR|48.8769|2.3592|tren
795691|Waterloo İstasyonu|Lambeth|GB|51.5031|-0.1132|tren
283196|Tokyo İstasyonu|Tokyo|JP|35.6808|139.7669|tren
631114|Montparnasse Garı|Paris|FR|48.8393|2.3183|tren
958961|Roma Tiyatrosu|Vaucluse|FR|44.1358|4.8089|sahne
330375|Folies Bergère|Paris|FR|48.8742|2.3450|sahne
191697|Peñón de Alhucemas|Melilla|ES|35.2135|-3.8895|kale
465345|Namdaemun|Seul|KR|37.5600|126.9753|kale
2584192|Cumhuriyet Meydanı|Erivan|AM|40.1775|44.5126|meydan
824997|Popolo Meydanı|I. Municipio|IT|41.9107|12.4763|meydan
265384|Marcus Aurelius Sütunu|Roma|IT|41.9008|12.4800|anit
508040|Koutammakou|Kara|BJ|10.0674|1.1345|anit
842089|Nelson Sütunu|Westminster|GB|51.5078|-0.1279|anit
627114|İşçi ve Çiftçi Kadın Heykeli|Moskova|RU|55.8282|37.6467|anit
846901|Senegambia'daki Taş Çemberler||SN|13.6911|-15.5225|anit
489795|Haeinsa|Güney Gyeongsang|KR|35.8000|128.1000|sutun
311581|Ramesseum|Luksor|EG|25.7278|32.6106|sutun
1153959|Thinis|Sevhac|EG|26.3333|31.9000|sutun
750212|Set Maat||EG|25.7283|32.6014|sutun
630135|Gardens by the Bay|Singapur|SG|1.2833|103.8653|agac
1544213|Büyük Himalaya Milli Parkı|Himaçhal Pradeş|IN|31.8043|77.9510|agac
575822|Tumucumaque Milli Parkı|Oiapoque|BR|1.8833|-53.0833|agac
239304|Krater Gölü Ulusal Parkı||US|42.9119|-122.1481|agac
305880|Gunnison'un Black Kanyonu Ulusal Parkı||US|38.5800|-107.7275|agac
741610|Ordesa ve Perdido Dağı Millî Parkı|Aragon|ES|42.6717|0.0556|agac
903323|Kootenay Millî Parkı||CA|50.8831|-116.0490|agac
1466242|Ranthambore Millî Parkı||IN|26.0173|76.5026|agac
855493|Rusya Fuar Merkezi|Moskova|RU|55.8297|37.6322|agac
340549|Ahmet Kadirov Camii|Grozni|RU|43.3175|45.6939|cami
753721|Modena Katedrali|Modena|IT|44.6464|10.9253|kilise
963954|Scrovegni Şapeli|Padova|IT|45.4118|11.8795|kilise
5920|Trier Katedrali|Trier|DE|49.7561|6.6431|kilise
1754247|Pisa Katedrali|Pisa|IT|43.7233|10.3955|kilise
1143171|Azize Meryem Bazilikası|Kraków|PL|50.0617|19.9392|kilise
579004|Ely Katedrali|Ely|GB|52.3986|0.2639|kilise
1453427|Týn Kilisesi|Prag|CZ|50.0877|14.4227|kilise
691813|Vardzia|Samtshe-Cavaheti|GE|41.3808|43.2838|kilise
750248|Santa María de Guadalupe Kraliyet Manastırı|Guadalupe|ES|39.4528|-5.3275|kilise
284444|Pont Saint-Bénézet|Avignon|FR|43.9539|4.8050|kopru
38120|Kaieteur Şelalesi|Potaro-Siparuni|GY|5.1781|-59.4823|selale
1137629|Goðafoss|Þingeyjarsveit|IS|65.6831|-17.5504|selale
1643788|Kapova Mağarası|Böryen ili|RU|53.0444|57.0639|magara
848386|Farnese Sarayı|Roma|IT|41.8947|12.4708|saray
562529|Namhansanseong|Gwangju|KR|37.4780|127.1842|kale
253241|Su Nuraxi|Barumini|IT|39.7029|8.9999|kule
722125|Sky Tower||NZ|-36.8485|174.7623|kule
208234|Broadway Kulesi||GB|52.0242|-1.8358|kule
557933|Al Hamra Kulesi|Kuveyt|KW|29.3786|47.9928|kule
337631|Tuntex Sky Kulesi||TW|22.6117|120.3000|kule
238990|ABD Holokost'u Anma Müzesi|Washington|US|38.8867|-77.0325|muze
752669|Ulusal Hava ve Uzay Müzesi|Washington|US|38.8883|-77.0200|muze
1094338|Bilim ve Endüstri Şehri|Paris|FR|48.8956|2.3881|muze
743206|Musée Picasso|Paris|FR|48.8597|2.3624|muze
649250|Royal Ontario Müzesi|Toronto|CA|43.6676|-79.3947|muze
1232180|Granada Üniversitesi|Granada|ES|37.1849|-3.6009|muze
1895953|Musée National d'Art Moderne|Paris|FR|48.8606|2.3523|muze
154775|Tsitsernakaberd|Erivan|AM|40.1858|44.4881|muze
162111|Alte Nationalgalerie|Berlin|DE|52.5208|13.3984|muze
636774|Tapınaklar Vadisi|Agrigento|IT|37.2897|13.5900|muze
844926|Munch Müzesi|Oslo|NO|59.9057|10.7553|muze
920206|Grimeton Radyo İstasyonu||SE|57.1140|12.4044|muze
290801|Boris Paiçadze Dinamo Arena|Tiflis|GE|41.7230|44.7897|stadyum
478225|Croke Park|Dublin|IE|53.3608|-6.2511|stadyum
640031|Stadio Friuli|Udine|IT|46.0816|13.2001|stadyum
204484|Tivoli-Neu|Innsbruck|AT|47.2560|11.4108|stadyum
683493|Hrazdan Stadyumu|Erivan|AM|40.1803|44.4944|stadyum
154298|Fritz Walter Stadyumu|Kaiserslautern|DE|49.4344|7.7758|stadyum
1070150|Jan Breydel Stadyumu|Brugge|BE|51.1933|3.1813|stadyum
630160|KCOM Stadyumu|Kingston upon Hull|GB|53.7461|-0.3678|stadyum
1138958|Tevfik Behramov Stadyumu|Bakü|AZ|40.3973|49.8524|stadyum
242772|Reebok Stadium||GB|53.5806|-2.5356|stadyum
5364202|The O2 Arena||GB|51.5029|0.0032|stadyum
801447|Shinjuku İstasyonu|Tokyo|JP|35.6908|139.7003|tren
947597|Şam Kapısı|Kudüs|PS|31.7816|35.2305|kale
281330|Servius Surları|Roma|IT|41.9017|12.5017|kale
874832|Venezia Meydanı|Roma|IT|41.8964|12.4825|meydan
24009481|Ağlama Duvarı Meydanı|Kudüs|IL|31.7765|35.2337|meydan
258348|Câmiü'l-Fenâ|Merakeş|MA|31.6260|-7.9891|meydan
2389195|Ermenistan Ana|Erivan|AM|40.1953|44.5248|anit
162353|Septimius Severus Kemeri|Roma|IT|41.8928|12.4847|anit
217447|Verla|Kouvola|FI|61.0620|26.6400|anit
910180|İlk Çin İmparatoru'nun Mozolesi|Xi'an|CN|34.3817|109.2539|anit
1130019|Kremlin Duvarı Mezarlığı|Moskova|RU|55.7538|37.6193|anit
756824|Hephaistos Tapınağı|Atina|GR|37.9756|23.7214|sutun
277525|Koguryo Mezarları Kompleksi|Güney Pyongan|KP|38.8631|125.4150|sutun
174139|Iwami Ginzan Gümüş Madeni|Ōda|JP|35.1072|132.4375|sutun
876451|Fuerte de Samaipata|Santa Cruz Departmanı|BO|-18.1784|-63.8190|sutun
1000577|Cermo|Çemçemal|IQ|35.5558|44.9303|sutun
828336|Sacsayhuamán|Cusco|PE|-13.5078|-71.9822|sutun
754791|Twyfelfontein|Kunene|NA|-20.5956|14.3726|sutun
682558|Delfi kâhinleri||GR|38.4822|22.5011|sutun
2297522|Sofiyivka|Uman|UA|48.7631|30.2225|agac
1144337|Suzhou Klasik Bahçeleri|Wuzhong|CN|31.3267|120.6256|agac
629436|Morne Trois Pitons Milli Parkı|Dominika|DM|15.2667|-61.2833|agac
1648266|Nanda Devi Ulusal Parkı|Uttarakhand|IN|30.4186|79.8497|agac
13469680|Belovejskaya Puşa Millî Parkı||BY|52.4400|23.8200|agac
1427197|Big Bend Ulusal Parkı||US|29.2500|-103.2500|agac
866080|Biscayne Ulusal Parkı|Florida|US|25.5019|-80.1810|agac
941412|Rio Abiseo Milli Parkı||PE|-7.7500|-77.2500|agac
902778|Waterton Lakes Ulusal Parkı|Improvement District No. 4|CA|49.0500|-113.9333|agac
909755|Desembarco del Granma Milli Parkı||CU|19.8833|-77.6333|agac
3679864|Moskova Ulu Camii|Moskova|RU|55.7792|37.6269|cami
2334553|Mescid-i Kıbleteyn|Medine|SA|24.4841|39.5789|cami
2352054|Vezir Han Camii|Lahor|PK|31.5831|74.3233|cami
856356|Şeyh Lütfullah Camii|İsfahan|IR|32.6575|51.6785|cami
210869|Concepción Katedrali|Concepcion|CL|-36.8275|-73.0513|kilise
573881|San Lorenzo Bazilikası|Firenze|IT|43.7750|11.2539|kilise
1335201|St Martin-in-the-Fields|Westminster|GB|51.5089|-0.1269|kilise
513821|Sedlec'in iskelet kilisesi|Kutná Hora|CZ|49.9620|15.2883|kilise
757067|Saint John Manastırı, Müstair|Val Müstair|CH|46.6298|10.4483|kilise
554947|Tatev Manastırı|Tatev|AM|39.3794|46.2500|kilise
1262226|jvari|Mtsheta|GE|41.8384|44.7333|kilise
1142337|Sopoćani||RS|43.1189|20.4228|kilise
1132510|Pontchartrain Gölü Geçidi||US|30.1997|-90.1228|kopru
639731|Krimmler şelalesi|Krimml|AT|47.1981|12.1714|selale
1130718|Skógafoss||IS|63.5321|-19.5114|selale
1355749|Gorham's Mağarası|Cebelitarık|GB|36.1208|-5.3424|magara
317091|Bellevue Sarayı|Berlin|DE|52.5175|13.3533|saray
622438|Domus Aurea||IT|41.8914|12.4953|saray
644464|Akershus Kalesi|Oslo|NO|59.9066|10.7362|kale
579331|Hasan Kulesi||MA|34.0241|-6.8227|kule
1047061|Büyük Vahşi Kaz Pagodası|Xi'an|CN|34.2198|108.9593|kule
648338|Rose Kulesi|Dubai Emirliği|AE|25.2117|55.2767|kule
494895|Lotte World Tower|Seul|KR|37.5125|127.1025|kule
112640|Central Plaza|Hong Kong|CN|22.2800|114.1736|kule
2087788|Ermenistan Millî Galerisi|Erivan|AM|40.1788|44.5142|muze
150066|Pinacoteca di Brera|Milano|IT|45.4720|9.1878|muze
510324|Philadelphia Museum of Art|Philadelphia|US|39.9658|-75.1814|muze
598646|Lozan Olimpiyatlar Müzesi|Lozan|CH|46.5086|6.6339|muze
176251|Thyssen-Bornemisza Müzesi|Madrid|ES|40.4160|-3.6949|muze
421084|Akropolis Müzesi|Atina|GR|37.9684|23.7285|muze
840886|Güzel Sanatlar Müzesi|Budapeşte|HU|47.5159|19.0768|muze
749808|İmparatorluk Savaş Müzesi|Southwark Londra|GB|51.4958|-0.1086|muze
849784|Los Angeles Memorial Coliseum|Los Angeles|US|34.0142|-118.2878|stadyum
17489|João Havelange Stadyumu|Rio de Janeiro|BR|-22.8932|-43.2923|stadyum
154074|Borussia-Park|Mönchengladbach|DE|51.1746|6.3855|stadyum
842077|Ricoh Arena|Coventry|GB|52.4481|-1.4956|stadyum
262326|Lotto Park|Anderlecht|BE|50.8342|4.2983|stadyum
815833|Stade de la Mosson|Montpellier|FR|43.6206|3.8128|stadyum
473223|Stage Front Stadium|Cornellà de Llobregat|ES|41.3479|2.0757|stadyum
917845|Estadio Anoeta|San Sebastián|ES|43.3014|-1.9736|stadyum
594994|Şili Ulusal Stadyumu|Ñuñoa|CL|-33.4644|-70.6106|stadyum
482446|Saitama Stadyumu 2002|Saitama|JP|35.9031|139.7175|stadyum
985210|Victoria İstasyonu|Westminster|GB|51.4950|-0.1436|tren
697300|Viyana Merkez Tren İstasyonu|Viyana|AT|48.1850|16.3778|tren
827401|Teatro Colón|Buenos Aires|AR|-34.6011|-58.3831|sahne
312576|Berlin Devlet Operası|Berlin|DE|52.5167|13.3947|sahne
474998|Pula Arena|Pola|HR|44.8730|13.8500|sahne
684661|Jet d'eau|Cenevre|CH|46.2074|6.1559|cesme
1367609|Kariba Barajı||ZW|-16.5217|28.7614|baraj
689454|Danevirke|Schleswig-Holstein|DE|54.4775|9.4867|kale
1988240|Kahire Kalesi|Kahire|EG|30.0294|31.2614|kale
988400|Mangup|Kırım Özerk Cumhuriyeti|UA|44.5931|33.8014|kale
1123493|Plaza Mayor, Madrid|Madrid|ES|40.4155|-3.7074|meydan
369075|Fokas Sütunu|Roma|IT|41.8925|12.4847|anit
1106930|Le Gua|Grenoble|FR|45.0253|5.6478|anit
833850|Carnac taşları|Carnac|FR|47.5933|-3.0797|anit
334704|Orhun Yazıtları||MN|47.5606|102.8411|anit
61094|Byōdō-in|Uji|JP|34.8894|135.8078|sutun
841207|Heraion|Doğu Sisam|GR|37.6719|26.8856|sutun
746102|Cloaca Maxima|Roma|IT|41.8889|12.4803|sutun
216568|İmparatorluk Forumları|Roma|IT|41.8944|12.4856|sutun
155043|Makli Tepe|Thatta|PK|24.7611|67.9000|sutun
1916655|Hovgården|Ekerö|SE|59.3600|17.5200|sutun
817286|Beni Hasan|Minye|EG|27.9314|30.8753|sutun
1017178|Çufutkale|Bahçesaray Rayonu|UA|44.7410|33.9245|sutun
155222|DKM Scharnhorst||NO|72.2667|28.6833|sutun
818395|San Diego Hayvanat Bahçesi|San Diego|US|32.7361|-117.1514|agac
127963|Eram Bahçesi|Fars|IR|29.6358|52.5256|agac
829338|Carlton Bahçeleri||AU|-37.8061|144.9700|agac
1356828|Nyungwe Ormanı|Ruanda|RW|-2.5282|29.2758|agac
129902|Capitol Reef Ulusal Parkı||US|38.2000|-111.1670|agac
609353|Tatra Millî Parkı|Küçük Polonya Voyvodalığı|PL|49.2500|19.9333|agac
1572525|Słowiński Millî Parkı|Pomeranya Voyvodalığı|PL|54.7032|17.3069|agac
1819232|Kaeng Krachan Millî Parkı|Hua Hin|TH|12.7989|99.4533|agac
200521|Brimstone Hill Kalesi Milli Parkı|Saint Thomas Middle Island|KN|17.3474|-62.8357|agac
1507799|Slovak Cenneti Millî Parkı|Rožňava ili|SK|48.9083|20.4000|agac
843075|Amerikan Samoası Ulusal Parkı|Amerikan Samoası|US|-14.2583|-170.6833|agac
804881|Bale Dağları Millî Parkı||ET|6.7500|39.7500|agac
1163799|North Cascades Ulusal Parkı||US|48.4831|-120.9114|agac
945780|Sarek Ulusal Parkı|Jokkmokk|SE|67.2883|17.6691|agac
1137669|Theodore Roosevelt Ulusal Parkı||US|46.9667|-103.4500|agac
1539772|Trakai Tarihi Millî Parkı||LT|54.6390|24.9361|agac
157543|Dessau-Wörlitz'teki Bahçe Krallığı|Saksonya-Anhalt|DD|51.8636|12.2814|agac
1356818|Negara Camii|Kuala Lumpur|MY|3.1419|101.6917|cami
683511|Amr b. As Camii|Gize|EG|30.0101|31.2332|cami
773704|İmam Hüseyin Türbesi|Kerbela|IQ|32.6164|44.0325|cami
754397|Dohány Sokağı Sinagogu|Budapeşte|HU|47.4959|19.0607|sinagog
867329|San Carlo alle Quattro Fontane Kilisesi|Roma|IT|41.9018|12.4907|kilise
730019|Kasımiye Camii|Selanik|GR|40.6388|22.9479|kilise
36996|Tiflis Kutsal Teslis Katedrali|Tiflis|GE|41.6975|44.8167|kilise
1478407|Palermo Katedrali|Palermo|IT|38.1144|13.3561|kilise
158324|Sankt Michael Kilisesi|Hildesheim|DE|52.1529|9.9435|kilise
167231|Hildesheim Katedrali|Hildesheim|DE|52.1489|9.9472|kilise
5924|Bamberg Katedrali|Bamberg|DE|49.8907|10.8825|kilise
1423005|Nantes Katedrali|Nantes|FR|47.2184|-1.5502|kilise
5938|Naumburg Katedrali|Naumburg|DE|51.1547|11.8039|kilise
258908|Salzburg Katedrali|Salzburg|AT|47.7978|13.0469|kilise
519614|Wells Katedrali|Wells|GB|51.2104|-2.6437|kilise
613788|Aziz Nicholas Kilisesi|Tallinn|EE|59.4359|24.7428|kilise
917830|Başmelek Katedrali|Moskova|RU|55.7503|37.6178|kilise
1140434|Solovetski Manastırı||RU|65.0244|35.7106|kilise
5482413|Francis Scott Key Köprüsü|Baltimore|US|39.2169|-76.5283|kopru
1329141|Arts Köprüsü|Paris|FR|48.8583|2.3378|kopru
837291|SNP Köprüsü|Bratislava|SK|48.1383|17.1044|kopru
504710|Normandiya Köprüsü|Le Havre|FR|49.4322|0.2739|kopru
216061|Amerika Köprüsü|Balboa|PA|8.9431|-79.5650|kopru
495475|Murchison Şelaleleri|Uganda|UG|2.2783|31.6856|selale
1135796|Naracoorte Mağaraları Milli Parkı|Güney Avustralya|AU|-37.0361|140.7967|magara
683110|Head-Smashed-In Buffalo Jump|Municipal District of Willow Creek No. 26|CA|49.7494|-113.6250|magara
62364|Kraliyet Köşkü|Brighton & Hove|GB|50.8224|-0.1377|saray
126576|Corvin Kalesi|Hunedoara ili|RO|45.7491|22.8883|kale
754194|Aziz Mark'ın Çan kulesi|Venedik|IT|45.4340|12.3390|kule
372717|Rüzgâr Kulesi|Atina|GR|37.9742|23.7270|kule
80499|Alev Kuleleri|Bakü|AZ|40.3597|49.8261|kule
680614|Comcast Building|New York|US|40.7590|-73.9794|kule
1043438|Guangzhou Uluslararası Finans Merkezi|Guangzhou|CN|23.1203|113.3181|kule
587108|Yokohama Landmark Tower|Yokohama|JP|35.4547|139.6317|kule
1077308|Ping An Finance Centre|Shenzhen|CN|22.5367|114.0503|kule
3176133|Louvre Abu Dabi Müzesi|Abu Dabi|AE|24.5330|54.4000|muze
521251|Irak Ulusal Müzesi|Bağdat|IQ|33.3286|44.3858|muze
1277585|Kunstkamera|Sankt-Peterburg|RU|59.9417|30.3044|muze
653858|Barbican Centre|Londra Şehri|GB|51.5202|-0.0950|muze
917820|Londra Müzesi|Londra Şehri|GB|51.5179|-0.1048|muze
155999|Rammelsberg|Landkreis Goslar|DE|51.8875|10.4317|muze
153306|Varşova Ulusal Müzesi|Varşova|PL|52.2317|21.0247|muze
195436|Tate Britain|Westminster|GB|51.4911|-0.1275|muze
167863|Musée du Quai Branly|Paris|FR|48.8608|2.2975|muze
860994|Guimet Müzesi|Paris|FR|48.8653|2.2939|muze
22130|Estadio Riazor|A Coruña|ES|43.3687|-8.4174|stadyum
76318|Rogers Centre|Toronto|CA|43.6414|-79.3892|stadyum
17394000|Ferencváros Stadyumu|Budapeşte|HU|47.4753|19.0961|stadyum
167418|WWK Arena|Augsburg|DE|48.3233|10.8859|stadyum
129870|Rhein-Neckar-Arena|Sinsheim|DE|49.2390|8.8883|stadyum
1049601|Windsor Park|Belfast|GB|54.5825|-5.9550|stadyum
1044613|Helsinki Garı|Helsinki|FI|60.1710|24.9414|tren
747506|Saint-Lazare Garı|Paris|FR|48.8769|2.3244|tren
659138|Marcello Tiyatrosu|Roma|IT|41.8919|12.4795|sahne
5601|Vistül Kordonu|Baltiysk|RU|54.4000|19.5000|plaj
910189|San Pedro de la Roca Kalesi|Santiago de Cuba|CU|19.9687|-75.8703|kale
206236|Erbil Kalesi|Erbil|IQ|36.1910|44.0090|kale
28303|Campo de' Fiori Meydanı|Roma|IT|41.8957|12.4720|meydan
72218|Kim İl-sung Meydanı|Pyongyang|KP|39.0195|125.7525|meydan
713628|Vietnam Şehitleri Anıtı|Washington|US|38.8911|-77.0478|anit
10810559|Trang An|Ninh Bình|VN|20.2567|105.8964|anit
122026|Zeche Zollverein|Essen|DE|51.4865|7.0441|anit
606069|Kumsusan Güneş Sarayı|Pyongyang|KP|39.0633|125.7891|anit
1154819|Mao Zedong Anıt Mezarı|Pekin|CN|39.9010|116.3916|anit
746721|Saturno Tapınağı|Roma|IT|41.8924|12.4841|sutun
374149|Flaminia Sokağı|Roma|IT|42.7303|12.5868|sutun
1344411|Fanagoria|Krasnodar Krayı|RU|45.2781|36.9749|sutun
748108|Nemea||GR|37.8090|22.7103|sutun
832262|Chongoni Kaya Sanatı Bölgesi||MW|-14.2933|34.2792|sutun
822607|Kensington Gardens|Westminster|GB|51.5072|-0.1803|agac
746216|Ueno Parkı|Tokyo|JP|35.7122|139.7711|agac
609902|Katmai Ulusal Parkı ve Koruma Bölgesi|Alaska|US|58.5000|-155.0000|agac
2603196|Chiribiquete Ulusal Parkı|Caquetá|CO|0.7006|-72.8054|agac
676206|Saguaro Ulusal Parkı||US|32.2022|-110.6109|agac
1950336|Cook Dağı Millî Parkı||NZ|-43.7333|170.1000|agac
1262800|Sutjeska Milli Parkı|Güzelhisar|BA|43.3370|18.6840|agac
1137401|Shenandoah Ulusal Parkı|Virginia|US|38.5333|-78.3500|agac
936623|Kings Canyon Ulusal Parkı||US|36.7893|-118.6729|agac
1137640|Haleakala Ulusal Parkı||US|20.7204|-156.1551|agac
748637|Rila Millî Parkı||BG|42.1833|23.5833|agac
953092|Abisko Millî Parkı||SE|68.3243|18.6807|agac
212248|Ibirapuera Parkı|São Paulo|BR|-23.5883|-46.6589|agac
694020|Großer Tiergarten|Berlin|DE|52.5167|13.3667|agac
264752|Prater|Viyana|AT|48.2161|16.3956|agac
652046|Mehmet Ali Paşa Camii|Kahire|EG|30.0286|31.2597|cami
1548443|Sultan Kabus Ulu Camii|Maskat|OM|23.5839|58.3892|cami
2393680|Gevherşad Camii||IR|36.2875|59.6147|cami
741051|Roma Katakombları|Roma|IT|41.8944|12.4983|kilise
592244|Santa Sabina Bazilikası|Roma|IT|41.8844|12.4797|kilise
686773|Aula Palatina|Trier|DE|49.7533|6.6433|kilise
958699|Torino Katedrali|Torino|IT|45.0733|7.6854|kilise
613619|Aziz John Eş Katedrali|Valletta|MT|35.8978|14.5128|kilise
462702|Trodos Bölgesi'ndeki Boyalı Kiliseler|Lefkoşa kazası|CY|34.9203|33.0958|kilise
170123|Aziz Hedwigs Katedrali|Berlin|DE|52.5158|13.3947|kilise
1130266|Lambeth Sarayı|Lambeth|GB|51.4956|-0.1197|kilise
1133075|Aziz Nikolaos Kilisesi|Stockholm|SE|59.3258|18.0706|kilise
48605|Léon Katedrali|León ili|NI|12.4350|-86.8781|kilise
834511|Aziz Olaf Kilisesi|Tallinn|EE|59.4414|24.7478|kilise
1774129|Saint-Savin-sur-Gartempe Manastır Kilisesi|Saint-Savin|FR|46.5648|0.8660|kilise
946428|Aleksandr Nevski Manastırı|Sankt-Peterburg|RU|59.9211|30.3885|kilise
326249|Hangzhou Körfezi Köprüsü|Zhejiang|CN|30.4500|121.1333|kopru
203004|Tuna Köprüsü|Yergöğü|BG|43.8875|26.0072|kopru
1141014|Humber Köprüsü||GB|53.7069|-0.4500|kopru
37580|Kegon Şelalesi|Nikkō|JP|36.7379|139.5020|selale
820872|Ca' d'Oro|Venedik|IT|45.4406|12.3339|saray
565521|Clarence House|Westminster|GB|51.5040|-0.1385|saray
867537|Norbulingka|Lhasa, Tibet|CN|29.6523|91.0953|saray
200693|Kroměříž Kalesi|Kroměříž|CZ|49.3003|17.3931|saray
55264655|Elmina Kalesi||GH|5.0827|-1.3481|kale
79217|Predjama Kalesi|Postojna|SI|45.8152|14.1276|kale
941276|warwick castle||GB|52.2796|-1.5856|kale
201902|Mole Antonelliana|Torino|IT|45.0690|7.6932|kule
830319|Riga Radyo ve Televizyon Kulesi|Riga|LV|56.9239|24.1369|kule
845182|Emirlik Ofis Kulesi|Dubai|AE|25.2175|55.2833|kule
464482|MetLife Building|New York|US|40.7533|-73.9767|kule
652452|Metropolitan Life Insurance Company Tower|New York|US|40.7411|-73.9875|kule
861608|National Museum of Women in the Arts|Washington|US|38.9001|-77.0293|muze
1189277|Ukrayna Ulusal Sanat Müzesi|Kiev|UA|50.4494|30.5311|muze
1429003|Bardo Ulusal Müzesi|Bardo (şehir)|TN|36.8094|10.1344|muze
700764|Ambras Kalesi|Innsbruck|AT|47.2567|11.4347|muze
1189955|Musée de l'Air et de l'Espace|Le Bourget|FR|48.9471|2.4349|muze
447441|Bergpark Wilhelmshöhe|Kassel|DE|51.3167|9.4000|muze
1051293|Şanghay Müzesi|Şanghay|CN|31.2303|121.4706|muze
726781|Musée de l'Orangerie|Paris|FR|48.8638|2.3225|muze
1362629|Ulusal Batı Sanatları Müzesi|Tokyo|JP|35.7154|139.7758|muze
565155|Osborne House|East Cowes|GB|50.7505|-1.2700|muze
226103|Frederiksborg Kalesi||DK|55.9350|12.3008|muze
1199924|Ulusal Denizcilik Müzesi||GB|51.4811|-0.0056|muze
1130487|Dinamo Stadyumu|Minsk|BY|53.8951|27.5603|stadyum
597004|Rheinpark Stadion|Vaduz|LI|47.1403|9.5103|stadyum
1326578|Balaidos Stadı|Vigo|ES|42.2119|-8.7403|stadyum
201612|Pride Park Stadyumu|Derby|GB|52.9150|-1.4472|stadyum
824352|Ullevi Stadyumu|Göteborg|SE|57.7058|11.9872|stadyum
735783|Estadio Reyno de Navarra|Pamplona|ES|42.7967|-1.6369|stadyum
1166175|Podgorica Şehir Stadyumu|Podgorica|ME|42.4447|19.2644|stadyum
482441|Daegu Stadyumu|Daegu|KR|35.8297|128.6902|stadyum
494388|DW Stadium|Wigan|GB|53.5478|-2.6539|stadyum
151212|Laugardalsvöllur|Reykjavík|IS|64.1436|-21.8790|stadyum
84019|Estadio Multiusos de San Lázaro||ES|42.8828|-8.5160|stadyum
695879|Estadio La Rosaleda|Málaga|ES|36.7341|-4.4264|stadyum
787124|Yuva Bharati Krirangan||IN|22.5689|88.4092|stadyum
54451|Pensilvanya İstasyonu|New York|US|40.7506|-73.9939|tren
860188|Ulusal Gösteri Sanatları Merkezi|Pekin|CN|39.9033|116.3836|sahne
944814|Pompey Tiyatrosu|Roma|IT|41.8953|12.4736|sahne
1860439|Rustaveli Tiyatrosu|Tiflis|GE|41.6998|44.7979|sahne
312812|Yafa Kapısı|Kudüs|PS|31.7765|35.2277|kale
1815305|Kaşlık||RU|58.1494|68.5205|kale
427163|Puerta del Sol|Madrid|ES|40.4169|-3.7036|meydan
849846|Signoria Meydanı|Firenze|IT|43.7697|11.2556|meydan
845529|Mermer Kemer|Westminster|GB|51.5131|-0.1589|anit
874234|Ho Chi Minh Mozolesi|Hanoi|VN|21.0367|105.8347|anit
380530|Dioscuri Tapınağı|Roma|IT|41.8917|12.4856|sutun
1268562|Kailasa Tapınağı, Ellora|Evrengabad ili|IN|20.0239|75.1792|sutun
3380656|Ramappa Tapınağı||IN|18.2594|79.9425|sutun
395367|Atina Agorası|Atina|GR|37.9750|23.7225|sutun
310799|Hire|Necef ili|IQ|31.9800|44.3900|sutun
962184|Mozia|Marsala|IT|37.8683|12.4686|sutun
798844|Badari Kültürü||EG|27.0000|31.4167|sutun
907894|Eski Yazlık Saray|Pekin|CN|40.0120|116.3068|sutun
1153416|Tanais||RU|47.2706|39.3414|sutun
2301527|Songo Mnara||TZ|-9.0394|39.5517|sutun
15503298|Pombia Safari Park|Pombia|IT|45.6500|8.6333|agac
2452280|Bakü Hayvanat Bahçesi|Bakü|AZ|40.3930|49.8490|agac
745296|Flushing Meadows-Corona Park|New York|US|40.7437|-73.8448|agac
730948|Jardin des Plantes|Paris|FR|48.8439|2.3597|agac
246448|Parc de la Villette|Paris|FR|48.8931|2.3906|agac
930784|Elche Palmiye Korusu||ES|38.2694|-0.6983|agac
550389|Réunion Ulusal Parkı|Réunion|FR|-21.1500|55.5000|agac
738435|Pireneler Millî Parkı|Hautes-Pyrénées|FR|42.8275|-0.1758|agac
48567|Picos de Europa Millî Parkı|Asturies|ES|43.2500|-4.9167|agac
204931|Retezat Millî Parkı|Hunedoara ili|RO|45.3333|22.8333|agac
1480521|Timanfaya Millî Parkı|Kanarya Adaları|ES|29.0141|-13.7800|agac
318357|Abel Tasman Millî Parkı|Tasman Dstrict|NZ|-40.9000|172.9715|agac
828291|Los Alerces Ulusal Parkı|Chubut eyaleti|AR|-42.8075|-71.8989|agac
827817|Nahuel Huapi Milli Parkı|Departamento Lácar|AR|-41.0037|-71.5015|agac
1137657|Great Basin Ulusal Parkı||US|39.0058|-114.2197|agac
841503|Kenai Fiyordları Ulusal Parkı||US|59.9178|-149.9875|agac
415672|Akan Millî Parkı||JP|43.5167|144.2667|agac
530084|Queen Elizabeth Ulusal Parkı||UG|-0.1372|30.0411|agac
743754|Gauja Millî Parkı||LV|57.4167|25.4167|agac
631128|Miguasha Ulusal Parkı|Nouvelle|CA|48.1106|-66.3694|agac
929586|Greenwich Parkı||GB|51.4767|0.0001|agac
5599605|Musul Ulu Camii|Musul|IQ|36.3432|43.1269|cami
603256|Niujie Camii|Pekin|CN|39.8844|116.3581|cami
790052|Banyabaşı Camii||BG|42.6995|23.3226|cami
1519733|Gökmescid||IR|38.0736|46.3011|cami
762242|Teslis Katedrali|Sankt-Peterburg|RU|59.9165|30.3060|kilise
832278|Sant'Apollinare Nuovo|Ravenna|IT|44.4167|12.2046|kilise
1303856|Montreale Katedrali|Monreale|IT|38.0819|13.2921|kilise
810129|Licheńli Meryem Ana Bazilikası|Licheń Stary|PL|52.3233|18.3580|kilise
7971367|Lalibela Kaya-Oyma Kiliseleri||ET|12.0316|39.0411|kilise
842826|Kara Kilise|Çaldıran şehristanı|IR|39.0922|44.5444|kilise
915195|Özgürlük Köprüsü|Budapeşte|HU|47.4856|19.0550|kopru
667674|Si-o-se Pol|İsfahan|IR|32.6449|51.6676|kopru
497367|Qingdao Haiwan Köprüsü|Qingdao|CN|36.1705|120.2999|kopru
39544|Augrabies Şelalesi|Kuzey Kap|ZA|-28.5914|20.3408|selale
38432|Huangguoshu Şelalesi|Anshun|CN|25.9920|105.6660|selale
1404282|Kondoa Kaya Sanatı Alanları||TZ|-4.7244|35.8339|magara
1136614|Palazzo Barberini|Roma|IT|41.9033|12.4899|saray
13360213|Chaillot Sarayı|Paris|FR|48.8623|2.2881|saray
496950|Palácio do Planalto|Brasília|BR|-15.7990|-47.8608|saray
912192|Matignon Konağı|Paris|FR|48.8544|2.3208|saray
738109|Książ|Walbrzych|PL|50.8422|16.2917|kale
151776|Matsue Kalesi|Matsue|JP|35.4750|133.0506|kale
1422235|Pemproke Şatosu||GB|51.6769|-4.9206|kale
391243|Citigroup Center|New York|US|40.7586|-73.9703|kule
1147168|La Brea Katran Çukurları|Los Angeles|US|34.0631|-118.3558|muze
1177765|Davut Kulesi|Kudüs|IL|31.7761|35.2278|muze
1672830|İrlanda Ulusal Kütüphanesi|Dublin|IE|53.3411|-6.2544|muze
278908|Margrav Opera Evi|Bayreuth|DE|49.9443|11.5787|muze
1621200|Tsarskoye Selo|Sankt-Peterburg|SU|59.7233|30.4158|muze
1535247|Palais de Tokyo|Paris|FR|48.8641|2.2971|muze
888825|Boboli Bahçeleri|Firenze|IT|43.7618|11.2466|muze
544894|Mary Rose|Portsmouth|GB|50.7997|-1.1067|muze
914141|Macar Ulusal Müzesi|Budapeşte|HU|47.4911|19.0628|muze
169542|Kunsthalle Hamburg|Hamburg|DE|53.5550|10.0031|muze
648166|Danimarka Millî Müzesi||DK|55.6747|12.5747|muze
1631008|İran Ulusal Müzesi|Tahran|IR|35.6870|51.4146|muze
734017|Austerlitz Garı|Paris|FR|48.8422|2.3658|tren
801124|Liverpool Street İstasyonu|Londra Şehri|GB|51.5186|-0.0813|tren
801046|Kyōto İstasyonu|Kyoto|JP|34.9856|135.7586|tren
1139081|Meksika Güzel Sanatlar Sarayı Müzesi|Meksiko|MX|19.4353|-99.1414|sahne
1227044|Dionisos Tiyatrosu|Atina|GR|37.9704|23.7278|sahne
1328165|Herodes Attikus Odeonu|Atina|GR|37.9708|23.7245|sahne
4115349|Halep Antik Şehri|Halep|SY|36.1833|37.1500|kale
60308|Londra Duvarı|Londra Şehri|GB|51.5175|-0.0969|kale
4240278|Aziz Elizabeth Kalesi|Kropıvnıtski|UA|48.4980|32.2540|kale
156716|Pariser Platz|Berlin|DE|52.5164|13.3789|meydan
1137997|Sintagma Meydanı|Atina|GR|37.9756|23.7347|meydan
1131807|Retiro Parkı|Madrid|ES|40.4150|-3.6839|anit
1076004|Ruhullah Humeyni Türbesi|Tahran|IR|35.5492|51.3665|anit
621498|Osun-Osogbo|Osogbo|NG|7.7556|4.5522|anit
19665|Bremen Roland|Bremen|DE|53.0759|8.8073|anit
1276887|Asma Tapınak|Datong|CN|39.6596|113.7084|sutun
568342|Tabularium|Roma|IT|41.8928|12.4836|sutun
285788|Babil Zigguratı|Babil ili|IQ|32.5364|44.4208|sutun
831297|Beytesta Havuzu|Kudüs|IL|31.7814|35.2358|sutun
547910|Stabiae||IT|40.7031|14.4989|sutun
42003|Vatikan Bahçeleri|Vatikan|VA|41.9031|12.4506|agac
491005|Virjin Adaları Ulusal Parkı|ABD Virjin Adaları|US|18.3381|-64.7333|agac
476446|Écrins Millî Parkı|Embrun|FR|44.8558|6.2636|agac
1368807|Cévennes Millî Parkı|Florac|FR|44.2000|3.4000|agac
2485097|Marojejy Millî Parkı|Sava Region|MG|-14.4350|49.7061|agac
152820|Cuyahoga Vadisi Ulusal Parkı||US|41.2417|-81.5497|agac
1137542|Fuji-Hakone-Izu Millî Parkı|Tokyo|JP|34.6667|139.0000|agac
1143416|Hot Springs Ulusal Parkı||US|34.5136|-93.0536|agac
1163542|Lassen Volkanik Ulusal Parkı||US|40.4981|-121.4275|agac
400200|Aukštaitija Millî Parkı||LT|55.3440|26.0570|agac
605959|Hong Kong Disneyland|Hong Kong|CN|22.3133|114.0433|agac
1900234|Babür Bahçesi|Kabil|AF|34.5030|69.1600|agac
126877|Gorki Parkı|Moskova|RU|55.7314|37.6046|agac
1789776|Roma Camii|Roma|IT|41.9347|12.4950|cami
1291612|Herat Cuma Camii|Herat|AF|34.3431|62.1958|cami
1143296|Jamek Mescidi|Kuala Lumpur|MY|3.1489|101.6960|cami
1009896|Alaca Cami, Kalkandelen|Kalkandelen|MK|42.0058|20.9667|cami
443107|Eski Yeni Sinagog|Prag|CZ|50.0900|14.4186|sinagog
371921|Massenzio Bazilikası|Roma|IT|41.8919|12.4883|kilise
239560|Aziz Martin Katedrali|Bratislava|SK|48.1419|17.1047|kilise
225459|Königsberg Katedrali|Kaliningrad|RU|54.7064|20.5117|kilise
256486|Napoli Katedrali|Napoli|IT|40.8526|14.2595|kilise
201720|Brasilia Katedrali|Brasília|BR|-15.7983|-47.8756|kilise
262500|Gloucester Katedrali|Gloucester|GB|51.8673|-2.2465|kilise
1579525|Azize Hripsime Kilisesi|Eçmiadzin|AM|40.1670|44.3096|kilise
1152972|Svetitshoveli Katedrali|Mtsheta|GE|41.8423|44.7210|kilise
254476|Votiv Kilisesi|Viyana|AT|48.2154|16.3591|kilise
34485|Candelaria Bazilikası|Candelaria|ES|28.3513|-16.3698|kilise
432290|Lizbon Katedrali|Lizbon|PT|38.7099|-9.1330|kilise
969482|Strahov Manastırı|Prag|CZ|50.0860|14.3893|kilise
957628|Aziz Stepanos Manastırı|Culfa şehristanı|IR|38.9791|45.4733|kilise
1982506|Aziz Yuhanna Manastırı|Batnos|GR|37.3092|26.5481|kilise
540237|Fountains Manastırı||GB|54.1097|-1.5814|kilise
853354|İviron Manastırı||GR|40.2455|24.2849|kilise
1322447|I. Luis Köprüsü|Porto|PT|41.1397|-8.6094|kopru
25225|Kapell Köprüsü|Lucerne|CH|47.0516|8.3075|kopru
1324578|Southwark Köprüsü|Southwark Londra|GB|51.5089|-0.0944|kopru
1077240|Yeni Avrupa Köpru|Vidin|BG|44.0050|22.9475|kopru
640980|Magdeburg Su Köprüsü|Wolmirstedt|DE|52.2304|11.6963|kopru
38580|Marmore Şelalesi|Terni|IT|42.5511|12.7152|selale
37401|Jägala Şelalesi|Jõelähtme|EE|59.4499|25.1786|selale
1476862|Sterkfontein|Gauteng|ZA|-26.0160|27.7346|magara
1984562|Niah Millî Parkı|Saravak|MY|3.8139|113.7814|magara
1029322|Denisova Mağarası||RU|51.3976|84.6762|magara
1190524|Kristallerin Mağarası||MX|27.8508|-105.4964|magara
1632877|Hua Dağı Kaya Boyamaları|Chongzuo|CN|22.2483|107.0423|magara
2000542|Mihaylovski Kalesi|Sankt-Peterburg|RU|59.9404|30.3376|saray
1202239|Kyoto İmparatorluk Sarayı|Kyoto|JP|35.0253|135.7622|saray
482631|Deoksugung|Seul|KR|37.5661|126.9750|saray
564981|Queen's House||GB|51.4812|-0.0038|saray
1370087|Büyük Kremlin Sarayı|Moskova|RU|55.7500|37.6158|saray
16566|Çehel Sütun Sarayı|İsfahan|IR|32.6574|51.6718|saray
707396|Nuremberg Kalesi|Nürnberg|DE|49.4579|11.0759|kale
857504|Egeskov Şatosu|Faaborg-Midtfyn|DK|55.1764|10.4894|kale
746876|Leeds Kalesi|Leeds, Kent|GB|51.2489|0.6300|kale
1369185|Kiev Televizyon Kulesi|Kiev|UA|50.4711|30.4533|kule
4294007|Kalan Minaresi|Buhara|UZ|39.7757|64.4150|kule
550576|Beyaz Kule|Selanik|GR|40.6264|22.9483|kule
1063425|Nanjing Porselen Kulesi|Nankin|CN|32.0111|118.7778|kule
1165269|Marina 101|Dubai|AE|25.0890|55.1486|kule
391648|Cayan Kulesi|Dubai Emirliği|AE|25.0869|55.1452|kule
1049027|Jumeirah Emirates Towers Hotel|Dubai Emirliği|AE|25.2175|55.2819|kule
118214|Menara Telekom|Kuala Lumpur|MY|3.1158|101.6661|kule
519568|Torre Moeve|Madrid|ES|40.4756|-3.6878|kule
7171560|Kalka–Shimla demiryolu|Himaçhal Pradeş|IN|31.1046|77.1734|muze
233098|Ulusal Doğa Tarihi Müzesi, Berlin|Berlin|DE|52.5302|13.3792|muze
913672|San Francisco Modern Sanat Müzesi|San Francisco|US|37.7857|-122.4011|muze
1142142|Nordiska Müzesi|Stockholm|SE|59.3292|18.0933|muze
289427|Teoderik Mozolesi|Ravenna|IT|44.4250|12.2092|muze
1061094|Kelvingrove Sanat Galerisi ve Müzesi|Glasgow|GB|55.8686|-4.2906|muze
715467|Kabil Müzesi|Kabil|AF|34.4675|69.1200|muze
754560|Ateşgah|Bakü|AZ|40.4156|50.0086|muze
915603|Yeni Zelanda Te Papa Tongarewa Müzesi||NZ|-41.2906|174.7819|muze
1304121|Kremlin Cephaneliği|Moskova|RU|55.7496|37.6134|muze
1633842|İskoçya Ulusal Müzesi||GB|55.9469|-3.1900|muze
841167|Budapeşte-Keleti Tren İstasyonu|Budapeşte|HU|47.5006|19.0836|tren
806704|Bank ve Monument|Londra Şehri|GB|51.5130|-0.0880|tren
224494|Zürih Merkez Tren İstasyonu|Zürih|CH|47.3782|8.5402|tren
165368|Frankfurt Merkez Garı|Frankfurt|DE|50.1073|8.6626|tren
2596393|Gürcistan Ulusal Opera Tiyatrosu|Tiflis|GE|41.7011|44.7963|sahne
1801226|Lalbağ Hisarı|Dakka|BD|23.7190|90.3881|kale
1246283|Kumbhalgarh||IN|25.1492|73.5811|kale
426064|Stanislas Meydanı|Nancy|FR|48.6936|6.1833|meydan
540794|Çan Kay Şek Anıt Mezarı|Taipei|TW|25.0344|121.5217|anit
907387|Marcus Aurelius atlı heykeli|Roma|IT|41.8927|12.4822|anit
20645774|Olcaytu Türbesi|Sultaniye|IR|36.4338|48.7959|anit
523312|Meçhul Asker Mezarı|Paris|FR|48.8738|2.2951|anit
142917|Anavatan|Kiev|UA|50.4265|30.5631|anit
856462|Kosova Milli Kütüphanesi|Priştine|XK|42.6575|21.1623|anit
685448|Prora|Binz|DE|54.4396|13.5667|anit
1063133|Nikkō Mabetleri ve Tapınakları|Nikkō|JP|36.7475|139.6106|anit
1059672|Seikilos Kitabesi||DK|37.8599|27.8351|anit
1074330|Kutub Minar ve Anıtları||IN|28.5244|77.1854|anit
567833|Brüj'lü Madonna|Brugge|BE|51.2047|3.2244|anit
849241|Portuno Tapınağı|Roma|IT|41.8893|12.4809|sutun
197019|Zeus Tapınağı|Antik Olimpos|GR|37.6379|21.6300|sutun
257473|Ginkaku-ji|Kyoto|JP|35.0267|135.7983|sutun
790118|Baphuon|Angkor|KH|13.4438|103.8562|sutun
166523|Utica, Tunus|Binzert ili|TN|37.0565|10.0623|sutun
620472|HMS Royal Oak|Orkney Adaları|GB|58.9308|-2.9834|sutun
1478801|Unas Piramidi|Gize|EG|29.8683|31.2147|sutun
1778458|Koh Ker|Preah Vihear|KH|13.7499|104.5473|sutun
584366|Mnajdra|Qrendi|MT|35.8267|14.4364|sutun
1818746|Sambor Prei Kuk|Kampong Thom|KH|12.8673|105.0400|sutun
926336|Shahba|Süveyda|SY|32.8539|36.6294|sutun
1136637|Sunion|Lavreotiki|GR|37.6490|24.0301|sutun
770797|Augustus Forumu|Roma|IT|41.8942|12.4867|sutun
1165562|Kuk Bataklığı|Western Highlands|PG|-5.7825|144.3300|sutun
567966|Mayapán||MX|20.6294|-89.4606|sutun
827432|Vilcabamba||PE|-12.9028|-73.2058|sutun
846913|Jebel Irhud||MA|31.8550|-8.8725|sutun
1509537|Takalik Abaj||GT|14.6458|-91.7361|sutun
1511531|Ser-i Bahlol||PK|34.2555|71.9507|sutun
1761052|Tanum Kaya Oymaları||SE|58.7000|11.3364|sutun
1415856|Fin Bahçesi|Kaşan şehristanı|IR|33.9463|51.3726|agac
163515|Isle Royale Ulusal Parkı|Michigan|US|47.9959|-88.9093|agac
277755|New Forest|Hampshire|GB|50.8631|-1.6181|agac
516668|Aggtelek Ulusal Parkı|Borsod-Abaúj-Zemplén ili|HU|48.4667|20.4833|agac
174250|Vanoise Millî Parkı|Savoie|FR|45.3333|6.8333|agac
175688|Congaree Ulusal Parkı||US|33.7833|-80.7833|agac
1334313|Wind Cave Ulusal Parkı||US|43.5564|-103.4787|agac
1473702|Peneda-Gerês Millî Parkı|Arcos de Valdevez|PT|41.8500|-8.2500|agac
938172|Lemmenjoki Millî Parkı|Kittilä|FI|68.6119|25.8715|agac
569069|Mavrova Millî Parkı||MK|41.6372|20.6669|agac
665110|Bandipur Ulusal Parkı||IN|11.6644|76.6272|agac
1643261|Slītere Millî Parkı||LV|57.6242|22.2944|agac
1887045|Orta Balkan Millî Parkı||BG|42.7203|24.7814|agac
9055979|Ivindo Ulusal Parkı||GA|0.0880|12.6300|agac
1142072|Richmond Parkı|Richmond upon Thames|GB|51.4433|-0.2750|agac
495437|Cheonggyecheon|Seul|KR|37.5690|126.9777|agac
605492|Tokyo Disney Resort|Urayasu|JP|35.6297|139.8828|agac
788652|Beytü'l-Fütuh Camii|Londra|GB|51.3961|-0.1989|cami
1325825|Iydgâh Camii|Kaşgar|CN|39.4723|75.9841|cami
154116|Musa Kazım Camii|Bağdat|IQ|33.3800|44.3380|cami
1255835|Gazi Hüsrev Bey Camii|Saraybosna|BA|43.8592|18.4290|cami
739415|Gazze Ulu Cami|Gazze|PS|31.5040|34.4644|cami
1229008|Trinità dei Monti Kilisesi|Roma|IT|41.9063|12.4836|kilise
224961|Frari Santa Maria Gloriosa Bazilikası|Venedik|IT|45.4369|12.3265|kilise
830807|Il Redentore|Venedik|IT|45.4250|12.3325|kilise
5419362|Granada Katedrali|Granada|ES|37.1760|-3.5990|kilise
1187606|Turku Katedrali|Turku|FI|60.4525|22.2785|kilise
937320|Tallinn Katedrali|Tallinn|EE|59.4370|24.7389|kilise
1131208|Exeter Katedrali||GB|50.7225|-3.5297|kilise
1160154|Müjde Katedrali|Moskova|RU|55.7500|37.6167|kilise
1398856|Vank Katedrali|İsfahan|IR|32.6349|51.6557|kilise
1178627|Davit Gareca|Kaheti|GE|41.4475|45.3764|kilise
199234|Cordouan Denizfeneri|Le Verdon-sur-Mer|FR|45.5863|-1.1733|fener
16396|Tsing Ma Köprüsü|Hong Kong|CN|22.3514|114.0742|kopru
1130666|Lambeth Köprüsü|Westminster|GB|51.4946|-0.1239|kopru
1517884|Ulusal Saray|Meksiko|MX|19.4325|-99.1314|saray
7722735|Kadriorg Sarayı|Tallinn|EE|59.4385|24.7910|saray
1123879|Venezia Sarayı|Roma|IT|41.8962|12.4815|saray
2628708|Vorontsov Sarayı|Alupka|UA|44.4198|34.0555|saray
167314|Dresden Kalesi|Dresden|DE|51.0528|13.7369|saray
578771|Tau Sarayı|Reims|FR|49.2531|4.0344|saray
1164788|Prens'in Sarayı|Monako|MC|43.7314|7.4203|saray
1271457|Kantara Kalesi|Kantara|CY|35.4064|33.9233|kale
41977|Hiroşima Kalesi|Hiroşima|JP|34.4027|132.4590|kale
827268|Sidney Kulesi|Yeni Güney Galler|AU|-33.8703|151.2089|kule
845846|The STRAT Hotel, Casino & SkyPod|Las Vegas|US|36.1475|-115.1560|kule
69134|N Seul Kulesi|Seul|KR|37.5512|126.9883|kule
80367|Zafer Sarayı|Moskova|RU|55.7983|37.5208|kule
521935|Yedi Kız Kardeş|Moskova|SU|55.7031|37.5303|kule
638512|Bitexco Financial Tower|Ho Chi Minh Kenti|VN|10.7717|106.7044|kule
130478|The Center|Hong Kong|CN|22.2847|114.1544|kule
651362|Singer Building|New York|US|40.7095|-74.0108|kule
844324|Trump World Tower|New York|US|40.7523|-73.9677|kule
499486|Bank of America Plaza|Atlanta|US|33.7708|-84.3861|kule
1470046|KK100|Shenzhen|CN|22.5458|114.1016|kule
1352282|Arkeoloji Müzesi|Madrid|ES|40.4236|-3.6894|muze
1277393|Sırbistan Ulusal Müzesi|Belgrad|RS|44.8168|20.4596|muze
463735|Nilgiri Dağ Demiryolu|Tamil Nadu|IN|11.3443|76.7919|muze
163804|Städel|Frankfurt|DE|50.1032|8.6739|muze
1420103|İsveç Doğa Tarihi Müzesi|Stockholm|SE|59.3689|18.0536|muze
657415|Cleveland Museum of Art|Cleveland|US|41.5089|-81.6117|muze
947912|Fort Eben-Emael|Bassenge|BE|50.7972|5.6808|muze
640447|Carnavalet Müzesi|Paris|FR|48.8574|2.3627|muze
145151|Ulusal Anıt|Cakarta|ID|-6.1754|106.8271|muze
23093|Madrid Atocha Garı|Madrid|ES|40.4075|-3.6917|tren
254647|Münih Merkez Garı|Münih|DE|48.1408|11.5550|tren
801128|Charing Cross Tren İstasyonu|Westminster|GB|51.5075|-0.1236|tren
268151|Zagreb Ulusal Hırvatistan Tiyatrosu|Zagreb|HR|45.8095|15.9700|sahne
1050350|Opera di Roma Tiyatrosu|Roma|IT|41.9008|12.4956|sahne
374336|Theater an der Wien|Viyana|AT|48.1997|16.3639|sahne
779868|Dıraç Amfitiyatrosu|Dıraç ili|AL|41.3122|19.4453|sahne
868806|The Old Vic|Lambeth|GB|51.5020|-0.1093|sahne
915451|Olympia|Paris|FR|48.8703|2.3283|sahne
1114231|Barcaccia Çeşmesi|Roma|IT|41.9058|12.4822|cesme
1409017|Belgrad Kalesi|Belgrad|RS|44.8236|20.4503|kale
510052|Fas Duvarı|Batı Sahra|EH|31.7916|-7.0925|kale
206194|Laferrière Kalesi||HT|19.5736|-72.2439|kale
25496|Bat, el-Hutm ve el-Ayn Arkeolojik Siteleri||OM|23.2700|56.7450|kale
1132624|Saray Meydanı|Sankt-Peterburg|RU|59.9390|30.3158|meydan
175055|République Meydanı|Paris|FR|48.8673|2.3641|meydan
999002|Praça do Comércio|Lizbon|PT|38.7075|-9.1364|meydan
495286|Gochang, Hwasun ve Ganghwa Dolmen Alanları|İncheon|KR|34.9667|126.9292|anit
48441|Sovyet Savaş Anıtı|Berlin|DE|52.4861|13.4717|anit
1134365|Spire of Dublin|Dublin|IE|53.3497|-6.2603|anit
1268850|Sâmâni Türbesi|Buhara|UZ|39.7770|64.4006|anit
958391|Georgia Guidestones||US|34.2320|-82.8945|anit
281465|Albert Anıtı|Westminster|GB|51.5024|-0.1777|anit
359256|Amirallik Kemeri|Westminster|GB|51.5068|-0.1287|anit
1133712|Padrão dos Descobrimentos|Lizbon|PT|38.6937|-9.2057|anit
209676|Zafer Takı|Pyongyang|KP|39.0446|125.7531|anit
735254|Dendarah Tapınağı|Dendera|EG|26.1417|32.6703|sutun
587371|Ryōan-ji|Kyoto|JP|35.0344|135.7183|sutun
790099|Banteay Srei|Siem Reap|KH|13.5989|103.9629|sutun
917195|Enryaku-ji|Ōtsu|JP|35.0706|135.8411|sutun
615183|Sensō-ji|Tokyo|JP|35.7146|139.7966|sutun
836108|Diocletianus Hamamları|Roma|IT|41.9028|12.4983|sutun
868799|San Ignacio Miní|Misiones eyaleti|AR|-27.2553|-55.5315|sutun
13689|The Battery|New York|US|40.7036|-74.0161|agac
596642|Eden Projesi||GB|50.3619|-4.7447|agac
370501|Guadalupe Dağları Ulusal Parkı|Teksas|US|31.9167|-104.8667|agac
142874|Yugıd Va Millî Parkı|Komi Cumhuriyeti|RU|64.4631|59.0123|agac
113523|Royal Ulusal Parkı|Yeni Güney Galler|AU|-34.1317|151.0511|agac
1535042|Mercantour Millî Parkı|Alpes-de-Haute-Provence|FR|44.1667|7.0833|agac
1767601|Aşağı Tatra Millî Parkı|Žilina|SK|48.9256|19.6325|agac
13470393|Braslaw Gölleri||BY|55.5961|27.0539|agac
613888|Bieszczady Millî Parkı|Alt Karpatya Voyvodalığı|PL|49.1125|22.6647|agac
705097|Eifel Millî Parkı|Nideggen|DE|50.6167|6.4333|agac
2003663|Bundala Millî Parkı|Hambantota District|LK|6.2139|81.2250|agac
836264|Kobuk Vadisi Milli Parkı|Alaska|US|67.5500|-159.2833|agac
1028367|Ras Muhammed Millî Parkı|Güney Sina|EG|27.7694|34.2097|agac
1258055|Demirkapı Millî Parkı|Braniçevo İlçesi|RS|44.6667|22.5167|agac
1025953|Cairngorms Millî Parkı|Perth and Kinross|GB|57.0833|-3.6667|agac
864799|Šumava Millî Parkı|Prachatice İlçesi|CZ|49.0606|13.4825|agac
1124728|Mikumi Millî Parkı||TZ|-7.3500|37.1500|agac
1053661|Westland Tai Poutini Millî Parkı||NZ|-43.5670|170.0830|agac
1143655|Dry Tortugas Ulusal Parkı||US|24.6286|-82.8733|agac
2151217|Hz Ömer Cami|Kudüs|PS|31.7778|35.2296|cami
1973736|Muhtarov Camii|Vladikavkaz|RU|43.0258|44.6758|cami
798610|Edhem Bey Camii|Tiran|AL|41.3278|19.8194|cami
992508|Huaisheng Camii|Guangzhou|CN|23.1254|113.2536|cami
3091562|Ömer bin Hattab Camii|Maicao|CO|11.3781|-72.2344|cami
246474|Berlin Neue Sinagogu|Berlin|DE|52.5247|13.3944|sinagog
684948|Grossmünster|Zürih|CH|47.3700|8.5442|kilise
530208|Liebfrauenkirche, Trier|Trier|DE|49.7558|6.6431|kilise
1115637|Azize Rahibe Teresa Katedrali|Priştine|XK|42.6564|21.1593|kilise
1534288|Oviedo Katedrali|Oviedo|ES|43.3626|-5.8431|kilise
1551411|Aziz Paul Kilisesi'nin Kalıntıları|Makao|CN|22.1975|113.5409|kilise
1511206|Gergeti Teslis Kilisesi|Kazbek|GE|42.6624|44.6205|kilise
599223|Mafra Sarayı|Mafra|PT|38.9369|-9.3264|kilise
425622|Aziz Nikolai Kilisesi|Hamburg|DE|53.5475|9.9906|kilise
840462|St. Martin Kilisesi||GB|51.2780|1.0937|kilise
1140402|Kazan Katedrali|Moskova|RU|55.7554|37.6193|kilise
1972207|Albert Köprüsü|Kensington ve Chelsea|GB|51.4824|-0.1668|kopru
1277685|Latin Köprüsü|Eskişehir|BA|43.8577|18.4290|kopru
338136|Donghai Köprüsü|Şanghay|CN|30.7572|121.9688|kopru
880843|Blackfriars Köprüsü|Londra Şehri|GB|51.5097|-0.1044|kopru
917862|Tayland-Laos Dostluk Köprüsü||TH|17.8783|102.7156|kopru
38852|Keila Şelalesi|Lääne-Harju|EE|59.3960|24.2947|selale
2002193|Azıh Mağarası|Hocavend Rayonu|AZ|39.6192|46.9886|magara
980774|Bezeklik Mağaraları|Turfan|CN|42.9554|89.5397|magara
1367970|Moncloa Sarayı|Madrid|ES|40.4436|-3.7369|saray
927806|Sándor Sarayı|Budapeşte|HU|47.4978|19.0382|saray
136893|Turku Kalesi|Turku|FI|60.4353|22.2276|kale
206231|Halep Kalesi|Halep|SY|36.1992|37.1625|kale
912447|Chinon Kalesi|Chinon|FR|47.1681|0.2361|kale
636780|São Jorge Kalesi|Lizbon|PT|38.7139|-9.1333|kale
866154|Haapsalu Kalesi||EE|58.9472|23.5386|kale
906516|Merkab Kalesi||SY|35.1511|35.9492|kale
662367|Şuhov Kulesi|Moskova|RU|55.7172|37.6114|kule
1258275|Avala Kulesi|Belgrad|RS|44.6958|20.5144|kule
2416732|Spasskaya Kulesi|Moskova|RU|55.7525|37.6214|kule
1161278|Shimao International Plaza|Şanghay|CN|31.2344|121.4717|kule
632566|Copan Apartman Kompleksi|São Paulo|BR|-23.5466|-46.6444|kule
1509747|Tour First|Courbevoie|FR|48.8889|2.2517|kule
3142395|Hyatt Regency Paris Etoile|Paris|FR|48.8802|2.2843|kule
687413|Condé Nast Binası|New York|US|40.7561|-73.9858|kule
1033099|Grand Lisboa|Makao|CN|22.1906|113.5431|kule
503477|One Canada Square|Londra|GB|51.5050|-0.0200|kule
790278|Avaz Twist Tower|Centar|BA|43.8606|18.4025|kule
25007|Bellagio Las Vegas|Paradise|US|36.1120|-115.1753|kule
693034|Varşova Merkez Garı|Varşova|PL|52.2286|21.0031|tren
800751|Euston Tren İstasyonu|Camden, Londra|GB|51.5284|-0.1331|tren
285141|Pekin Garı|Pekin|CN|39.9022|116.4211|tren
751174|Prag Garı|Prag|CZ|50.0831|14.4358|tren
6456|Hamburg Merkez Garı|Hamburg|DE|53.5528|10.0064|tren
1367167|Altın Kapı|Kudüs|PS|31.7789|35.2369|kale
3695769|Chittor Kalesi|Chittorgarh|IN|24.8872|74.6469|kale
856968|Foro di Cesare|Roma|IT|41.8940|12.4849|meydan
1061229|Piazza del Campo|Siena|IT|43.3184|11.3315|meydan
110000|Madison Meydanı|New York|US|40.7422|-73.9881|meydan
170103|Gendarmenmarkt|Berlin|DE|52.5136|13.3928|meydan
1147179|Kartlis Deda|Tiflis|GE|41.6881|44.8047|anit
416646|Ekber Şah Türbesi|Agra|IN|27.2206|77.9506|anit
1207208|Hiroşima Barış Anıtı Parkı|Hiroşima|JP|34.3927|132.4524|anit
2070605|Athena Parthenos||GR|37.9715|23.7269|anit
339859|Shitennō-ji|Osaka|JP|34.6539|135.5164|sutun
774021|Templo Mayor|Meksiko|MX|19.4350|-99.1314|sutun
1133288|Divo Giulio Tapınağı|Roma|IT|41.8920|12.4861|sutun
167298|Khajuraho'daki Anıtlar Grubu||IN|24.8500|79.9333|sutun
426372|Rostra|Roma|IT|41.8926|12.4846|sutun
60218|Zakros|İstiye|GR|35.0981|26.2614|sutun
319172|Externsteine|Horn-Bad Meinberg|DE|51.8689|8.9175|sutun
671935|Şah-ı Zinde|Semerkant|UZ|39.6626|66.9879|sutun
179506|Tierradentro|Inza|CO|2.5830|-76.0330|sutun
853265|Casas Grandes|Casas Grandes|MX|30.3758|-107.9556|sutun
1127343|Offa's Dyke|Denbighshire|GB|52.3440|-3.0490|sutun
170363|SMS Schleswig-Holstein||EE|59.3329|23.5334|sutun
212975|Deepwater Horizon||US|28.7417|-88.3842|sutun
672602|Arkaim||RU|52.6493|59.5715|sutun
1609149|Neferirkare Piramidi||EG|29.8950|31.2024|sutun
5276996|Dilmun Mezar Höyükleri||BH|26.1497|50.5128|sutun
18748726|Kraliyet Botanik Bahçeleri, Kew|Londra|GB|51.4787|-0.2956|agac
1049632|Prospect Park|New York|US|40.6614|-73.9703|agac
1395431|Majorelle Bahçesi|Merakeş|MA|31.6415|-8.0029|agac
133650|Beihai Parkı|Pekin|CN|39.9244|116.3831|agac
734499|Jingshan Parkı|Pekin|CN|39.9236|116.3906|agac
586348|Rus Arktik Millî Parkı|Arhangelsk Oblastı|RU|75.7000|60.9000|agac
702495|Müritz Ulusal Parkı|Waren|DE|53.4364|12.8367|agac
1968939|Monfragüe Millî Parkı|Cáceres ili|ES|39.8200|-5.9700|agac
1470066|Aigüestortes ve Sant Maurici Gölü Millî Parkı|Katalonya|ES|42.5772|0.9478|agac
607612|Poloniny Millî Parkı|Snina ili|SK|49.0714|22.5336|agac
620392|Wolin Millî Parkı|Świnoujście|PL|53.9426|14.5075|agac
609383|Biebrza Millî Parkı|Podlakya Voyvodalığı|PL|53.4666|22.6613|agac
1368788|Voyageurs Ulusal Parkı||US|48.5000|-92.8833|agac
1200164|White Sands Millî Parkı||US|32.7797|-106.1717|agac
867361|Cilento ve Vallo di Diano Ulusal Parkı|Salerno ili|IT|40.2000|15.2000|agac
955861|Rondane Millî Parkı|Ringebu|NO|61.8333|9.8333|agac
828709|Ateş Toprakları Millî Parkı|Tierra del Fuego, Antarktika ve Güney Atlantik Adaları Eyaleti|AR|-54.6669|-68.5000|agac
2641970|Deosai Millî Parkı||PK|35.0189|75.4144|agac
1375103|Universal Studios Japan|Osaka|JP|34.6647|135.4330|agac
1267134|Ferhad Paşa Camii|Banaluka|BA|44.7674|17.1873|cami
1813417|Nur Astana Camii|Astana|KZ|51.1266|71.4157|cami
2471799|Keçiova Camisi, Cezayir|Cezayir|DZ|36.7850|3.0606|cami
804208|Bayraklı Cami|Belgrad|RS|44.8222|20.4575|cami
1430119|Sultan Hasan Medresesi|Kahire|EG|30.0319|31.2567|cami
1570185|Hala Sultan Tekkesi|Larnaka|CY|34.8853|33.6100|cami
1141086|Besançon sinagogu|Besançon|FR|47.2413|6.0214|sinagog
679101|Marienkirche|Berlin|DE|52.5206|13.4067|kilise
1582758|Málaga Katedrali|Málaga|ES|36.7200|-4.4201|kilise
917183|Meryem Ana Kilisesi|Brugge|BE|51.2046|3.2245|kilise
1319441|Arktik Katedral|Tromsø|NO|69.6481|18.9874|kilise
1429312|Temple Kilisesi|Londra Şehri|GB|51.5132|-0.1104|kilise
810126|Eski Aziz Petrus Bazilikası|Papalık Devleti|VA|41.9022|12.4533|kilise
922967|Southwark Katedrali|Southwark Londra|GB|51.5061|-0.0897|kilise
1354756|Cefalù Katedrali|Cefalù|IT|38.0398|14.0234|kilise
1621256|L'Alma Köprüsü|Paris|FR|48.8633|2.3017|kopru
1142134|Vauxhall Köprüsü|Westminster|GB|51.4875|-0.1269|kopru
3603782|Gamla Köprüsü||SE|63.8250|20.2492|kopru
983252|Ban Gioc-Detian Şelalesi|Cao Bằng ili|VN|22.8564|106.7219|selale
1641035|Optymistychna Mağarası|Ternopil Oblastı|UA|48.7349|25.9737|magara
1552568|Jeita Mağarası|Kisrevan İlçesi|LB|33.9439|35.6406|magara
676093|Tauride Palace|Sankt-Peterburg|RU|59.9478|30.3758|saray
911047|Medici Riccardi Sarayı|Firenze|IT|43.7753|11.2560|saray
686548|Münih Residansı|Münih|DE|48.1410|11.5787|saray
7461|Gatçina Sarayı|Gatçina|RU|59.5639|30.1080|saray
746983|Dunnottar Kalesi|Aberdeenshire|GB|56.9457|-2.1968|kale
251272|Olavinlinna|Savonlinna|FI|61.8637|28.9012|kale
1132683|Hever Kalesi|Hever, Kent|GB|51.1869|0.1139|kale
2026185|Bamburgh Kalesi||GB|55.6094|-1.7110|kale
336310|Kelle Kulesi|Niş|RS|43.3122|21.9239|kule
1121720|Varşova Radyo Kulesi|Konstantynów|PL|52.3678|19.8025|kule
1420569|Uzun Hermann|Tallinn|EE|59.4352|24.7369|kule
1052475|First Canadian Place|Toronto|CA|43.6486|-79.3817|kule
1121971|Two Prudential Plaza|Şikago|US|41.8856|-87.6228|kule
908703|Columbia Center|Seattle|US|47.6045|-122.3305|kule
520839|Nina Tower|Hong Kong|CN|22.3686|114.1131|kule
801125|London Bridge İstasyonu|Southwark|GB|51.5050|-0.0861|tren
1954|Köln Merkez Garı|Köln|DE|50.9425|6.9581|tren
2373326|Erivan Operası|Erivan|AM|40.1858|44.5150|sahne
211250|Teatro Real|Madrid|ES|40.4182|-3.7104|sahne
753437|Radio City Music Hall|New York|US|40.7597|-73.9792|sahne
254650|Alexandra Palace|Haringey|GB|51.5942|-0.1308|sahne
1133501|Odéon-Europe Tiyatrosu|Paris|FR|48.8495|2.3388|sahne
4166247|Donetsk Akademik Bölgesel Dram Tiyatrosu|Mariupol|UA|47.0961|37.5486|sahne
608198|Epidauros Antik Tiyatrosu||GR|37.5961|23.0792|sahne
2918723|Kudüs Surları|Kudüs|IL|31.7747|35.2278|kale
155453|Narikala|Tiflis|GE|41.6878|44.8086|kale
2072409|Özgürlük Meydanı|Tallinn|EE|59.4338|24.7441|meydan
36998|Özgürlük Meydanı|Tiflis|GE|41.6934|44.8015|meydan
609528|İskender Bey Meydanı|Tiran|AL|41.3279|19.8185|meydan
961993|Özgürlük Meydanı|Harkiv|UA|50.0044|36.2342|meydan
526595|Tertre Meydanı|Paris|FR|48.8867|2.3408|meydan
1348507|Zócalo|Meksiko|MX|19.4328|-99.1333|meydan
2571455|Mezar-ı Kaid|Karaçi|PK|24.8753|67.0408|anit
1777218|Orange Zafer Takı|Orange|FR|44.1422|4.8048|anit
1202019|Edebiyat Tapınağı|Hanoi|VN|21.0286|105.8356|anit
734539|Kuća Cveća|Belgrad|RS|44.7867|20.4517|anit
805442|Kral İsa Heykeli|Świebodzin|PL|52.2367|15.5464|anit
1139250|Crazy Horse Dağ Anıtı||US|43.8368|-103.6244|anit
343053|Ħaġar Qim|Qrendi|MT|35.8278|14.4422|anit
375624|Safdar Ceng Türbesi||IN|28.5893|77.2106|anit
667124|Augusto di Prima Porta||VA|41.9065|12.4543|anit
1502138|Zümrüt Buda|Bangkok|TH|13.7513|100.4926|anit
430792|Venere ve Roma Tapınağı|Roma|IT|41.8909|12.4898|sutun
339822|Konfüçyüs Tapınağı|Jining|CN|35.5967|116.9840|sutun
660692|Hatşepsut Tapınağı|Luksor|EG|25.7381|32.6069|sutun
1046403|Tō-ji|Kyoto|JP|34.9806|135.7478|sutun
1140249|Debod Tapınağı|Madrid|EG|40.4241|-3.7178|sutun
20871005|Baalshamin Tapınağı|Tedmür|SY|34.5533|38.2705|sutun
817594|Coricancha||PE|-13.5201|-71.9757|sutun
1347586|Villa dei Papiri|Ercolano|IT|40.8067|14.3456|sutun
630974|Kerami|Atina|GR|37.9783|23.7186|sutun
877381|Karahoca|Sincan|CN|42.8528|89.5292|sutun
1068190|Sarkel|Rusya|RU|47.7050|42.2731|sutun
830805|Beit She'arim Ulusal Parkı|Kiryat Tiv'on|IL|32.7042|35.1281|sutun
19852428|Tusi Sitleri||CN|28.9986|109.9669|sutun
220083|Pekin Hayvanat Bahçesi|Pekin|CN|39.9386|116.3333|agac
843869|High Line|New York|US|40.7483|-74.0050|agac
1328025|Yuyuan Bahçesi|Şanghay|CN|31.2292|121.4875|agac
968430|Ladonia||SE|56.2878|12.5394|agac
606000|Babia Góra Millî Parkı|Küçük Polonya Voyvodalığı|PL|49.5878|19.5397|agac
1438999|Abruzzo, Lazio ve Molise Millî Parkı|Lazio|IT|41.8084|13.7865|agac
117583|Cabañeros Millî Parkı|Kastilya-La Mancha|ES|39.3964|-4.4872|agac
263883|Odzala-Kokoua Millî Parkı|Batı Cuvette|CG|0.8000|14.9000|agac
619061|Kampinos Millî Parkı|Mazovya Voyvodalığı|PL|52.3167|20.5667|agac
2383378|Hirkan Millî Parkı|Astara Rayonu|AZ|38.5639|48.7257|agac
704124|Bavyera Ormanı Millî Parkı|Bayerisch Eisenstein|DE|48.9667|13.3833|agac
2006345|Podyjí Millî Parkı||CZ|48.8478|15.8972|agac
702528|Hainich Millî Parkı|Bad Langensalza|DE|51.0967|10.3908|agac
679173|Jasmund Ulusal Parkı|Sassnitz|DE|54.5500|13.6500|agac
1072838|Pollino Millî Parkı|Cosenza ili|IT|39.9311|16.1261|agac
1537700|Urho Kekkonen Millî Parkı|Inari|FI|68.3388|28.3452|agac
1545224|Borcomi-Haragauli Millî Parkı|Haragauli|GE|41.8616|43.1315|agac
549295|Rāzna Millî Parkı||LV|56.2667|27.5000|agac
964116|Masoala Millî Parkı||MG|-15.6500|50.1833|agac
685524|Miniatur Wunderland|Hamburg|DE|53.5438|9.9889|agac
16950811|Starbase||US|25.9875|-97.1858|agac
1710283|Tokyo Camii|Tokyo|JP|35.6681|139.6765|cami
969047|İpek Patrikhanesi|İpek|RS|42.6612|20.2656|kilise
1049259|Loarre Kalesi|Loarre|ES|42.3256|-0.6119|kilise
164216|Aziz Naum|Ohri|MK|40.9139|20.7405|kilise
699098|Erzsébet Köprüsü|Budapeşte|HU|47.4908|19.0492|kopru
694708|Glienicke Köprüsü|Berlin|DE|52.4133|13.0903|kopru
1046736|Rainbow Köprüsü|Tokyo|JP|35.6364|139.7636|kopru
1884722|Magura Mağarası|Vidin ili|BG|43.7183|22.6003|magara
2880621|Vjetrenica Mağarası|Zavala|BA|42.8458|17.9839|magara
801480|Stratford İstasyonu|Newham|GB|51.5411|-0.0028|tren
38876|Barbican metro istasyonu|Londra Şehri|GB|51.5202|-0.0977|tren
800615|Cannon Street İstasyonu|Londra Şehri|GB|51.5114|-0.0906|tren
801210|Moorgate|Londra Şehri|GB|51.5186|-0.0886|tren
800754|Farringdon station||GB|51.5206|-0.1050|tren
642039|Banqueting House, Whitehall|Westminster|GB|51.5046|-0.1259|sahne
1141915|Crucible Tiyatrosu||GB|53.3811|-1.4667|sahne
2733427|Lugo'daki Antik Roma Surları|Lugo|ES|43.0142|-7.5599|kale
786888|Azuchi Kalesi|Ōmihachiman|JP|35.1560|136.1394|kale
1013399|Nijō Kalesi|Kyoto|JP|35.0142|135.7475|kale
639319|Natzweiler-Struthof toplama kampı|Natzwiller|FR|48.4550|7.2546|anit
890652|Cuma Camii, Prizren|Prizren|RS|42.2114|20.7358|anit
338834|Igel Sütunu|Igel|DE|49.7092|6.5494|anit
248050|Tiflis Sioni Katedrali|Tiflis|GE|41.6913|44.8075|sutun
713558|San Giorgio Maggiore Kilisesi|Venedik|IT|45.4293|12.3433|sutun
426935|Aziz Donat Kilisesi|Zadra|HR|44.1158|15.2245|sutun
1243401|Kom Ombo Tapınağı|Asvan|EG|24.4519|32.9281|sutun
1568660|Ayasofya Camii|Selanik|GR|40.6328|22.9471|sutun
945913|Yakushi-ji|Nara|JP|34.6684|135.7843|sutun
1070863|Kōfuku-ji|Nara|JP|34.6832|135.8313|sutun
10924|Orvieto Katedrali|Orvieto|IT|42.7170|12.1133|sutun
2001493|Gazançetsots Katedrali|Şuşa|AZ|39.7589|46.7474|sutun
1138070|Coventry Katedrali|Coventry|GB|52.4083|-1.5072|sutun
913185|Azize Barbara Kilisesi, Kutná Hora|Kutná Hora|CZ|49.9449|15.2636|sutun
478642|Trajan Marketi|Roma|IT|41.8956|12.4862|sutun
1455447|Hadrianus Kütüphanesi|Atina|GR|37.9756|23.7261|sutun
1125096|Pnyx|Atina|GR|37.9717|23.7194|sutun
923894|Atapuerca Dağları|Ibeas de Juarros|ES|42.3501|-3.5195|sutun
1049514|Howard Kalesi|Yorkshire|GB|54.1214|-0.9058|agac
259173|Studley Kraliyet Parkı|Ripon|GB|54.1161|-1.5731|agac
696014|Yüksek Tauern Millî Parkı|Tirol|AT|47.1356|12.3253|agac
1520216|Tablas de Daimiel Millî Parkı|Kastilya-La Mancha|ES|39.1449|-3.7020|agac
3179381|Una Ulusal Parkı||BA|44.4969|16.1581|agac
599868|Kalemegdan|Belgrad|RS|44.8244|20.4505|agac
1628496|Hünkar Camii|Saraybosna|BA|43.8573|18.4307|cami
164743|Ohri Ayasofya Kilisesi|Ohri|MK|41.1119|20.7939|cami
1334137|Kobe Camii|Kobe|JP|34.6961|135.1878|cami
2088356|Aziz Antonius Manastırı|Kızıldeniz|EG|28.9239|32.3503|kilise
947593|Gandzasar Manastırı|Ağdere Rayonu|AZ|40.0568|46.5312|kilise
52509|Accademia Köprüsü|Venedik|IT|45.4317|12.3290|kopru
1780883|Taşköprü|Centar|MK|41.9970|21.4331|kopru
1850537|Severn Köprüsü|Dean Ormanı|GB|51.6099|-2.6403|kopru
1069141|Chelsea Köprüsü|Kensington ve Chelsea|GB|51.4847|-0.1500|kopru
957551|Palazzo Foscari|Venedik|IT|45.4345|12.3266|saray
681785|Berlin Hayvanat Bahçesi Garı|Berlin|DE|52.5072|13.3325|tren
49381|Nagoya İstasyonu|Nagoya|JP|35.1708|136.8816|tren
428811|Shibuya İstasyonu|Tokyo|JP|35.6585|139.7013|tren
1012374|Hikone Kalesi|Hikone|JP|35.2764|136.2517|kale
261707|Bellver Kalesi|Palma de Mallorca|ES|39.5637|2.6193|kale
2588696|Semendire Kalesi|Semendire|RS|44.6686|20.9292|kale
1262367|Üsküp Kalesi|Centar|MK|42.0000|21.4344|kale
763742|Bar Lev Hattı||EG|30.5250|32.3350|kale
1035742|Cardiff Kalesi||GB|51.4823|-3.1811|kale
1155484|Inuyama Kalesi||JP|35.3883|136.9392|kale
1326261|Plaza de España|Madrid|ES|40.4234|-3.7122|meydan
1368556|Parlamento Meydanı|Westminster|GB|51.5006|-0.1267|meydan
542324|Ushiku Daibutsu|Ushiku|JP|35.9825|140.2203|anit
225896|Silbury Hill|Avebury|GB|51.4156|-1.8575|anit
1192577|Sant'Agnese in Agone Kilisesi|Roma|IT|41.8988|12.4726|sutun
1456939|Pace Tapınağı|Roma|IT|41.8926|12.4876|sutun
155225|Santi Giovanni ve Paolo Kilisesi|Venedik|IT|45.4392|12.3424|sutun
828143|Concordia Tapınağı|Roma|IT|41.8929|12.4842|sutun
334377|St Albans Katedrali|St Albans|GB|51.7506|-0.3425|sutun
679052|Nikolaikirche|Berlin|DE|52.5168|13.4075|sutun
669743|Mariazell Bazilikası|Mariazell|AT|47.7728|15.3186|sutun
315694|Französischer Dom|Berlin|DE|52.5144|13.3922|sutun
844337|San Miniato al Monte Bazilikası|Firenze|IT|43.7594|11.2650|sutun
860816|Orsanmichele Kilisesi|Firenze|IT|43.7707|11.2551|sutun
2635720|Rochester Katedrali|Rochester, Kent|GB|51.3889|0.5035|sutun
1259104|Peterborough Katedrali||GB|52.5725|-0.2394|sutun
1866506|Liverpool Katedrali||GB|53.3975|-2.9731|sutun
546109|Kiros|Nakşa-Barre|GR|36.8914|25.6486|sutun
1056493|Uffington Beyaz Atı|Uffington, Oxfordshire|GB|51.5777|-1.5668|sutun
427016|Kent Parkı(Budapeşte)|Budapeşte|HU|47.5139|19.0847|agac
580873|Nikkō Millî Parkı|Tochigi|JP|36.9786|139.3950|agac
474886|Tuna-Auen Millî Parkı|Aşağı Avusturya|AT|48.1833|16.7167|agac
593274|Göygöl Millî Parkı|Göygöl Rayonu|AZ|40.4058|46.3225|agac
702540|Harz Ulusal Parkı|Goslar|DE|51.7833|10.5667|agac
702566|Sakson İsviçre Ulusal Parkı|Bad Schandau|DE|50.9142|14.2784|agac
1628126|Galiçya Atlantik Adaları Millî Parkı|Galiçya|ES|42.3806|-8.9333|agac
1324805|Sierra de Guadarrama Millî Parkı|Kastilya ve Leon|ES|40.7833|-3.9833|agac
1969050|Sierra Nevada Millî Parkı|Endülüs|ES|37.1000|-3.0900|agac
1969017|Şebenik Millî Parkı|Elbasan ili|AL|41.2226|20.4500|agac
116661|Loch Lomond ve The Trossachs Millî Parkı|Perth and Kinross|GB|56.2500|-4.6167|agac
897334|Tuna-Drava Millî Parkı|Baranya ili|HU|46.2500|18.8833|agac
1157659|Daisetsuzan Millî Parkı||JP|43.6603|142.8581|agac
1444561|Kolkheti Ulusal Parkı||GE|42.1108|41.6961|agac
699453|Minimundus|Klagenfurt|AT|46.6197|14.2644|agac
1094325|Cité de l'espace|Toulouse|FR|43.5869|1.4933|agac
3090513|Jardin d'Acclimatation|Paris|FR|48.8775|2.2631|agac
2096562|Taze Pir Camii|Bakü|AZ|40.3721|49.8287|cami
990003|İspanyol Sinagogu|Prag|CZ|50.0904|14.4208|sinagog
384463|Voroneț Manastırı|Gura Humorului|RO|47.5170|25.8642|kilise
1978886|Apokalipsis Mağarası|Batnos|GR|37.3142|26.5444|magara
23081|Madrid-Chamartín-Clara Campoamor Garı|Madrid|ES|40.4722|-3.6822|tren
683239|Berlin Doğu Garı|Berlin|DE|52.5100|13.4347|tren
284195|Blackfriars İstasyonu|Londra Şehri|GB|51.5117|-0.1031|tren
522868|Budapeşte-Nyugati Garı|Budapeşte|HU|47.5108|19.0575|tren
800453|Barselona Sants Garı|Barselona|ES|41.3789|2.1400|tren
800716|Edinburgh Waverley İstasyonu||GB|55.9520|-3.1890|tren
637834|Deutsche Oper|Berlin|DE|52.5128|13.3083|sahne
694747|Volksoper|Viyana|AT|48.2245|16.3504|sahne
1469315|Théâtre du Châtelet|Paris|FR|48.8578|2.3464|sahne
1756626|Drury Lane Kraliyet Tiyatrosu|Londra|GB|51.5131|-0.1203|sahne
179656|Nîmes Arenası|Nîmes|FR|43.8349|4.3596|sahne
1155331|Majestelerinin Tiyatrosu|Westminster|GB|51.5081|-0.1320|sahne
1142729|Karadeniz Bölgesi|Bulgaristan|BG|42.3680|27.7080|plaj
1552366|Haut Koenigsbourg Şatosu|Orschwiller|FR|48.2494|7.3442|kale
944813|Gönye Kalesi|Batum|GE|41.5743|41.5723|kale
2421968|Babil|Kahire|EG|30.0061|31.2297|kale
1529151|Glamis Kalesi|Angus|GB|56.6203|-3.0024|kale
933219|Firavun Adası|Güney Sina|EG|29.4628|34.8601|kale
947037|Barberini Meydanı|Roma|IT|41.9036|12.4883|meydan
956018|İspanya Meydanı, Sevilla|Sevilla|ES|37.3771|-5.9869|meydan
1644597|Santa Maria dell'Ammiraglio|Palermo|IT|38.1148|13.3629|sutun
600355|Pazzi Şapeli|Firenze|IT|43.7674|11.2628|sutun
1437065|St. George Bazilikası, Prag|Prag|CZ|50.0911|14.4022|sutun
634112|Aziz Lazarus Kilisesi|Larnaka|CY|34.9117|33.6347|sutun
1193480|Aziz Meryem Katedrali|Tokyo|JP|35.7142|139.7267|sutun
981372|Atina Metropol Katedrali|Atina|GR|37.9753|23.7300|sutun
163255|Berlin Botanik Bahçesi ve Botanik Müzesi|Berlin|DE|52.4550|13.3036|agac
665459|Guyana Amazon Parkı|Camopi|FR|2.8383|-53.7722|agac
369655|Gesäuse Millî Parkı|Steiermark|AT|47.5922|14.6489|agac
975250|Butrint Milli Park|Avlonya ili|AL|39.7461|20.0203|agac
1521938|Lura-Deja Dağı Millî Parkı|Debre ili|AL|41.7833|20.1833|agac
1891711|Stelvio Millî Parkı|Güney Tirol|IT|46.4660|10.5060|agac
1206791|Rishiri-Rebun-Sarobetsu Millî Parkı||JP|45.1939|141.2580|agac
1206817|Shikotsu-Tōya Millî Parkı||JP|42.6667|141.0000|agac
1725911|Valbona Vadisi Millî Parkı||AL|42.4533|19.8878|agac
856262|Bibiheybet Camii|Bakü|AZ|40.3086|49.8203|cami
253663|Stadttempel|Viyana|AT|48.2116|16.3748|sinagog
1051820|Certosa di Padula|Padula|IT|40.3372|15.6519|kilise
2600596|Ananuri|Mtsheta-Mtianeti|GE|42.1636|44.7039|kilise
225373|Cikko Manastırı|Lefkoşa kazası|CY|34.9839|32.7411|kilise
492760|Movile mağarası|Köstence ili|RO|43.8267|28.5572|magara
2302464|Petralona mağarası|Nea Propontida|GR|40.3697|23.1592|magara
649419|Marylebone İstasyonu|Westminster|GB|51.5222|-0.1631|tren
801299|Old Street İstasyonu|Hackney|GB|51.5261|-0.0878|tren
1847119|Belgrad Ulusal Tiyatrosu|Belgrad|RS|44.8167|20.4606|sahne
60491|Rozafa Kalesi|İşkodra|AL|42.0463|19.4930|kale
1196357|Goryōkaku|Hakodate|JP|41.7969|140.7569|kale
829299|Glücksburg Şatosu|Glücksburg|DE|54.8317|9.5436|kale
1408931|Girne Kalesi|Girne|CY|35.3416|33.3224|kale
2302532|Saint Hilarion Kalesi|Girne|CY|35.3121|33.2811|kale
2712312|Klis Kalesi|Klis|HR|43.5600|16.5239|kale
1125527|Rochester Kalesi|Rochester, Kent|GB|51.3898|0.5016|kale
1450403|Aslan Kapısı|Argos-Mikines|GR|37.7308|22.7564|kale
1196273|Fushimi Kalesi|Kyoto|JP|34.9395|135.7769|kale
1202365|Repubblica Meydanı|Roma|IT|41.9025|12.4964|meydan
63785|Colonna Meydanı|Roma|IT|41.9011|12.4799|meydan
702512|Lustgarten|Berlin|DE|52.5186|13.3997|meydan
1254795|Aziz Mark Kilisesi|Belgrad|RS|44.8103|20.4689|sutun
1282278|Lucca Katedrali|Lucca|IT|43.8407|10.5059|sutun
334399|Bath Abbey|Bath|GB|51.3814|-2.3589|sutun
315644|Deutscher Dom|Berlin|DE|52.5128|13.3925|sutun
991832|Estergon Bazilikası|Estergon|HU|47.7989|18.7364|sutun
956163|Aziz Kiril ve Methodios Katedrali|Prag|CZ|50.0759|14.4170|sutun
2420392|Aziz Nikolaos Kilisesi|Prag|CZ|50.0878|14.4036|sutun
1802388|Nikortsminda Katedrali|Ambrolauri|GE|42.4594|43.0879|sutun
602853|Ayasofya Camii||BG|42.6965|23.3315|sutun
1630367|Worcester Katedrali||GB|52.1887|-2.2208|sutun
162722|Ueno Hayvanat Bahçesi|Tokyo|JP|35.7175|139.7714|agac
532113|Buttes Chaumont Parkı|Paris|FR|48.8803|2.3828|agac
1204253|Yoyogi Parkı|Tokyo|JP|35.6720|139.6977|agac
673656|ferrari dünyası|Abu Dabi|AE|24.4837|54.6070|agac
388279|Port-Cros Millî Parkı|Var|FR|43.0042|6.3953|agac
149942|Primrose Hill|Camden, Londra|GB|51.5396|-0.1608|agac
1017532|Bushy Parkı|Richmond upon Thames|GB|51.4128|-0.3381|agac
922898|Kiskunság Millî Parkı|Keçkemet|HU|46.7400|19.2200|agac
2043817|Dev Dağlar Millî Parkı|Trutnov İlçesi|CZ|50.7361|15.7403|agac
15052206|Brecon Beacons Millî Parkı|Monmouthshire|GB|51.8833|-3.4000|agac
4524236|Şirvan Millî Parkı|Salyan Rayonu|AZ|39.5475|49.0156|agac
386630|Őrség Millî Parkı||HU|46.8389|16.4211|agac
686047|Kireçtaşı Alpleri Millî Parkı||AT|47.7900|14.3736|agac
686088|Llogara Millî Parkı||AL|40.2164|19.5703|agac
1729060|Karagöz Bey Camii|Mostar|BA|43.3414|17.8139|cami
1519975|Santo Spirito Bazilikası|Firenze|IT|43.7672|11.2478|kilise
2038190|Samtavro Manastırı|Mtsheta|GE|41.8463|44.7183|kilise
829708|Stift Quedlinburg|Quedlinburg|DE|51.7859|11.1368|kilise
1365882|Nachi Şelalesi|Nachikatsuura|JP|33.6720|135.8910|selale
46605456|Veryovkina Mağarası|Abhazya Özerk Cumhuriyeti|GE|43.3961|40.3536|magara
719530|Clapham Junction İstasyonu|Wandsworth|GB|51.4642|-0.1714|tren
173919|Ikebukuro İstasyonu|Tokyo|JP|35.7303|139.7114|tren
800825|Glasgow Merkez Garı||GB|55.8603|-4.2581|tren
801551|Ueno İstasyonu|Tokyo|JP|35.7134|139.7767|tren
687694|Komische Oper Berlin|Berlin|DE|52.5158|13.3869|sahne
474982|Trier Amfitiyatrosu|Trier|DE|49.7481|6.6489|sahne
676755|London Palladium|Westminster|GB|51.5146|-0.1405|sahne
1187508|National Tiyatrosu|Budapeşte|HU|47.4708|19.0708|sahne
2460851|Navagio||GR|37.8596|20.6249|plaj
2915222|Belogradçik Kalesi|Vidin ili|BG|43.6233|22.6772|kale
1092030|Vajdahunyad Kalesi|Budapeşte|HU|47.5153|19.0819|kale
1140634|Puerta de Alcalá|Madrid|ES|40.4200|-3.6887|kale
1367052|Gifu Kalesi|Gifu|JP|35.4339|136.7822|kale
301376|Bufavento Kalesi|Bellapais Manastırı|CY|35.2875|33.4100|kale
707801|Limes Gemanicus||DE|49.5000|9.5000|kale
1537446|Plaza de Cibeles|Madrid|ES|40.4192|-3.6931|meydan
525297|Loreto Meydanı|Milano|IT|45.4862|9.2168|meydan
699504|Bebelplatz|Berlin|DE|52.5164|13.3939|meydan
1254964|Horse Guards Parade|Westminster|GB|51.5047|-0.1283|meydan
195344|Büyük Market Hali|Budapeşte|HU|47.4867|19.0588|carsi
1736182|Chichester Katedrali|Chichester|GB|50.8363|-0.7808|sutun
1333799|Hōryū-ji Bölgesindeki Budist Anıtları|Ikaruga|JP|34.6143|135.7342|sutun
1202871|Ninna-ji|Kyoto|JP|35.0311|135.7139|sutun
1269808|Samtavisi Katedrali|Kaspi|GE|42.0061|44.4092|sutun
510389|Lichfield Katedrali|Lichfield|GB|52.6855|-1.8303|sutun
1271286|Saraybosna Sırp Ortodoks Katedrali|Eskişehir|BA|43.8582|18.4249|sutun
164664|Aziz Yuhanna Kilisesi|Ohri|MK|41.1111|20.7887|sutun
831362|Beytüllahim Şapeli|Prag|CZ|50.0843|14.4175|sutun
2533552|Carlisle Katedrali|İngiltere|GB|54.8947|-2.9385|sutun
768692|Norwich Katedrali||GB|52.6319|1.3011|sutun
776727|Třebíč'teki Aziz Procopius Bazilikası|Třebíč|CZ|49.2170|15.8736|sutun
1263246|King's College Şapeli||GB|52.2047|0.1164|sutun
1470975|Liverpool Metropoliten Katedrali||GB|53.4047|-2.9689|sutun
998239|Kenroku-en|Kanazawa|JP|36.5619|136.6625|agac
1069906|Memento Parkı|Budapeşte|HU|47.4263|18.9989|agac
706721|Schleswig-Holstein Wadden Denizi Millî Parkı|Meldorf|DE|54.4563|8.6464|agac
701525|Aşağı Oder Vadisi Ulusal Parkı|Schwedt|DE|53.0472|14.2961|agac
661217|Aşağı Saksonya Wadden Denizi Millî Parkı|Cuxhaven|DE|53.7000|7.3333|agac
1156690|Kushiro-shitsugen Millî Parkı|Kushiro|JP|43.1080|144.4010|agac
1027914|Gran Sasso ve Monti della Laga Millî Parkı|Marche|IT|42.4907|13.4952|agac
897623|Fertő-Hanság Millî Parkı|Győr-Moson-Sopron ili|HU|47.6608|16.7390|agac
855548|Bükk Millî Parkı|Borsod-Abaúj-Zemplén ili|HU|48.0400|20.5300|agac
582205|Northumberland Millî Parkı|Northumberland|GB|55.3167|-2.2167|agac
1091298|Sila Millî Parkı|Calabria|IT|39.3761|16.5919|agac
2600427|Calanques Millî Parkı|Bouches-du-Rhône|FR|43.2094|5.4492|agac
1999046|The Broads|Suffolk|GB|52.7242|1.6408|agac
1893297|Pembrokeshire Kıyısı Millî Parkı|Pembrokeshire|GB|51.8333|-5.0833|agac
2468740|Zengezur Millî Parkı|Ordubad Rayonu|AZ|39.1622|45.9297|agac
4068343|Abşeron Millî Parkı|Bakü|AZ|40.2836|50.3594|agac
3302476|Hunayfis Millî Parkı|Tarfaye (il)|MA|27.9720|-12.3700|agac
513756|Fatih Camii|Priştine|XK|42.6670|21.1670|cami
4160569|Bakü Ulu Camii|Bakü|AZ|40.3656|49.8357|cami
1811339|Londra Merkez Camii|Westminster|GB|51.5292|-0.1653|cami
2097655|Sinan Paşa Camii|Prizren|XK|42.2089|20.7414|cami
2115869|Yukarı Gövher Ağa Camii|Şuşa Rayonu|AZ|39.7601|46.7524|cami
1039834|Subotica Sinagogu|Subotica|RS|46.1017|19.6614|sinagog
776666|Cenova Deniz Feneri|Cenova|IT|44.4045|8.9046|fener
331409|Cro-Magnon kaya sığınağı||FR|44.9403|1.0097|magara
1662138|Mermer Mağarası||XK|42.4778|21.2075|magara
801529|Tottenham Hale İstasyonu|Haringey|GB|51.5890|-0.0597|tren
801438|Shin-Osaka İstasyonu|Osaka|JP|34.7336|135.5000|tren
698497|Berlin Alexanderplatz Garı|Berlin|DE|52.5214|13.4119|tren
702402|Berlin Friedrichstraße Garı|Berlin|DE|52.5203|13.3869|tren
800374|Akihabara İstasyonu|Tokyo|JP|35.6983|139.7731|tren
667121|Wiesbaden Merkez Garı|Wiesbaden|DE|50.0708|8.2439|tren
1026237|Calanques de Piana|Korsika|FR|42.3252|8.6288|plaj
570848|Vörösmarty tér|Budapeşte|HU|47.4966|19.0506|meydan
1235440|Manastıraki||GR|37.9764|23.7236|meydan
1499188|Katanya Katedrali|Katanya|IT|37.5025|15.0882|sutun
1265998|St. Michael Katedrali|Belgrad|RS|44.8181|20.4521|sutun
1268593|Malatestiano Tapınağı|Rimini|IT|44.0600|12.5703|sutun
917917|Bristol Katedrali|İngiltere|GB|51.4517|-2.6006|sutun
671933|Ferrara Katedrali|Ferrara|IT|44.8358|11.6197|sutun
1462523|Serabit el-Khadim|Güney Sina|EG|29.0367|33.4594|sutun
427340|Saint-Gervais-Saint-Protais Kilisesi|Paris|FR|48.8556|2.3544|sutun
2559480|Chester Katedrali|Chester|GB|53.1919|-2.8906|sutun
2255725|Pitsunda Katedrali|Pitsunda|GE|43.1599|40.3390|sutun
2916171|Aziz Peter ve Aziz Paul Bazilikası|Prag|CZ|50.0644|14.4178|sutun
1969385|Paris Zooloji Parkı|Paris|FR|48.8322|2.4186|agac
708477|Vorpommern Lagün Bölgesi Ulusal Parkı|Insel Hiddensee|DE|54.4333|12.9000|agac
695880|Kellerwald-Edersee Millî Parkı|Bad Wildungen|DE|51.1667|9.0000|agac
1156555|Aso-Kujū Millî Parkı|Kumamoto|JP|32.8850|131.1042|agac
1420895|Twin Ring Motegi|Motegi|JP|36.5336|140.2275|agac
108146920|Vrelo Bosne|Saraybosna Kantonu|BA|43.8185|18.2700|agac
3364519|Pelister Millî Parkı|Manastır|MK|40.9810|21.1910|agac
1111568|Toskana Takımadaları Millî Parkı||IT|42.8249|10.2687|agac
1330941|Londra'nın Kraliyet Parkları||GB|51.5081|-0.1654|agac
2097137|Vaşlovani Millî Parkı||GE|41.2000|46.3833|agac
4056818|Ağgöl Milli Parkı||AZ|40.0092|47.6500|agac
836059|Köln Merkez Camii|Köln|DE|50.9456|6.9283|cami
18715177|Namazgâh Câmiî|Tiran|AL|41.3256|19.8242|cami
238528|Berlin Camii|Berlin|DE|52.4875|13.3117|cami
1246674|Ali Paşa Camii, Saraybosna|Centar|BA|43.8579|18.4128|cami
1535049|Muhammad Camii|Bakü|AZ|40.3654|49.8347|cami
1268899|Saraybosna Sinagogu|Eskişehir|BA|43.8564|18.4251|sinagog
1957269|Moravya Karstı|Brno-Kırsal (ilçe)|CZ|49.2781|16.7342|magara
42202|Yeni Afon Mağarası|Abhazya Özerk Cumhuriyeti|GE|43.0906|40.8100|magara
5054950|Euripides Mağarası|Selamis|GR|37.8822|23.4522|magara
1132328|Tennōji İstasyonu|Osaka|JP|34.6474|135.5139|tren
764685|Budapeşte-Déli Garı|Budapeşte|HU|47.4994|19.0250|tren
801355|Reading İstasyonu||GB|51.4590|-0.9722|tren
582203|Atina Konser Salonu|Atina|GR|37.9811|23.7542|sahne
597948|Saraybosna Ulusal Tiyatrosu|Saraybosna|BA|43.8570|18.4207|sahne
565670|Friedrichstadt-Palast|Berlin|DE|52.5239|13.3881|sahne
2013874|Espanya Meydanı|Barselona|ES|41.3750|2.1491|meydan
621107|Devlet Bayrağı Meydanı|Bakü|AZ|40.3444|49.8450|meydan
425754|Omonia Meydanı|Atina|GR|37.9841|23.7283|meydan
1306549|Cenova Katedrali|Cenova|IT|44.4077|8.9314|sutun
1357573|Medici Şapeli|Firenze|IT|43.7752|11.2531|sutun
1287889|Parma Katedrali|Parma|IT|44.8033|10.3309|sutun
1236608|Monza Katedrali|Monza|IT|45.5836|9.2757|sutun
430626|Ōura Katedrali|Nagazaki|JP|32.7342|129.8703|sutun
429379|Hereford Katedrali|Hereford|GB|52.0542|-2.7160|sutun
1157535|Daigo-ji|Kyoto|JP|34.9511|135.8194|sutun
653319|Sanjūsangen-dō|Kyoto|JP|34.9879|135.7717|sutun
596988|Afea Tapınağı|Eğine|GR|37.7543|23.5333|sutun
2407092|Padova Katedrali|Padova|IT|45.4064|11.8717|sutun
1996075|Brancacci Şapeli|Firenze|IT|43.7684|11.2440|sutun
2595999|Aziz Nicholas Kilisesi|Prag|CZ|50.0878|14.4199|sutun
2166743|Tōfuku-ji|Kyoto|JP|34.9757|135.7737|sutun
1137832|Leicester Katedrali||GB|52.6347|-1.1369|sutun
1736208|Oxford Katedrali||GB|51.7500|-1.2547|sutun
256160|Schachen Kraliyet Sarayı|Garmisch-Partenkirchen|DE|47.4197|11.1126|agac
1538929|Montsouris Parkı|Paris|FR|48.8222|2.3383|agac
776863|Shinjuku Gyoen|Tokyo|JP|35.6872|139.7106|agac
656506|Chichibu Tamakai Millî Parkı|Tokyo|JP|35.9000|138.7167|agac
376436|Vikos-Aoos Millî Parkı|Epir|GR|39.9694|20.7283|agac
1155842|Towada-Hachimantai Millî Parkı|Iwate|JP|40.3333|140.8330|agac
1231952|Divjaka-Karavasta Millî Parkı|Fier ili|AL|40.9242|19.4931|agac
646284|Ulusal Bahçe|Atina|GR|37.9742|23.7383|agac
635414|Vesuvius Millî Parkı|Napoli|IT|40.8170|14.4270|agac
612901|Thayatal Millî Parkı|Aşağı Avusturya|AT|48.8522|15.8633|agac
764357|Chūbu-Sangaku Millî Parkı|Gifu|JP|36.7583|137.7917|agac
1085735|Majella Millî Parkı|Abruzzo|IT|42.0819|14.0600|agac
1028479|Guadeloupe Millî Parkı|Guadeloupe|FR|16.0833|-61.6833|agac
1968721|Cabrera Takımadaları Deniz-Kara Millî Parkı|Palma de Mallorca|ES|39.1583|2.9667|agac
23988114|Caldera de Taburiente Millî Parkı|Kanarya Adaları|ES|28.7539|-17.8847|agac
1412844|Şar Dağları Millî Parkı||XK|42.2167|21.0167|agac
1540920|Caecilia Metella Mozolesi||IT|41.8520|12.5207|agac
1267418|Mustafa Paşa Camii|Üsküp|MK|42.0019|21.4354|cami
622784|Aksungur Camii|Kahire|EG|30.0361|31.2603|cami
2069929|Şamahı Ulu Camii|Şamahı Rayonu|AZ|40.6268|48.6439|cami
517766|Maisel Sinagogu|Prag|CZ|50.0888|14.4187|sinagog
875718|Spannagel Mağarası|Tux|AT|47.0803|11.6717|magara
747992|Cosquer Mağarası|Marsilya|FR|43.2028|5.4492|magara
801442|Shinagawa İstasyonu|Tokyo|JP|35.6286|139.7392|tren
801433|Seven Sisters İstasyonu|Haringey|GB|51.5829|-0.0733|tren
801694|Osaka İstasyonu|Osaka|JP|34.7025|135.4961|tren
371816|Frankfurt Havalimanı Tren İstasyonu|Frankfurt|DE|50.0528|8.5700|tren
800823|Glasgow Queen Street Garı||GB|55.8622|-4.2512|tren
1868965|London Coliseum|Westminster|GB|51.5097|-0.1264|sahne
704933|Haus der Kulturen der Welt|Berlin|DE|52.5188|13.3648|sahne
597749|Azerbaycan Devlet Kukla Tiyatrosu|Bakü|AZ|40.3672|49.8392|sahne
2274061|Sevilla Boğa Güreşi Alanı|Sevilla|ES|37.3860|-5.9984|sahne
1337772|Hammersmith Apollo|Hammersmith ve Fulham|GB|51.4907|-0.2245|sahne
650657|Neptün Çeşmesi|Berlin|DE|52.5196|13.4069|cesme
2633804|Cumhuriyet Meydanı|Belgrad|RS|44.8164|20.4601|meydan
698370|Breitscheidplatz|Berlin|DE|52.5048|13.3362|meydan
1346906|Russell Meydanı|Camden, Londra|GB|51.5221|-0.1264|meydan
961148|Leadenhall Market|Londra Şehri|GB|51.5127|-0.0835|carsi
1736222|Siraküza Katedrali|Siraküza|IT|37.0596|15.2932|sutun
732112|Aziz Magnus Katedrali|Kirkwall|GB|58.9814|-2.9599|sutun
621060|Trento Katedrali|Trento|IT|46.0669|11.1215|sutun
571980|Urakami Katedrali|Nagazaki|JP|32.7762|129.8684|sutun
564957|Limburg Katedrali|Limburg an der Lahn|DE|50.3889|8.0667|sutun
1655766|Işık Kilisesi|Ibaraki|JP|34.8186|135.5369|sutun
686306|Amalfi Katedrali|Amalfi|IT|40.6344|14.6031|sutun
1516753|Saihō-ji|Kyoto|JP|34.9925|135.6842|sutun
1089767|Nanzen-ji|Kyoto|JP|35.0111|135.7942|sutun
2459870|Venere Genitrice Tapınağı|Roma|IT|41.8942|12.4848|sutun
2713844|Verona Katedrali|Verona|IT|45.4472|10.9969|sutun
2300245|Saint-Pierre de Montmartre Kilisesi|Paris|FR|48.8867|2.3419|sutun
8243797|San Martin de Mondonedo Bazilikası||ES|43.5617|-7.3033|sutun
922178|Budapeşte Hayvanat Bahçesi ve Botanik Bahçesi|Budapeşte|HU|47.5191|19.0783|agac
2060889|Coulée verte René-Dumont|Paris|FR|48.8496|2.3711|agac
1069148|Chelsea Botanik Bahçesi|Kensington ve Chelsea|GB|51.4850|-0.1628|agac
382227|Gargano Millî Parkı|Foggia ili|IT|41.8061|15.9250|agac
1204729|Oze Millî Parkı|Tochigi|JP|36.9272|139.3161|agac
643017|Neusiedl Gölü-Seewinkel Millî Parkı|Burgenland|AT|47.7200|16.7644|agac
1155306|Jōshin'etsu-kōgen Millî Parkı|Nagano|JP|36.6250|138.6250|agac
1205237|Ise-Shima Millî Parkı|Mie ili|JP|34.4550|136.7258|agac
168372|Nera Gorge-Beușnița Millî Parkı|Caraș-Severin ili|RO|44.9512|21.8882|agac
666937|Treptower Parkı|Berlin|DE|52.4903|13.4700|agac
543703|Tuna-Ipoly Millî Parkı|Macaristan|HU|47.7667|18.9500|agac
787902|Dubailand|Dubai|AE|25.0750|55.3639|agac
806251|Bandai-Asahi Millî Parkı|Fukuşima Prefektörlüğü|JP|37.8167|139.7333|agac
778921|Aspromonte Millî Parkı|Reggio Calabria|IT|38.1700|15.9900|agac
1086637|Belluno Dolomitleri Millî Parkı|Belluno ili|IT|46.1699|12.0366|agac
1131218|Güney Japon Alpleri Millî Parkı|Nagano|JP|35.7522|137.6731|agac
1132029|Ashizuri-Uwakai Millî Parkı|Ehime|JP|32.7239|133.0200|agac
1968784|Dajti Millî Parkı||AL|41.3667|19.9256|agac
3645592|Algeti Millî Parkı|Tetri Tsqaro|GE|41.7216|44.3023|agac
536703|La Maddalena Takımadaları Millî Parkı||IT|41.2458|9.4118|agac
993154|Tomorr Millî Parkı||AL|40.7000|20.1333|agac
`;
export const world = rows.trim().split('\n').map((row) => {
  const [id, name, city, country, lat, lng, mark] = row.split('|');
  return { key: `wiki:${id}`, name, district: null, city: city || null, country, lat: +lat, lng: +lng, radius: RADIUS[mark], mark };
});
