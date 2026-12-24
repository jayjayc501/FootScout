/* ---------- les noms propres en japonais (js/noms.js les applique à l'affichage ; le jeu, lui, garde toujours le nom français) ----------
   phrases : « nom dans le jeu=nom affiché », un par ligne (clubs, villes, championnats, coupes, tours) ; derbys : pareil, pour le nom d'un derby */
/* mots : un mot à la fois (prénoms, noms, mots des noms de clubs), sans accent ; jp et kr : prénoms puis noms de famille, affichés dans l'ordre nom + prénom ;
   derbysInconnus vide = un derby absent de la liste n'est pas nommé */
window.FS_NOMS = {
  phrases: `Le Caire=カイロ
Port-Saïd=ポートサイド
Machida Zelvia=町田ゼルビア
JEF Chiba=ジェフ千葉
Yokohama=横浜
Iwaki=いわき
Imabari=今治
Tochigi=栃木
Ehime=愛媛
Kagoshima=鹿児島
Gifu=岐阜
Nara=奈良
Nagano Parceiro=長野パルセイロ
Sagamihara=相模原
Fukushima=福島
Ryukyu=琉球
Kochi=高知
Union SG U23=ユニオンSG U23
sc Heerenveen=SCヘーレンフェーン
Ten Kate=テン・カテ
Paris Saint-Germain=パリ・サンジェルマン
Olympique de Marseille=オリンピック・マルセイユ
Olympique Lyonnais=オリンピック・リヨン
Nîmes Olympique=ニーム・オランピック
AS Saint-Étienne=ASサンテティエンヌ
Saint-Étienne=サンテティエンヌ
Stade de Reims=スタッド・ランス
Reims=ランス
RC Lens=RCランス
Lens=ランス
Saint-Louis=サンルイ
St. Pauli=ザンクトパウリ
FC St. Pauli=FCザンクトパウリ
Union Saint-Gilloise=ユニオン・サンジロワーズ
Union SG=ユニオンSG
Union Rochefortoise=ユニオン・ロシュフォール
Union Brescia=ウニオン・ブレシア
Racing Mechelen=ラシン・メヘレン
Sporting Charleroi=スポルティング・シャルルロワ
Sint-Eloois-Winkel=シント・エロワ・ウィンケル
Saint-Trond VV=シント・トロイデンVV
Saint-Trond=シント・トロイデン
Atlético Mineiro=アトレチコ・ミネイロ
Atlético Goianiense=アトレチコ・ゴイアニエンセ
América Mineiro=アメリカ・ミネイロ
Sport Recife=スポルチ・レシフェ
Santos=サントス
Internacional=インテルナシオナル
Vasco da Gama=ヴァスコ・ダ・ガマ
Newell's Old Boys=ニューウェルズ・オールドボーイズ
River Plate=リーベル・プレート
Boca Juniors=ボカ・ジュニアーズ
Argentinos Juniors=アルヘンティノス・ジュニアーズ
Chacarita Juniors=チャカリタ・ジュニアーズ
Douglas Haig=ダグラス・ヘイグ
All Boys=オールボーイズ
Chaco For Ever=チャコ・フォーエヴァー
Vélez Sarsfield=ベレス・サルスフィエルド
J. J. Urquiza=J・J・ウルキサ
Leandro N. Alem=レアンドロ・N・アレム
Inter Milan=インテル・ミラノ
AC Milan=ACミラン
Milan=ミラン
Lazio Rome=ラツィオ
AS Roma=ASローマ
Virtus Entella=ヴィルトゥス・エンテッラ
Hambourg SV=ハンブルガーSV
Hambourg=ハンブルク
Karlsruher SC=カールスルーエSC
Bayern Munich=バイエルン・ミュンヘン
1. FC Cologne=1.FCケルン
1. FC Heidenheim=1.FCハイデンハイム
1. FC Kaiserslautern=1.FCカイザースラウテルン
1. FC Nuremberg=1.FCニュルンベルク
1. FC Magdebourg=1.FCマクデブルク
1. FC Sarrebruck=1.FCザールブリュッケン
1. FC Schweinfurt 05=1.FCシュヴァインフルト05
Alemannia Aix-la-Chapelle=アレマニア・アーヘン
Aix-la-Chapelle=アーヘン
Aix=アーヘン
Union Berlin=ウニオン・ベルリン
Erzgebirge Aue=エルツゲビルゲ・アウエ
Lok Leipzig=ロコモティフェ・ライプツィヒ
TSV 1860 Munich=TSV1860ミュンヘン
Deportivo La Corogne=デポルティーボ・ラ・コルーニャ
La Corogne=ラ・コルーニャ
Athletic Club=アスレティック・ビルバオ
Athletic Club B=ビルバオ・アスレティック
Athletic Club (MG)=アスレチック・クルービ(MG)
Rayo Vallecano=ラージョ・バジェカーノ
Real Unión=レアル・ウニオン
Gimnàstic de Tarragona=ジムナスティック・タラゴナ
UE Sant Andreu=UEサン・アンドレウ
CE Europa=CEエウロパ
Unión de Santa Fe=ウニオン・サンタフェ
Santa Fe=サンタフェ
Unión=ウニオン
Buenos Aires=ブエノスアイレス
Rio Ave FC=リオ・アヴェFC
Rio Ave=リオ・アヴェ
Sporting CP=スポルティングCP
SC São João de Ver=SCサン・ジョアン・デ・ヴェール
São Paulo=サンパウロ
São Bernardo=サン・ベルナルド
Go Ahead Eagles=ゴー・アヘッド・イーグルス
Willem II=ヴィレムII
De Graafschap=デ・フラーフスハップ
ADO La Haye=ADOデン・ハーグ
La Haye=デン・ハーグ
FC Den Bosch=FCデン・ボス
Red Star FC=レッドスターFC
Red Bull Bragantino=レッドブル・ブラガンチーノ
Le Havre AC=ル・アーヴルAC
Le Mans FC=ル・マンFC
Le Mans=ル・マン
Clermont Foot=クレルモン・フット
Grenoble Foot 38=グルノーブル・フット38
Paris 13 Atletico=パリ13アトレティコ
La Roche-sur-Yon VF=ラ・ロッシュ・シュル・ヨンVF
Bourg-en-Bresse 01=ブール・カン・ブレス01
New York=ニューヨーク
Queens Park Rangers=クイーンズ・パーク・レンジャーズ
West Bromwich Albion=ウェスト・ブロムウィッチ・アルビオン
West Ham United=ウェストハム・ユナイテッド
West Ham=ウェストハム
Nottingham Forest=ノッティンガム・フォレスト
Tottenham Hotspur=トッテナム・ホットスパー
Preston North End=プレストン・ノースエンド
Derby County=ダービー・カウンティ
Port Vale=ポート・ヴェイル
Aston Villa=アストン・ヴィラ
KRC Genk=KRCヘンク
K. Beerschot VA=K.ベールスホットVA
Peñarol=ペニャロール
Independiente del Valle=インデペンディエンテ・デル・バジェ
Colo-Colo=コロコロ
Universidad de Chile=ウニベルシダ・デ・チレ
Junior=ジュニオール
Al-Hilal=アル・ヒラル
Al-Nassr=アル・ナスル
Al-Ahli=アル・アハリ
Al-Ittihad=アル・イテハド
Al-Sadd=アル・サッド
Al-Wahda=アル・ワフダ
Ulsan HD=蔚山HD
Jeonbuk Hyundai=全北現代
Pohang Steelers=浦項スティーラース
Shanghai Port=上海海港
Shanghai Shenhua=上海申花
Buriram United=ブリーラム・ユナイテッド
Johor Darul Ta'zim=ジョホール・ダルル・タクジム
Melbourne City=メルボルン・シティ
Urawa Red Diamonds=浦和レッズ
Vissel Kobe=ヴィッセル神戸
Kawasaki Frontale=川崎フロンターレ
Yokohama F. Marinos=横浜F・マリノス
Kashima Antlers=鹿島アントラーズ
Sanfrecce Hiroshima=サンフレッチェ広島
Nagoya Grampus=名古屋グランパス
Gamba Osaka=ガンバ大阪
FC Tokyo=FC東京
Cerezo Osaka=セレッソ大阪
Kashiwa Reysol=柏レイソル
FC Machida Zelvia=FC町田ゼルビア
Kyoto Sanga=京都サンガ
Shimizu S-Pulse=清水エスパルス
JEF United Chiba=ジェフユナイテッド千葉
V-Varen Nagasaki=V・ファーレン長崎
Avispa Fukuoka=アビスパ福岡
Tokyo Verdy=東京ヴェルディ
Fagiano Okayama=ファジアーノ岡山
Mito HollyHock=水戸ホーリーホック
Hokkaido Consadole Sapporo=北海道コンサドーレ札幌
Shonan Bellmare=湘南ベルマーレ
Albirex Niigata=アルビレックス新潟
Júbilo Iwata=ジュビロ磐田
Yokohama FC=横浜FC
RB Omiya Ardija=RB大宮アルディージャ
Sagan Tosu=サガン鳥栖
Vegalta Sendai=ベガルタ仙台
Oita Trinita=大分トリニータ
Ventforet Kofu=ヴァンフォーレ甲府
Montedio Yamagata=モンテディオ山形
Tokushima Vortis=徳島ヴォルティス
Blaublitz Akita=ブラウブリッツ秋田
Kataller Toyama=カターレ富山
Iwaki FC=いわきFC
FC Imabari=FC今治
Fujieda MYFC=藤枝MYFC
Tochigi City=栃木シティ
Vanraure Hachinohe=ヴァンラーレ八戸
Tegevajaro Miyazaki=テゲバジャーロ宮崎
Renofa Yamaguchi=レノファ山口
Roasso Kumamoto=ロアッソ熊本
Ehime FC=愛媛FC
Matsumoto Yamaga=松本山雅
Tochigi SC=栃木SC
Thespa Gunma=ザスパ群馬
Kagoshima United=鹿児島ユナイテッド
Giravanz Kitakyushu=ギラヴァンツ北九州
Zweigen Kanazawa=ツエーゲン金沢
FC Gifu=FC岐阜
FC Osaka=FC大阪
Nara Club=奈良クラブ
AC Nagano Parceiro=AC長野パルセイロ
SC Sagamihara=SC相模原
Fukushima United=福島ユナイテッド
Azul Claro Numazu=アスルクラロ沼津
Gainare Tottori=ガイナーレ鳥取
Kamatamare Sanuki=カマタマーレ讃岐
FC Ryukyu=FC琉球
Kochi United=高知ユナイテッド
Reilac Shiga=レイラック滋賀
Honda FC=Honda FC
Veertien Mie=ヴィアティン三重
Iwate Grulla Morioka=いわてグルージャ盛岡
Verspah Oita=ヴェルスパ大分
Criacao Shinjuku=クリアソン新宿
Briobecca Urayasu=ブリオベッカ浦安
Club Mercato=Club Mercato
Ligue 1=リーグ・アン
Ligue 2=リーグ・ドゥ
Ligue 3=リーグ3
Premier League=プレミアリーグ
Championship=チャンピオンシップ
League One=リーグ1
Liga=ラ・リーガ
Segunda División=セグンダ・ディビシオン
Primera Federación · groupe 1=プリメーラ・フェデラシオン グループ1
Primera Federación · groupe 2=プリメーラ・フェデラシオン グループ2
Primera Federación=プリメーラ・フェデラシオン
Bundesliga=ブンデスリーガ
2. Bundesliga=2.ブンデスリーガ
3. Liga=3.リーガ
Serie A=セリエA
Serie B=セリエB
Serie C · girone A=セリエC グループA
Serie C · girone B=セリエC グループB
Serie C · girone C=セリエC グループC
Serie C=セリエC
girone A=グループA
girone B=グループB
girone C=グループC
groupe 1=グループ1
groupe 2=グループ2
Eredivisie=エールディヴィジ
Eerste Divisie=エールステ・ディヴィジ
Tweede Divisie=トゥウェーデ・ディヴィジ
Pro League=プロ・リーグ
Challenger Pro League=チャレンジャー・プロ・リーグ
Nationale 1 · Flandre=ナシオナル1 フランデレン
Nationale 1 · Wallonie-Bruxelles=ナシオナル1 ワロン・ブリュッセル
Nationale 1=ナシオナル1
Flandre=フランデレン
Wallonie-Bruxelles=ワロン・ブリュッセル
Liga Portugal=リーガ・ポルトガル
Liga 2=リーガ2
Liga 3 · série A=リーガ3 グループA
Liga 3 · série B=リーガ3 グループB
Liga 3=リーガ3
série A=グループA
série B=グループB
Brasileirão=ブラジレイロン
Série B=セリエB
Série C=セリエC
Liga Profesional=リーガ・プロフェシオナル
Primera Nacional · zona A=プリメーラ・ナシオナル ゾーンA
Primera Nacional · zona B=プリメーラ・ナシオナル ゾーンB
Primera Nacional=プリメーラ・ナシオナル
zona A=ゾーンA
zona B=ゾーンB
Primera B Metropolitana=プリメーラB・メトロポリターナ
J1 League=J1リーグ
J2 League=J2リーグ
J3 League=J3リーグ
FA Cup=FAカップ
Copa del Rey=コパ・デル・レイ
DFB-Pokal=DFBポカール
Coppa Italia=コッパ・イタリア
Coupe de France=クープ・ドゥ・フランス
Taça de Portugal=タッサ・デ・ポルトガル
KNVB Beker=KNVBカップ
Coupe de Belgique=ベルギー・カップ
Copa do Brasil=コパ・ド・ブラジル
Copa Argentina=コパ・アルヘンティーナ
Coupe de l'Empereur=天皇杯
Ligue des champions AFC Élite=AFCチャンピオンズリーグ・エリート
Ligue des champions AFC 2=AFCチャンピオンズリーグ2
Ligue des champions=チャンピオンズリーグ
Ligue Europa=ヨーロッパリーグ
Ligue Conférence=カンファレンスリーグ
Copa Libertadores=コパ・リベルタドーレス
Copa Sudamericana=コパ・スダメリカーナ
Finale=決勝
Demi-finales=準決勝
Quarts de finale=準々決勝
Huitièmes de finale=ベスト16
1/16 de finale=ベスト32
1/32 de finale=ベスト64
1/64 de finale=ベスト128
Tour préliminaire=予選ラウンド
Phase de ligue=リーグフェーズ`,
  derbys: `Superclásico=スーペルクラシコ
El Clásico=エル・クラシコ
Le Classique=ル・クラシック
Derby Paulista=デルビー・パウリスタ
Fla-Flu=フラ・フル
Gre-Nal=グレ・ナウ
Der Klassiker=デア・クラシカー
Derby de la Ruhr=レヴィアーダービー
Derby de Manchester=マンチェスター・ダービー
Merseyside Derby=マージーサイド・ダービー
North London Derby=ノースロンドン・ダービー
Tyne-Wear Derby=タイン・ウィア・ダービー
Second City Derby=セカンドシティ・ダービー
Derby de Berlin=ベルリン・ダービー
Derby de Hambourg=ハンブルク・ダービー
Derby de Cologne=ケルン・ダービー
El Derbi Madrileño=マドリード・ダービー
Euskal Derbia=バスク・ダービー
El Gran Derbi=セビージャ・ダービー
Derby della Madonnina=ミラノ・ダービー
Derby d'Italia=イタリア・ダービー
Derby della Capitale=ローマ・ダービー
Derby della Mole=トリノ・ダービー
Derby della Lanterna=ジェノヴァ・ダービー
De Klassieker=デ・クラシケル
O Clássico=オ・クラシコ
Derby de Lisboa=リスボン・ダービー
Derby du Nord=北部ダービー
Derby du Rhône=ローヌ・ダービー
Derby breton=ブルターニュ・ダービー
Derby de Bruges=ブルッヘ・ダービー
Derby d'Anvers=アントワープ・ダービー
Derby de Saitama=さいたまダービー
Derby du Hanshin=阪神ダービー
Tamagawa Clasico=多摩川クラシコ
Derby de Yokohama=横浜ダービー
Derby du Tokai=東海ダービー
Derby d'Osaka=大阪ダービー
Derby de Tokyo=東京ダービー
Derby de Chiba=千葉ダービー
Tokyo Classic=東京クラシック
Derby du Kansai=関西ダービー
Derby de Shizuoka=静岡ダービー
Derby de Kyushu=九州ダービー
Derby d'Ibaraki=茨城ダービー
Derby de Kanagawa=神奈川ダービー
Derby du Michinoku=みちのくダービー
Derby du Koshin=甲信ダービー
Derby du Shikoku=四国ダービー
Derby d'Oshu=奥州ダービー
Derby du Hokuriku=北陸ダービー
Derby de Fukushima=福島ダービー
Derby d'Ehime=愛媛ダービー
Derby de Tochigi=栃木ダービー
Derby du Minami-Kyushu=南九州ダービー
Derby de Kanmon=関門ダービー
Derby de Shinshu=信州ダービー
Derby du Kita-Kanto=北関東ダービー
Derby de Fukuoka=福岡ダービー
Derby de Nobi=濃尾ダービー
Derby d'Ikoma=生駒ダービー
Derby de Takeda=武田ダービー
Derby d'Inyō=陰陽ダービー
Derby d'Higashi-Shikoku=東四国ダービー`,
  derbysInconnus: '',
  mots: `Kate:ケイト Will:ウィル Carver:カーヴァー Aalborg:オールボー Aalen:アーレン Aarhus:オーフス Aberdeen:アバディーン Abuja:アブジャ Academica:アカデミカ Academico:アカデミコ Acassuso:アカスッソ Achilles:アヒレス Adrogue:アドロゲ Agropecuario:アグロペクアリオ Aguilas:アギラス Ahead:アヘッド
Air:エール Aires:アイレス Aix:エクス Ajaccio:アジャクシオ Ajax:アヤックス Alaves:アラベス Albacete:アルバセテ Albinoleffe:アルビノレッフェ Albion:アルビオン Alcione:アルチョーネ Alcorcon:アルコルコン Alcoyano:アルコヤーノ Aldosivi:アルドシビ Alem:アレム
Alemannia:アレマニア Algeciras:アルヘシラス Alger:アルジェ Alkmaar:アルクマール All:オール Almagro:アルマグロ Almelo:アルメロ Almere:アルメレ Almeria:アルメリア Almirante:アルミランテ Alost:アールスト Altamura:アルタムーラ Altos:アルトス Alvarado:アルバラード
Alverca:アルヴェルカ Amadora:アマドーラ Amarante:アマランテ Amazonas:アマゾナス America:アメリカ Amiens:アミアン Amorebieta:アモレビエタ Anapolina:アナポリーナ Anapolis:アナポリス Ancona:アンコーナ Anderlecht:アンデルレヒト Andes:アンデス Andorra:アンドラ
Andreu:アンドレウ Andria:アンドリア Angers:アンジェ Ankara:アンカラ Annaba:アンナバ Annecy:アヌシー Antequera:アンテケラ Antoniana:アントニアナ Antwerp:アントワープ Ardennes:アルデンヌ Arenas:アレナス Arezzo:アレッツォ Argentino:アルヘンティーノ
Argentinos:アルヘンティノス Argyle:アーガイル Armenio:アルメニオ Arminia:アルミニア Arouca:アロウカ Arsenal:アーセナル Arzignano:アルツィニャーノ Ascoli:アスコリ Assen:アッセン Aston:アストン Atalanta:アタランタ Atenas:アテナス Athenes:アテネ
Athletic:アスレティック Athletico:アトレチコ Atlanta:アトランタ Atletico:アトレティコ Aubagne:オーバーニュ Audace:アウダーチェ Aue:アウエ Augsbourg:アウクスブルク Auxerre:オセール Avai:アヴァイ Ave:アヴェ Avellino:アヴェッリーノ Aviles:アビレス Badajoz:バダホス
Bafoussam:バフッサム Bahia:バイーア Bale:バーゼル Baleares:バレアレス Balompedica:バロンペディカ Balompie:バロンピエ Bamako:バマコ Banda:バンダ Banfield:バンフィエルド Barakaldo:バラカルド Barcelone:バルセロナ Barendrecht:バーレンドレヒト Bari:バーリ
Barletta:バルレッタ Barnsley:バーンズリー Barra:バーハ Barracas:バラカス Barranquilla:バランキージャ Bastia:バスティア Bayer:バイヤー Bayern:バイエルン Beaujolais:ボジョレー Beauvais:ボーヴェ Beerschot:ベールスホット Bel:ベル Belenenses:ベレネンセス
Belgrade:ベオグラード Belgrano:ベルグラーノ Belisia:ベリシア Bellunesi:ベッルネージ Benevento:ベネヴェント Benfica:ベンフィカ Bergen:ベルゲン Berlin:ベルリン Berne:ベルン Betis:ベティス Beveren:ベフェレン Bielefeld:ビーレフェルト Bilzen:ビルゼン
Binche:バンシュ Birmingham:バーミンガム Blackburn:ブラックバーン Blackpool:ブラックプール Boca:ボカ Bochum:ボーフム Bogota:ボゴタ Bolivar:ボリバル Bologne:ボローニャ Bolton:ボルトン Borains:ボラン Bordeaux:ボルドー Borussia:ボルシア Bosch:ボス
Botafogo:ボタフォゴ Boulogne:ブローニュ Bourg:ブール Bournemouth:ボーンマス Boys:ボーイズ Bradford:ブラッドフォード Braga:ブラガ Bragantino:ブラガンチーノ Braine:ブレーヌ Branco:ブランコ Breda:ブレダ Breme:ブレーメン Brentford:ブレントフォード
Brescia:ブレシア Bresse:ブレス Brestois:ブレスト Brighton:ブライトン Briochin:ブリオシャン Bristol:ブリストル Bromley:ブロムリー Bromwich:ブロムウィッチ Brugge:ブルッヘ Brunswick:ブラウンシュヴァイク Brusque:ブルスキ Buenos:ブエノス Bull:ブル
Burgos:ブルゴス Burnley:バーンリー Bursa:ブルサ Burton:バートン Busan:釜山 Cacereno:カセレーニョ Cadiz:カディス Caen:カーン Cagliari:カリアリ Calcio:カルチョ Caldas:カルダス Cali:カリ Cambaceres:カンバセレス Cambridge:ケンブリッジ Cambuur:カンブール
Campinense:カンピネンセ Campobasso:カンポバッソ Cannes:カンヌ Canuelas:カニュエラス Caratese:カラテーゼ Cardiff:カーディフ Carpi:カルピ Carrarese:カッラレーゼ Carril:カリル Cartagena:カルタヘナ Casa:カーザ Casarano:カザラーノ Casertana:カゼルターナ
Castellon:カステリョン Castelo:カステロ Castilla:カスティージャ Catania:カターニア Catanzaro:カタンザーロ Cavese:カヴェーゼ Caxias:カシアス Ceara:セアラー Celta:セルタ Central:セントラル Cercle:セルクル Cerignola:チェリニョーラ Cesena:チェゼーナ Ceuta:セウタ
Chacarita:チャカリタ Chaco:チャコ Chapecoense:シャペコエンセ Chapelle:シャペル Charleroi:シャルルロワ Charlton:チャールトン Chateauroux:シャトールー Chaves:シャヴェス Chelsea:チェルシー Chemie:ヒェミー Chester:チェスター Chesterfield:チェスターフィールド
Chicago:チカゴ Cholet:ショレ Cittadella:チッタデッラ City:シティ Ciudad:シウダー Clara:クララ Clermont:クレルモン Club:クラブ Coimbra:コインブラ Colegiales:コレヒアレス Cologne:ケルン Colon:コロン Come:コモ Comercial:コメルシアル
Compostela:コンポステーラ Comunicaciones:コムニカシオネス Conakry:コナクリ Concarneau:コンカルノー Confianca:コンフィアンサ Constantine:コンスタンティーヌ Copenhague:コペンハーゲン Coria:コリア Corinthians:コリンチャンス Coritiba:コリチーバ
Corogne:コルーニャ Cosenza:コゼンツァ Cottbus:コットブス County:カウンティ Courtrai:コルトレイク Couvin:クヴァン Coventry:コヴェントリー Covilha:コヴィリャン Cracovie:クラクフ Cremonese:クレモネーゼ Creteil:クレテイユ Criciuma:クリシューマ Crotone:クロトーネ
Crucero:クルセーロ Cruzeiro:クルゼイロ Crystal:クリスタル Cuarto:クアルト Cuiaba:クイアバー Cultural:クルトゥラル Daegu:大邱 Dallas:ダラス Dalmine:ダルミネ Darmstadt:ダルムシュタット Defensa:デフェンサ Defensores:デフェンソーレス Den:デン Dender:デンデル
Deportiu:デポルティウ Deportiva:デポルティーバ Deportivo:デポルティーボ Derby:ダービー Desenzano:デゼンツァーノ Dessel:デッセル Diest:ディースト Dijon:ディジョン Dock:ドック Dolomiti:ドロミーティ Doncaster:ドンカスター Dons:ドンズ Dordrecht:ドルトレヒト
Dortmund:ドルトムント Douala:ドゥアラ Dresde:ドレスデン Duffel:デュッフェル Duisbourg:デュースブルク Dundee:ダンディー Dunkerque:ダンケルク Dusseldorf:デュッセルドルフ Dynamo:ディナモ Eagles:イーグルス Edimbourg:エディンバラ Eendracht:エーンドラハト
Eibar:エイバル Eindhoven:アイントホーフェン Eintracht:アイントラハト Eisden:エイスデン Elche:エルチェ Eldense:エルデンセ Eloois:エロワ Elversberg:エルヴァースベルク Emmen:エメン Empoli:エンポリ End:エンド Energie:エネルギー Entella:エンテッラ Enugu:エヌグ
Epinal:エピナル Erminio:エルミニオ Erzgebirge:エルツゲビルゲ Escalada:エスカラーダ Esgrima:エスグリマ Espanol:エスパニョール Espanyol:エスパニョール Espinho:エスピーニョ Essen:エッセン Estoril:エストリル Estrela:エストレラ Estudiantes:エストゥディアンテス
Etienne:エティエンヌ Eupen:オイペン Europa:エウロパ Ever:エヴァー Evora:エヴォラ Excelsior:エクセルシオール Excursionistas:エクスクルシオニスタス Exeter:エクセター Extremadura:エストレマドゥーラ Fabril:ファブリル Fafe:ファフェ Famalicao:ファマリカン Fano:ファーノ
Farense:ファレンセ Fe:フェ Feirense:フェイレンセ Felgueiras:フェルゲイラス Fenix:フェニックス Ferro:フェロ Ferrol:フェロル Ferroviaria:フェロヴィアーリア Ferroviario:フェロヴィアーリオ Feyenoord:フェイエノールト Fidelis:フィデリス Figueirense:フィゲイレンセ
Fiorentina:フィオレンティーナ Flamengo:フラメンゴ Flandria:フランドリア Flenu:フレニュ Floresta:フロレスタ Fluminense:フルミネンセ Foggia:フォッジャ Folgore:フォルゴーレ Foot:フット For:フォー Forest:フォレスト Forli:フォルリ Fortaleza:フォルタレーザ
Fortuna:フォルトゥナ Francfort:フランクフルト Francs:フラン Fribourg:フライブルク Frosinone:フロジノーネ Fukuoka:福岡 Fulham:フラム Fundo:フンド Furth:フュルト Futebol:フテボル Futures:フューチャーズ Gama:ガマ Garoua:ガルア Gdansk:グダニスク Gen:ジェン
General:ヘネラル Geneve:ジュネーヴ Genk:ヘンク Genoa:ジェノア Gent:ヘント Germain:ジェルマン Gernika:ゲルニカ Getafe:ヘタフェ Giana:ジャーナ Gijon:ヒホン Gillingham:ジリンガム Gilloise:ジロワーズ Gimnasia:ヒムナシア Gimnastic:ジムナスティック
Girona:ジローナ Girondins:ジロンダン Giugliano:ジュリアーノ Glasgow:グラスゴー Go:ゴー Goianiense:ゴイアニエンセ Goias:ゴイアス Gondomar:ゴンドマール Goteborg:ヨーテボリ Graafschap:フラーフスハップ Granada:グラナダ Graz:グラーツ Gremio:グレミオ
Grenoble:グルノーブル Greuther:グロイター Grimsby:グリムズビー Groningen:フローニンゲン Grossaspach:グロースアスパッハ Grosseto:グロッセート Guarani:グアラニ Gubbio:グッビオ Guemes:グエメス Guidonia:グイドーニア Guijuelo:ギフエロ Guingamp:ギャンガン
Haarlem:ハールレム Habay:アベ Haig:ヘイグ Hallescher:ハレシャー Ham:ハム Hambourg:ハンブルガー Hanovre:ハノーファー Hansa:ハンザ Hardenberg:ハルデンベルフ Harelbeke:ハーレルベーケ Hasselt:ハッセルト Havelse:ハーフェルゼ Havre:アーヴル Haye:ハーグ
Heerenveen:ヘーレンフェーン Heidenheim:ハイデンハイム Heist:ヘイスト Hellas:エラス Helmond:ヘルモント Heracles:ヘラクレス Heraklion:イラクリオン Herbiers:エルビエ Hercules:エルクレス Hertha:ヘルタ Hoek:フーク Hoffenheim:ホッフェンハイム
Holstein:ホルシュタイン Hoogstraten:ホーフストラーテン Hornos:オルノス Hotspur:ホットスパー Houtvenne:ハウトフェンネ Huddersfield:ハダースフィールド Huelva:ウエルバ Huesca:ウエスカ Hull:ハル Hur:フル Huracan:ウラカン IJsselmeervogels:アイセルメールフォーヘルス
Ibadan:イバダン Ibiza:イビサ Incheon:仁川 Independente:インデペンデンチ Independiente:インデペンディエンテ Ingolstadt:インゴルシュタット Instituto:インスティトゥート Inter:インテル Intercity:インテルシティ Internacional:インテルナシオナル Ipswich:イプスウィッチ
Islas:イスラス Istanbul:イスタンブール Itabaiana:イタバイアーナ Italiano:イタリアーノ Ituano:イトゥアーノ Ituzaingo:イトゥサインゴ Izmir:イズミル Jaen:ハエン Jahn:ヤーン Jujuy:フフイ Juniors:ジュニアーズ Justicia:フスティシア Juve:ユーヴェ Juventud:フベントゥ
Juventude:ジュヴェントゥージ Juventus:ユヴェントス Kaiserslautern:カイザースラウテルン Kankan:カンカン Kano:カノ Karlsruher:カールスルーエ Katwijk:カトワイク Kayes:カイ Kickers:キッカーズ Kiel:キール Kloetinge:クルーティンゲ Knokke:クノッケ Kobe:神戸
Koninklijke:コーニンクレイケ Kozakken:コザッケン Kragujevac:クラグイェヴァツ La:ラ Labe:ラベ Laferrere:ラフェレーレ Lagos:ラゴス Lamadrid:ラマドリ Langreo:ラングレオ Lanus:ラヌース Las:ラス Latina:ラティーナ Lausanne:ローザンヌ Lavallois:ラヴァル
Lazio:ラツィオ Leca:レッサ Lecce:レッチェ Lecco:レッコ Leeds:リーズ Leganes:レガネス Legnago:レニャーゴ Leicester:レスター Leipzig:ライプツィヒ Leiria:レイリア Leixoes:レイションイス Lens:ランス Leonesa:レオネサ Les:レ Levante:レバンテ
Leverkusen:レヴァークーゼン Leyton:レイトン Liege:リエージュ Lierse:リールセ Lille:リール Limeira:リメイラ Linares:リナレス Lincoln:リンカーン Linense:リネンセ Liniers:リニエルス Linz:リンツ Lisboa:リスボア Liverpool:リヴァプール Livourne:リヴォルノ
Lodz:ウッチ Logrones:ログロニェス Lok:ロック Lokeren:ローケレン Lommel:ロンメル Londrina:ロンドリーナ Lorca:ロルカ Lorient:ロリアン Lorraine:ロレーヌ Los:ロス Louletano:ロウレターノ Lourosa:ロウローザ Louvain:ルーヴェン Louviere:ルヴィエール
Lubeck:リューベック Lucchese:ルッケーゼ Lugo:ルーゴ Lujan:ルハン Lumezzane:ルメッザーネ Lusitania:ルジターニア Lusitano:ルジターノ Lusitanos:ルジタノス Luton:ルートン Lyon:リヨン Lyonnais:リヨン Lyra:リラ Maassluis:マースライス Maastricht:マーストリヒト
Macclesfield:マクルズフィールド Madrid:マドリード Madrileno:マドリレーニョ Madryn:マドリン Mafra:マフラ Magdebourg:マクデブルク Maipu:マイプー Majadahonda:マハダオンダ Majorque:マジョルカ Malaga:マラガ Maldonado:マルドナド Malines:メヘレン Malmo:マルメ
Manaus:マナウス Manchester:マンチェスター Mandel:マンデル Mannheim:マンハイム Mansfield:マンスフィールド Mantoue:マントヴァ Maranhao:マラニョン Marbella:マルベージャ Marcilio:マルシリオ Mariembourg:マリアンブール Maringa:マリンガー Maritimo:マリティモ
Marseille:マルセイユ Martigues:マルティーグ Matera:マテーラ Mayence:マインツ Mechelen:メヘレン Medellin:メデジン Mendoza:メンドーサ Meppen:メッペン Merelbeke:メレルベーケ Merida:メリダ Merlo:メルロ Messina:メッシーナ Mestalla:メスタージャ
Metropole:メトロポール Metz:メス Meux:ムー Middlesbrough:ミドルズブラ Midland:ミドランド Miguel:ミゲル Milano:ミラノ Millwall:ミルウォール Mineiro:ミネイロ Mirandes:ミランデス Mirassol:ミラソウ Mitre:ミトレ Mixto:ミスト Modene:モデナ
Molenbeek:モレンベーク Monaco:モナコ Monastir:モナスティル Monchengladbach:メンヒェングラートバッハ Monopoli:モノーポリ Mons:モンス Montbeliard:モンベリアル Montevideo:モンテビデオ Montpellier:モンペリエ Monza:モンツァ Moreirense:モレイレンセ Moron:モロン
Munich:ミュンヘン Munster:ミュンスター Murcia:ムルシア Nacional:ナシオナル Namur:ナミュール Nancy:ナンシー Nantes:ナント Naples:ナポリ Nautico:ナウチコ Neuve:ヌーヴ New:ニュー Newcastle:ニューカッスル Newell's:ニューウェルズ Next:ネクスト Nice:ニース
Nijkerk:ネイケルク Nimegue:ナイメーヘン Nimes:ニーム Ninove:ニノーヴェ Nis:ニシュ Nocerina:ノチェリーナ Norte:ノルテ North:ノース Northampton:ノーサンプトン Norwich:ノリッジ Nottingham:ノッティンガム Notts:ノッツ Nova:ノヴァ Novara:ノヴァーラ Novi:ノヴィ
Novorizontino:ノヴォリゾンチーノ Nueva:ヌエバ Numancia:ヌマンシア Nuremberg:ニュルンベルク Nzerekore:ンゼレコレ Oberhausen:オーバーハウゼン Odense:オーデンセ Oeste:オエステ Offenbach:オッフェンバッハ Oise:オワーズ Old:オールド Oldenburg:オルデンブルク
Olimpo:オリンポ Oliveirense:オリヴェイレンセ Olympic:オランピック Olympique:オリンピック Onhaye:オナイユ Oostzaan:オーストザーン Operario:オペラーリオ Oran:オラン Orient:オリエント Oriental:オリエンタル Orleans:オルレアン Os:オス Osaka:大阪 Osasuna:オサスナ
Osijek:オシエク Oslo:オスロ Osnabruck:オスナブリュック Ospitaletto:オスピタレット Oss:オス Ostiamare:オスティアマーレ Oudenaarde:アウデナールデ Ourense:オウレンセ Oviedo:オビエド Oxford:オックスフォード Pacos:パソス Paderborn:パーダーボルン Padoue:パドヴァ
Palace:パレス Palerme:パレルモ Palmas:パルマス Palmeiras:パルメイラス Parana:パラナ Paranaense:パラナエンセ Park:パーク Parme:パルマ Passo:パッソ Patras:パトラ Patria:パトリア Patro:パトロ Patronato:パトロナート Pauli:パウリ Paysandu:パイサンドゥ
Penafiel:ペナフィエル Pergolettese:ペルゴレッテーゼ Perouse:ペルージャ Pesaro:ペーザロ Pescara:ペスカーラ Peterborough:ピーターバラ Philadelphie:フィラデルフィア Pia:ピア Piacenza:ピアチェンツァ Pianese:ピアネーゼ Picerno:ピチェルノ Pilar:ピラール
Pineto:ピネート Pise:ピサ Pitiusas:ピティウサス Plasencia:プラセンシア Plata:プラタ Plate:プレート Platense:プラテンセ Plymouth:プリマス Ponferradina:ポンフェラディーナ Ponte:ポンチ Pontevedra:ポンテベドラ Port:ポート Portimonense:ポルティモネンセ
Porto:ポルト Portsmouth:ポーツマス Potenza:ポテンツァ Poznan:ポズナン Praia:プライア Preston:プレストン Preta:プレッタ Preussen:プロイセン Pro:プロ Promesas:プロメサス Pronunciamiento:プロヌンシアミエント Puy:ピュイ Queens:クイーンズ Quevilly:クヴィイ
Quick:クイック Quilmes:キルメス Raalte:ラールテ Racing:ラシン Rafaela:ラファエラ Rangers:レンジャーズ Ratisbonne:レーゲンスブルク Ravenna:ラヴェンナ Rayo:ラージョ Reading:レディング Real:レアル Rebecq:ルベック Recife:レシフェ Recreativo:レクレアティーボ
Red:レッド Redonda:ヘドンダ Reggiana:レッジャーナ Reims:スタッド・ランス Remedios:レメディオス Renate:レナーテ Rennais:レンヌ Resende:ヘゼンデ Resistencia:レシステンシア Reus:レウス Reyes:レジェス Riestra:リエストラ Rijeka:リエカ Rijnsburgse:レインスブルフセ
Rimini:リミニ Rio:リオ Rivadavia:リバダビア River:リーベル Rochefortoise:ロシュフォール Roda:ローダ Rodez:ロデズ Roeselare:ルーセラーレ Roma:ローマ Rome:ローマ Rosario:ロサリオ Rostock:ロストック Rot:ロート Rotherham:ロザラム Rotterdam:ロッテルダム
Roubaix:ルーベ Rouen:ルーアン Rovers:ローヴァーズ Royal:ロイヤル Rozas:ロサス Sabadell:サバデル Sacachispas:サカチスパス Sad:サド Saint:サン Saitama:埼玉 Salamanca:サラマンカ Salernitana:サレルニターナ Salford:サルフォード Salgueiros:サルゲイロス
Salto:サルト Salus:サルス Salzbourg:ザルツブルク Sambenedettese:サンベネデッテーゼ Sampaio:サンパイオ Sampdoria:サンプドリア San:サン Sangiuliano:サンジュリアーノ Sant:サン Santa:サンタ Santander:サンタンデール Santarem:サンタレン Santo:サント Sao:サン
Sapporo:札幌 Saragosse:サラゴサ Sarmiento:サルミエント Sarrebruck:ザールブリュッケン Sarsfield:サルスフィエルド Sassuolo:サッスオーロ Savoia:サヴォイア Savone:サヴォーナ Scafatese:スカファテーゼ Schalke:シャルケ Schweinfurt:シュヴァインフルト Seattle:シアトル
Sedan:スダン Segou:セグー Seoul:ソウル Seraing:セラン Sergipe:セルジッペ Sernache:セルナシェ Sertanense:セルタネンセ Sestao:セスタオ Sesto:セスト Sete:セート Setif:セティフ Sevilla:セビージャ Sfax:スファックス Sheffield:シェフィールド Siena:シエナ
Sienne:シエナ Sikasso:シカソ Sint:シント Sintrense:シントレンセ Sittard:シッタート Sochaux:ソショー Sociedad:ソシエダ Sonnenhof:ゾンネンホーフ Sorrento:ソレント Sousse:スース Southampton:サウサンプトン Southend:サウスエンド Spakenburg:スパーケンブルフ
Sparta:スパルタ Spezia:スペツィア Split:スプリト Sport:スポルト Sporting:スポルティング Sportivo:スポルティーボ St:ザンクト Stabia:スタビア Stade:スタッド Standard:スタンダール Star:スター Stavanger:スタヴァンゲル Stevenage:スティーヴニッジ Stockay:ストッケ
Stockholm:ストックホルム Stockport:ストックポート Stoke:ストーク Strasbourg:ストラスブール Stuttgart:シュトゥットガルト Stuttgarter:シュトゥットガルター Sud:スッド Sudtirol:ズュートティロール Sunderland:サンダーランド Sutton:サットン Swansea:スウォンジー
Swindon:スウィンドン Talleres:タジェレス Taranto:ターラント Tarragona:タラゴナ Telmo:テルモ Telstar:テルスター Temperley:テンペルレイ Tenerife:テネリフェ Ternana:テルナーナ Terrassa:テラッサ Teruel:テルエル Tessenderlo:テッセンデルロ
Thessalonique:テッサロニキ Thionville:ティオンヴィル Tienen:ティーネン Tigre:ティグレ Tiro:ティロ Tirsense:ティルセンセ Tivoli:ティヴォリ Tokyo:東京 Tombense:トンベンセ Tondela:トンデラ Torino:トリノ Torreense:トレエンセ Torremolinos:トレモリノス
Tottenham:トッテナム Toulouse:トゥールーズ Tournai:トゥルネー Tours:トゥール Town:タウン Trabzon:トラブゾン Trapani:トラーパニ Treffers:トレッファース Trento:トレント Treviso:トレヴィーゾ Treze:トレーゼ Triestina:トリエスティーナ Tristan:トリスタン
Trofense:トロフェンセ Trond:トロイデン Trondheim:トロンハイム Troyes:トロワ Tubize:チュビーズ Tucuman:トゥクマン Tunis:チュニス Turris:トゥッリス Twente:トゥウェンテ Udinese:ウディネーゼ Ulm:ウルム Uniao:ウニアン Unidos:ウニードス Union:ウニオン
Unionistas:ウニオニスタス United:ユナイテッド Uppsala:ウプサラ Urquiza:ウルキサ Utrecht:ユトレヒト Vado:ヴァード Vale:ヴェイル Valenciennes:ヴァランシエンヌ Valladolid:バジャドリード Vallecano:バジェカーノ Varese:ヴァレーゼ Varsovie:ワルシャワ
Varzim:ヴァルジン Velez:ベレス Venise:ヴェネツィア Venlo:フェンロー Ver:ヴェル Vercelli:ヴェルチェッリ Verl:フェアル Verona:ヴェローナ Verone:ヴェローナ Versailles:ヴェルサイユ Vianense:ヴィアネンセ Vicence:ヴィチェンツァ Vicente:ヴィセンテ
Victoriano:ビクトリアーノ Vienne:ウィーン Vigo:ビーゴ Viktoria:ヴィクトリア Vila:ヴィラ Vilafranquense:ヴィラフランケンセ Villarreal:ビジャレアル Villefranche:ヴィルフランシュ Virton:ヴィルトン Virtus:ヴィルトゥス Vis:ヴィス Viseu:ヴィゼウ Vitesse:フィテッセ
Vitoria:ヴィトーリア Vizela:ヴィゼラ Volendam:フォレンダム Volta:ヴォウタ Waalwijk:ワールワイク Waldhof:ヴァルトホーフ Walsall:ウォルソール Wanderers:ワンダラーズ Waregem:ワレヘム Watford:ワトフォード Wednesday:ウェンズデイ Wehen:ヴェーエン Werder:ヴェルダー
West:ウェスト Westerlo:ウェステルロー Wierden:ウィールデン Wiesbaden:ヴィースバーデン Wigan:ウィガン Willem:ウィレム Wimbledon:ウィンブルドン Winkel:ウィンケル Wolfsburg:ヴォルフスブルク Wolverhampton:ウォルヴァーハンプトン Wrexham:レクサム
Wurzburger:ヴュルツブルガー Wycombe:ウィコム Xerez:ヘレス Yaounde:ヤウンデ Yon:ヨン York:ヨーク Ypiranga:イピランガ Zagreb:ザグレブ Zamora:サモラ Zapla:サプラ Zelzate:ゼルザーテ Zulte:ズルテ Zurich:チューリヒ Zwolle:ズヴォレ da:ダ del:デル en:アン
la:ラ los:ロス sur:シュル y:イ do:ド di:ディ Abidjan:アビジャン Accra:アクラ Anvers:アントワープ Aveiro:アヴェイロ Belo:ベロ Horizonte:オリゾンテ Bergame:ベルガモ Bilbao:ビルバオ Bouake:ブアケ Cape:ケープ Coast:コースト Casablanca:カサブランカ
Curitiba:クリチーバ Dakar:ダカール Fes:フェズ Gand:ヘント Groningue:フローニンゲン Guimaraes:ギマランイス Kumasi:クマシ Rabat:ラバト Setubal:セトゥーバル Seville:セビージャ Tamale:タマレ Tanger:タンジェ Thies:ティエス Turin:トリノ Valence:バレンシア
Yamoussoukro:ヤムスクロ Ziguinchor:ジガンショール Montreuil:モントルイユ Penarol:ペニャロール Valle:バジェ LDU:LDU Quito:キト Colo:コロ Universidad:ウニベルシダ Chile:チリ Olimpia:オリンピア Cerro:セロ Porteno:ポルテーニョ
Universitario:ウニベルシタリオ Barca:バルサ Bilbao:ビルバオ Brest:ブレスト Rennes:レンヌ Fürth:フュルト Betis:ベティス Leiria:レイリア Guimaraes:ギマランイス Aaron:アーロン Aaronson:アーロンソン Abde:アブデ Abdelhamid:アブデルハミド
Abdelkader:アブデルカデル Abdi:アブディ Abdou:アブドゥ Abdoul:アブドゥル Abdoulaye:アブドゥライ Abdul:アブドゥル Abdulkerim:アブデュルケリム Aboubacar:アブバカル Aboubakar:アブバカル Aboukhlal:アブクラル Acar:アジャル Acheampong:アチャンポン Achouri:アシュリ
Achraf:アクラフ Acosta:アコスタ Adam:アダム Adama:アダマ Adamczyk:アダムチク Adams:アダムス Addo:アッド Ademola:アデモラ Adingra:アディングラ Adjei:アジェイ Adlene:アドレーヌ Adrian:アドリアン Adrien:アドリアン Aebischer:エービッシャー Aerts:アールツ
Afonso:アフォンソ Agbadou:アグバドゥ Aguerd:アゲルド Aguibou:アギブ Aguirre:アギーレ Agustin:アグスティン Agyei:アギェイ Agyemang:アギェマン Ahmed:アハメド Aina:アイナ Aissa:アイッサ Ait:アイト Aitor:アイトール Ajayi:アジャイ Akanji:アカンジ Ake:アケ
Akgun:アクギュン Akinkunmi:アキンクンミ Akpa:アクパ Akpoguma:アクポグマ Aktas:アクタシュ Alain:アラン Alaoui:アラウィ Alberto:アルベルト Albin:アルビン Alejandro:アレハンドロ Aleksandar:アレクサンダル Alessandro:アレッサンドロ Alex:アレックス
Alexander:アレクサンダー Alexis:アレクシス Alfie:アルフィー Alhassane:アルハッサン Ali:アリ Aliou:アリウ Alioune:アリウンヌ Alisson:アリソン Allah:アラー Allen:アレン Almeida:アルメイダ Alonso:アロンソ Altay:アルタイ Alvarez:アルバレス Alvaro:アルバロ
Alves:アウヴェス Amad:アマド Amadou:アマドゥ Amallah:アマラー Amankwah:アマンクワー Amenallah:アメナラー Amine:アミーヌ Amoah:アモアー Amoura:アムーラ Amponsah:アンポンサー Amrabat:アムラバト Amrani:アムラニ Anas:アナス Anass:アナス
Anastasios:アナスタシオス Ancelin:アンスラン Ander:アンデル Anders:アナス Andersen:アンデルセン Anderson:アンデルソン Andersson:アンデション Andi:アンディ Andrade:アンドラーデ Andre:アンドレ Andrea:アンドレア Andreas:アンドレアス Andreassen:アンドレアセン
Andres:アンドレス Andrew:アンドリュー Andrija:アンドリヤ Andy:アンディ Ange:アンジュ Angelopoulos:アンゲロプロス Anguissa:アンギサ Angus:アンガス Anis:アニス Ansah:アンサー Ante:アンテ Anthony:アントニー Antoine:アントワーヌ Anton:アントン Antonee:アントニー
Antonio:アントニオ Antunes:アントゥネス Antwi:アントウィ Aouar:アワール Apostolos:アポストロス Appiah:アッピアー Aranda:アランダ Araujo:アラウージョ Archie:アーチー Arda:アルダ Ardon:アルドン Arfsten:アーフステン Arias:アリアス Aribo:アリボ Aris:アリス
Arkadiusz:アルカディウシュ Armstrong:アームストロング Arnaud:アルノー Arne:アルネ Aron:アーロン Arrascaeta:アラスカエタ Arrieta:アリエタ Arsene:アルセーヌ Arslan:アルスラン Arthur:アルトゥール Asante:アサンテ Ashworth:アシュワース Aslan:アスラン
Asprilla:アスプリージャ Assane:アサンヌ Atal:アタル Athanasios:アタナシオス Attiyat:アティヤット Aubert:オベール Aubry:オーブリー Auer:アウアー Aurelien:オーレリアン Aurier:オーリエ Aursnes:アウルスネス Awoniyi:アウォニイ Axel:アクセル Axelsson:アクセルソン
Aydin:アイドゥン Ayew:アイェウ Aymen:アイメン Ayoub:アユブ Azevedo:アゼヴェド Azzedine:アゼディン Ba:バ Baba:ババ Babacar:ババカル Babic:バビッチ Badji:バジ Badredine:バドレディン Badu:バドゥ Baghdad:バグダッド Bah:バー Bahoken:バオケン Baidoo:バイドゥー
Bailly:バイリー Bakary:バカリ Bakasetas:バカセタス Bakayoko:バカヨコ Baker:ベイカー Bakkali:バッカリ Bakker:バッカー Balde:バルデ Balogun:バログン Bamba:バンバ Bangaly:バンガリ Bangoura:バングーラ Baptiste:バティスト Barbier:バルビエ
Barbieri:バルビエリ Barbosa:バルボーザ Baris:バルシュ Barisic:バリシッチ Barnes:バーンズ Baron:バロン Barre:バール Barrios:バリオス Barros:バロス Barry:バリー Bartosz:バルトシュ Bassey:バッシー Bassogog:バソゴグ Bastien:バスティアン Batista:バティスタ
Bauer:バウアー Baumann:バウマン Baumgartner:バウムガルトナー Bautista:バウティスタ Becker:ベッカー Bednarek:ベドナレク Beek:ベーク Belaili:ベライリ Belhanda:ベランダ Belkacem:ベルカセム Belkebla:ベルケブラ Ben:ベン Benali:ベナリ Benarbia:ベナルビア
Bengtsson:ベングトソン Benitez:ベニテス Benjamin:ベンジャミン Benjelloun:ベンジェルーン Benlamri:ベンラムリ Bennacer:ベナセル Bennani:ベンナニ Bennett:ベネット Benoit:ブノワ Benrahma:ベンラーマ Bensaid:ベンサイド Bensebaini:ベンセバイニ
Bentaleb:ベンタレブ Bentancur:ベンタンクール Berg:ベルグ Berge:ベルゲ Berger:ベルガー Bergstrom:ベリストレーム Bergvall:ベリヴァル Bernardo:ベルナルド Berrada:ベラーダ Bert:ベルト Bertrand:ベルトラン Bertug:ベルトゥー Bianchi:ビアンキ Bianco:ビアンコ
Bihan:ビアン Bilal:ビラル Bilel:ビレル Billel:ビレル Billy:ビリー Bissouma:ビスマ Blanc:ブラン Blanchard:ブランシャール Blanco:ブランコ Blazevic:ブラジェヴィッチ Boateng:ボアテング Boer:ブール Boga:ボガ Bogdan:ボグダン Boly:ボリー Bonnet:ボネ
Bonsu:ボンス Borja:ボルハ Borna:ボルナ Borre:ボーレ Bos:ボス Bosnjak:ボシュニャク Boubacar:ブバカル Boudaoui:ブダウィ Boudjemaa:ブジェマ Boufal:ブファル Bougherra:ブゲラ Bounedjah:ブネジャー Bounou:ブヌ Bourgeois:ブルジョワ Bouvier:ブヴィエ
Bouzid:ブジド Bouzidi:ブジディ Boyer:ボワイエ Bozic:ボジッチ Brahim:ブライム Brahimi:ブライミ Bram:ブラム Brandao:ブランドン Branislav:ブラニスラヴ Braun:ブラウン Brecht:ブレヒト Breel:ブレール Brenden:ブレンデン Breno:ブレーノ Breton:ブルトン
Brian:ブライアン Bright:ブライト Brito:ブリト Broek:ブルーク Bronn:ブロン Brouwer:ブラウワー Brown:ブラウン Brozovic:ブロゾヴィッチ Bruijn:ブライン Brun:ブラン Brunet:ブリュネ Brunner:ブルンナー Bruno:ブルーノ Bryan:ブライアン Budimir:ブディミル Bueno:ブエノ
Buhler:ビューラー Bukayo:ブカヨ Burak:ブラク Busio:ブシオ Cabrera:カブレラ Caceres:カセレス Caglar:チャーラル Caio:カイオ Cakir:チャクル Caleb:ケイレブ Callum:カラム Calum:カラム Calvin:カルヴィン Camara:カマラ Cameron:キャメロン Camilo:カミロ
Campbell:キャンベル Campos:カンポス Can:ジャン Cano:カノ Canobbio:カノッビオ Cardoso:カルドーゾ Carl:カール Carlos:カルロス Caron:カロン Carpentier:カルパンティエ Carrascal:カラスカル Carre:カレ Carter:カーター Cartwright:カートライト Caruso:カルーゾ
Carvalho:カルヴァーリョ Casanova:カサノヴァ Castano:カスターニョ Castelletto:カステレット Castillo:カスティージョ Castro:カストロ Cavalcanti:カヴァウカンチ Cavani:カバーニ Cedric:セドリック Celik:チェリク Cengiz:ジェンギズ Cenk:ジェンク Cetin:チェティン
Chaalali:シャーラリ Chadi:シャディ Chaibi:シャイビ Chair:シャイル Charalambos:ハラランボス Charles:シャルル Charlie:チャーリー Charpentier:シャルパンティエ Che:チェ Cheick:シェイク Cheikh:シェイク Cheikhou:シェイクー Chevalier:シュヴァリエ Chidera:チデラ
Chidozie:チドジー Choupo:シュポ Chraibi:シュライビ Chris:クリス Christ:クライスト Christensen:クリステンセン Christian:クリスティアン Christiansen:クリスティアンセン Christie:クリスティ Christodoulou:フリストドゥル Christoforos:フリストフォロス
Christoph:クリストフ Christopher:クリストファー Christos:フリストス Chukwueze:チュクウェゼ Ciss:シス Cisse:シセ Claes:クラース Clark:クラーク Clarke:クラーク Clement:クレマン Clercq:クレルク Clinton:クリントン Coates:コアテス Coelho:コエーリョ
Cole:コール Colin:コラン Collet:コレ Collins:コリンズ Colombo:コロンボ Conde:コンデ Connor:コナー Conor:コナー Conte:コンテ Conti:コンティ Cools:コールス Cooper:クーパー Coppens:コッペンス Coppola:コッポラ Cordoba:コルドバ Corentin:コランタン
Correa:コレア Correia:コレイア Cortes:コルテス Costa:コスタ Coulibaly:クリバリ Courtois:クルトワ Cousin:クザン Craig:クレイグ Cristian:クリスティアン Cruz:クルス Cuadrado:クアドラード Cuesta:クエスタ Cunha:クーニャ Cyriel:シリール D'Angelo:ダンジェロ
Da:ダ Daan:ダーン Dabo:ダボ Dabrowski:ドンブロフスキ Dahl:ダール Dahmen:ダーメン Damian:ダミアン Damien:ダミアン Damme:ダム Damsgaard:ダムスゴー Dan:ダン Dani:ダニ Daniel:ダニエル Daniele:ダニエレ Danilo:ダニーロ Danny:ダニー Danso:ダンソ
Dario:ダリオ Darko:ダルコ Darlin:ダーリン Darwin:ダルウィン David:ダヴィド Davide:ダヴィデ Davies:デイヴィス Davinson:ダビンソン Davis:デイヴィス Dawid:ダヴィト De:デ Declan:デクラン Declercq:デクレルク Deiver:デイベル Dejan:デヤン Dekker:デッカー
Delgado:デルガド Delmas:デルマス Delorme:ドゥロルム Delvaux:デルヴォー Demba:デンバ Dembele:デンベレ Demir:デミル Denis:ドニ Dennis:デニス Deschamps:デシャン Desire:デジレ Desmet:デスメット Dest:デスト Destiny:デスティニー Devyne:デヴァイン
Diadie:ディアディ Diagne:ディアニュ Diakite:ディアキテ Diallo:ディアロ Diarra:ディアラ Dias:ディアス Diatta:ディアッタ Diaz:ディアス Didier:ディディエ Diedhiou:ディエディウ Diego:ディエゴ Diels:ディールス Dieng:ディエン Dijk:ダイク Dijkstra:ダイクストラ
Dimitriou:ディミトリウ Dimitris:ディミトリス Dinis:ディニス Dino:ディノ Diogo:ディオゴ Diomande:ディオマンデ Diop:ディオプ Diouf:ディウフ Dixon:ディクソン Djamel:ジャメル Djenepo:ジェネポ Djibril:ジブリル Djiku:ジク Dodi:ドディ Dogan:ドアン
Dolberg:ドルベリ Domagoj:ドマゴイ Dominguez:ドミンゲス Dominik:ドミニク Dorde:ジョルジェ Dordevic:ジョルジェヴィッチ Doucoure:ドゥクレ Douglas:ドウグラス Doumbia:ドゥンビア Doumbouya:ドゥンブヤ Douvikas:ドゥヴィカス Doyle:ドイル Drager:ドレーガー
Dries:ドリース Drissa:ドリサ Duarte:ドゥアルテ Dubois:デュボワ Duchene:デュシェーヌ Dudek:ドゥデク Dufour:デュフール Duje:ドゥイェ Dumas:デュマ Dumont:デュモン Dupont:デュポン Dupuis:デュピュイ Dupuy:デュピュイ Dusan:ドゥシャン Duval:デュヴァル Dylan:ディラン
Ebenezer:エベニーザー Eberechi:エベレチ Ebosse:エボッセ Eder:エデル Ederson:エデルソン Edoardo:エドアルド Edwards:エドワーズ Egger:エッガー Eirik:エイリク Ekambi:エカンビ Ekdal:エクダル Ekong:エコング El:エル Elhadj:エルハジ Elias:エリアス Eliesse:エリエス
Elisha:イライシャ Ellyes:エリエス Elvedi:エルヴェディ Emeka:エメカ Emil:エミル Emiliano:エミリアーノ Emmanuel:エマニュエル Emre:エムレ En:エン Endrick:エンドリッキ Enes:エネス Engel:エンゲル Enzo:エンツォ Eray:エライ Erceg:エルツェグ Erdogan:エルドアン
Eren:エレン Eric:エリック Erik:エリク Eriksen:エリクセン Eriksson:エリクソン Erling:アーリング Ernest:アーネスト Erwan:エルワン Esposito:エスポジト Esteban:エステバン Esteves:エステヴェス Etcheverry:エチェベリ Etebo:エテボ Ethan:イーサン Eto'o:エトー
Etxeberria:エチェベリア Euan:ユアン Eudes:ウード Evan:エヴァン Evann:エヴァン Evans:エヴァンス Even:エヴェン Everton:エヴェルトン Ewan:ユアン Exequiel:エセキエル Ezequiel:エセキエル Ezzaki:エザキ Ezzalzouli:エザルズリ Fabbri:ファッブリ Fabian:ファビアン
Fabio:ファビオ Fabre:ファーブル Fabricio:ファブリシオ Facinet:ファシネ Facundo:ファクンド Fagundes:ファグンデス Fai:ファイ Fakhreddine:ファフレディン Falaye:ファライ Fall:ファル Fares:ファレス Fassler:フェスラー Faure:フォール Faye:フェイ Federico:フェデリコ
Feghouli:フェグリ Felipe:フェリペ Felix:フェリックス Femi:フェミ Ferdi:フェルディ Ferjani:フェルジャニ Fermin:フェルミン Fernandes:フェルナンデス Fernandez:フェルナンデス Fernando:フェルナンド Ferrara:フェッラーラ Ferrari:フェラーリ Ferraro:フェッラーロ
Ferreira:フェレイラ Ferrer:フェレール Ferreyra:フェレイラ Ferri:フェッリ Figueiredo:フィゲイレド Fiifi:フィーフィ Filip:フィリプ Filippo:フィリッポ Finlay:フィンレイ Finn:フィン Firas:フィラス Fischer:フィッシャー Fletcher:フレッチャー Fleury:フルーリー
Florent:フロラン Flores:フローレス Florian:フロリアン Fode:フォデ Fofana:フォファナ Folarin:フォラリン Fonseca:フォンセカ Fontaine:フォンテーヌ Fontana:フォンターナ Fontes:フォンテス Formose:フォルモーズ Forsberg:フォルスベリ Fortounis:フォルトゥニス
Fotis:フォティス Fournier:フルニエ Fousseni:フセニ Fowler:ファウラー Fran:フラン Francesco:フランチェスコ Francisco:フランシスコ Franck:フランク Franco:フランコ Francois:フランソワ Franjo:フラニョ Frank:フランク Frankowski:フランコフスキ Fraser:フレイザー
Frederik:フレデリク Fredrik:フレドリク Frei:フライ Freitas:フレイタス Freuler:フロイラー Frimpong:フリンポン Fuchs:フックス Gabriel:ガブリエル Gabriele:ガブリエーレ Gael:ガエル Gaetan:ガエタン Gaillard:ガイヤール Gall:ガル Gallego:ガジェゴ Gallet:ガレ
Galli:ガッリ Gallo:ガッロ Ganago:ガナゴ Garcia:ガルシア Garnier:ガルニエ Garrido:ガリード Gassama:ガサマ Gaston:ガストン Gauthier:ゴーティエ Gautier:ゴーティエ Gbamin:バミン Gentile:ジェンティーレ George:ジョージ Georges:ジョルジュ Georgios:ヨルゴス
Georgiou:ゲオルギウ Gerard:ジェラール Gerber:ゲルバー German:ヘルマン Gernot:ゲルノート Gerson:ジェルソン Gervais:ジェルヴェ Gharbi:ガルビ Ghaylen:ガイレン Ghezzal:ゲザル Ghislain:ギスラン Giacomo:ジャコモ Giakoumakis:ヤクマキス Gianluca:ジャンルカ
Giannis:ヤニス Gibbs:ギブス Gideon:ギデオン Gil:ジル Gilmour:ギルモア Gimenez:ヒメネス Gio:ジオ Giordano:ジョルダーノ Giorgian:ジョルジアン Giorgos:ヨルゴス Giovani:ジョヴァーニ Girard:ジラール Giraud:ジロー Gnahore:ニャオレ Godfred:ゴッドフレッド
Godin:ゴディン Godoy:ゴドイ Goff:ゴフ Gohi:ゴイ Gomes:ゴメス Gomez:ゴメス Gomis:ゴミス Goncalo:ゴンサロ Goncalves:ゴンサウヴェス Gonzalez:ゴンサレス Gonzalo:ゴンサロ Goossens:ゴーセンス Goran:ゴラン Gouiri:グイリ Gouveia:ゴウヴェイア Graaf:グラーフ
Grabowski:グラボフスキ Gradel:グラデル Graf:グラーフ Granit:グラニト Grant:グラント Grasso:グラッソ Greco:グレコ Green:グリーン Greg:グレッグ Gregor:グレゴール Gregory:グレゴリー Grgic:グルギッチ Grillitsch:グリリッチュ Groot:フロート Grosicki:グロシツキ
Gruber:グルーバー Grzegorz:グジェゴシュ Gudelj:グデリ Guela:ゲラ Guerin:ゲラン Guerrero:ゲレーロ Gueye:ゲイェ Guilavogui:ギラヴォギ Guilherme:ギリェルメ Guillaume:ギヨーム Guillermo:ギジェルモ Guillot:ギヨ Guirassy:ギラシー Guler:ギュレル
Gustafsson:グスタフソン Gustav:グスタフ Gustavo:グスタボ Gutierrez:グティエレス Guyot:ギュイヨ Gwendal:グウェンダル Gyamfi:ジャムフィ Gyan:ギャン Haan:ハーン Habib:ハビブ Haddad:ハダド Haddadi:ハダディ Hadjadj:ハジャジ Hadji:ハッジ Hagen:ハーゲン
Hahn:ハーン Haidara:ハイダラ Haji:ハジ Hajji:ハジ Hakan:ハカン Hakim:ハキム Hakimi:ハキミ Hakon:ホーコン Hall:ホール Haller:アレ Halliche:ハリッシュ Halvorsen:ハルヴォルセン Hamari:ハマリ Hamed:ハメド Hamidou:ハミドゥ Hamilton:ハミルトン
Hamish:ヘイミッシュ Hampus:ハンプス Hamza:ハムザ Hannibal:ハンニバル Hans:ハンス Hansen:ハンセン Hansson:ハンソン Harding:ハーディング Haris:ハリス Harit:アリト Harris:ハリス Harrison:ハリソン Harry:ハリー Hartmann:ハルトマン Hassen:ハッセン
Hatzidiakos:ハツィディアコス Haugen:ハウゲン Haythem:ハイセム Helder:エルデル Hendriks:ヘンドリクス Hendry:ヘンドリー Henrik:ヘンリク Henriksen:ヘンリクセン Henrique:エンリケ Henry:ヘンリー Hermans:ヘルマンス Hernandez:エルナンデス Herrera:エレーラ
Herrmann:ヘルマン Herve:エルヴェ Heuvel:ヒューヴェル Hicham:ヒシャム Hichem:ヒシェム Hill:ヒル Hjulmand:ユルマンド Hnid:ハニド Hocine:ホシン Hoekstra:フクストラ Hofer:ホーファー Hoffmann:ホフマン Hofmann:ホフマン Hojbjerg:ホイビュア Holloway:ホロウェイ
Hongla:ホングラ Horvat:ホルヴァト Houssem:ウセム Hrvoje:フルヴォイェ Huber:フーバー Hubert:ユベール Huet:ユエ Hughes:ヒューズ Hugo:ウゴ Ibrahim:イブラヒム Ibrahima:イブラヒマ Idrissa:イドリッサ Idrissi:イドリシ Ifa:イファ Iglesias:イグレシアス
Ignacio:イグナシオ Ignatius:イグナティウス Igor:イゴール Iheanacho:イヘアナチョ Iheb:イヘブ Iker:イケル Ilaix:イライクス Ilan:イラン Ilias:イリアス Ilic:イリッチ Iliman:イリマン Ilyas:イリヤス Ilyes:イリエス Inaki:イニャキ Inigo:イニゴ Ioannidis:ヨアニディス
Ioannis:イオアニス Irfan:イルファン Isaac:アイザック Isak:イサク Islam:イスラム Ismael:イスマエル Ismail:イスマイル Ismaila:イスマイラ Issa:イサ Issam:イッサム Issiaga:イシアガ Iuri:ユーリ Ivan:イヴァン Ivo:イヴォ Iwobi:イウォビ Jablonski:ヤブウォンスキ
Jack:ジャック Jackson:ジャクソン Jacob:ヤコブ Jacobs:ヤコブス Jacobsen:ヤコブセン Jacquet:ジャケ Jader:ハデル Jakob:ヤコブ Jakobsson:ヤコブソン Jakov:ヤコヴ Jakub:ヤクブ Jamal:ジャマル James:ジェームズ Jamie:ジェイミー Jan:ヤン Jankowski:ヤンコフスキ
Jannik:ヤニク Jansen:ヤンセン Janssen:ヤンセン Janssens:ヤンセンス Jansson:ヤンソン Jarne:ヤルネ Jarrod:ジャロッド Javier:ハビエル Jawad:ジャワド Jaziri:ジャジリ Jean:ジャン Jebali:ジェバリ Jefferson:ジェフェルソン Jelle:イェレ Jens:イェンス
Jensen:イェンセン Jeremie:ジェレミー Jeremy:ジェレミー Jesper:イェスパー Jesse:ジェシー Jesus:ジェズス Jhon:ジョン Jimenez:ヒメネス Joachim:ヨアヒム Joao:ジョアン Joaquin:ホアキン Joe:ジョー Joel:ジョエル Joey:ジョーイ Johan:ヨハン Johannessen:ヨハネッセン
Johansen:ヨハンセン Johansson:ヨハンソン Johnny:ジョニー Johnsen:ヨンセン Johnson:ジョンソン Joly:ジョリ Jon:ジョン Jonas:ヨナス Jones:ジョーンズ Jong:ヨング Jonsson:ヨンソン Jordan:ジョーダン Jorge:ホルヘ Jorgen:ヨルゲン Jorgensen:ヨルゲンセン
Joris:ヨリス Jorrel:ヨレル Jose:ホセ Joseph:ジョゼフ Josh:ジョシュ Joshua:ジョシュア Josip:ヨシップ Jovan:ヨヴァン Jovanovic:ヨヴァノヴィッチ Juan:フアン Juarez:フアレス Jude:ジュード Jules:ジュール Julian:フリアン Julien:ジュリアン Jung:ユング
Junior:ジュニオール Juric:ユリッチ Jurrien:ユリエン Kaan:カーン Kaba:カバ Kacper:カツペル Kahveci:カフヴェジ Kai:カイ Kaique:カイキ Kaiser:カイザー Kalabane:カラバヌ Kalifa:カリファ Kalin:カリン Kalulu:カルル Kamaldeen:カマルディーン Kamano:カマノ
Kamara:カマラ Kamil:カミル Kaminski:カミンスキ Kamory:カモリ Kandet:カンデ Kane:カヌ Kante:カンテ Kara:カラ Karagiannis:カラヤニス Karim:カリム Karl:カール Karlo:カルロ Karlsen:カールセン Karlsson:カールソン Karol:カロル Kasper:カスパー
Kaua:カウアン Kaya:カヤ Kebe:ケベ Keita:ケイタ Kelechi:ケレチ Keller:ケラー Kellyn:ケリン Kemen:ケメン Kemoko:ケモコ Kenan:ケナン Kenneth:ケネス Kenny:ケニー Kerbrat:ケルブラ Kerem:ケレム Kessie:ケシエ Kevin:ケヴィン Khadim:カディム Khalil:カリル
Khannouss:カヌース Khaoui:カウイ Kharbouch:カルブーシュ Khazri:カズリ Kian:キアン Kieran:キーラン Kilic:クルチ Killian:キリアン King:キング Kingsley:キングスレイ Kjaer:ケアー Klein:クライン Knezevic:クネジェヴィッチ Kobbie:コビー Koc:コチ Koch:コッホ
Kodjia:コジア Kofi:コフィ Kohler:ケーラー Kojo:コジョ Kok:コック Kokcu:コクチュ Konan:コナン Konate:コナテ Kone:コネ Konig:ケーニヒ Konrad:コンラート Konstantelias:コンスタンテリアス Konstantinidis:コンスタンティニディス Konstantinos:コンスタンティノス
Korkmaz:コルクマズ Kossounou:コスヌ Kostas:コスタス Kostic:コスティッチ Kouame:クアメ Kouassi:クアシ Koulierakis:クリエラキス Kourbelis:クルベリス Kourouma:クルマ Kouyate:クヤテ Kovac:コヴァチ Kovacevic:コヴァチェヴィッチ Kovacic:コヴァチッチ
Kowalczyk:コヴァルチク Kowalski:コヴァルスキ Kozlowski:コズウォフスキ Krause:クラウゼ Krawczyk:クラフチク Krepin:クレパン Kristensen:クリステンセン Kristian:クリスティアン Kristiansen:クリスティアンセン Kristijan:クリスティヤン Kristoffer:クリストファー
Krol:クルル Kruger:クリューガー Krystian:クリスティアン Krzysztof:クシシュトフ Kudus:クドゥス Kuhn:キューン Kuipers:カイペルス Kunde:クンデ Kurt:クルト Kwabena:クワベナ Kwadwo:クワドウォ Kwaku:クワク Kwame:クワメ Kwasi:クワシ Kwesi:クウェシ
Kwiatkowski:クヴャトコフスキ Kyei:チェイ Kylian:キリアン Kyriakos:キリアコス Lacroix:ラクロワ Lahlou:ラフルー Laidouni:ライドゥニ Laimer:ライマー Laine:レーヌ Lambert:ランベール Lambrecht:ランブレヒト Lamine:ラミン Lamptey:ランプティ Lamrani:ラムラニ
Lander:ランデル Lang:ラング Lange:ランゲ Lansana:ランサナ Larralde:ララルデ Lars:ラース Larsen:ラーセン Larsson:ラーション Lassana:ラッサナ Lassina:ラシナ Lassine:ラシヌ Laurent:ローラン Lautaro:ラウタロ Lawrence:ローレンス Laxalt:ラクサール
Lazar:ラザル Lazaros:ラザロス Lazovic:ラゾヴィッチ Le:ル Leandro:レアンドロ Lebrun:ルブラン Leclerc:ルクレール Leclercq:ルクレール Lecomte:ルコント Ledesma:レデスマ Lee:リー Leeuwen:レーウェン Lefevre:ルフェーヴル Lehmann:レーマン Leitner:ライトナー
Lejeune:ルジュヌ Lemaire:ルメール Lemmens:レメンス Lemoine:ルモワーヌ Lenaerts:レナールツ Lenny:レニー Leo:レオ Leon:レオン Leonardo:レオナルド Leone:レオーネ Leonidas:レオニダス Leopold:レオポルド Lerma:レルマ Leroux:ルルー Leroy:ルロワ Levi:レヴィ
Lewandowski:レヴァンドフスキ Lewis:ルイス Liam:リアム Lima:リマ Lind:リンド Lindberg:リンドベリ Lindelof:リンデロフ Linden:リンデン Lindgren:リンドグレン Lindqvist:リンドクヴィスト Lindstrom:リンドストローム Linus:リヌス Lisandro:リサンドロ Lo:ロ
Loic:ロイク Lois:ロイス Lombardi:ロンバルディ Lombardo:ロンバルド Longo:ロンゴ Lookman:ルックマン Lopes:ロペス Lopez:ロペス Lorenz:ロレンツ Lorenzo:ロレンツォ Loris:ロリス Louis:ルイ Loureiro:ロウレイロ Lourenco:ロウレンソ Lovric:ロヴリッチ Lovro:ロヴロ
Lowe:ロウ Lozano:ロサーノ Luan:ルアン Luca:ルカ Lucas:ルカス Lucumi:ルクミ Ludovic:リュドヴィク Ludwig:ルートヴィヒ Luis:ルイス Luiz:ルイス Luka:ルカ Lukas:ルーカス Lukasz:ウカシュ Luke:ルーク Lukic:ルキッチ Luna:ルナ Lund:ルンド Lundberg:ルンドベリ
Lundgren:ルンドグレン Luuk:ルーク Lyes:リエス Lyndon:リンドン MacDonald:マクドナルド MacLeod:マクラウド Machado:マシャド Maciej:マチェイ Mads:マッズ Madsen:マドセン Mady:マディ Maehle:メーレ Maes:マース Magnus:マグヌス Magnusson:マグヌソン
Mahamadou:マハマドゥ Mahrez:マフレズ Maier:マイアー Maiga:マイガ Maillard:マイヤール Majeed:マジード Majewski:マイェフスキ Makris:マクリス Malick:マリック Malik:マリク Malo:マロ Malte:マルテ Malthe:マルテ Mamadou:ママドゥ Mamady:ママディ
Mancini:マンチーニ Mandi:マンディ Mandic:マンディッチ Manolis:マノリス Mans:モーンス Mansouri:マンスリ Mantalos:マンタロス Manuel:マヌエル Mara:マラ Marc:マルク Marcel:マルセル Marchal:マルシャル Marchand:マルシャン Marchetti:マルケッティ Marcin:マルチン
Marco:マルコ Marcos:マルコス Marcus:マーカス Marechal:マレシャル Maria:マリア Mariani:マリアーニ Maric:マリッチ Marin:マラン Marini:マリーニ Marino:マリーノ Mario:マリオ Marius:マリウス Marko:マルコ Markovic:マルコヴィッチ Markus:マルクス
Marques:マルケス Marsh:マーシュ Martim:マルティン Martin:マルタン Martinelli:マルティネッリ Martinez:マルティネス Martini:マルティーニ Martins:マルティンス Marty:マルティ Marvin:マーヴィン Mason:メイソン Masouras:マスラス Massadio:マサディオ Masson:マソン
Matej:マテイ Mateo:マテオ Mateus:マテウス Mateusz:マテウシュ Matheo:マテオ Matheus:マテウス Mathias:マティアス Mathieu:マチュー Mathis:マティス Mathlouthi:マトゥルティ Matias:マティアス Matic:マティッチ Matija:マティヤ Matos:マトス Mats:マッツ
Matt:マット Matteo:マッテオ Matthias:マティアス Mattia:マッティア Mattias:マティアス Mattsson:マットソン Mauro:マウロ Mavropanos:マヴロパノス Max:マックス Maxence:マクサンス Maxim:マクシム Maxime:マクシム Maximilian:マクシミリアン
Maximiliano:マキシミリアーノ Mayer:マイヤー Mayr:マイアー Mazraoui:マズラウィ Mazur:マズル Mbappe:エムバペ Mbaye:ムバイェ Mbekeli:ムベケリ Mbemba:ムベンバ Mbengue:ムベンゲ Mbeumo:エンベウモ Mbia:エンビア McGinn:マッギン McGregor:マグレガー
McKenna:マッケンナ McKennie:マッケニー McLean:マクリーン McTominay:マクトミネイ Medeiros:メデイロス Medina:メディナ Meer:メール Mees:メース Mehdi:メフディ Meier:マイアー Meijer:マイヤー Mejbri:メイブリ Menard:メナール Mendes:メンデス Mendez:メンデス
Mendonca:メンドンサ Mendy:メンディ Mensah:メンサー Mercier:メルシエ Emily:エミリー Anouk:アヌーク Lena:レナ Tanabe:タナベ Meriah:メリアー Merih:メリフ Mernissi:メルニシ Mert:メルト Mertens:メルテンス Mesquita:メスキータ Meunier:ムニエ Meyer:マイヤー Michael:ミヒャエル Michal:ミハウ Michalis:ミハリス
Michalski:ミハルスキ Michel:ミシェル Michele:ミケーレ Michiel:ミヒル Michiels:ミヒルス Micky:ミッキー Mihailo:ミハイロ Mikel:ミケル Mikkel:ミッケル Milan:ミラン Milenkovic:ミレンコヴィッチ Miles:マイルズ Mills:ミルズ Milos:ミロシュ
Milosevic:ミロシェヴィッチ Mina:ミナ Mislav:ミスラヴ Mitchell:ミッチェル Mitrovic:ミトロヴィッチ Moder:モデル Modibo:モディボ Modou:モドゥ Moen:モーエン Moffi:モフィ Mohamed:モハメド Mohammed:モハメド Mojica:モヒカ Molina:モリーナ Moller:メラー
Momo:モモ Montassar:モンタサル Monteiro:モンテイロ Moore:ムーア Moraes:モラエス Morales:モラレス Moreau:モロー Moreira:モレイラ Morel:モレル Moreno:モレノ Moretti:モレッティ Morgan:モルガン Morin:モラン Moritz:モーリッツ Morris:モリス
Morrison:モリソン Mortadha:モルタダ Morten:モルテン Mortensen:モーテンセン Morvan:モルヴァン Moser:モーザー Moses:モーゼス Moting:モティング Mouctar:ムクタル Moukandjo:ムカンジョ Moukoko:ムココ Moulin:ムーラン Moumi:ムミ Moura:モウラ Moussa:ムサ
Msakni:ムサクニ Mulder:ムルダー Muller:ミュラー Munoz:ムニョス Murillo:ムリージョ Murilo:ムリーロ Murray:マレー Musa:ムサ Musah:ムサー Muslera:ムスレラ N'Guessan:ンゲサン Nabil:ナビル Naby:ナビ Nahitan:ナイタン Nahuel:ナウエル Naim:ナイム
Nampalys:ナンパリス Nana:ナナ Nascimento:ナシメント Nassim:ナシム Nathan:ナタン Navarro:ナバーロ Nayef:ナイェフ Ndao:ンダオ Ndiaye:エンディアイ Ndicka:エンディカ Ndidi:エンディディ Ndoye:エンドイエ Nefzi:ネフジ Nemanja:ネマニャ Nene:ネネ Nesyri:ネシリ
Neumann:ノイマン Neves:ネヴェス Ngadeu:エンガデュ Ngamaleu:エンガマルー Nguyen:グエン Niakate:ニアカテ Niang:ニアン Nico:ニコ Nicolai:ニコライ Nicolas:ニコラス Nicolo:ニコロ Niels:ニールス Nielsen:ニールセン Niklas:ニクラス Nikola:ニコラ
Nikolaidis:ニコライディス Nikolaj:ニコライ Nikolic:ニコリッチ Nikos:ニコス Nilsen:ニルセン Nilsson:ニルソン Njie:エンジー Nkansah:ンカンサー Nkoudou:ヌクドゥ Nkoulou:エンクル Noa:ノア Noah:ノア Noel:ノエル Nolan:ノラン Norgaard:ノアゴー Nouhou:ヌフー
Nouri:ヌリ Noussair:ヌサイル Novak:ノヴァク Nowak:ノヴァク Nowakowski:ノヴァコフスキ Nowicki:ノヴィツキ Ntcham:エンチャム Nunes:ヌネス Nunez:ヌニェス Nuno:ヌーノ Nwabali:ヌワバリ Nwakali:ヌワカリ Obi:オビ Obinna:オビンナ Odegaard:ウーデゴール
Odilon:オディロン Odysseas:オディッセアス Ofori:オフォリ Ognjen:オグニェン Ogu:オグ Oguz:オウズ Oguzhan:オウズハン Oikonomou:イコノム Okay:オカイ Okonkwo:オコンクォ Okoye:オコイエ Ola:オラ Oliveira:オリヴェイラ Oliver:オリヴァー Olivera:オリベラ
Olivier:オリヴィエ Ollie:オリー Olof:ウーロフ Olofsson:オロフソン Olsen:オルセン Olsson:オルソン Olszewski:オルシェフスキ Omeruo:オメルオ Onana:オナナ Ondoua:オンドゥア Onuachu:オヌアチュ Onyeka:オニェカ Onyekuru:オニェクル Opoku:オポク Orel:オレル
Orkun:オルクン Ortega:オルテガ Ortiz:オルティス Oscar:オスカル Osei:オセイ Osimhen:オシムヘン Oskar:オスカー Osman:オスマン Ospina:オスピナ Ostigard:オスティゴーア Othmane:オトマン Ouahbi:ワフビ Ouattara:ワタラ Ouazzani:ワザニ Oumar:ウマル Ounahi:ウナヒ
Ousmane:ウスマン Oussama:ウサマ Owen:オーウェン Owusu:オウス Ozcan:エズジャン Ozdemir:エズデミル Ozkan:エズカン Ozturk:エズテュルク Pa:パ Pablo:パブロ Paiva:パイヴァ Palacios:パラシオス Panagiotis:パナギオティス Pantelis:パンテリス Pantic:パンティッチ
Papadakis:パパダキス Papadopoulos:パパドプロス Papanikolaou:パパニコラウ Pape:パペ Pappas:パパス Paredes:パレデス Paris:パリ Parisi:パリージ Parker:パーカー Partey:パーティ Patel:パテル Paterson:パターソン Pathe:パテ Patrick:パトリック
Patryk:パトリク Pau:パウ Paul:ポール Paulinho:パウリーニョ Pauwels:パウエルス Pavic:パヴィッチ Pavlidis:パヴリディス Pavlovic:パヴロヴィッチ Pawel:パヴェウ Pawlowski:パヴウォフスキ Pearce:ピアース Pedersen:ペデルセン Pedro:ペドロ Peeters:ペーテルス
Pelkas:ペルカス Pellistri:ペリストリ Pepe:ペペ Pepi:ペピ Pepin:ペパン Pereira:ペレイラ Pereyra:ペレイラ Perez:ペレス Peric:ペリッチ Perisic:ペリシッチ Perkovic:ペルコヴィッチ Perrin:ペラン Perrot:ペロー Persson:ペルソン Petar:ペタル Peters:ペータース
Petersen:ペーターセン Petros:ペトロス Petrovic:ペトロヴィッチ Pettersen:ペッテルセン Pettersson:ペッテション Philip:フィリップ Philipp:フィリップ Philippe:フィリップ Phillips:フィリップス Piatek:ピョンテク Picard:ピカール Pichler:ピヒラー Pierre:ピエール
Pieter:ピーテル Pietro:ピエトロ Pinheiro:ピニェイロ Pinto:ピント Piotr:ピョートル Piotrowski:ピョトロフスキ Piquerez:ピケレス Pires:ピレス Pohl:ポール Poirier:ポワリエ Polat:ポラト Pons:ポンス Pontus:ポントゥス Popovic:ポポヴィッチ Posch:ポッシュ
Postma:ポストマ Poulain:プーラン Poulsen:ポウルセン Prado:プラド Pranjic:プラニッチ Prevost:プレヴォー Price:プライス Prieto:プリエト Prince:プリンス Pritchard:プリチャード Przemyslaw:プシェミスワフ Puig:プッチ Pujol:プジョル Pulisic:プリシッチ
Quaye:クエイ Quemener:ケムネール Quentin:カンタン Quinten:クインテン Quintero:キンテーロ Racic:ラチッチ Radic:ラディッチ Radonjic:ラドニッチ Rados:ラドシュ Radovanovic:ラドヴァノヴィッチ Rafael:ラファエル Rafal:ラファウ Rafia:ラフィア Rafik:ラフィク
Rahimi:ラヒミ Rahman:ラーマン Rami:ラミ Ramirez:ラミレス Ramos:ラモス Ramy:ラミ Ransford:ランスフォード Raoul:ラウール Raphael:ラファエル Raphinha:ラフィーニャ Raposo:ラポーゾ Rasmus:ラスムス Rasmussen:ラスムセン Raul:ラウール Rayan:ラヤン Ream:リーム
Reda:レダ Reece:リース Reid:リード Reis:レイス Reiter:ライター Remo:レモ Remy:レミ Renan:レナン Renard:ルナール Renato:レナト Renaud:ルノー Renault:ルノー Renteria:レンテリア Rey:レイ Reyna:レイナ Rezende:レゼンデ Rhys:リース Ribeiro:リベイロ
Ricardo:リカルド Riccardo:リッカルド Ricci:リッチ Richard:リチャード Richards:リチャーズ Richmond:リッチモンド Richter:リヒター Rieder:リーダー Rigaud:リゴー Rigobert:リゴベール Rinaldi:リナルディ Rios:リオス Ristic:リスティッチ Riviere:リヴィエール
Riyad:リヤド Rizzo:リッツォ Robbe:ロッベ Robert:ロベルト Roberts:ロバーツ Robertson:ロバートソン Robin:ロビン Robinson:ロビンソン Rocha:ロシャ Roche:ロッシュ Rochet:ロチェト Rodrigo:ロドリゴ Rodrigues:ロドリゲス Rodriguez:ロドリゲス Roger:ロジェ
Rojas:ロハス Roko:ロコ Rolland:ロラン Romain:ロマン Romano:ロマーノ Romaric:ロマリック Romdhane:ロムダン Romelu:ロメル Romeo:ロメオ Romero:ロメロ Ronald:ロナルド Rory:ロリー Ross:ロス Rossi:ロッシ Rota:ロタ Roth:ロート Rousseau:ルソー
Roussel:ルセル Roux:ルー Roy:ロワ Royer:ロワイエ Ruben:ルベン Rubio:ルビオ Rudy:ルディ Rui:ルイ Ruiz:ルイス Russo:ルッソ Ryad:リヤド Ryan:ライアン Saad:サード Sabiri:サビリ Sacha:サシャ Sacko:サコ Sadio:サディオ Sagna:サニャ Sahin:シャヒン
Said:サイド Saidi:サイディ Saidou:サイドゥ Saiss:サイス Salif:サリフ Salih:サリフ Saliou:サリウ Salis:サリス Salisu:サリス Salomon:サロモン Salvador:サルバドール Samassekou:サマセク Samet:サメト Samuel:サミュエル Samuele:サムエレ Samy:サミ
Sanchez:サンチェス Sander:サンデル Sandro:サンドロ Sane:サネ Sangare:サンガレ Santiago:サンティアゴ Santis:サンティス Santoni:サントーニ Santoro:サントーロ Santos:サントス Sanz:サンス Sargent:サージェント Saric:シャリッチ Sarpong:サルポン Sarr:サール
Sasa:サシャ Savic:サヴィッチ Savinho:サヴィーニョ Scally:スキャリー Schafer:シェーファー Schlager:シュラーガー Schmid:シュミット Schmidt:シュミット Schmitt:シュミット Schmitz:シュミッツ Schneider:シュナイダー Scholz:ショルツ Schouten:スハウテン
Schroder:シュレーダー Schulz:シュルツ Schulze:シュルツェ Schwarz:シュヴァルツ Scott:スコット Seabra:セアブラ Sebastian:セバスティアン Sebastien:セバスティアン Seck:セック Segers:セーヘルス Seidel:ザイデル Seifeddine:セイフェディン Seko:セコ Sekou:セク
Selim:セリム Sem:セム Semenyo:セメニョ Semi:セミ Semih:セミフ Sene:セネ Senne:センネ Sequeira:セケイラ Serge:セルジュ Sergej:セルゲイ Sergino:セルジーニョ Sergio:セルヒオ Serhou:セルー Seri:セリ Serigne:セリーニュ Serra:セーラ Serrano:セラーノ
Seydou:セイドゥ Seydouba:セイドゥバ Siaka:シアカ Sidibe:シディベ Siebe:シーベ Silva:シウヴァ Silvan:シルヴァン Silvestre:シルヴェストレ Simao:シモン Sime:シメ Simic:シミッチ Simoes:シモンイス Simon:シモン Simone:シモーネ Simsek:シムシェク Siopis:シオピス
Siqueira:シケイラ Sissoko:シソコ Sivert:シヴェルト Skhiri:スキリ Skov:スコフ Slimane:スリマン Slimani:スリマニ Sliti:スリティ Slonina:スロニナ Smet:スメット Smets:スメッツ Smit:スミット Smith:スミス Smits:スミッツ Soares:ソアレス Sofiane:ソフィアン
Sofyan:ソフィアン Soler:ソレール Sommer:ゾマー Sondre:ソンドレ Song:ソング Sorensen:ソレンセン Sorloth:セルロート Sory:ソリー Sosa:ソサ Sotiris:ソティリス Soufiane:スフィアン Souleymane:スレイマン Soumah:スマー Soumaoro:スマオロ Sousa:ソウザ
Souza:ソウザ Sow:ソウ Spyros:スピロス Srdan:スルジャン Stankovic:スタンコヴィッチ Stanley:スタンリー Stefan:シュテファン Stefano:ステファノ Steffen:シュテフェン Steiner:シュタイナー Stelios:ステリオス Stephane:ステファヌ Stevanovic:ステヴァノヴィッチ
Steve:スティーヴ Steven:スティーヴン Stewart:スチュワート Stian:スティアン Stijn:ステイン Stipe:スティペ Stojanovic:ストヤノヴィッチ Strahinja:ストラヒニャ Strand:ストラン Stuart:スチュアート Suarez:スアレス Sulemana:スレマナ Sven:スヴェン Svensson:スヴェンソン
Sy:シー Sylla:シラ Szymanski:シマンスキ Szymon:シモン Tadic:タディッチ Taha:タハ Tahiri:タヒリ Taiwo:タイウォ Talbi:タルビ Tall:タル Tanguy:タンギ Tarik:タリク Tasos:タソス Tavares:タヴァレス Taylor:テイラー Tazi:タジ Tchamba:チャンバ
Tchouameni:チュアメニ Teddy:テディ Teixeira:テイシェイラ Terem:テレム Tessier:テシエ Tetteh:テテー Teun:トゥーン Thanasis:タナシス Theo:テオ Theodoros:テオドロス Thiago:チアゴ Thiam:ティアム Thibault:ティボー Thibaut:ティボー Thierno:ティエルノ
Thijs:タイス Thomas:トーマス Thompson:トンプソン Thomsen:トムセン Thomson:トムソン Thorstvedt:トルストヴェット Tiago:ティアゴ Tidiane:ティディアン Tiemoko:ティエモコ Tiene:ティエネ Tierney:ティアニー Tijjani:タイジャニ Tijn:タイン Tillman:ティルマン
Tim:ティム Timothe:ティモテ Timothee:ティモテ Timothy:ティモシー Tin:ティン Tine:ティネ Tobias:トビアス Tochukwu:トチュクウ Todorovic:トドロヴィッチ Toko:トコ Tolo:トロ Tom:トム Tomas:トマス Tomasz:トマシュ Tomic:トミッチ Tomislav:トミスラヴ
Tommaso:トンマーゾ Tommy:トミー Toni:トニ Torbjorn:トルビョルン Torreira:トレイラ Torres:トーレス Tougai:トゥガイ Tounkara:トゥンカラ Toure:トゥーレ Trabelsi:トラベルシ Traore:トラオレ Troost:トロースト Tsimikas:ツィミカス Turner:ターナー Tyler:タイラー
Tzolis:ツォリス Ugarte:ウガルテ Ugochukwu:ウゴチュク Ugurcan:ウールジャン Umar:ウマル Umut:ウムト Unai:ウナイ Under:ウンデル Uribe:ウリベ Uros:ウロシュ Uzoho:ウゾホ Valencia:バレンシア Valente:ヴァレンテ Valentin:ヴァランタン Valentini:ヴァレンティーニ
Valverde:バルベルデ Van:ファン Vandenberghe:ファンデンベルヘ Vangelis:ヴァンゲリス Vanja:ヴァーニャ Varela:ヴァレラ Vargas:バルガス Vasco:ヴァスコ Vasilis:ヴァシリス Vasseur:ヴァスール Vazquez:バスケス Vecino:ベシーノ Vedran:ヴェドラン Veen:フェーン
Vegard:ヴェガール Velde:フェルデ Veljko:ヴェリコ Verbeek:フェルベーク Verbeke:フェルベーケ Vermeulen:フェルミューレン Verstraete:フェルストラーテ Vickers:ヴィッカーズ Victor:ヴィクトル Vidal:ビダル Vidovic:ヴィドヴィッチ Vieira:ヴィエイラ Viktor:ヴィクトル
Villa:ヴィラ Vina:ビーニャ Vincent:ヴァンサン Vinicius:ヴィニシウス Visser:フィッセル Vitale:ヴィターレ Vitor:ヴィトール Vlachos:ヴラホス Vladimir:ヴラディミル Vlahovic:ヴラホヴィッチ Vlasic:ヴラシッチ Vogel:フォーゲル Vos:フォス Vries:フリース
Vukovic:ヴコヴィッチ Wade:ウェイド Wagner:ヴァーグナー Wahbi:ワフビ Wajdi:ワジディ Walid:ワリド Walker:ウォーカー Walter:ヴァルター Ward:ウォード Warren:ウォーレン Wassim:ワシム Watson:ワトソン Wauters:ワウテルス Weah:ウェア Weber:ヴェーバー Weiss:ヴァイス
Wellington:ウェリントン Wendel:ヴェンデウ Werner:ヴェルナー Wesley:ウェズレイ Weston:ウェストン Whitaker:ウィテカー White:ホワイト Widmer:ヴィドマー Wieczorek:ヴィエチョレク Wijk:ワイク Wiktor:ヴィクトル Wilfred:ウィルフレッド Wilfried:ウィルフリード
Wilhelm:ヴィルヘルム Willems:ウィレムス William:ウィリアム Williams:ウィリアムズ Willy:ウィリー Wilmar:ウィルマル Wilson:ウィルソン Wimmer:ヴィマー Wind:ヴィンド Winkler:ヴィンクラー Wisniewski:ヴィシニェフスキ Wissam:ウィサム Wit:ウィット Wojciech:ヴォイチェフ
Wojcik:ヴイチク Wolf:ヴォルフ Wome:ウォメ Wood:ウッド Wout:ワウト Wouters:ワウテルス Wozniak:ヴォジニャク Wright:ライト Wyss:ヴィス Xaver:クサーヴァー Xavi:シャビ Xhaka:ジャカ Xherdan:ジェルダン Yacine:ヤシン Yanis:ヤニス Yann:ヤン Yannick:ヤニック
Yao:ヤオ Yapi:ヤピ Yaser:ヤセル Yassine:ヤシン Yattara:ヤタラ Yavuz:ヤヴズ Yaw:ヤウ Yebda:イェブダ Yeboah:イェボアー Yerry:ジェリー Yildirim:ユルドゥルム Yildiz:ユルドゥズ Yilmaz:ユルマズ Ylan:イラン Yohan:ヨアン Youcef:ユセフ Younes:ユネス
Young:ヤング Youri:ユーリ Youssef:ユセフ Youssouf:ユスフ Yunus:ユヌス Yuri:ユーリ Yusuf:ユスフ Yvan:イヴァン Yves:イヴ Yvon:イヴォン Zack:ザック Zaha:ザハ Zahui:ザウイ Zaidu:ザイドゥ Zaire:ザイール Zajac:ザヨンツ Zakaria:ザカリア Zambo:ザンボ
Zeffane:ゼファン Zeki:ゼキ Zeljko:ジェリコ Zendejas:センデハス Zeno:ゼノ Zerrouki:ゼルーキ Ziani:ジアニ Zielinski:ジエリンスキ Zimmerman:ジマーマン Zimmermann:ツィンマーマン Zinedine:ジネディーヌ Zivanovic:ジヴァノヴィッチ Zivkovic:ジヴコヴィッチ
Ziyech:ツィエク Zoran:ゾラン Zuber:ツーバー Zubiria:スビリア de:デ den:デン der:デル van:ファン Hale:ヘイル Graham:グレアム Kemp:ケンプ Kessler:ケスラー Faria:ファリア Brandt:ブラント Adeyemi:アデイェミ Hart:ハート Okafor:オカフォー Sofia:ソフィア
Claire:クレール Ana:アナ Yuko:裕子 Keiko:恵子 Naomi:直美 Haruka:遥 Emi:恵美 Akiko:明子 Mayumi:真由美 Sakura:さくら Hiroshi:浩 Takeshi:健 Kenji:健二 Masato:正人 Yoshio:義男 Akira:明 Lucia:ルシア Carmen:カルメン Giulia:ジュリア
Francesca:フランチェスカ Ines:イネス Rosa:ローザ Elif:エリフ Ayse:アイシェ Valeria:バレリア Sophie:ソフィー Nathalie:ナタリー Isabelle:イザベル Sandrine:サンドリーヌ Celine:セリーヌ Laura:ラウラ Julie:ジュリー Camille:カミーユ Elena:エレナ Marta:マルタ
Fatima:ファティマ Nadia:ナディア Samira:サミラ Leila:レイラ Karima:カリマ Yasmina:ヤスミナ Amina:アミナ Salma:サルマ Aminata:アミナタ Fatou:ファトゥ Awa:アワ Mariama:マリアマ Aissatou:アイサトゥ Grace:グレース Esther:エスター Ramatou:ラマトゥ
Juliana:ジュリアナ Fernanda:フェルナンダ Camila:カミラ Larissa:ラリッサ Mariana:マリアナ Patricia:パトリシア Renata:レナータ Giuseppe:ジュゼッペ Mehmet:メフメト Thierry:ティエリー Pascal:パスカル Rachid:ラシド Mustapha:ムスタファ Hamid:ハミド
Paulo:パウロ Roberto:ロベルト Bellini:ベッリーニ Pierre-:ピエール Luc:リュック Wim:ウィム Edson:エドソン Marcelo:マルセロ Uwe:ウーヴェ Neil:ニール Manolo:マノロ Patrice:パトリス Sylvain:シルヴァン Kees:ケース Ruud:ルート Ama:アマ Lina:リナ Maya:マヤ
Kinshasa:キンシャサ Lubumbashi:ルブンバシ Goma:ゴマ Kisangani:キサンガニ Chancel:シャンセル Dieumerci:デュメルシ Jonathan:ジョナタン Merveille:メルヴェイユ Heritier:エリティエ Glody:グロディ Tresor:トレゾール Fabrice:ファブリス Rolly:ロリー Exauce:エグゾセ Plamedi:プラメディ Beni:ベニ Mukendi:ムケンディ Kabongo:カボンゴ Ilunga:イルンガ Kalala:カララ Tshimanga:チマンガ Mbuyi:ムブイ Kasongo:カソンゴ Mutombo:ムトンボ Ngoy:ンゴイ Mwamba:ムワンバ Lukaku:ルカク Makiese:マキエセ Lumbala:ルンバラ Nsimba:ンシンバ Kabasele:カバセレ Mavinga:マヴィンガ Luyindama:ルインダマ Mpoku:ムポク Bolingi:ボリンギ Mbala:ムバラ Kayembe:カイェンベ Nzuzi:ンズジ
Ouagadougou:ワガドゥグー Bobo:ボボ Dioulasso:ディウラッソ Koudougou:クドゥグ Banfora:バンフォラ Blati:ブラティ Steeve:スティーヴ Cyrille:シリル Dango:ダンゴ Hassane:アッサン Boureima:ブレイマ Alassane:アラサン Aristide:アリスティド Ismahila:イスマイラ Nasser:ナセル Ouedraogo:ウェドラオゴ Sawadogo:サワドゴ Kabore:カボレ Zongo:ゾンゴ Compaore:コンパオレ Sanou:サヌ Tapsoba:タプソバ Nikiema:ニキエマ Kabre:カブレ Guira:ギラ Barro:バロ Zoungrana:ズングラナ Tiendrebeogo:ティエンドレベオゴ Dayo:ダヨ Yago:ヤゴ Simpore:シンポレ Ilboudo:イルブド Badolo:バドロ
Caire:カイロ Alexandrie:アレクサンドリア Gizeh:ギザ Mahmoud:マフムード Omar:オマル Mostafa:モスタファ Amr:アムル Tarek:タレク Hossam:ホッサム Ramadan:ラマダン Khaled:ハーレド Ziad:ジアード Marwan:マルワン Yasser:ヤーセル Hamdi:ハムディ Emam:エマム Hassan:ハッサン Fathi:ファトヒ Ashour:アシュール Hegazy:ヘガジ Kamal:カマル Mansour:マンスール Gaber:ガベル Sobhi:ソブヒ Hamdy:ハムディ Fouad:フアード Farag:ファラグ Shawky:シャウキー Rabia:ラビア Adel:アデル Samir:サミール Zaki:ザキ Galal:ガラル Attia:アティーヤ Lotfy:ロトフィ Moneim:モネイム Saber:サーベル
Mindelo:ミンデロ Assomada:アソマダ Espargos:エスパルゴス Jamiro:ジャミロ Garry:ガリー Logan:ローガン Jovane:ジョヴァネ Gilson:ジウソン Helio:エリオ Deroy:デロイ Vagner:ヴァグネル Semedo:セメド Borges:ボルジェス Fortes:フォルテス Cabral:カブラル Pina:ピナ Livramento:リヴラメント Furtado:フルタード Libreville:リーブルヴィル Gentil:ジャンティル Franceville:フランスヴィル Oyem:オイェム Guelor:ゲロール Levy:レヴィ Johann:ヨアン Lloyd:ロイド Yannis:ヤニス Jim:ジム Shavy:シャヴィ Ulrick:ウルリック Obiang:オビアング Ndong:ンドング Mba:ムバ Nze:ンゼ Moussavou:ムサヴ Ella:エラ Mboula:ムブラ Boupendza:ブペンザ Allevinah:アレヴィナ Ecuele:エクエレ Ngoma:ンゴマ Oyono:オヨノ Meye:メイエ Poko:ポコ Bouanga:ブアンガ Kanga:カンガ Obame:オバメ Essono:エソノ Mouele:ムエレ Assoumou:アスム Nguema:ンゲマ Biyogho:ビヨゴ
Guayaquil:グアヤキル Cuenca:クエンカ Esmeraldas:エスメラルダス Jordy:ジョルディ Byron:バイロン Angelo:アンヘロ Alan:アラン John:ジョン Marlon:マルロン Janner:ジャネル Caicedo:カイセド Quinonez:キニョネス Angulo:アングロ Preciado:プレシアド Arboleda:アルボレダ Cifuentes:シフエンテス Ibarra:イバラ Porozo:ポロソ Ordonez:オルドニェス Estupinan:エストゥピニャン Chavez:チャベス Corozo:コロソ Minda:ミンダ Campana:カンパーナ Pacho:パチョ
Valparaiso:バルパライソ Concepcion:コンセプシオン Antofagasta:アントファガスタ Luciano:ルシアノ Soto:ソト Contreras:コントレラス Sepulveda:セプルベダ Fuentes:フエンテス Araya:アラジャ Valenzuela:バレンスエラ Tapia:タピア Espinoza:エスピノサ Figueroa:フィゲロア Bravo:ブラボ Vera:ベラ Riquelme:リケルメ Maripan:マリパン Osorio:オソリオ Echeverria:エチェベリア Asuncion:アスンシオン Este:エステ Encarnacion:エンカルナシオン Luque:ルケ Julio:フリオ Ramon:ラモン Blas:ブラス Isidro:イシドロ Derlis:デルリス Braian:ブライアン Angel:アンヘル Ayala:アジャラ Villalba:ビジャルバ Cubas:クバス Galeano:ガレアノ Bareiro:バレイロ Ovelar:オベラル Sanabria:サナブリア Bobadilla:ボバディジャ Riveros:リベロス Aquino:アキノ Mareco:マレコ Balbuena:バルブエナ Velazquez:ベラスケス Alderete:アルデレテ Insfran:インスフラン
Arequipa:アレキパ Trujillo:トルヒージョ Cusco:クスコ Aldo:アルド Piero:ピエロ Wilder:ウィルデル Edison:エディソン Quispe:キスペ Huaman:ワマン Zambrano:サンブラーノ Pena:ペニャ Corzo:コルソ Quevedo:ケベド Chumpitaz:チュンピタス Polo:ポロ Yotun:ジョトゥン Advincula:アドビンクラ Carrillo:カリージョ Callens:カジェンス Sonne:ソネ Grimaldo:グリマルド Caracas:カラカス Maracaibo:マラカイボ Puerto:プエルト Yeferson:ジェフェルソン Eduard:エドゥアルド Wilker:ウィルケル Telasco:テラスコ Kervin:ケルビン Yangel:ヤンヘル Romulo:ロムロ Chacon:チャコン Rondon:ロンドン Machis:マチス Rincon:リンコン Segovia:セゴビア Casseres:カセレス Savarino:サバリーノ Bello:ベジョ Graterol:グラテロル Villanueva:ビジャヌエバ Lacava:ラカバ Figuera:フィゲラ
Mexico:メキシコシティ Guadalajara:グアダラハラ Monterrey:モンテレイ Puebla:プエブラ Erick:エリック Orbelin:オルベリン Uriel:ウリエル Cesar:セサル Gilberto:ヒルベルト Israel:イスラエル Montes:モンテス Pineda:ピネダ Guzman:グスマン Romo:ロモ Antuna:アントゥナ Vega:ベガ Cortizo:コルティソ Huerta:ウエルタ Lira:リラ Toronto:トロント Montreal:モントリオール Vancouver:バンクーバー Edmonton:エドモントン Ottawa:オタワ Tajon:テイジョン Derek:デレク Richie:リッチー Jayden:ジェイデン Cyle:カイル Alistair:アリスター Stephen:スティーヴン Johnston:ジョンストン Tremblay:トランブレ Gagnon:ガニョン Bouchard:ブシャール Miller:ミラー Laryea:ラリア Waterman:ウォーターマン Buchanan:ブキャナン Cornelius:コーネリアス Kaye:ケイ Shaffelburg:シャッフェルバーグ Marshall:マーシャル Choiniere:ショワニエール Sinclair:シンクレア Bombito:ボンビト Saliba:サリバ Belanger:ベランジェ
Sydney:シドニー Melbourne:メルボルン Brisbane:ブリスベン Perth:パース Adelaide:アデレード Riley:ライリー Kye:カイ Aiden:エイデン Lachlan:ロクラン Jason:ジェイソン Nathaniel:ナサニエル Brandon:ブランドン Mathew:マシュー Irvine:アーヴァイン Souttar:スーター Behich:ベヒッチ Metcalfe:メトカーフ Burgess:バージェス Boyle:ボイル Rowles:ロウルズ Atkinson:アトキンソン O'Neill:オニール Duke:デューク Goodwin:グッドウィン McGree:マクグリー Circati:チルカーティ Yengi:イェンギ Kelly:ケリー Baccus:バッカス Dublin:ダブリン Cork:コーク Limerick:リムリック Galway:ゴールウェイ Seamus:シェイマス Cian:キーアン Darragh:ダラ Shane:シェーン Jayson:ジェイソン Oisin:オシーン Troy:トロイ Ronan:ローナン Eoin:オーウェン Dara:ダーラ Padraig:ポードリック Murphy:マーフィー O'Brien:オブライエン Byrne:バーン Doherty:ドハーティ Walsh:ウォルシュ O'Connor:オコナー McCarthy:マッカーシー Gallagher:ギャラガー Kennedy:ケネディ Lynch:リンチ Cullen:カレン Browne:ブラウン O'Shea:オシェイ Hogan:ホーガン Molumby:モランビー Brady:ブレイディ Keane:キーン
Newport:ニューポート Gethin:ゲシン Iwan:イワン Neco:ネコ Rubin:ルビン Sorba:ソルバ Griffiths:グリフィス Powell:パウエル Rees:リース Jenkins:ジェンキンス Mepham:メファム Sheehan:シーハン Broadhead:ブロードヘッド Prague:プラハ Brno:ブルノ Ostrava:オストラヴァ Plzen:プルゼニ Ondrej:オンドジェイ Vojtech:ヴォイチェフ Petr:ペトル Vaclav:ヴァーツラフ Antonin:アントニーン Pavel:パヴェル Ladislav:ラジスラフ Svoboda:スヴォボダ Dvorak:ドヴォルザーク Cerny:チェルニー Prochazka:プロハースカ Kucera:クチェラ Vesely:ヴェセリー Horak:ホラーク Krejci:クレイチー Holes:ホレシュ Zima:ジマ Jurasek:ユラーセク Provod:プロヴォド Barak:バラーク Chytil:ヒティル Kuchta:クフタ Sulc:シュルツ Hlozek:フロジェク Dolezal:ドレジャル Vitik:ヴィティーク Sadilek:サジーレク Benes:ベネシュ
Bratislava:ブラチスラヴァ Kosice:コシツェ Zilina:ジリナ Trnava:トルナヴァ Peter:ペーター Juraj:ユライ Matus:マトゥーシュ Patrik:パトリク Laszlo:ラースロー Norbert:ノルベルト Horvath:ホルヴァート Varga:ヴァルガ Toth:トート Balaz:バラーシュ Molnar:モルナール Hancko:ハンツコ Duda:ドゥダ Bero:ベロ Vavro:ヴァヴロ Haraslin:ハラスリーン Schranz:シュランツ Suslov:スースロフ Bozenik:ボジェニーク Pekarik:ペカリーク Gyomber:ジェンベール Hrosovsky:フロショフスキー Duris:ジュリシュ Obert:オベルト Strelec:ストレレツ Sauer:サウエル Mraz:ムラーズ Ljubljana:リュブリャナ Maribor:マリボル Celje:ツェリェ Koper:コペル Zan:ジャン Jaka:ヤカ Miha:ミハ Timi:ティミ Sandi:サンディ Andraz:アンドラジュ Matjaz:マチャシュ Tomi:トミ Blaz:ブラジュ Nejc:ネイツ Domen:ドメン Krajnc:クラインツ Zupancic:ズパンチッチ Potocnik:ポトチュニク Mlakar:ムラカル Bijol:ビヨル Karnicnik:カルニチュニク Janza:ヤンジャ Elsnik:エルシュニク Sesko:シェシュコ Gnezda:グネズダ Stojinovic:ストイノヴィッチ Vipotnik:ヴィポトニク Celar:チェラル Drkusic:ドルクシッチ Brekalo:ブレカロ Zajc:ザイツ Verbic:ヴェルビッチ Kurtic:クルティッチ
Kiev:キーウ Lviv:リヴィウ Odessa:オデーサ Kharkiv:ハルキウ Dnipro:ドニプロ Oleksandr:オレクサンドル Andriy:アンドリー Mykola:ミコラ Vitaliy:ヴィタリー Artem:アルテム Yukhym:ユヒム Ruslan:ルスラン Taras:タラス Roman:ロマン Heorhiy:ヘオルヒー Illya:イリヤ Serhiy:セルヒー Bohdan:ボフダン Volodymyr:ヴォロディミル Denys:デニス Maksym:マクシム Danylo:ダニーロ Shevchenko:シェフチェンコ Kovalenko:コヴァレンコ Bondarenko:ボンダレンコ Tkachenko:トカチェンコ Kravchenko:クラフチェンコ Melnyk:メルニク Boyko:ボイコ Lysenko:リセンコ Marchenko:マルチェンコ Savchenko:サフチェンコ Rudenko:ルデンコ Moroz:モロズ Petrenko:ペトレンコ Konoplya:コノプリャ Svatok:スヴァトク Bondar:ボンダル Shaparenko:シャパレンコ Yarmolyuk:ヤルモリュク Matviyenko:マトヴィエンコ Hutsulyak:フツリャク Zubkov:ズブコフ Sydorchuk:シドルチュク
Bucarest:ブカレスト Cluj:クルジュ Napoca:ナポカ Timisoara:ティミショアラ Iasi:ヤシ Craiova:クラヨーヴァ Andrei:アンドレイ Alexandru:アレクサンドル Mihai:ミハイ Ionut:ヨヌツ Razvan:ラズヴァン Florin:フロリン Nicusor:ニクショル Radu:ラドゥ Darius:ダリウス Vlad:ヴラド Cosmin:コスミン Dragos:ドラゴシュ Popescu:ポペスク Ionescu:ヨネスク Popa:ポパ Stan:スタン Dumitru:ドゥミトル Stoica:ストイカ Munteanu:ムンテアヌ Moldovan:モルドヴァン Ratiu:ラツィウ Burca:ブルカ Bancu:バンク Coman:コマン Dragus:ドラグシュ Mihaila:ミハイラ Olaru:オラル Screciu:スクレチウ Nistor:ニストル Birligea:ブルリジャ Racovitan:ラコヴィツァン Sorescu:ソレスク Cicaldau:チクルダウ
Budapest:ブダペスト Debrecen:デブレツェン Szeged:セゲド Gyor:ジェール Roland:ローランド Bence:ベンツェ Zsolt:ジョルト Attila:アッティラ Gergo:ゲルゲー Marton:マールトン Balazs:バラージュ Barnabas:バルナバーシュ Andras:アンドラーシュ Kristof:クリシュトーフ Tamas:タマーシュ Levente:レヴェンテ Botond:ボトンド Nagy:ナジ Kovacs:コヴァーチ Szabo:サボー Kiss:キシュ Nemeth:ネーメト Farkas:ファルカシュ Balogh:バログ Papp:パップ Lakatos:ラカトシュ Orban:オルバーン Kerkez:ケルケズ Bolla:ボッラ Szalai:サライ Styles:スタイルズ Csoboth:チョボト Dardai:ダールダイ Gazdag:ガズダグ
Tirana:ティラナ Durres:ドゥラス Shkoder:シュコドラ Vlore:ヴロラ Arlind:アルリンド Kristjan:クリスティアン Elseid:エルセイド Berat:ベラト Ylber:ユルベル Jasir:ヤシル Nedim:ネディム Ardian:アルディアン Mirlind:ミルリンド Qazim:チャジム Klaus:クラウス Enea:エネア Taulant:タウラント Marash:マラシュ Hoxha:ホッジャ Shehu:シェフ Hysaj:ヒサイ Dervishi:デルヴィシ Gjoka:ジョカ Leka:レカ Marku:マルク Prifti:プリフティ Laci:ラチ Bajrami:バイラミ Ismajli:イスマイリ Asllani:アスラニ Mitaj:ミタイ Balliu:バリウ Ajeti:アイェティ Ramadani:ラマダニ Hoti:ホティ Berisha:ベリシャ Krasniqi:クラスニチ Daku:ダク Manaj:マナイ Kumbulla:クンブラ
Sarajevo:サラエボ Banja:バニャ Tuzla:トゥズラ Mostar:モスタル Amar:アマル Edin:エディン Armin:アルミン Ermedin:エルメディン Nihad:ニハド Adnan:アドナン Jusuf:ユスフ Amir:アミル Anel:アネル Sead:セアド Esmir:エスミル Hodzic:ホジッチ Mujakic:ムヤキッチ Begic:ベギッチ Delic:デリッチ Hadzic:ハジッチ Ahmedovic:アフメドヴィッチ Salihovic:サリホヴィッチ Basic:バシッチ Tahirovic:タヒロヴィッチ Radeljic:ラデリッチ Bicakcic:ビチャクチッチ Gigovic:ギゴヴィッチ Hajradinovic:ハイラディノヴィッチ Demirovic:デミロヴィッチ Katic:カティッチ Muharemovic:ムハレモヴィッチ Bajraktarevic:バイラクタレヴィッチ Dedic:デディッチ Alajbegovic:アライベゴヴィッチ Gazibegovic:ガジベゴヴィッチ Memic:メミッチ
Tbilissi:トビリシ Batoumi:バトゥミ Koutaissi:クタイシ Roustavi:ルスタヴィ Giorgi:ギオルギ Otar:オタル Zuriko:ズリコ Guram:グラム Saba:サバ Levan:レヴァン Lasha:ラシャ Budu:ブドゥ Nika:ニカ Irakli:イラクリ Davit:ダヴィト Anzor:アンゾル Tornike:トルニケ Vato:ヴァト Beka:ベカ Zaza:ザザ Beridze:ベリゼ Kapanadze:カパナゼ Gelashvili:ゲラシヴィリ Maisuradze:マイスラゼ Lomidze:ロミゼ Kvernadze:クヴェルナゼ Lobjanidze:ロブジャニゼ Kiteishvili:キテイシヴィリ Kashia:カシア Dvali:ドヴァリ Kakabadze:カカバゼ Mekvabishvili:メクヴァビシヴィリ Zivzivadze:ジヴジヴァゼ Tsitaishvili:ツィタイシヴィリ Chakvetadze:チャクヴェタゼ Davitashvili:ダヴィタシヴィリ Lochoshvili:ロチョシヴィリ Gocholeishvili:ゴチョレイシヴィリ Mikautadze:ミカウタゼ Kochorashvili:コチョラシヴィリ Shengelia:シェンゲリア Gvelesiani:グヴェレシアニ
Sami:サミ Nelson:ネルソン Sa:サ`,
  jp: [`Haruto:陽翔 Ren:蓮 Sota:颯太 Yuto:悠斗 Kaito:海斗 Riku:陸 Takumi:拓実 Daiki:大輝 Kenta:健太 Ryota:涼太 Shota:翔太 Yuki:勇樹 Kazuki:和樹 Hiroki:宏樹 Daichi:大地 Koki:航輝 Kaoru:薫 Ritsu:律 Wataru:航 Junya:純也 Ayase:綺世
Takefusa:建英 Ko:滉 Daizen:大然 Kyogo:亨梧 Keito:敬斗 Takehiro:健洋 Shuto:秀斗 Reo:玲央 Hidemasa:英正 Yukinari:由勢 Tomoya:智也 Shogo:彰悟 Genki:元気 Kento:賢人 Hayato:颯人 Naoki:直樹 Taiga:大河 Yuma:優磨 Hiroshi:浩 Takeshi:健
Kenji:健二 Masato:正人 Yoshio:義男 Akira:明 Yuko:裕子 Keiko:恵子 Naomi:直美 Haruka:遥 Emi:恵美 Akiko:明子 Mayumi:真由美 Sakura:さくら`,
    `Sato:佐藤 Suzuki:鈴木 Takahashi:高橋 Tanaka:田中 Watanabe:渡辺 Ito:伊藤 Yamamoto:山本 Nakamura:中村 Kobayashi:小林 Kato:加藤 Yoshida:吉田 Yamada:山田 Sasaki:佐々木 Matsumoto:松本 Inoue:井上 Kimura:木村 Yamaguchi:山口
Hayashi:林 Shimizu:清水 Yamazaki:山崎 Mori:森 Abe:阿部 Ikeda:池田 Hashimoto:橋本 Yamashita:山下 Ishikawa:石川 Nakajima:中島 Maeda:前田 Fujita:藤田 Ogawa:小川 Goto:後藤 Okada:岡田 Hasegawa:長谷川 Murakami:村上 Kondo:近藤
Ishii:石井 Saito:斎藤 Sakamoto:坂本 Endo:遠藤 Aoki:青木`],
  kr: [`Min-jae:ミンジェ Heung-min:フンミン Kang-in:ガンイン Hee-chan:ヒチャン Jae-sung:ジェソン Gue-sung:ギュソン Seung-ho:スンホ In-beom:インボム Woo-yeong:ウヨン Hyun-jun:ヒョンジュン Jun-ho:ジュンホ Ji-soo:ジス Young-woo:ヨンウ Jin-su:ジンス
Hyun-woo:ヒョヌ Tae-hwan:テファン Ji-sung:ジソン Do-hyeon:ドヒョン Seol-woo:ソルウ Yong-woo:ヨンウ Chang-hoon:チャンフン Sang-ho:サンホ Min-kyu:ミンギュ Jun-young:ジュニョン Seung-mo:スンモ Hyeon-gyu:ヒョンギュ Ji-yeon:ジヨン Min-ji:ミンジ
Soo-jin:スジン Eun-ji:ウンジ Hye-jin:ヘジン Seo-yeon:ソヨン Jae-ho:ジェホ Sung-min:ソンミン Dong-hyun:ドンヒョン Young-soo:ヨンス Kwang-ho:グァンホ`,
    `Kim:キム Lee:イ Park:パク Hwang:ファン Jeong:チョン Cho:チョ Son:ソン Oh:オ Bae:ペ Yang:ヤン Seol:ソル Paik:ペク Choi:チェ Jung:チョン Kang:カン Yoon:ユン Jang:チャン Lim:イム Han:ハン Seo:ソ Shin:シン Kwon:クォン Ahn:アン Song:ソン
Jeon:チョン Hong:ホン Yoo:ユ Ko:コ Moon:ムン Baek:ペク Heo:ホ Nam:ナム Noh:ノ`]
};
