// Public venues are approximate at world scale. Artist locations are areas of activity only.
const PLACES = {
 "Berlin": [
  52.52,
  13.405,
  "Germany",
  "ドイツ"
 ],
 "Paris": [
  48.8566,
  2.3522,
  "France",
  "フランス"
 ],
 "London": [
  51.5074,
  -0.1276,
  "United Kingdom",
  "イギリス"
 ],
 "Amsterdam": [
  52.368,
  4.904,
  "Netherlands",
  "オランダ"
 ],
 "Linz": [
  48.3069,
  14.2858,
  "Austria",
  "オーストリア"
 ],
 "Barcelona": [
  41.389,
  2.168,
  "Spain",
  "スペイン"
 ],
 "Montréal": [
  45.5017,
  -73.5673,
  "Canada",
  "カナダ"
 ],
 "Tokyo": [
  35.6812,
  139.7671,
  "Japan",
  "日本"
 ],
 "Seoul": [
  37.5665,
  126.978,
  "South Korea",
  "韓国"
 ],
 "Venice": [
  45.4408,
  12.3155,
  "Italy",
  "イタリア"
 ],
 "Lyon": [
  45.764,
  4.8357,
  "France",
  "フランス"
 ],
 "Rome": [
  41.9028,
  12.4964,
  "Italy",
  "イタリア"
 ],
 "Oxford": [
  51.752,
  -1.258,
  "United Kingdom",
  "イギリス"
 ],
 "Rotterdam": [
  51.924,
  4.477,
  "Netherlands",
  "オランダ"
 ],
 "Issigeac": [
  44.729,
  0.605,
  "France",
  "フランス"
 ],
 "Chiba": [
  35.607,
  140.106,
  "Japan",
  "日本"
 ],
 "Shanghai": [
  31.23,
  121.474,
  "China",
  "中国"
 ],
 "Hobart": [
  -42.882,
  147.327,
  "Australia",
  "オーストラリア"
 ],
 "Toronto": [
  43.653,
  -79.383,
  "Canada",
  "カナダ"
 ],
 "Québec City": [
  46.814,
  -71.208,
  "Canada",
  "カナダ"
 ],
 "Sheffield": [
  53.381,
  -1.47,
  "United Kingdom",
  "イギリス"
 ],
 "Hamburg": [
  53.55,
  9.994,
  "Germany",
  "ドイツ"
 ],
 "Detroit": [
  42.33,
  -83.046,
  "United States",
  "アメリカ"
 ],
 "Brussels": [
  50.85,
  4.352,
  "Belgium",
  "ベルギー"
 ],
 "Sharjah": [
  25.346,
  55.42,
  "United Arab Emirates",
  "アラブ首長国連邦"
 ],
 "Helsinki": [
  60.17,
  24.94,
  "Finland",
  "フィンランド"
 ],
 "Leipzig": [
  51.34,
  12.374,
  "Germany",
  "ドイツ"
 ],
 "Oslo": [
  59.914,
  10.752,
  "Norway",
  "ノルウェー"
 ],
 "Vancouver": [
  49.283,
  -123.12,
  "Canada",
  "カナダ"
 ],
 "Siegen": [
  50.875,
  8.024,
  "Germany",
  "ドイツ"
 ],
 "Osaka": [
  34.6937,
  135.5023,
  "Japan",
  "日本"
 ],
 "Italy": [
  42.78,
  12.53,
  "Italy",
  "イタリア",
  1
 ],
 "UK": [
  54.7,
  -2.9,
  "United Kingdom",
  "イギリス",
  1
 ],
 "Canada": [
  56.13,
  -106.35,
  "Canada",
  "カナダ",
  1
 ],
 "Germany": [
  51.16,
  10.45,
  "Germany",
  "ドイツ",
  1
 ],
 "Japan": [
  36.2,
  138.25,
  "Japan",
  "日本",
  1
 ],
 "France": [
  46.6,
  2.21,
  "France",
  "フランス",
  1
 ],
 "Tunisia": [
  34.1,
  9.55,
  "Tunisia",
  "チュニジア",
  1
 ],
 "Switzerland": [
  46.82,
  8.23,
  "Switzerland",
  "スイス",
  1
 ],
 "Frankfurt": [
  50.11,
  8.682,
  "Germany",
  "ドイツ"
 ],
 "Vienna": [
  48.208,
  16.374,
  "Austria",
  "オーストリア"
 ],
 "Cambridge": [
  52.205,
  0.121,
  "United Kingdom",
  "イギリス"
 ],
 "Copenhagen": [
  55.676,
  12.568,
  "Denmark",
  "デンマーク"
 ],
 "Tilburg": [
  51.56,
  5.091,
  "Netherlands",
  "オランダ"
 ],
 "Tsu": [
  34.718,
  136.505,
  "Japan",
  "日本"
 ],
 "Mine": [
  34.167,
  131.206,
  "Japan",
  "日本"
 ],
 "Miyako": [
  39.64,
  141.957,
  "Japan",
  "日本"
 ],
 "Wako": [
  35.782,
  139.605,
  "Japan",
  "日本"
 ],
 "Yokohama": [
  35.451,
  139.64,
  "Japan",
  "日本"
 ],
 "Bauru": [
  -22.315,
  -49.061,
  "Brazil",
  "ブラジル"
 ],
 "USA": [
  39.82,
  -98.58,
  "United States",
  "アメリカ",
  1
 ]
};
// Entry, venue label, Google Maps search address, approximate latitude and longitude, source
const VENUES = {
 "ccbt": ["CCBT · 原宿","東京都渋谷区神宮前1-14-4 1/1(ONE) HARAJUKU “K” B1・3F",35.67113,139.70368,"ccVisit"],
 "stms": ["IRCAM · STMS","1 place Igor-Stravinsky, 75004 Paris, France",48.8593,2.3516,"pirc"],
 "180": [
  "180 Studios",
  "180 Strand, London WC2R 1EA, UK",
  51.5127,
  -0.1135,
  "p180"
 ],
 "ber": [
  "Berghain",
  "Am Wriezener Bahnhof, 10243 Berlin, Germany",
  52.51114,
  13.44255,
  "pber"
 ],
 "tes": [
  "Tresor",
  "Köpenicker Straße 70, 10179 Berlin, Germany",
  52.5105,
  13.4194,
  "ptes"
 ],
 "kr": [
  "Kraftwerk Berlin",
  "Köpenicker Straße 59–73, 10179 Berlin, Germany",
  52.5107,
  13.4198,
  "pkr"
 ],
 "ato": [
  "Kraftwerk Berlin · 開催会場",
  "Kraftwerk Berlin, Köpenicker Straße 70, Berlin",
  52.5107,
  13.4198,
  "pkr"
 ],
 "fold": [
  "FOLD",
  "Gillian House, Stephenson St, London E16 4SA, UK",
  51.5208,
  0.0064,
  "foldc"
 ],
 "ir": [
  "IRCAM · 研究所",
  "1 place Igor-Stravinsky, 75004 Paris, France",
  48.8593,
  2.3516,
  "pirc"
 ],
 "ga": [
  "La Gaîté Lyrique",
  "3 bis rue Papin, 75003 Paris, France",
  48.8664,
  2.3535,
  "pga"
 ],
 "gar": [
  "Garage Noord",
  "Gedempt Hamerkanaal 40, 1021 KM Amsterdam, Netherlands",
  52.3851,
  4.9224,
  "pgar"
 ],
 "ars": [
  "Ars Electronica Center · 常設拠点",
  "Ars-Electronica-Straße 1, 4040 Linz, Austria",
  48.3094,
  14.2843,
  "pars"
 ],
 "jp": [
  "MoN Takanawa · 2026年の会場",
  "東京都港区三田3-16-1 MoN Takanawa",
  35.6426,
  139.7418,
  "pjp"
 ],
 "we": [
  "THILA Ground · 2026年の会場",
  "2 Tojeong-ro 9-gil, Mapo-gu, Seoul, South Korea",
  37.5458,
  126.922,
  "pwe"
 ],
 "ven": [
  "Giardini della Biennale · 主要会場の一つ",
  "Giardini della Biennale, Venezia, Italia",
  45.4293,
  12.3572,
  "pven"
 ],
 "aims": [
  "University of Oslo · 音楽学科",
  "Sem Sælands vei 2, Oslo, Norway",
  59.94,
  10.72,
  "paim"
 ],
 "dem": [
  "MPI for Human Cognitive and Brain Sciences",
  "Stephanstraße 1A, Leipzig, Germany",
  51.333,
  12.388,
  "pdem"
 ],
 "sim": [
  "The Bullingdon · 公演会場",
  "162 Cowley Road, Oxford OX4 1UE, UK",
  51.747,
  -1.235,
  "psim"
 ],
 "ava": [
  "Avatar · Méduse",
  "541 rue Saint-Vallier Est, Québec, QC, Canada",
  46.8127,
  -71.22,
  "pava"
 ],
 "af": [
  "Hôtel71 · 活動拠点",
  "71 quai Perrache, Lyon, France",
  45.7357,
  4.8155,
  "paf"
 ],
 "fil": [
  "FIL",
  "東京都渋谷区恵比寿西1-33-18 コート代官山 B1",
  35.6473,
  139.7046,
  "pfil"
 ],
 "sys": [
  "University of Helsinki · Minerva",
  "Minerva, Siltavuorenpenger 5, Helsinki, Finland",
  60.175,
  24.9552,
  "psys"
 ],
 "eva": [
  "BCS · Moorgate",
  "25 Copthall Avenue, London EC2R 7BP, UK",
  51.5168,
  -0.0882,
  "peva"
 ],
 "nime": [
  "Campus du Parc · Nanterre",
  "29 Allée le Corbusier, 92000 Nanterre, France",
  48.895,
  2.223,
  "pnime"
 ],
 "pcah": [
  "CICSU · Jussieu",
  "4 place Jussieu, 75005 Paris, France",
  48.8465,
  2.356,
  "ppca"
 ],
 "son": [
  "Fira Gran Via · 2027 By Night",
  "Fira Barcelona Gran Via, L’Hospitalet de Llobregat, Spain",
  41.355,
  2.128,
  "pson"
 ],
 "exp": [
  "WKOÖ · 2027年の学会会場",
  "Hessenplatz 3, 4020 Linz, Austria",
  48.299,
  14.294,
  "expc"
 ],
 "aes": [
  "MPIEA · 2027年会場",
  "Grüneburgweg 14, 60322 Frankfurt am Main, Germany",
  50.121,
  8.673,
  "qco"
 ],
 "mpiea": [
  "MPI for Empirical Aesthetics",
  "Grüneburgweg 14, 60322 Frankfurt am Main, Germany",
  50.121,
  8.673,
  "qco"
 ],
 "lg": [
  "ligeti center",
  "Veritaskai 1, 21079 Hamburg-Harburg, Germany",
  53.464,
  9.985,
  "qlad"
 ],
 "hisai": [
  "津市久居アルスプラザ",
  "三重県津市久居東鷹跡町246番地",
  34.676,
  136.468,
  "qtsa"
 ],
 "miy": [
  "宮古市民文化会館",
  "岩手県宮古市磯鶏沖2-22",
  39.629,
  141.964,
  "qmma"
 ],
 "aiav": [
  "秋吉台国際芸術村",
  "山口県美祢市秋芳町秋吉50番地",
  34.219,
  131.309,
  "qaan"
 ],
 "junt": [
  "順天堂大学 本郷・お茶の水",
  "東京都文京区本郷2丁目1-1 順天堂大学",
  35.703,
  139.762,
  "qj"
 ],
 "aist": [
  "産業技術総合研究所 臨海副都心センター",
  "東京都江東区青海2-4-7 産総研",
  35.62,
  139.778,
  "qaix"
 ],
 "jam": [
  "JAMSTEC 横浜研究所",
  "神奈川県横浜市金沢区昭和町3173番25",
  35.38,
  139.619,
  "qjr"
 ],
 "riken": [
  "理化学研究所 和光地区",
  "埼玉県和光市広沢2-1 理化学研究所",
  35.779,
  139.614,
  "qri"
 ],
 "frlab": [
  "Frankfurt LAB",
  "Schmidtstraße 12, 60326 Frankfurt am Main, Germany",
  50.105,
  8.618,
  "qfm"
 ]
};
