import accessRecords from './visit-access.json'
import type { Locale } from '@/i18n/config'
import { canonicalPlaceId, type Place } from './places'
type Text = Record<Locale, string>
export const visitFields = [
  'access',
  'entrance',
  'hours',
  'admission',
  'booking',
  'accessibility',
] as const
export type VisitField = (typeof visitFields)[number]
export type VisitSource = {
  source: string
  reviewedAt: string
  // Inclusive Japan calendar date; this does not describe continuous opening.
  validThrough?: string
  applicablePeriods?: { from: string; through: string }[]
}
export type Visit = {
  source: string
  infoSource?: string
  reviewedAt: string
  access?: Text
  hours?: Text
  admission?: Text
  accessibility?: Text
  entrance?: Text
  booking?: Text
  fieldSources?: Partial<Record<VisitField, VisitSource>>
  minutes?: number
  approach?: { source: string; label: Text; note: Text }
  notApplicable?: Partial<
    Record<VisitField, VisitSource & { reason: Text }>
  >
}
export const visitDetails: Record<string, Visit> = {
  ...accessRecords,
  gion: {
    ...accessRecords.gion,
    accessibility: {
      en: 'Keihan Gion-Shijo Station’s map shows an elevator at Exit 7. Check street routes and individual Gion buildings separately; this does not verify access across the district.',
      ja: '京阪祇園四条駅の構内図では7番出口にエレベーターが示されています。公道の経路や各建物の利用条件は別途確認してください。祇園全域の移動を確認した情報ではありません。',
      th: 'แผนผังสถานี Keihan Gion-Shijo ระบุลิฟต์ที่ทางออก 7 ตรวจเส้นทางถนนและอาคารแต่ละแห่งในกิออนแยกต่างหาก ข้อมูลนี้ไม่ได้ยืนยันการเข้าถึงทั่วทั้งย่าน',
      "ko": "게이한 기온시조역 안내도에는 7번 출구의 엘리베이터가 표시되어 있습니다. 거리의 이동 경로와 기온의 개별 건물은 따로 확인하세요. 이 정보만으로 기온 전역의 이동 편의를 보장할 수는 없습니다.",
      "zh-CN": "京阪祇园四条站的站内图标有7号出口的电梯。请另行确认街道路线和祇园各建筑的通行条件；此信息并不代表整个街区均可无障碍通行。",
      "vi": "Bản đồ của Ga Keihan Gion-Shijo hiển thị thang máy ở Lối ra số 7. Kiểm tra riêng các tuyến đường và các tòa nhà Gion riêng lẻ; điều này không xác minh điều kiện đi lại trên toàn khu vực.",
      "fr": "Le plan de la station Keihan Gion-Shijo montre un ascenseur à la sortie 7. Vérifiez séparément les itinéraires des rues et les bâtiments individuels de Gion ; cela ne vérifie pas l’accès à travers le district.",
      "es": "El mapa de la estación Keihan Gion-Shijo muestra un ascensor en la salida 7. Verifique las rutas de las calles y los edificios individuales de Gion por separado; esto no verifica el acceso en todo el distrito.",
    },
    fieldSources: {
      ...accessRecords.gion.fieldSources,
      accessibility: {
        source:
          'https://www.keihan.co.jp/traffic/station/assets/pdf/info/station-162.pdf',
        reviewedAt: '2026-10-31',
      },
    },
    notApplicable: {
      hours: {
        reason: {
          en: 'Gion is a district, not a single ticketed venue. Each business, temple and private lane has its own access, hours and reservation rules.',
          ja: '祇園は地域名で、単一の有料施設ではありません。店舗・寺院・私道ごとに利用条件・営業時間・予約規則を確認。',
          th: 'กิออนเป็นย่าน ไม่ใช่สถานที่ซื้อตั๋วแห่งเดียว ตรวจเงื่อนไขเข้า เวลา และการจองของร้าน วัด และซอยส่วนบุคคลแต่ละแห่ง',
          "ko": "기온은 하나의 유료 시설이 아니라 지역 이름입니다. 가게, 사찰, 사유 골목길마다 출입 조건, 운영 시간, 예약 규정이 다릅니다.",
          "zh-CN": "祇园是一个街区，并非统一售票的单一设施。各商户、寺院和私人巷道的通行条件、开放时间及预约规定各不相同。",
          "vi": "Gion là một quận, không phải là một địa điểm bán vé. Mỗi doanh nghiệp, ngôi chùa và làn đường riêng đều có quy tắc ra vào, giờ làm việc và đặt chỗ riêng.",
          "fr": "Gion est un quartier, pas un seul lieu payant. Chaque entreprise, temple et voie privée a ses propres règles d'accès, d'horaires et de réservation.",
          "es": "Gion es un distrito, no un lugar con entrada única. Cada negocio, templo y carril privado tiene sus propias reglas de acceso, horario y reserva.",
        },
        source: 'https://www.japan.travel/en/spot/84/',
        reviewedAt: '2026-11-21',
      },
      admission: {
        reason: {
          en: 'Gion is a district, not a single ticketed venue. Each business, temple and private lane has its own access, hours and reservation rules.',
          ja: '祇園は地域名で、単一の有料施設ではありません。店舗・寺院・私道ごとに利用条件・営業時間・予約規則を確認。',
          th: 'กิออนเป็นย่าน ไม่ใช่สถานที่ซื้อตั๋วแห่งเดียว ตรวจเงื่อนไขเข้า เวลา และการจองของร้าน วัด และซอยส่วนบุคคลแต่ละแห่ง',
          "ko": "기온은 하나의 유료 시설이 아니라 지역 이름입니다. 가게, 사찰, 사유 골목길마다 출입 조건, 운영 시간, 예약 규정이 다릅니다.",
          "zh-CN": "祇园是一个街区，并非统一售票的单一设施。各商户、寺院和私人巷道的通行条件、开放时间及预约规定各不相同。",
          "vi": "Gion là một quận, không phải là một địa điểm bán vé. Mỗi doanh nghiệp, ngôi chùa và làn đường riêng đều có quy tắc ra vào, giờ làm việc và đặt chỗ riêng.",
          "fr": "Gion est un quartier, pas un seul lieu payant. Chaque entreprise, temple et voie privée a ses propres règles d'accès, d'horaires et de réservation.",
          "es": "Gion es un distrito, no un lugar con entrada única. Cada negocio, templo y carril privado tiene sus propias reglas de acceso, horario y reserva.",
        },
        source: 'https://www.japan.travel/en/spot/84/',
        reviewedAt: '2026-11-21',
      },
      booking: {
        reason: {
          en: 'Gion is a district, not a single ticketed venue. Each business, temple and private lane has its own access, hours and reservation rules.',
          ja: '祇園は地域名で、単一の有料施設ではありません。店舗・寺院・私道ごとに利用条件・営業時間・予約規則を確認。',
          th: 'กิออนเป็นย่าน ไม่ใช่สถานที่ซื้อตั๋วแห่งเดียว ตรวจเงื่อนไขเข้า เวลา และการจองของร้าน วัด และซอยส่วนบุคคลแต่ละแห่ง',
          "ko": "기온은 하나의 유료 시설이 아니라 지역 이름입니다. 가게, 사찰, 사유 골목길마다 출입 조건, 운영 시간, 예약 규정이 다릅니다.",
          "zh-CN": "祇园是一个街区，并非统一售票的单一设施。各商户、寺院和私人巷道的通行条件、开放时间及预约规定各不相同。",
          "vi": "Gion là một quận, không phải là một địa điểm bán vé. Mỗi doanh nghiệp, ngôi chùa và làn đường riêng đều có quy tắc ra vào, giờ làm việc và đặt chỗ riêng.",
          "fr": "Gion est un quartier, pas un seul lieu payant. Chaque entreprise, temple et voie privée a ses propres règles d'accès, d'horaires et de réservation.",
          "es": "Gion es un distrito, no un lugar con entrada única. Cada negocio, templo y carril privado tiene sus propias reglas de acceso, horario y reserva.",
        },
        source: 'https://www.japan.travel/en/spot/84/',
        reviewedAt: '2026-11-21',
      },
    },
  },
  sensoji: {
    source: 'https://www.senso-ji.jp/access/',
    reviewedAt: '2026-10-25',
    minutes: 90,
    access: {
      en: "About five minutes from Asakusa stations; Toei Asakusa Line guidance names A4. This does not confirm an elevator exit.",
      ja: "浅草駅から徒歩約5分。都営浅草線はA4出口の案内ですが、エレベーター出口を確認した情報ではありません。",
      th: "เดินประมาณ 5 นาทีจากสถานี Asakusa สาย Toei Asakusa ระบุทางออก A4 ข้อมูลนี้ไม่ได้ยืนยันทางออกที่มีลิฟต์",
      "ko": "아사쿠사역에서 도보 약 5분입니다. 도에이 아사쿠사선 안내에는 A4 출구가 명시되어 있지만, 엘리베이터 출구를 확인한 정보는 아닙니다.",
      "zh-CN": "从浅草站步行约5分钟；都营浅草线指引列出A4出口。此信息并未确认电梯出口。",
      "vi": "Đi bộ khoảng 5 phút từ các ga Asakusa; hướng dẫn tuyến Toei Asakusa nêu lối ra A4. Thông tin này chưa xác nhận lối ra có thang máy.",
      "fr": "À environ cinq minutes des gares d’Asakusa ; les indications de la ligne Toei Asakusa mentionnent A4, sans confirmer une sortie avec ascenseur.",
      "es": "A unos cinco minutos de las estaciones de Asakusa; la guía de la línea Toei Asakusa indica A4, sin confirmar una salida con ascensor.",
    },
    entrance: {
      en: 'Kaminarimon is the main gate; the approach continues from there to the main hall.',
      ja: '雷門は総門で、そこから本堂まで参道が続きます。',
      th: 'Kaminarimon เป็นประตูหลัก และมีทางเดินไปจนถึงวิหารหลัก',
      "ko": "가미나리몬은 정문이며, 이곳에서 본당까지 참배길이 이어집니다.",
      "zh-CN": "雷门是正门，从这里可继续沿参道前往本堂。",
      "vi": "Kaminarimon là cổng chính; con đường tiếp tục từ đó đến sảnh chính.",
      "fr": "Kaminarimon est la porte principale ; l'approche se poursuit de là jusqu'au hall principal.",
      "es": "Kaminarimon es la puerta principal; el acceso continúa desde allí hasta el salón principal.",
    },
    accessibility: {
      en: 'A lift is on the left when facing the main hall. Multipurpose toilets are to the right of Hozomon and behind the main hall. Check the route from the station separately.',
      ja: '本堂に向かって左側にエレベーターがあります。多目的トイレは宝蔵門の右側と本堂裏にあります。駅からの経路は別途確認してください。',
      th: 'มีลิฟต์ทางซ้ายเมื่อหันหน้าเข้าวิหารหลัก ห้องน้ำอเนกประสงค์อยู่ด้านขวาของประตู Hozomon และด้านหลังวิหารหลัก โปรดตรวจเส้นทางจากสถานีแยกต่างหาก',
      "ko": "본당을 바라보면 왼쪽에 엘리베이터가 있습니다. 다목적 화장실은 호조몬 오른쪽, 본당 뒤편에 있습니다. 역에서 출발하는 경로는 별도로 확인하세요.",
      "zh-CN": "面向本堂时，电梯在左侧。宝藏门右侧及本堂后方设有多功能厕所。请另行确认从车站前往的路线。",
      "vi": "Có thang máy ở bên trái khi đối diện với sảnh chính. Nhà vệ sinh đa năng nằm ở bên phải Hozomon và phía sau sảnh chính. Kiểm tra tuyến đường từ nhà ga một cách riêng biệt.",
      "fr": "Un ascenseur se trouve sur la gauche face au hall principal. Les toilettes polyvalentes se trouvent à droite d'Hozomon et derrière le hall principal. Vérifiez l'itinéraire depuis la gare séparément.",
      "es": "Hay un ascensor a la izquierda al situarse de frente al salón principal. Los baños multiuso están a la derecha de Hozomon y detrás del salón principal. Consulta la ruta desde la estación por separado.",
    },
    fieldSources: {
      hours: {
        source: 'https://www.senso-ji.jp/access/',
        reviewedAt: '2026-11-20',
      },
      access: {
        source: 'https://www.senso-ji.jp/access/',
        reviewedAt: '2026-11-16',
      },
      entrance: {
        source: 'https://www.senso-ji.jp/faq/',
        reviewedAt: '2026-10-30',
      },
      accessibility: {
        source: 'https://www.senso-ji.jp/faq/',
        reviewedAt: '2026-10-30',
      },
    },
    hours: {
      en: 'Main hall: 06:00–17:00; opens 06:30 October–March. Other halls may differ.',
      ja: '本堂6:00〜17:00。10〜3月は6:30開堂。他のお堂は別途確認。',
      th: 'วิหารหลัก 06:00–17:00 น. ต.ค.–มี.ค. เปิด 06:30 น. อาคารอื่นอาจต่างกัน',
      "ko": "본당은 06:00~17:00에 운영하며, 10월~3월에는 06:30에 엽니다. 다른 전각의 운영 시간은 다를 수 있습니다.",
      "zh-CN": "本堂06:00–17:00；10月至3月改为06:30开放。其他殿堂的开放时间可能不同。",
      "vi": "Sảnh chính: 06:00–17:00; mở cửa lúc 06:30 Tháng 10 - Tháng 3. Các hội trường khác có thể khác nhau.",
      "fr": "Bâtiment principal : 06:00–17:00 ; ouverture à 06:30 d’octobre à mars. Les horaires des autres bâtiments peuvent différer.",
      "es": "Salón principal: 06:00–17:00; de octubre a marzo abre a las 06:30. Los horarios de otros salones pueden ser distintos.",
    },
  },
  'pref:kyoto:fushimi-inari-taisha': {
    hours: {
      "en": "Kyoto’s official tourism guide lists the shrine grounds as open 24 hours. This does not mean the offices, buildings or services operate around the clock; check current shrine notices.",
      "ja": "京都の公式観光案内では境内は24時間参拝可能とされています。社務所・建物・各種受付が終日利用できる意味ではありません。最新の大社のお知らせを確認してください。",
      "th": "คู่มือท่องเที่ยวทางการของเกียวโตระบุว่าเข้าสักการะในบริเวณศาลเจ้าได้ 24 ชั่วโมง ไม่ได้หมายความว่าสำนักงาน อาคาร หรือบริการต่าง ๆ เปิดตลอดเวลา โปรดตรวจประกาศล่าสุดของศาลเจ้า",
      "ko": "교토 공식 관광 안내는 신사 경내를 24시간 참배할 수 있다고 안내합니다. 사무소, 건물, 서비스가 종일 운영된다는 뜻은 아닙니다. 신사의 최신 공지를 확인하세요.",
      "zh-CN": "京都官方旅游指南列明神社境内可24小时参拜。这不表示办公室、建筑或服务全天开放；请查看神社的最新公告。",
      "vi": "Hướng dẫn du lịch chính thức của Kyoto cho biết có thể tham bái trong khuôn viên đền 24 giờ. Điều này không có nghĩa các văn phòng, tòa nhà hay dịch vụ hoạt động suốt ngày đêm; hãy xem thông báo mới nhất của đền.",
      "fr": "Le guide touristique officiel de Kyoto indique que l’enceinte du sanctuaire est ouverte 24 h/24. Les bureaux, bâtiments et services ne fonctionnent pas pour autant en continu ; consultez les avis récents du sanctuaire.",
      "es": "La guía turística oficial de Kioto indica que el recinto del santuario está abierto las 24 horas. Esto no significa que las oficinas, edificios o servicios funcionen todo el día; consulte los avisos actuales del santuario.",
    },
    admission: {
      "en": "Kyoto’s official tourism guide lists ordinary shrine visits as free. Special openings and services have separate conditions; check the shrine’s current notices.",
      "ja": "京都の公式観光案内では通常の境内参拝は無料とされています。特別公開や各種サービスの条件は別途、最新の大社のお知らせで確認してください。",
      "th": "คู่มือท่องเที่ยวทางการของเกียวโตระบุว่าการสักการะในบริเวณศาลเจ้าตามปกติไม่เสียค่าเข้า การเปิดชมพิเศษและบริการต่าง ๆ มีเงื่อนไขแยก โปรดตรวจประกาศล่าสุดของศาลเจ้า",
      "ko": "교토 공식 관광 안내에 따르면 일반 경내 참배는 무료입니다. 특별 공개와 각종 서비스에는 별도 조건이 있으니 신사의 최신 공지를 확인하세요.",
      "zh-CN": "京都官方旅游指南列明普通境内参拜免费。特别开放和各项服务另有条件；请查看神社的最新公告。",
      "vi": "Hướng dẫn du lịch chính thức của Kyoto cho biết tham bái thông thường trong khuôn viên đền là miễn phí. Các đợt mở cửa đặc biệt và dịch vụ có điều kiện riêng; hãy xem thông báo mới nhất của đền.",
      "fr": "Le guide touristique officiel de Kyoto indique que les visites ordinaires du sanctuaire sont gratuites. Les ouvertures spéciales et les services ont leurs propres conditions ; consultez les avis récents du sanctuaire.",
      "es": "La guía turística oficial de Kioto indica que las visitas ordinarias al recinto del santuario son gratuitas. Las aperturas especiales y los servicios tienen condiciones propias; consulte los avisos actuales del santuario.",
    },
    source: 'https://inari.jp/en/access/',
    reviewedAt: '2026-10-25',
    minutes: 90,
    access: {
      en: 'Beside Inari Station on the JR Nara Line, or a five-minute walk east from Fushimi-inari Station on the Keihan Main Line. These are different stations; check the lower-ground entrance separately from any mountain walk.',
      ja: 'JR奈良線の稲荷駅すぐ、または京阪本線の伏見稲荷駅から東へ徒歩約5分。別々の駅です。ふもとの境内への入口と山道の行程は分けて確認してください。',
      th: 'ติดสถานี Inari สาย JR Nara หรือเดินไปทางตะวันออกประมาณ 5 นาทีจากสถานี Fushimi-inari สาย Keihan Main ทั้งสองเป็นคนละสถานี ตรวจทางเข้าบริเวณศาลเจ้าด้านล่างแยกจากเส้นทางขึ้นภูเขา',
      "ko": "JR 나라선 이나리역 바로 옆에 있으며, 게이한 본선 후시미이나리역에서는 동쪽으로 도보 약 5분입니다. 두 역은 서로 다릅니다. 산기슭 경내의 입구와 산길 탐방 경로를 따로 확인하세요.",
      "zh-CN": "位于JR奈良线稻荷站旁，从京阪本线伏见稻荷站向东步行约5分钟也可到达。这是两个不同的车站。请分别确认山脚下境内的入口和登山步道。",
      "vi": "Ngay cạnh Ga Inari trên Tuyến JR Nara, hoặc đi bộ khoảng 5 phút về phía đông từ Ga Fushimi-inari trên Tuyến chính Keihan. Đây là hai ga khác nhau; hãy kiểm tra riêng lối vào khu đền ở chân núi và đường đi bộ lên núi.",
      "fr": "Juste à côté de la gare d’Inari sur la ligne JR Nara, ou à environ cinq minutes à pied vers l’est depuis Fushimi-inari sur la ligne principale Keihan. Il s’agit de deux gares différentes. Vérifiez séparément l’entrée du sanctuaire au pied de la montagne et les itinéraires de randonnée.",
      "es": "Junto a la estación Inari de la línea JR Nara, o a unos cinco minutos a pie hacia el este desde Fushimi-inari, en la línea principal Keihan. Son estaciones distintas; compruebe por separado la entrada al recinto situado al pie de la montaña y la ruta de senderismo.",
    },
    entrance: {
      en: 'Use the Romon (main gate) on the official map as a landmark for the lower shrine grounds. The path beyond Senbon Torii continues towards Inariyama; station directions do not take you to the summit.',
      ja: 'ふもとの境内へ向かう際は、公式境内図の楼門を目印にしてください。千本鳥居の先には稲荷山へ続く山道があります。駅からの案内は山頂までの案内ではありません。',
      th: 'ใช้ประตู Romon (ประตูหลัก) บนแผนที่ทางการเป็นจุดสังเกตสำหรับบริเวณศาลเจ้าด้านล่าง ทางเลย Senbon Torii จะต่อไปยังภูเขา Inariyama เส้นทางจากสถานีไม่ได้พาไปถึงยอดเขา',
      "ko": "산기슭 신사 경내로 갈 때는 공식 지도에 표시된 로몬(정문)을 기준으로 삼으세요. 센본 도리이 너머의 길은 이나리야마로 이어집니다. 역에서 오는 길 안내는 정상까지의 안내가 아닙니다.",
      "zh-CN": "可用官方地图上的楼门（正门）作为山脚神社境内的地标。千本鸟居之后的道路继续通往稻荷山；从车站前往神社的指引并不是到山顶的路线。",
      "vi": "Sử dụng Romon (cổng chính) trên bản đồ chính thức làm điểm mốc cho khu đền phía dưới. Con đường vượt qua Senbon Torii tiếp tục hướng tới Inariyama; chỉ đường của nhà ga không đưa bạn lên đỉnh.",
      "fr": "Utilisez le Romon (porte principale) sur la carte officielle comme point de repère pour les terrains inférieurs du sanctuaire. Le chemin au-delà de Senbon Torii continue vers Inariyama ; les indications de la gare ne vous amènent pas au sommet.",
      "es": "Utilice el Romon (puerta principal) en el mapa oficial como punto de referencia para los terrenos del santuario inferior. El camino más allá de Senbon Torii continúa hacia Inariyama; Las direcciones de la estación no te llevan a la cima.",
    },
    fieldSources: {
      hours: {
        source: 'https://marutto.kyoto.travel/modelcourse/fushimi-kizuriv-cycling/',
        reviewedAt: '2026-11-24',
      },
      admission: {
        source: 'https://marutto.kyoto.travel/modelcourse/fushimi-kizuriv-cycling/',
        reviewedAt: '2026-11-24',
      },
      access: {
        source: 'https://inari.jp/en/access/',
        reviewedAt: '2026-10-31',
      },
      entrance: {
        source: 'https://inari.jp/en/map/',
        reviewedAt: '2026-10-30',
      },
    },
  },
  'beer-museum': {
    source: 'https://www.sapporobeer.jp/english/brewery/s_museum/',
    reviewedAt: '2026-10-25',
    access: {
      en: 'About ten minutes on foot from exit 4 of Higashi-Kuyakusho-Mae on the Toho subway. This is the Sapporo museum, not the brewery in Eniwa.',
      ja: '地下鉄東豊線東区役所前駅4番出口から徒歩約10分。恵庭の工場とは別施設です。',
      th: 'เดินประมาณ 10 นาทีจากทางออก 4 ของ Higashi-Kuyakusho-Mae สาย Toho ที่นี่คือพิพิธภัณฑ์ในซัปโปโร ไม่ใช่โรงงานใน Eniwa',
      "ko": "지하철 도호선 히가시쿠야쿠쇼마에역 4번 출구에서 도보 약 10분입니다. 에니와의 양조장이 아니라 삿포로에 있는 박물관입니다.",
      "zh-CN": "从地铁东丰线东区役所前站4号出口步行约10分钟。此处为札幌的博物馆，并非位于惠庭的啤酒工厂。",
      "vi": "Khoảng mười phút đi bộ từ lối ra số 4 của Higashi-Kuyakusho-Mae trên tàu điện ngầm Toho. Đây là bảo tàng Sapporo, không phải nhà máy bia ở Eniwa.",
      "fr": "Une dizaine de minutes à pied de la sortie 4 de Higashi-Kuyakusho-Mae du métro Toho. Il s'agit du musée de Sapporo, pas de la brasserie d'Eniwa.",
      "es": "A unos diez minutos a pie desde la salida 4 de Higashi-Kuyakusho-Mae en el metro de Toho. Este es el museo de Sapporo, no la cervecería de Eniwa.",
    },
    minutes: 60,
    hours: {
      en: 'Self-guided exhibition: 11:00–18:00, last entry 17:30. Check the current operating calendar.',
      ja: '自由見学11:00〜18:00、最終入館17:30。営業カレンダーも確認。',
      th: 'ชมนิทรรศการด้วยตนเอง 11:00–18:00 น. เข้าสุดท้าย 17:30 น. ตรวจปฏิทินเปิดบริการด้วย',
      "ko": "자유 관람 전시는 11:00~18:00에 운영하며 마지막 입장은 17:30입니다. 최신 운영 일정을 확인하세요.",
      "zh-CN": "自由参观展区11:00–18:00，最后入场17:30。请查看最新开放日历。",
      "vi": "Triển lãm tự hướng dẫn: 11:00–18:00, vào cửa lần cuối 17:30. Kiểm tra lịch hoạt động hiện tại.",
      "fr": "Exposition libre : de 11h00 à 18h00, dernière entrée à 17h30. Consultez le calendrier opérationnel actuel.",
      "es": "Exposición autoguiada: 11:00-18:00, última entrada 17:30. Consulta el calendario operativo actual.",
    },
    admission: {
      en: 'Current self-guided adult ticket: ¥1,000. Older free-tour leaflets are outdated. Tastings cost extra.',
      ja: '現在の自由見学は大人1,000円。旧「無料見学」の資料とは異なります。試飲は別料金。',
      th: 'ราคาชมเองปัจจุบัน ผู้ใหญ่ 1,000 เยน ใบปลิวเก่าที่บอกเข้าฟรีล้าสมัยแล้ว ชิมเครื่องดื่มคิดเพิ่ม',
      "ko": "자유 관람 성인 입장권은 현재 1,000엔입니다. 무료 관람을 안내하는 옛 전단은 더 이상 유효하지 않습니다. 맥주 시음은 별도 요금입니다.",
      "zh-CN": "目前自由参观的成人门票为1,000日元。旧版免费参观宣传单已过时，品酒需另付费。",
      "vi": "Vé tự tham quan cho người lớn hiện là 1.000 yên. Các tờ rơi cũ ghi tham quan miễn phí đã hết hiệu lực. Hoạt động nếm bia tính phí riêng.",
      "fr": "Billet adulte autoguidé actuel : 1 000 ¥. Les anciens dépliants de visite gratuite sont obsolètes. Les dégustations coûtent en supplément.",
      "es": "Boleto de adulto autoguiado actual: ¥1,000. Los folletos antiguos que indicaban visitas gratuitas están desactualizados. Las degustaciones tienen un costo adicional.",
    },
    booking: {
      en: 'Self-guided visits do not require a reservation; premium tours use separate booking.',
      ja: '自由見学は予約不要。プレミアムツアーは別途予約。',
      th: 'ชมเองไม่ต้องจอง ส่วนทัวร์พรีเมียมมีระบบจองแยก',
      "ko": "자유 관람은 예약이 필요하지 않습니다. 프리미엄 투어는 별도로 예약해야 합니다.",
      "zh-CN": "自由参观无需预约；高级导览（Premium Tour）需另外预订。",
      "vi": "Tham quan tự do không cần đặt trước; tour cao cấp có hệ thống đặt chỗ riêng.",
      "fr": "Les visites libres ne nécessitent pas de réservation ; Les circuits premium utilisent une réservation séparée.",
      "es": "Las visitas autoguiadas no requieren reserva; Los tours premium utilizan reservas por separado.",
    },
    fieldSources: {
      hours: {
        source: 'https://www.sapporobeer.jp/english/brewery/s_museum/',
        reviewedAt: '2026-11-20',
      },
      admission: {
        source: 'https://www.sapporobeer.jp/english/brewery/s_museum/',
        reviewedAt: '2026-11-20',
      },
      booking: {
        source: 'https://www.sapporobeer.jp/english/brewery/s_museum/',
        reviewedAt: '2026-11-20',
      },
      access: {
        source: 'https://www.sapporobeer.jp/english/brewery/s_museum/',
        reviewedAt: '2026-10-25',
      },
    },
  },
  'pref:hyogo:himeji-castle': {
    source: 'https://www.himejicastle.jp/en/',
    reviewedAt: '2026-10-25',
    minutes: 150,
    access: {
      en: 'Walk about 20 minutes from JR or Sanyo Himeji. Buses leave the station north exit for Otemon-mae.',
      ja: 'JR・山陽姫路駅から徒歩約20分。駅北口から大手門前へバスもあります。',
      th: 'เดินประมาณ 20 นาทีจาก JR หรือ Sanyo Himeji มีรถบัสจากทางออกเหนือไป Otemon-mae',
      "ko": "JR이나 산요히메지에서 도보로 약 20분. 버스는 역 북쪽 출구에서 오테몬마에(Otemon-mae) 방향으로 출발합니다.",
      "zh-CN": "从JR或山阳姬路步行约20分钟。巴士从车站北口出发前往大手门前。",
      "vi": "Đi bộ khoảng 20 phút từ JR hoặc Sanyo Himeji. Xe buýt rời ga theo lối ra phía bắc để đến Otemon-mae.",
      "fr": "Marchez environ 20 minutes depuis JR ou Sanyo Himeji. Les bus quittent la gare par la sortie nord en direction d'Otemon-mae.",
      "es": "Camine unos 20 minutos desde JR o Sanyo Himeji. Los autobuses salen de la estación por la salida norte hacia Otemon-mae.",
    },
    hours: {
      en: '09:00–17:00, entry until 16:00. Scheduled closure December 29–30; check weather-related route changes.',
      ja: '9:00〜17:00、入城16:00まで。12月29・30日休城予定。天候による経路変更を確認。',
      th: '09:00–17:00 น. เข้าถึง 16:00 น. กำหนดปิด 29–30 ธ.ค. ตรวจการเปลี่ยนเส้นทางจากสภาพอากาศ',
      "ko": "09:00~17:00, 입장은 16:00까지. 12월 29~30일 휴무 예정; 날씨 관련 경로 변경을 확인하세요.",
      "zh-CN": "09:00–17:00，入场截止至16:00。预定关闭时间为 12 月 29 日至 30 日；检查与天气相关的路线变化。",
      "vi": "09:00–17:00, vào cửa đến 16:00. Dự kiến đóng cửa từ 29–30 tháng 12; kiểm tra các thay đổi tuyến đường liên quan đến thời tiết.",
      "fr": "09h00-17h00, entrée jusqu'à 16h00. Fermeture prévue les 29 et 30 décembre ; vérifier les changements d'itinéraire liés à la météo.",
      "es": "09:00–17:00, entrada hasta las 16:00. Cierre programado del 29 al 30 de diciembre; verifique los cambios de ruta relacionados con el clima.",
    },
    admission: {
      en: 'Visitors aged 18+: ¥2,500; castle + Kokoen ¥2,600. Under 18 free, including through the first March 31 after turning 18. Himeji residents have separate rates.',
      ja: '18歳以上2,500円、好古園共通券2,600円。18歳未満（18歳到達後最初の3月31日までを含む）は無料。姫路市民は別料金。',
      th: 'ผู้มาเยือนอายุ 18 ปีขึ้นไป 2,500 เยน รวมสวน Kokoen 2,600 เยน อายุต่ำกว่า 18 ปีฟรี รวมถึงวันที่ 31 มี.ค. ครั้งแรกหลังอายุครบ 18 ปี ชาวเมืองฮิเมจิใช้อัตราแยก',
      "ko": "18세 이상 방문객은 2,500엔이며, 성과 고코엔 통합권은 2,600엔입니다. 18세 미만과 18세가 된 뒤 처음 맞는 3월 31일까지의 방문객은 무료입니다. 히메지 주민에게는 별도 요금이 적용됩니다.",
      "zh-CN": "18岁及以上游客：2,500日元；城堡与好古园联票2,600日元。未满18岁免费，免费期限延续至年满18岁后的首个3月31日。姬路市居民另有票价。",
      "vi": "Du khách từ 18 tuổi trở lên: 2.500 Yên; lâu đài + Kokoen 2.600 yên. Dưới 18 tuổi miễn phí, kể cả đến hết ngày 31 tháng 3 đầu tiên sau khi đủ 18 tuổi. Cư dân Himeji có mức giá riêng.",
      "fr": "Visiteurs âgés de 18 ans et plus : 2 500 ¥ ; château + Kokoen 2 600 ¥. Gratuit pour les moins de 18 ans, y compris jusqu'au 31 mars après l'âge de 18 ans. Les résidents de Himeji ont des tarifs différents.",
      "es": "Visitantes de 18 años o más: 2.500 ¥; castillo y Kokoen: 2.600 ¥. La entrada es gratuita para menores de 18 años, con validez hasta el primer 31 de marzo después de cumplir los 18. Los residentes de Himeji tienen tarifas propias.",
    },
    accessibility: {
      en: 'Steep stairs and slopes; no lifts in the keep. Wheelchairs cannot enter the keep buildings.',
      ja: '急な階段・坂があり、天守にエレベーターはありません。天守などの建物内は車いす不可。',
      th: 'มีบันไดและทางลาดชัน หอปราสาทไม่มีลิฟต์และรถเข็นเข้าอาคารหอปราสาทไม่ได้',
      "ko": "가파른 계단과 경사면; 성채에는 엘리베이터가 없습니다. 휠체어는 천수각 건물에 들어갈 수 없습니다.",
      "zh-CN": "有陡峭台阶和斜坡，天守阁内无电梯。轮椅无法进入天守建筑。",
      "vi": "Có cầu thang và lối dốc cao; tháp chính không có thang máy. Xe lăn không thể vào các tòa nhà của tháp chính.",
      "fr": "Escaliers et pentes raides ; pas d'ascenseur dans le donjon. Les fauteuils roulants ne peuvent pas entrer dans les bâtiments du donjon.",
      "es": "Escaleras empinadas y pendientes; No hay ascensores en la torre del homenaje. Las sillas de ruedas no pueden acceder a los edificios del homenaje.",
    },
    fieldSources: {
      hours: {
        source: 'https://www.himejicastle.jp/en/',
        reviewedAt: '2026-11-20',
      },
      admission: {
        source: 'https://www.himejicastle.jp/en/',
        reviewedAt: '2026-11-24',
      },
    },
  },
  'pref:nara:todaiji-temple': {
    source: 'https://www.todaiji.or.jp/en/information/haikan/',
    reviewedAt: '2026-10-25',
    minutes: 120,
    hours: {
      en: 'Great Buddha Hall: April–October 07:30–17:30; November–March 08:00–17:00. Other halls differ.',
      ja: '大仏殿は4〜10月7:30〜17:30、11〜3月8:00〜17:00。他のお堂は別時間。',
      th: 'วิหารพระใหญ่ เม.ย.–ต.ค. 07:30–17:30 น. พ.ย.–มี.ค. 08:00–17:00 น. อาคารอื่นเวลาต่างกัน',
      "ko": "대불전: 4월~10월 07:30~17:30, 11월~3월 08:00~17:00. 다른 홀은 다릅니다.",
      "zh-CN": "大佛殿：4月至10月07:30–17:30；11月至3月08:00–17:00。其他殿堂的开放时间不同。",
      "vi": "Đại Phật Điện: Tháng 4–Tháng 10 07:30–17:30; Tháng 11–Tháng 3 08:00–17:00. Các hội trường khác thì khác.",
      "fr": "Grande salle du Bouddha : avril-octobre, de 7 h 30 à 17 h 30 ; De novembre à mars, de 8h00 à 17h00. Les autres salles diffèrent.",
      "es": "Gran Salón del Buda: abril-octubre de 07:30 a 17:30; Noviembre-marzo 08:00-17:00. Otras salas difieren.",
    },
    admission: {
      en: 'Great Buddha Hall adult admission: ¥800; joint museum ticket ¥1,200.',
      ja: '大仏殿の大人拝観料800円。ミュージアムとの共通券1,200円。',
      th: 'วิหารพระใหญ่ ผู้ใหญ่ 800 เยน ตั๋วรวมพิพิธภัณฑ์ 1,200 เยน',
      "ko": "대불전 성인 입장료는 800엔이며, 박물관 통합 입장권은 1,200엔입니다.",
      "zh-CN": "大佛殿成人门票800日元；与博物馆的联票为1,200日元。",
      "vi": "Đại Phật Điện vào cổng người lớn: ¥800; vé bảo tàng chung 1.200 yên.",
      "fr": "Entrée adulte à la salle du Grand Bouddha : 800 ¥ ; billet combiné avec le musée : 1 200 ¥.",
      "es": "Entrada para adultos al Gran Salón del Buda: ¥800; entrada conjunta al museo ¥ 1.200.",
    },
    access: {
      en: 'About 20 minutes on foot from Kintetsu Nara. The temple also publishes bus stop guidance.',
      ja: '近鉄奈良駅から徒歩約20分。公式サイトにバス停の案内もあります。',
      th: 'เดินประมาณ 20 นาทีจาก Kintetsu Nara เว็บไซต์วัดมีข้อมูลป้ายรถบัสด้วย',
      "ko": "긴테쓰 나라에서 도보로 약 20분. 사찰에서는 버스 정류장 안내도 발행합니다.",
      "zh-CN": "从近铁奈良步行约20分钟。寺庙还发布了公交车站指南。",
      "vi": "Khoảng 20 phút đi bộ từ Kintetsu Nara. Ngôi chùa cũng xuất bản hướng dẫn dừng xe buýt.",
      "fr": "A environ 20 minutes à pied de Kintetsu Nara. Le temple publie également des conseils sur les arrêts de bus.",
      "es": "A unos 20 minutos a pie desde Kintetsu Nara. El templo también publica instrucciones sobre paradas de autobús.",
    },
    fieldSources: {
      hours: {
        source: 'https://www.todaiji.or.jp/en/information/haikan/',
        reviewedAt: '2026-11-20',
      },
      admission: {
        source: 'https://www.todaiji.or.jp/en/information/haikan/',
        reviewedAt: '2026-11-20',
      },
      access: {
        source: 'https://www.todaiji.or.jp/en/access/',
        reviewedAt: '2026-10-25',
      },
    },
  },
  'pref:aomori:nebuta-museum-wa-rasse': {
    source: 'https://www.nebuta.jp/warasse/foreign/english.html',
    reviewedAt: '2026-10-25',
    fieldSources: {
      hours: {
        source: 'https://www.nebuta.jp/warasse/foreign/english.html',
        reviewedAt: '2026-11-20',
      },
      admission: {
        source: 'https://www.nebuta.jp/warasse/foreign/english.html',
        reviewedAt: '2026-11-20',
      },
      booking: {
        source: 'https://www.nebuta.jp/warasse/foreign/english.html',
        reviewedAt: '2026-11-20',
      },
    },
    minutes: 90,
    access: {
      en: 'About one minute on foot from Aomori Station.',
      ja: '青森駅から徒歩約1分。',
      th: 'เดินประมาณ 1 นาทีจากสถานี Aomori',
      "ko": "아오모리역에서 도보 약 1분.",
      "zh-CN": "从青森站步行约1分钟。",
      "vi": "Khoảng một phút đi bộ từ ga Aomori.",
      "fr": "À environ une minute à pied de la gare d'Aomori.",
      "es": "Aproximadamente a un minuto a pie desde la estación de Aomori.",
    },
    hours: {
      en: 'May–August 09:00–19:00; September–April 09:00–18:00. Closed August 9–10 and December 31–January 1.',
      ja: '5〜8月9:00〜19:00、9〜4月9:00〜18:00。8月9・10日、12月31日・1月1日休館。',
      th: 'พ.ค.–ส.ค. 09:00–19:00 น. ก.ย.–เม.ย. 09:00–18:00 น. ปิด 9–10 ส.ค. และ 31 ธ.ค.–1 ม.ค.',
      "ko": "5월~8월 09:00~19:00; 9월~4월 09:00~18:00. 8월 9~10일, 12월 31일~1월 1일은 휴무입니다.",
      "zh-CN": "5 月至 8 月 09:00–19:00； 9 月至 4 月 09:00–18:00。 8 月 9 日至 10 日以及 12 月 31 日至 1 月 1 日关闭。",
      "vi": "Tháng 5–tháng 8 09:00–19:00; Tháng 9–Tháng 4 09:00–18:00. Đóng cửa từ ngày 9 đến ngày 10 tháng 8 và ngày 31 tháng 12 đến ngày 1 tháng 1.",
      "fr": "mai-août de 9h00 à 19h00 ; De septembre à avril, de 9h00 à 18h00. Fermé du 9 au 10 août et du 31 décembre au 1er janvier.",
      "es": "Mayo-agosto 09:00-19:00; Septiembre-abril 09:00-18:00. Cerrado del 9 al 10 de agosto y del 31 de diciembre al 1 de enero.",
    },
    admission: {
      en: 'Adult admission: ¥620 at review.',
      ja: '確認時の大人入館料620円。',
      th: 'ราคาที่ตรวจ ผู้ใหญ่ 620 เยน',
      "ko": "성인 입장료: 정보 확인 당시 620엔.",
      "zh-CN": "成人门票：信息核查时 620 日元。",
      "vi": "Vé người lớn: ¥620 tại thời điểm kiểm tra thông tin.",
      "fr": "Entrée adulte : 620 ¥ au moment de la vérification.",
      "es": "Entrada para adultos: ¥620 en la fecha de comprobación.",
    },
    booking: {
      en: 'Buy admission at the ticket machine on the day; the museum does not offer advance tickets.',
      ja: '前売券はなく、当日券売機で購入。',
      th: 'ซื้อตั๋วจากเครื่องในวันเข้าชม ไม่มีตั๋วล่วงหน้า',
      "ko": "당일 매표기에서 입장권을 구매하세요. 박물관에서는 예매권을 제공하지 않습니다.",
      "zh-CN": "当天在售票机购买门票；博物馆不提供预售票。",
      "vi": "Mua vé vào cửa tại máy bán vé trong ngày; bảo tàng không cung cấp vé trước.",
      "fr": "Achetez votre entrée au distributeur de billets le jour même ; le musée ne propose pas de billets à l'avance.",
      "es": "Comprar la entrada en la máquina expendedora de billetes del día; El museo no ofrece entradas anticipadas.",
    },
  },
  'pref:ishikawa:kenrokuen': {
    source: 'https://shiro-niwa.pref.ishikawa.lg.jp/kenrokuen-garden/info.html',
    reviewedAt: '2026-10-25',
    access: {
      en: 'From Kanazawa Station, use the Kenrokuen-shita bus stop for Katsurazaka Gate, or Hirosaka for Mayumizaka Gate. Choose your entrance before boarding.',
      ja: '金沢駅から桂坂口へは兼六園下、真弓坂口へは広坂でバスを下車。利用する門を決めて乗車。',
      th: 'จากสถานี Kanazawa ลงบัส Kenrokuen-shita เพื่อเข้าประตู Katsurazaka หรือ Hirosaka เพื่อเข้าประตู Mayumizaka เลือกประตูก่อนขึ้นรถ',
      "ko": "가나자와역에서 가쓰라자카 게이트로 가려면 겐로쿠엔시타 버스 정류장을 이용하고, 마유미자카 게이트로 가려면 히로사카 버스 정류장을 이용하세요. 탑승 전 입구를 선택하세요.",
      "zh-CN": "从金泽站出发，前往桂坂门可在兼六园下巴士站下车，前往真弓坂门可在广坂站下车。请在上车前选好入口。",
      "vi": "Từ Ga Kanazawa, hãy sử dụng trạm xe buýt Kenrokuen-shita để đến Cổng Katsurazaka hoặc Hirosaka để đến Cổng Mayumizaka. Chọn lối vào của bạn trước khi lên xe.",
      "fr": "Depuis la gare de Kanazawa, utilisez l'arrêt de bus Kenrokuen-shita pour la porte Katsurazaka ou Hirosaka pour la porte Mayumizaka. Choisissez votre entrée avant d'embarquer.",
      "es": "Desde la estación de Kanazawa, utilice la parada de autobús Kenrokuen-shita hacia la puerta Katsurazaka o Hirosaka hacia la puerta Mayumizaka. Elige tu entrada antes de embarcar.",
    },
    minutes: 90,
    hours: {
      en: 'March 1–October 15: 07:00–18:00; October 16–February: 08:00–17:00. Last entry 30 minutes before closing.',
      ja: '3月1日〜10月15日7:00〜18:00、10月16日〜2月末8:00〜17:00。入園は閉園30分前まで。',
      th: '1 มี.ค.–15 ต.ค. 07:00–18:00 น. 16 ต.ค.–สิ้น ก.พ. 08:00–17:00 น. เข้าสุดท้ายก่อนปิด 30 นาที',
      "ko": "3월 1일~10월 15일: 07:00~18:00; 10월 16일~2월: 08:00~17:00. 마지막 입장은 폐장 30분 전입니다.",
      "zh-CN": "3月1日-10月15日：07:00-18:00； 10 月 16 日至 2 月：08:00–17:00。最后入场时间为关门前 30 分钟。",
      "vi": "Ngày 1 tháng 3 – ngày 15 tháng 10: 07:00–18:00; Ngày 16 tháng 10 – tháng 2: 08:00–17:00. Lần vào cuối cùng là 30 phút trước khi đóng cửa.",
      "fr": "Du 1er mars au 15 octobre : de 7h00 à 18h00 ; Du 16 octobre à fin février : de 8h00 à 17h00. Dernière entrée 30 minutes avant la fermeture.",
      "es": "Del 1 de marzo al 15 de octubre: de 07:00 a 18:00 horas; 16 de octubre a febrero: de 08:00 a 17:00 horas. Última entrada 30 minutos antes del cierre.",
    },
    admission: {
      en: 'Ages 18+: ¥320; ages 6–17: ¥100. Visitors aged 65+ can request free entry with proof of age; bring a passport.',
      ja: '18歳以上320円、6〜17歳100円。65歳以上は年齢確認で無料。旅行者はパスポートを持参。',
      th: 'อายุ 18 ปีขึ้นไป 320 เยน อายุ 6–17 ปี 100 เยน อายุ 65 ปีขึ้นไปขอเข้าฟรีโดยแสดงหลักฐานอายุ เช่น พาสปอร์ต',
      "ko": "18세 이상: 320엔; 6~17세: 100엔. 65세 이상의 방문객은 연령 증명을 통해 무료 입장을 요청할 수 있습니다. 여권을 지참하세요.",
      "zh-CN": "18岁及以上：320日元； 6-17 岁：100 日元。 65岁及以上游客可凭年龄证明免费入场；带上护照。",
      "vi": "Từ 18 tuổi trở lên: ¥320; 6–17 tuổi: ¥100. Du khách từ 65 tuổi trở lên có thể yêu cầu vào cửa miễn phí nếu có bằng chứng về tuổi; mang theo hộ chiếu.",
      "fr": "18 ans et plus : 320 ¥ ; 6 à 17 ans : 100 ¥. Les visiteurs âgés de 65 ans et plus peuvent demander une entrée gratuite sur présentation d’une preuve d’âge ; apporter un passeport.",
      "es": "De 18 años en adelante: 320 ¥; de 6 a 17 años: 100 ¥. Las personas de 65 años o más pueden solicitar entrada gratuita con un documento que acredite la edad; lleve el pasaporte.",
    },
    accessibility: {
      en: 'Wheelchairs are available at listed gates. The garden has slopes and gravel; use the official recommended accessible route.',
      ja: '各料金所に貸出車いすあり。坂道・砂利道があるため公式の推奨コースを確認。',
      th: 'มีรถเข็นให้ยืมตามประตูที่ระบุ สวนมีทางลาดและกรวด ตรวจเส้นทางที่เว็บไซต์แนะนำ',
      "ko": "휠체어는 나열된 게이트에서 이용 가능합니다. 정원에는 경사면과 자갈이 있습니다. 공식적으로 권장하는 접근 가능한 경로를 이용하세요.",
      "zh-CN": "官方列出的出入口可提供轮椅。花园有斜坡和砾石；使用官方推荐的无障碍路线。",
      "vi": "Xe lăn có sẵn tại các cổng được liệt kê. Vườn có độ dốc và sỏi; sử dụng tuyến đường dành cho người hạn chế vận động chính thức được đề xuất.",
      "fr": "Des fauteuils roulants sont disponibles aux portes répertoriées. Le jardin a des pentes et du gravier ; utilisez l’itinéraire accessible officiel recommandé.",
      "es": "Hay sillas de ruedas disponibles en las puertas indicadas. El jardín tiene desniveles y gravilla; Utilice la ruta accesible oficial recomendada.",
    },
    fieldSources: {
      hours: {
        source: 'https://shiro-niwa.pref.ishikawa.lg.jp/kenrokuen-garden/info.html',
        reviewedAt: '2026-11-20',
      },
      access: {
        source: 'https://shiro-niwa.pref.ishikawa.lg.jp/access.html',
        reviewedAt: '2026-10-25',
      },
      admission: {
        source:
          'https://shiro-niwa.pref.ishikawa.lg.jp/kenrokuen-garden/e/info.html',
        reviewedAt: '2026-11-24',
      },
      entrance: {
        source:
          'https://shiro-niwa.pref.ishikawa.lg.jp/kenrokuen-garden/e/info.html',
        reviewedAt: '2026-10-27',
      },
    },
    entrance: {
      en: 'Early free entry uses Renchi-mon and Zuishinzaka only. Leave 15 minutes before paid opening hours; daytime gate choices differ.',
      ja: '早朝無料入園は蓮池門・随身坂口のみ。有料開園の15分前までに退園。日中の入口とは異なります。',
      th: 'เข้าฟรีช่วงเช้ามืดได้เฉพาะ Renchi-mon และ Zuishinzaka ต้องออกก่อนเวลาเปิดเก็บค่าเข้า 15 นาที ประตูช่วงกลางวันต่างกัน',
      "ko": "이른 아침 무료 입장은 렌치몬과 즈이신자카만 이용할 수 있습니다. 유료 관람 시작 15분 전까지 나와야 합니다. 주간에 이용 가능한 입구는 다릅니다.",
      "zh-CN": "清晨免费入园仅限使用莲池门和随身坂入口。须在收费开放时段开始前15分钟离园；白天可用的入口不同。",
      "vi": "Vào cửa miễn phí vào sáng sớm chỉ qua Renchi-mon và Zuishinzaka. Phải rời vườn trước giờ mở cửa có thu phí 15 phút; các cổng sử dụng ban ngày khác nhau.",
      "fr": "L'entrée gratuite anticipée utilise uniquement Renchi-mon et Zuishinzaka. Partir 15 minutes avant les heures d’ouverture payantes ; les choix de portes de jour diffèrent.",
      "es": "La entrada gratuita anticipada solo utiliza Renchi-mon y Zuishinzaka. Salir 15 minutos antes del horario de apertura pagado; Las opciones de puertas durante el día difieren.",
    },
  },
  'pref:nagano:matsumoto-castle': {
    source: 'https://www.matsumoto-castle.jp/eng/info',
    reviewedAt: '2026-10-25',
    access: {
      en: 'Walk about 20 minutes from JR Matsumoto Station. Use the south-side Kuromon entrance; the red bridge is not an entrance.',
      ja: 'JR松本駅から徒歩約20分。南側の黒門から入場。赤い橋は入口ではありません。',
      th: 'เดินประมาณ 20 นาทีจาก JR Matsumoto เข้าประตู Kuromon ด้านใต้ สะพานแดงไม่ใช่ทางเข้า',
      "ko": "JR 마츠모토역에서 도보로 약 20분. 남쪽 구로몬 입구를 이용하세요. 빨간 다리는 입구가 아닙니다.",
      "zh-CN": "从JR松本站步行约20分钟。使用南侧黑门入口；红桥不是入口。",
      "vi": "Đi bộ khoảng 20 phút từ Ga JR Matsumoto. Sử dụng lối vào Kuromon phía nam; cây cầu đỏ không phải là lối vào.",
      "fr": "Marchez environ 20 minutes depuis la gare JR Matsumoto. Utilisez l’entrée Kuromon du côté sud ; le pont rouge n'est pas une entrée.",
      "es": "Camine unos 20 minutos desde la estación JR Matsumoto. Utilice la entrada de Kuromon del lado sur; El puente rojo no es una entrada.",
    },
    minutes: 90,
    hours: {
      en: 'Usually 08:30–17:00, last entry 16:30. Closed December 29–31; holiday extensions vary.',
      ja: '通常8:30〜17:00、最終入場16:30。12月29〜31日休場。延長日は別途確認。',
      th: 'ปกติ 08:30–17:00 น. เข้าสุดท้าย 16:30 น. ปิด 29–31 ธ.ค. วันขยายเวลาต้องตรวจเพิ่ม',
      "ko": "보통 08:30~17:00, 마지막 입장은 16:30입니다. 12월 29~31일 휴무; 휴일 연장 운영 시간은 달라질 수 있습니다.",
      "zh-CN": "通常08:30–17:00，最后入场16:30。12月29日至31日闭馆；节假日延长开放时间的安排可能不同。",
      "vi": "Thường là 08:30–17:00, lượt vào cuối cùng là 16:30. Đóng cửa từ ngày 29 đến ngày 31 tháng 12; giờ mở cửa kéo dài vào ngày lễ có thể khác nhau.",
      "fr": "Généralement de 8h30 à 17h00, dernière entrée à 16h30. Fermé du 29 au 31 décembre ; les prolongations des horaires pendant les vacances varient.",
      "es": "Generalmente de 08:30 a 17:00, última entrada a las 16:30. Cerrado del 29 al 31 de diciembre; las extensiones de vacaciones varían.",
    },
    admission: {
      en: 'Adults: timed e-ticket ¥1,200 / paper ticket ¥1,300. Ages 6–15: ¥400; ages 5 and under free.',
      ja: '大人：日時指定電子券1,200円／紙券1,300円。6〜15歳400円、5歳以下無料。',
      th: 'ผู้ใหญ่: ตั๋วออนไลน์ระบุเวลา 1,200 เยน / ตั๋วกระดาษ 1,300 เยน อายุ 6–15 ปี 400 เยน อายุไม่เกิน 5 ปีฟรี',
      "ko": "성인: 시간 지정 전자 티켓 1,200엔 / 종이 티켓 1,300엔. 6~15세: 400엔; 5세 이하 무료.",
      "zh-CN": "成人：定时电子票 1,200 日元/纸质票 1,300 日元。 6-15岁：400日元； 5 岁及以下免费。",
      "vi": "Người lớn: vé điện tử theo khung giờ ¥1.200 / vé giấy ¥1.300. Độ tuổi 6–15: ¥400; từ 5 tuổi trở xuống miễn phí.",
      "fr": "Adultes : billet électronique à créneau horaire 1 200 ¥ / billet papier 1 300 ¥. 6 à 15 ans : 400 ¥ ; 5 ans et moins gratuit.",
      "es": "Adultos: entrada electrónica con franja horaria 1.200 ¥ / entrada en papel 1.300 ¥. De 6 a 15 años: 400 ¥; hasta los 5 años, gratis.",
    },
    booking: {
      en: 'Choose a time for online tickets. Read the no-cancellation terms before payment.',
      ja: '電子券は日時を指定。購入前に取消不可の条件を確認。',
      th: 'ตั๋วออนไลน์ต้องเลือกเวลา อ่านเงื่อนไขยกเลิกไม่ได้ก่อนจ่าย',
      "ko": "온라인 티켓 시간을 선택하세요. 결제 전 취소 불가 조건을 읽어보세요.",
      "zh-CN": "在线购票时须选择入场时间，付款前请阅读不可取消条款。",
      "vi": "Chọn thời gian đặt vé trực tuyến. Đọc các điều khoản không hủy trước khi thanh toán.",
      "fr": "Choisissez une heure pour les billets en ligne. Lisez les conditions de non-annulation avant le paiement.",
      "es": "Elija un horario para las entradas en línea. Lea las condiciones de no cancelación antes del pago.",
    },
    entrance: {
      en: 'Use Kuromon Gate on the south side. The red bridge is not an entrance.',
      ja: '入口は南側の黒門。赤い橋からは入れません。',
      th: 'เข้าทางประตู Kuromon ด้านใต้ สะพานแดงไม่ใช่ทางเข้า',
      "ko": "남쪽의 쿠로몬 게이트를 이용하세요. 빨간 다리는 입구가 아닙니다.",
      "zh-CN": "使用南侧的黑门。红桥不是入口。",
      "vi": "Sử dụng Cổng Kuromon ở phía nam. Cây cầu đỏ không phải là lối vào.",
      "fr": "Utilisez la porte Kuromon du côté sud. Le pont rouge n'est pas une entrée.",
      "es": "Usa la Puerta Kuromon en el lado sur. El puente rojo no es una entrada.",
    },
    fieldSources: {
      hours: {
        source: 'https://www.matsumoto-castle.jp/eng/info',
        reviewedAt: '2026-11-20',
      },
      booking: {
        source: 'https://www.matsumoto-castle.jp/eng/info',
        reviewedAt: '2026-11-20',
      },
      access: {
        source: 'https://www.matsumoto-castle.jp/access',
        reviewedAt: '2026-10-25',
      },
      entrance: {
        source: 'https://www.matsumoto-castle.jp/eng/faq',
        reviewedAt: '2026-10-25',
      },
      admission: {
        source: 'https://www.matsumoto-castle.jp/eng/info',
        reviewedAt: '2026-11-24',
      },
      accessibility: {
        source: 'https://www.matsumoto-castle.jp/eng/faq',
        reviewedAt: '2026-10-27',
      },
    },
    accessibility: {
      en: 'No wheelchair entry or lift in the keep. Borrow wheelchairs at Kuromon; limited stock, no reservations. Accessible toilets: one inside the paid grounds, two in the park; none in the keep.',
      ja: '天守は車いす入場不可・エレベーターなし。黒門の貸出車いすは台数限定・予約不可。多目的トイレは有料区域1か所、公園2か所。天守内にはありません。',
      th: 'รถเข็นเข้าหอปราสาทไม่ได้และไม่มีลิฟต์ ยืมรถเข็นที่ Kuromon มีจำกัดและจองไม่ได้ ห้องน้ำผู้พิการ: ในเขตเสียค่าเข้า 1 แห่ง ในสวน 2 แห่ง ไม่มีในหอปราสาท',
      "ko": "천수각에는 휠체어로 입장할 수 없으며 엘리베이터도 없습니다. 구로몬에서 휠체어를 빌릴 수 있으나 수량이 한정되어 있고 예약은 받지 않습니다. 장애인용 화장실은 유료 경내에 1곳, 공원에 2곳 있으며 천수각 안에는 없습니다.",
      "zh-CN": "天守阁不允许轮椅进入，内部也没有电梯。黑门可借用轮椅，数量有限且不接受预约。无障碍厕所：收费区域内1处、公园内2处；天守阁内没有。",
      "vi": "Tháp chính không cho xe lăn vào và không có thang máy. Có thể mượn xe lăn tại Kuromon; số lượng có hạn, không nhận đặt trước. Có 1 nhà vệ sinh phù hợp cho người khuyết tật trong khu thu phí và 2 trong công viên; tháp chính không có.",
      "fr": "Pas d'accès aux fauteuils roulants ni d'ascenseur dans le donjon. Emprunter des fauteuils roulants chez Kuromon ; stock limité, pas de réservation. Toilettes accessibles : une à l'intérieur du terrain payant, deux dans le parc ; aucun dans le donjon.",
      "es": "No hay entrada para sillas de ruedas ni ascensor en la torre del homenaje. Pedir prestadas sillas de ruedas a Kuromon; Stock limitado, sin reservas. Baños accesibles: uno dentro del recinto de pago, dos en el parque; ninguno en la torre del homenaje.",
    },
  },
  'pref:fukui:fukui-prefectural-dinosaur-museum': {
    source: 'https://www.dinosaur.pref.fukui.jp/en/info.html',
    reviewedAt: '2026-10-25',
    fieldSources: {
      hours: {
        source: 'https://www.dinosaur.pref.fukui.jp/en/info.html',
        reviewedAt: '2026-11-20',
      },
      admission: {
        source: 'https://www.dinosaur.pref.fukui.jp/en/info.html',
        reviewedAt: '2026-11-20',
      },
    },
    minutes: 180,
    access: {
      en: 'From Fukui, take Echizen Railway to Katsuyama, then a community bus or taxi. Check the last return connection.',
      ja: '福井からえちぜん鉄道で勝山へ。そこからコミュニティバスかタクシー。帰りの接続も確認。',
      th: 'จาก Fukui นั่ง Echizen Railway ไป Katsuyama แล้วต่อรถบัสชุมชนหรือแท็กซี่ ตรวจรถต่อเที่ยวกลับด้วย',
      "ko": "후쿠이에서 에치젠철도를 타고 가쓰야마까지 간 후 커뮤니티 버스나 택시를 타세요. 마지막 귀환 교통편을 확인하십시오.",
      "zh-CN": "从福井乘越前铁道至胜山，再换乘社区巴士或出租车。请确认末班返程交通及换乘。",
      "vi": "Từ Fukui, đi Đường sắt Echizen đến Katsuyama, sau đó đi xe buýt cộng đồng hoặc taxi. Kiểm tra kết nối trở lại cuối cùng.",
      "fr": "Depuis Fukui, prenez le chemin de fer Echizen jusqu'à Katsuyama, puis un bus communautaire ou un taxi. Vérifiez la dernière connexion de retour.",
      "es": "Desde Fukui, tome el ferrocarril Echizen hasta Katsuyama y luego un autobús comunitario o un taxi. Verifique la última conexión de retorno.",
    },
    hours: {
      en: 'Usually 09:00–17:00, last entry 16:30. Closed second/fourth Wednesdays outside summer holidays and over New Year.',
      ja: '通常9:00〜17:00、入館16:30まで。夏休み以外の第2・4水曜と年末年始は休館。',
      th: 'ปกติ 09:00–17:00 น. เข้าถึง 16:30 น. ปิดพุธที่ 2 และ 4 นอกช่วงปิดเทอมฤดูร้อน และช่วงปีใหม่',
      "ko": "보통 09:00~17:00, 마지막 입장 시간은 16:30입니다. 여름방학을 제외한 둘째, 넷째 수요일과 신년 연휴는 휴무입니다.",
      "zh-CN": "通常09:00–17:00，最后入场16:30。暑假以外的第二、第四个周三以及新年期间休馆。",
      "vi": "Thường là 09:00–17:00, lượt vào cuối cùng là 16:30. Đóng cửa vào thứ Tư của tuần thứ hai/thứ tư ngoài kỳ nghỉ hè và dịp Năm Mới.",
      "fr": "Généralement de 9h00 à 17h00, dernière entrée à 16h30. Fermé le deuxième/quatrième mercredi hors vacances d'été et pendant le Nouvel An.",
      "es": "Generalmente de 09:00 a 17:00, última entrada a las 16:30. Cerrado el segundo y cuarto miércoles fuera de las vacaciones de verano y durante el Año Nuevo.",
    },
    admission: {
      en: 'Regular adult admission ¥1,000. Special exhibitions and the Field Station may cost extra.',
      ja: '一般大人1,000円。特別展・野外恐竜博物館は別料金の場合あり。',
      th: 'ตั๋วปกติผู้ใหญ่ 1,000 เยน นิทรรศการพิเศษและ Field Station อาจคิดเพิ่ม',
      "ko": "일반 성인 입장료 1,000엔. 특별 전시회와 필드 스테이션(Field Station)에는 추가 비용이 발생할 수 있습니다.",
      "zh-CN": "普通成人门票1,000日元。特别展览和Field Station（野外设施）可能另收费。",
      "vi": "Vé vào cửa người lớn thông thường 1.000 yên. Các cuộc triển lãm đặc biệt và Trạm thực địa có thể phải trả thêm phí.",
      "fr": "Entrée adulte régulière 1 000 ¥. Les expositions spéciales et la Field Station peuvent entraîner des frais supplémentaires.",
      "es": "Entrada normal para adultos ¥1.000. Las exhibiciones especiales y la estación de campo pueden tener un costo adicional.",
    },
  },
  'pref:nagasaki:dejima': {
    source: 'https://nagasakidejima.jp/about/',
    reviewedAt: '2026-10-25',
    access: {
      en: 'From Nagasaki Station, take a tram toward Sofukuji and get off at Dejima. Check the operator’s entrance map and each gate’s closing time.',
      ja: '長崎駅前から崇福寺行きの路面電車で出島へ。公式の入口案内と各入口の終了時刻を確認。',
      th: 'จากสถานี Nagasaki นั่งรถรางไปทาง Sofukuji ลง Dejima ตรวจแผนที่ทางเข้าและเวลาปิดแต่ละประตูจากเว็บไซต์สถานที่',
      "ko": "나가사키역에서 소후쿠지행 노면전차를 타고 데지마에서 내리세요. 운영 기관의 입구 안내도와 각 출입문의 마감 시간을 확인하세요.",
      "zh-CN": "从长崎站乘坐开往崇福寺方向的电车，在出岛站下车。检查运营商的入口地图和每个出入口的关闭时间。",
      "vi": "Từ Ga Nagasaki, đi xe điện về hướng Sofukuji và xuống ở Dejima. Kiểm tra bản đồ lối vào của nhà điều hành và thời gian đóng cửa của mỗi cổng.",
      "fr": "Depuis la gare de Nagasaki, prenez un tramway en direction de Sofukuji et descendez à Dejima. Vérifiez le plan d’entrée de l’opérateur et l’heure de fermeture de chaque porte.",
      "es": "Desde la estación de Nagasaki, tome un tranvía hacia Sofukuji y bájese en Dejima. Consulte el mapa de entrada del operador y el horario de cierre de cada puerta.",
    },
    minutes: 120,
    hours: {
      en: '08:00–21:00; last entry 20:40. Open year-round, with possible maintenance closures inside.',
      ja: '8:00〜21:00、最終入場20:40。年中無休ですが施設の整備休止あり。',
      th: '08:00–21:00 น. เข้าสุดท้าย 20:40 น. เปิดตลอดปี แต่บางส่วนอาจปิดซ่อม',
      "ko": "08:00~21:00에 운영하며 마지막 입장은 20:40입니다. 연중 운영하지만 내부 일부 구역은 유지보수로 폐쇄될 수 있습니다.",
      "zh-CN": "08:00–21:00；最后入场时间为 20:40。全年开放，内部可能因维护而关闭。",
      "vi": "08:00–21:00; lượt vào cuối cùng 20:40. Mở cửa quanh năm, có thể đóng cửa để bảo trì bên trong.",
      "fr": "08h00-21h00 ; dernière entrée 20h40. Ouvert toute l'année, avec fermetures possibles pour maintenance à l'intérieur.",
      "es": "08:00–21:00; última entrada 20:40. Abierto todo el año, con posibles cierres de mantenimiento en el interior.",
    },
    admission: {
      en: 'Adults ¥1,100; elementary, junior-high and high-school students ¥550. Re-entry is not permitted.',
      ja: '大人1,100円、小中高生550円。再入場不可。',
      th: 'ผู้ใหญ่ 1,100 เยน นักเรียนประถม มัธยมต้น และมัธยมปลาย 550 เยน ออกแล้วกลับเข้าใหม่ไม่ได้',
      "ko": "성인 1,100엔, 초등학생·중학생·고등학생 550엔입니다. 재입장은 불가능합니다.",
      "zh-CN": "成人1,100日元；小学生、初中生及高中生550日元。不允许再次入场。",
      "vi": "Người lớn 1.100 yên; học sinh tiểu học, trung học cơ sở và trung học phổ thông 550 yên. Không được vào lại sau khi ra ngoài.",
      "fr": "Adultes 1 100 ¥ ; élèves du primaire, du collège et du lycée 550 ¥. Toute sortie est définitive.",
      "es": "Adultos 1.100 ¥; estudiantes de primaria, secundaria básica y bachillerato 550 ¥. No se permite el reingreso.",
    },
    entrance: {
      en: 'Omotemon bridge entry until 20:40; the Suimon entrance closes at 18:00.',
      ja: '表門橋は最終入場20:40、水門は18:00まで。',
      th: 'ทางสะพาน Omotemon เข้าสุดท้าย 20:40 น. ทาง Suimon ปิด 18:00 น.',
      "ko": "오모테몬 다리에서는 20:40까지 입장할 수 있습니다. 스이몬 입구는 18:00에 닫힙니다.",
      "zh-CN": "表门桥入口截止时间为 20:40；水门入口于 18:00 关闭。",
      "vi": "vào cầu Omotemon đến 20h40; lối vào Suimon đóng cửa lúc 18:00.",
      "fr": "Entrée du pont Omotemon jusqu'à 20h40 ; l'entrée Suimon ferme à 18h00.",
      "es": "Entrada al puente Omotemon hasta las 20:40; la entrada de Suimon cierra a las 18:00.",
    },
    fieldSources: {
      hours: {
        source: 'https://nagasakidejima.jp/about/',
        reviewedAt: '2026-11-20',
      },
      admission: {
        source: 'https://nagasakidejima.jp/about/',
        reviewedAt: '2026-11-20',
      },
      access: {
        source: 'https://nagasakidejima.jp/about/',
        reviewedAt: '2026-10-25',
      },
    },
  },
  'pref:aichi:nagoya-castle': {
    source: 'https://www.nagoya-info.jp/en/spot/detail/1/',
    reviewedAt: '2026-10-25',
    fieldSources: {
      hours: {
        source: 'https://www.nagoya-info.jp/en/spot/detail/1/',
        reviewedAt: '2026-11-20',
      },
      admission: {
        source: 'https://www.nagoyajo.city.nagoya.jp/en/information/',
        reviewedAt: '2026-11-20',
      },
    },
    minutes: 120,
    access: {
      en: 'About five minutes from Nagoyajo Station, Meijo Line, exit 7.',
      ja: '名城線名古屋城駅7番出口から徒歩約5分。',
      th: 'เดินประมาณ 5 นาทีจากสถานี Nagoyajo สาย Meijo ทางออก 7',
      "ko": "메이조선 나고야조역 7번 출구에서 약 5분 거리입니다.",
      "zh-CN": "距离名城线名古屋城站7号出口约5分钟。",
      "vi": "Khoảng năm phút từ Ga Nagoyajo, Tuyến Meijo, lối ra số 7.",
      "fr": "À environ cinq minutes de la gare de Nagoyajo, ligne Meijo, sortie 7.",
      "es": "A unos cinco minutos de la estación Nagoyajo, línea Meijo, salida 7.",
    },
    hours: {
      en: 'Usually 09:00–16:30; entry until 16:00. Closed December 29–January 1. The main keep is closed to visitors.',
      ja: '通常9:00〜16:30、入場16:00まで。12月29日〜1月1日休園。天守閣は入場不可。',
      th: 'ปกติ 09:00–16:30 น. เข้าถึง 16:00 น. ปิด 29 ธ.ค.–1 ม.ค. หอปราสาทหลักปิดไม่ให้เข้าชม',
      "ko": "보통 09:00~16:30; 16시까지 입장. 12월 29일부터 1월 1일까지 휴무. 주요 천수각은 방문객에게 개방되지 않습니다.",
      "zh-CN": "通常09:00–16:30，最后入场16:00。12月29日至1月1日闭园。主天守阁不对游客开放。",
      "vi": "Thường là 09:00–16:30; vào cửa đến 16h. Đóng cửa từ ngày 29 tháng 12 đến ngày 1 tháng 1. Pháo đài chính không đón khách tham quan.",
      "fr": "Généralement de 9h00 à 16h30 ; entrée jusqu'à 16h00. Fermé du 29 décembre au 1er janvier. Le donjon principal est fermé aux visiteurs.",
      "es": "Generalmente de 09:00 a 16:30; Entrada hasta las 16:00 horas. Cerrado del 29 de diciembre al 1 de enero. La torre del homenaje principal está cerrada a los visitantes.",
    },
    admission: {
      en: 'Adult admission ¥1,000 from October 1, 2026. Check event exceptions.',
      ja: '2026年10月1日以降、大人1,000円。行事の例外は確認。',
      th: 'ตั้งแต่ 1 ต.ค. 2026 ผู้ใหญ่ 1,000 เยน ตรวจข้อยกเว้นช่วงกิจกรรม',
      "ko": "2026년 10월 1일부터 성인 입장료 1,000엔. 이벤트 예외 사항을 확인하세요.",
      "zh-CN": "自 2026 年 10 月 1 日起，成人门票 1,000 日元。查看活动例外情况。",
      "vi": "Vé vào cửa cho người lớn 1.000 yên từ ngày 1 tháng 10 năm 2026. Kiểm tra các trường hợp ngoại lệ của sự kiện.",
      "fr": "Entrée adulte 1 000 ¥ à partir du 1er octobre 2026. Vérifiez les exceptions aux événements.",
      "es": "Entrada para adultos ¥1000 a partir del 1 de octubre de 2026. Consultar excepciones del evento.",
    },
  },
  'osaka-museum': {
    source: 'https://www.osakamushis.jp/eng/',
    reviewedAt: '2026-10-24',
    minutes: 120,
    access: {
      en: 'Use Osaka Metro Tanimachi 4-chome, near exits 2 and 9. Check the station map for step-free access.',
      ja: '大阪メトロ谷町四丁目駅2・9号出口付近。段差のない経路は駅構内図で確認。',
      th: 'ใกล้ทางออก 2 และ 9 ของ Osaka Metro Tanimachi 4-chome ตรวจแผนผังสถานีหากต้องการเส้นทางไร้ขั้นบันได',
      "ko": "오사카 지하철 다니마치 4초메역을 이용하세요. 박물관은 2번과 9번 출구 부근에 있습니다. 계단 없는 경로는 역 안내도를 확인하세요.",
      "zh-CN": "可从大阪地铁谷町四丁目站2号或9号出口附近前往。无台阶路线请查看车站地图。",
      "vi": "Sử dụng Osaka Metro Tanimachi 4-chome, gần lối ra 2 và 9. Kiểm tra bản đồ ga để biết lối vào không có bậc thang.",
      "fr": "Utilisez le métro d'Osaka Tanimachi 4-chome, près des sorties 2 et 9. Consultez le plan de la station pour un accès sans marche.",
      "es": "Utilice el metro de Osaka Tanimachi 4-chome, cerca de las salidas 2 y 9. Consulte el mapa de la estación para acceder sin escalones.",
    },
    hours: {
      en: '09:30–17:00; last admission 16:30. Closed Tuesdays (Wednesday after a Tuesday holiday) and December 28–January 4.',
      ja: '9:30〜17:00、入館は16:30まで。火曜休館（祝日は翌日）、12月28日〜1月4日休館。',
      th: '09:30–17:00 น. เข้ารอบสุดท้าย 16:30 น. ปิดวันอังคาร (เลื่อนไปวันพุธหากอังคารเป็นวันหยุด) และ 28 ธ.ค.–4 ม.ค.',
      "ko": "09:30~17:00; 마지막 입장 시간은 16:30입니다. 화요일(화요일 공휴일 다음 수요일), 12월 28일~1월 4일은 휴관합니다.",
      "zh-CN": "09:30–17:00，最后入场16:30。通常周二休馆；周二逢节假日则改为周三休馆。12月28日至1月4日也休馆。",
      "vi": "09:30–17:00; lượt vào cuối cùng là 16:30. Đóng cửa vào các ngày Thứ Ba (Thứ Tư sau ngày nghỉ Thứ Ba) và từ ngày 28 tháng 12 đến ngày 4 tháng 1.",
      "fr": "09h30-17h00 ; dernière entrée 16h30. Fermé le mardi (le mercredi après un mardi férié) et du 28 décembre au 4 janvier.",
      "es": "09:30–17:00; última entrada 16:30. Cerrado los martes (miércoles después de un martes feriado) y del 28 de diciembre al 4 de enero.",
    },
    admission: {
      en: 'Permanent exhibition: adults ¥600 at review. Check special-exhibition tickets separately.',
      ja: '確認時の常設展は大人600円。特別展の料金は別途確認。',
      th: 'ราคาที่ตรวจ: นิทรรศการถาวรผู้ใหญ่ 600 เยน โปรดตรวจตั๋วนิทรรศการพิเศษแยกต่างหาก',
      "ko": "상설전: 정보 확인 당시 어른 600엔. 특별전시 티켓은 별도로 확인하세요.",
      "zh-CN": "常设展：信息核对时成人票为600日元。特别展览门票请另行确认。",
      "vi": "Triển lãm thường trực: người lớn ¥600 tại thời điểm kiểm tra thông tin. Kiểm tra vé triển lãm đặc biệt một cách riêng biệt.",
      "fr": "Exposition permanente : adultes 600 ¥ au moment de la vérification. Vérifiez séparément les billets d’exposition spéciale.",
      "es": "Exposición permanente: adultos ¥600 en la fecha de comprobación. Consulte las entradas para exposiciones especiales por separado.",
    },
    accessibility: {
      en: 'Accessible toilets on every floor and loan wheelchairs. Strollers may be restricted when galleries are crowded; a nursing room is on the first floor.',
      ja: '各階に多目的トイレ、車いす貸出あり。混雑時はベビーカー利用制限あり。授乳室は1階。',
      th: 'มีห้องน้ำรถเข็นทุกชั้นและรถเข็นให้ยืม ช่วงคนแน่นอาจจำกัดรถเข็นเด็ก มีห้องให้นมชั้นหนึ่ง',
      "ko": "모든 층에 장애인용 화장실이 있으며 휠체어도 대여 가능합니다. 갤러리가 혼잡할 경우 유모차 이용이 제한될 수 있습니다. 수유실은 1층에 있어요.",
      "zh-CN": "每层均设有无障碍厕所，并提供轮椅借用服务。展厅拥挤时可能限制婴儿车进入；一楼设有哺乳室。",
      "vi": "Nhà vệ sinh dành cho người khuyết tật ở mỗi tầng và có xe lăn cho mượn. Xe đẩy có thể bị hạn chế khi phòng trưng bày đông đúc; một phòng cho con bú ở tầng một.",
      "fr": "Toilettes accessibles à tous les étages et prêt de fauteuils roulants. Les poussettes peuvent être restreintes lorsque les galeries sont bondées ; une salle d’allaitement se trouve au niveau 1.",
      "es": "Aseos accesibles en cada planta y préstamo de sillas de ruedas. Los cochecitos pueden estar restringidos cuando las galerías estén abarrotadas; una sala de lactancia está en el primer piso.",
    },
    booking: {
      en: 'For group visits, submit the application by fax only, at least one week before your visit. The museum confirms by return fax. Applications are processed in order of receipt. Check special-exhibition arrangements separately.',
      ja: '団体見学は来館の1週間前までに申込書をFAXで送信してください。受付はFAXのみで先着順です。博物館からの返信FAXで申込完了です。特別展の取扱いは別途確認してください。',
      th: 'สำหรับการเข้าชมเป็นหมู่คณะ ให้ส่งแบบฟอร์มทางแฟกซ์เท่านั้น อย่างน้อย 1 สัปดาห์ก่อนวันเข้าชม พิพิธภัณฑ์พิจารณาตามลำดับที่ได้รับและยืนยันทางแฟกซ์ โปรดตรวจเงื่อนไขนิทรรศการพิเศษแยกต่างหาก',
      "ko": "단체 관람 신청서는 방문일 최소 1주일 전까지 팩스로만 제출하세요. 신청은 접수 순서대로 처리하며, 박물관에서 회신 팩스를 보내면 신청이 완료됩니다. 특별전 관람 조건은 별도로 확인하세요.",
      "zh-CN": "团体参观请至少提前一周提交申请表，仅受理传真申请，按收到的顺序处理。收到博物馆的回复传真后，申请才算完成。特别展览的安排请另行确认。",
      "vi": "Đoàn tham quan cần gửi đơn qua fax ít nhất một tuần trước ngày đến. Bảo tàng chỉ nhận đơn qua fax, xử lý theo thứ tự tiếp nhận và xác nhận bằng fax phản hồi. Kiểm tra riêng quy định của triển lãm đặc biệt.",
      "fr": "Pour une visite de groupe, envoyez le formulaire uniquement par fax, au moins une semaine avant la visite. Le musée traite les demandes par ordre d’arrivée et les confirme par retour de fax. Vérifiez les conditions propres aux expositions temporaires.",
      "es": "Para las visitas en grupo, envíe el formulario únicamente por fax al menos una semana antes de la visita. El museo tramita las solicitudes por orden de llegada y las confirma por fax. Consulte por separado las condiciones de las exposiciones especiales.",
    },
    fieldSources: {
      hours: {
        source: 'https://www.osakamushis.jp/eng/visit/information.html',
        reviewedAt: '2026-11-19',
      },
      admission: {
        source: 'https://www.osakamushis.jp/eng/visit/information.html',
        reviewedAt: '2026-11-19',
      },
      booking: {
        source: 'https://www.osakamushis.jp/visit/group.html',
        reviewedAt: '2026-11-26',
      },
      accessibility: {
        source: 'https://www.osakamushis.jp/eng/about/faq.html',
        reviewedAt: '2026-10-26',
      },
    },
  },
  'hokkaido-museum': {
    source: 'https://www.museum.hokudai.ac.jp/english/visit/',
    reviewedAt: '2026-10-24',
    minutes: 90,
    access: {
      en: "About 13 minutes on foot from JR Sapporo North Exit or nine from subway Kita 12-jo. No museum parking; use public transport.",
      ja: "JR札幌駅北口から徒歩約13分、地下鉄北12条駅から約9分。博物館の駐車場はありません。公共交通機関をご利用ください。",
      th: "เดินประมาณ 13 นาทีจากทางออกทิศเหนือ JR Sapporo หรือ 9 นาทีจากสถานีรถไฟใต้ดิน Kita 12-jo พิพิธภัณฑ์ไม่มีที่จอดรถ โปรดใช้ขนส่งสาธารณะ",
      "ko": "JR 삿포로역 북쪽 출구에서 도보 약 13분, 지하철 기타12조역에서 약 9분입니다. 박물관 주차장은 없으니 대중교통을 이용하세요.",
      "zh-CN": "从JR札幌站北口步行约13分钟，或从地铁北12条站步行约9分钟。博物馆无停车场，请乘坐公共交通。",
      "vi": "Đi bộ khoảng 13 phút từ cửa bắc ga JR Sapporo hoặc chín phút từ ga tàu điện ngầm Kita 12-jo. Bảo tàng không có bãi đỗ xe; hãy dùng phương tiện công cộng.",
      "fr": "Environ 13 minutes à pied de la sortie nord de JR Sapporo, ou neuf de la station de métro Kita 12-jo. Aucun parking au musée ; prenez les transports en commun.",
      "es": "A unos 13 minutos a pie de la salida norte de JR Sapporo o nueve del metro Kita 12-jo. El museo no tiene aparcamiento; use transporte público.",
    },
    hours: {
      en: '10:00–17:00. Closed Mondays and December 28–January 4; holiday Mondays move the closure to the following weekday. Check event exceptions.',
      ja: '10:00〜17:00。月曜、12月28日〜1月4日休館。月曜祝日は翌平日が休館。行事による変更を確認。',
      th: '10:00–17:00 น. ปิดจันทร์และ 28 ธ.ค.–4 ม.ค. หากจันทร์เป็นวันหยุดจะเลื่อนปิดไปวันทำการถัดไป ตรวจข้อยกเว้นจากกิจกรรมด้วย',
      "ko": "10:00~17:00. 월요일과 12월 28일~1월 4일은 휴무입니다. 공휴일인 월요일은 휴무일을 다음 평일로 옮깁니다. 이벤트 예외를 확인하세요.",
      "zh-CN": "10:00–17:00。周一及12月28日至1月4日休馆；周一逢节假日则顺延至下一个工作日休馆。活动期间可能有例外安排，请确认。",
      "vi": "10:00–17:00. Đóng cửa vào thứ Hai và ngày 28 tháng 12 đến ngày 4 tháng 1; ngày thứ Hai nghỉ lễ sẽ đóng cửa sang ngày trong tuần tiếp theo. Kiểm tra ngoại lệ sự kiện.",
      "fr": "10h00-17h00. Fermé le lundi et du 28 décembre au 4 janvier ; les lundis fériés déplacent la fermeture au jour de la semaine suivant. Vérifiez les exceptions d'événements.",
      "es": "10:00–17:00. Cerrado los lunes y del 28 de diciembre al 4 de enero; los lunes festivos se traslada el cierre al siguiente día laborable. Verifique las excepciones de eventos.",
    },
    admission: {
      en: 'Free admission at review.',
      ja: '確認時は入館無料。',
      th: 'ไม่เสียค่าเข้าชม ณ วันที่ตรวจสอบ',
      "ko": "정보 확인 당시 무료입장이 가능합니다.",
      "zh-CN": "信息核查时免费入场。",
      "vi": "Vào cửa miễn phí tại thời điểm kiểm tra thông tin.",
      "fr": "Entrée gratuite au moment de la vérification.",
      "es": "Entrada gratuita en la fecha de comprobación.",
    },
    accessibility: {
      en: 'Use the intercom before using the wheelchair lift. Loan wheelchairs/strollers at first-floor reception; accessible toilets on floors 1 and 2.',
      ja: '車いす用リフトはインターホンで連絡。1階受付で車いす・ベビーカー貸出。多目的トイレは1・2階。',
      th: 'ใช้อินเตอร์คอมก่อนใช้ลิฟต์รถเข็น ยืมรถเข็นหรือรถเข็นเด็กที่เคาน์เตอร์ชั้นหนึ่ง มีห้องน้ำรถเข็นชั้น 1 และ 2',
      "ko": "휠체어 리프트를 이용하기 전에 인터콤으로 연락하세요. 1층 안내 데스크에서 휠체어와 유모차를 빌릴 수 있습니다. 장애인용 화장실은 1층과 2층에 있습니다.",
      "zh-CN": "使用轮椅升降机前，请先通过对讲机联系工作人员。一楼接待处可借用轮椅和婴儿车，1楼及2楼设有无障碍厕所。",
      "vi": "Dùng máy liên lạc trước khi sử dụng thang nâng dành cho xe lăn. Có xe lăn và xe đẩy cho mượn tại quầy lễ tân tầng 1; nhà vệ sinh phù hợp cho người khuyết tật ở tầng 1 và 2.",
      "fr": "Utilisez l’interphone avant d’utiliser l’élévateur pour fauteuil roulant. Prêt de fauteuils roulants/poussettes à la réception du niveau 1 ; toilettes accessibles aux étages 1 et 2.",
      "es": "Utilice el intercomunicador antes de utilizar el elevador de sillas de ruedas. Préstamo de sillas de ruedas/cochecitos en la recepción del primer piso; Aseos accesibles en plantas 1 y 2.",
    },
    booking: {
      en: 'Regular individual visits do not require advance reservation. For groups and school visits, contact the museum in advance to confirm the applicable application procedure and deadline.',
      ja: '通常の個人見学は事前予約不要。団体・学校の見学は事前に博物館へ連絡し、該当する申込手続きと期限を確認してください。',
      th: 'เข้าชมปกติแบบรายบุคคลไม่ต้องจองล่วงหน้า สำหรับหมู่คณะและโรงเรียน โปรดติดต่อพิพิธภัณฑ์ล่วงหน้าเพื่อตรวจขั้นตอนยื่นคำขอและกำหนดเวลาที่ใช้กับการเข้าชมของตน',
      "ko": "일반 개인 관람은 사전 예약이 필요하지 않습니다. 단체·학교 방문은 박물관에 미리 연락해 해당 신청 절차와 제출 기한을 확인하세요.",
      "zh-CN": "一般个人参观无需提前预约。团体及学校参观请提前联系博物馆，确认适用的申请手续和提交期限。",
      "vi": "Tham quan cá nhân thông thường không cần đặt trước. Đoàn và trường học hãy liên hệ trước với bảo tàng để xác nhận thủ tục và hạn nộp đơn áp dụng.",
      "fr": "Les visites individuelles ordinaires ne nécessitent pas de réservation préalable. Pour les groupes et les visites scolaires, contactez le musée à l’avance pour confirmer la procédure de demande et le délai applicables.",
      "es": "Las visitas individuales ordinarias no requieren reserva previa. Para grupos y visitas escolares, contacte al museo con antelación para confirmar el procedimiento de solicitud y el plazo aplicables.",
    },
    fieldSources: {
      access: {
        source: 'https://www.museum.hokudai.ac.jp/outline/open/',
        reviewedAt: '2026-11-17',
      },
      hours: {
        source: 'https://www.museum.hokudai.ac.jp/outline/open/',
        reviewedAt: '2026-11-19',
      },
      admission: {
        source: 'https://www.museum.hokudai.ac.jp/outline/open/',
        reviewedAt: '2026-11-19',
      },
      booking: {
        source: 'https://www.museum.hokudai.ac.jp/english/visit/',
        reviewedAt: '2026-11-21',
      },
      accessibility: {
        source: 'https://www.museum.hokudai.ac.jp/english/visit/',
        reviewedAt: '2026-10-26',
      },
    },
  },
  'fuji-center': {
    source: 'https://www.fujisan-whc.jp/en/guide/index.html',
    reviewedAt: '2026-10-24',
    access: {
      en: 'From Kawaguchiko Station, the operator lists a sightseeing bus to Prefectural Fuji Visitor Center Entrance (about five minutes). Confirm the current stop name and departures with Fujikyu Bus.',
      ja: '河口湖駅から周遊バスで県立富士ビジターセンター入口へ約5分の案内。現在の停留所名と発車時刻は富士急バスで確認。',
      th: 'จากสถานี Kawaguchiko เว็บไซต์ศูนย์ระบุบัสเที่ยวชมไป Prefectural Fuji Visitor Center Entrance ประมาณ 5 นาที ตรวจชื่อป้ายและเวลาเดินรถล่าสุดกับ Fujikyu Bus',
      "ko": "가와구치코역에서 현립 후지 방문자 센터 입구까지 가는 관광버스가 안내되어 있으며 약 5분 걸립니다. 현재 정류장 이름과 출발 시간은 후지큐 버스에 확인하세요.",
      "zh-CN": "从河口湖站出发，运营商列出了前往县立富士游客中心入口的观光巴士（约 5 分钟）。与富士急行巴士确认当前的车站名称和发车时间。",
      "vi": "Theo đơn vị vận hành, từ Ga Kawaguchiko có xe buýt tham quan đến trạm Prefectural Fuji Visitor Center Entrance, khoảng 5 phút. Hãy xác nhận tên trạm và giờ khởi hành hiện tại với Fujikyu Bus.",
      "fr": "Depuis la gare de Kawaguchiko, l'opérateur propose un bus touristique jusqu'à l'entrée du centre d'accueil préfectoral de Fuji (environ cinq minutes). Confirmez le nom de l’arrêt actuel et les départs auprès de Fujikyu Bus.",
      "es": "Desde la estación Kawaguchiko, el operador ofrece un autobús turístico hasta la entrada del Centro de Visitantes de la Prefectura de Fuji (unos cinco minutos). Confirme el nombre de la parada actual y las salidas con Fujikyu Bus.",
    },
    minutes: 90,
    hours: {
      en: 'Usually 09:00–17:00; July–August 08:30–18:00 and December–February 09:00–16:30. Last admission is 30 minutes before closing; check closure notices.',
      ja: '通常9:00〜17:00。7〜8月は8:30〜18:00、12〜2月は9:00〜16:30。入館は閉館30分前まで。休館案内も確認。',
      th: 'ปกติ 09:00–17:00 น. ก.ค.–ส.ค. 08:30–18:00 น. และ ธ.ค.–ก.พ. 09:00–16:30 น. เข้าชมได้ก่อนปิด 30 นาที โปรดตรวจประกาศวันปิดด้วย',
      "ko": "보통 09:00~17:00; 7월~8월 08:30~18:00, 12월~2월 09:00~16:30. 마지막 입장은 폐관 30분 전입니다. 폐쇄 공지를 확인하세요.",
      "zh-CN": "通常为 09:00–17:00； 7 月至 8 月 08:30–18:00，12 月至 2 月 09:00–16:30。最后入场时间为闭馆前 30 分钟；检查关闭通知。",
      "vi": "Thường là 09:00–17:00; Tháng 7–Tháng 8 08:30–18:00 và Tháng 12–Tháng 2 09:00–16:30. Lần vào cửa cuối cùng là 30 phút trước khi đóng cửa; kiểm tra thông báo đóng cửa.",
      "fr": "Généralement de 9h00 à 17h00 ; Juillet-août de 8h30 à 18h00 et décembre-février de 9h00 à 16h30. La dernière admission s'effectue 30 minutes avant la fermeture ; vérifier les avis de fermeture.",
      "es": "Generalmente de 09:00 a 17:00; Julio-agosto de 08:30 a 18:00 y diciembre-febrero de 09:00 a 16:30. La última admisión es 30 minutos antes del cierre; consultar avisos de cierre.",
    },
    fieldSources: {
      hours: {
        source: 'https://www.fujisan-whc.jp/en/guide/index.html',
        reviewedAt: '2026-11-19',
      },
      access: {
        source: 'https://www.fujisan-whc.jp/en/access/index.html',
        reviewedAt: '2026-10-25',
      },
    },
  },
  kiyomizu: {
    source: 'https://www.kiyomizudera.or.jp/en/location/',
    reviewedAt: '2026-10-24',
    minutes: 120,
    approach: {
      source: 'https://www.kiyomizudera.or.jp/access.php',
      label: {
        en: 'Temple approach guide',
        ja: '寺院の参道案内',
        th: 'คู่มือเส้นทางเข้าของวัด',
        "ko": "사찰 접근 안내",
        "zh-CN": "寺院前往路线指南",
        "vi": "Hướng dẫn vào chùa",
        "fr": "Guide d'approche du temple",
        "es": "Guía de aproximación al templo.",
      },
      note: {
        en: "The temple identifies the Kiyomizu-zaka/Nio-mon and Chawan-zaka/emergency-road approaches. A map app may suggest a route that does not enter the grounds. The official wheelchair route includes gravel and slopes; take care.",
        ja: "清水坂・仁王門と茶わん坂・防災道路からの2経路を寺院が案内しています。地図アプリでは境内に入れない経路が表示される場合があります。 公式の車椅子順路にも砂利道や坂道があります。十分ご注意ください。",
        th: "วัดระบุเส้นทาง Kiyomizu-zaka/ประตู Nio-mon และ Chawan-zaka/ถนนฉุกเฉิน แอปแผนที่อาจแนะนำเส้นทางที่เข้าบริเวณวัดไม่ได้ เส้นทางรถเข็นทางการมีทางกรวดและทางลาดด้วย โปรดใช้ความระมัดระวัง",
        "ko": "사찰은 기요미즈자카/니오몬 경로와 차완자카/비상도로 경로를 안내합니다. 지도 앱이 경내로 들어갈 수 없는 길을 제안할 수 있습니다. 공식 휠체어 경로에도 자갈길과 경사로가 있으니 주의하세요.",
        "zh-CN": "寺方列有经清水坂到仁王门，以及经茶碗坂到紧急通道的两条前往路线。地图应用可能推荐无法进入寺院境内的道路。 官方轮椅路线也有砂石路和坡道，请注意安全。",
        "vi": "Ngôi chùa xác định các phương pháp tiếp cận Kiyomizu-zaka/Nio-mon và Chawan-zaka/đường khẩn cấp. Ứng dụng bản đồ có thể đề xuất tuyến đường không đi vào khu đất. Tuyến xe lăn chính thức cũng có đường sỏi và dốc; hãy cẩn thận.",
        "fr": "Le temple identifie les approches Kiyomizu-zaka/Nio-mon et Chawan-zaka/route d'urgence. Une application cartographique peut suggérer un itinéraire qui ne pénètre pas dans le terrain. Le parcours officiel pour fauteuils comprend aussi du gravier et des pentes ; soyez prudent.",
        "es": "El templo identifica los accesos Kiyomizu-zaka/Nio-mon y Chawan-zaka/carretera de emergencia. Una aplicación de mapas puede sugerir una ruta que no ingrese al terreno. La ruta oficial para sillas de ruedas también tiene grava y pendientes; tenga cuidado.",
      },
    },
    access: {
      en: 'Allow about 25 minutes on foot from Keihan Kiyomizu-Gojo. The temple lists only two approaches: Kiyomizu-zaka to Nio-mon, or Chawan-zaka to the emergency road entrance. Map apps may suggest routes that do not enter the grounds.',
      ja: '京阪清水五条駅から徒歩約25分。境内への経路は清水坂を上り仁王門前から入る道と、茶わん坂を上り防災道路から入る道の2つのみです。地図アプリが入山できない経路を示す場合があります。',
      th: 'จาก Keihan Kiyomizu-Gojo เดินประมาณ 25 นาที วัดระบุทางเข้าเพียง 2 ทาง: ขึ้น Kiyomizu-zaka ไปประตู Nio-mon หรือขึ้น Chawan-zaka ไปทางเข้าถนนฉุกเฉิน แอปแผนที่อาจแนะนำเส้นทางที่เข้าบริเวณวัดไม่ได้',
      "ko": "게이한 기요미즈고조에서 도보로 약 25분 소요됩니다. 사원에는 기요미즈자카에서 인왕문으로 가는 길과 차완자카에서 비상도로 입구로 가는 두 가지 접근 방법만 나와 있습니다. 지도 앱은 경내로 들어가지 않는 경로를 제안할 수 있습니다.",
      "zh-CN": "从京阪清水五条站步行请预留约25分钟。寺方仅列出两条路线：经清水坂到仁王门，或经茶碗坂到紧急通道入口。地图应用可能推荐无法进入寺院境内的道路。",
      "vi": "Mất khoảng 25 phút đi bộ từ Keihan Kiyomizu-Gojo. Ngôi chùa chỉ liệt kê hai lối đi: Kiyomizu-zaka đến Nio-mon, hoặc Chawan-zaka đến lối vào đường khẩn cấp. Ứng dụng bản đồ có thể đề xuất các tuyến đường không đi vào khu đất.",
      "fr": "Compter environ 25 minutes à pied depuis Keihan Kiyomizu-Gojo. Le temple ne répertorie que deux approches : Kiyomizu-zaka vers Nio-mon, ou Chawan-zaka vers l'entrée de la route de secours. Les applications cartographiques peuvent suggérer des itinéraires qui n’entrent pas dans le domaine.",
      "es": "Calcula unos 25 minutos a pie desde Keihan Kiyomizu-Gojo. El templo enumera sólo dos accesos: Kiyomizu-zaka a Nio-mon, o Chawan-zaka hasta la entrada de la vía de emergencia. Las aplicaciones de mapas pueden sugerir rutas que no ingresan al terreno.",
    },
    hours: {
      en: '2026: opens 06:00. Normally closes 18:00; July–August closes 18:30 except night viewings. Night viewings March 27–April 5, August 14–16 and November 21–30 close 21:30, last entry 21:00. Check the temple calendar for other years.',
      ja: '2026年は6:00開門。通常18:00閉門、7〜8月は18:30（夜間特別拝観を除く）。夜間は3/27〜4/5・8/14〜16・11/21〜30に21:30閉門、21:00受付終了。他年は公式日程を確認。',
      th: 'ปี 2026 เปิด 06:00 น. ปกติปิด 18:00 น. ก.ค.–ส.ค. ปิด 18:30 น. ยกเว้นช่วงกลางคืน วันที่ 27 มี.ค.–5 เม.ย., 14–16 ส.ค. และ 21–30 พ.ย. ปิด 21:30 น. รับเข้าถึง 21:00 น. ปีอื่นตรวจปฏิทินวัด',
      "ko": "2026년에는 06:00에 문을 엽니다. 보통 18:00에 닫으며, 7~8월은 야간 관람일을 제외하고 18:30에 닫습니다. 야간 관람일인 3월 27일~4월 5일, 8월 14~16일, 11월 21~30일에는 21:30에 닫으며 마지막 입장은 21:00입니다. 다른 연도는 사찰 운영 일정을 확인하세요.",
      "zh-CN": "2026 年：06:00 开放。一般18:00关门； 7 月至 8 月除夜间观赏外于 18:30 关闭。 3月27日至4月5日、8月14日至16日和11月21日至30日夜间观赏截止时间为21:30，最后入场时间为21:00。检查寺庙日历以了解其他年份。",
      "vi": "2026: mở cửa lúc 06:00. Thường đóng cửa lúc 18:00; Tháng 7-tháng 8 đóng cửa lúc 18:30 trừ việc xem ban đêm. Xem đêm từ ngày 27 tháng 3 đến ngày 5 tháng 4, ngày 14 đến ngày 16 tháng 8 và ngày 21 đến ngày 30 tháng 11 đóng cửa lúc 21:30, lượt vào cuối cùng là 21:00. Kiểm tra lịch chùa cho những năm khác.",
      "fr": "2026 : ouvre à 06h00. Ferme normalement à 18h00 ; Juillet-août, fermeture à 18h30 sauf visites nocturnes. Visites nocturnes du 27 mars au 5 avril, du 14 au 16 août et du 21 au 30 novembre, fermeture à 21h30, dernière entrée à 21h00. Consultez le calendrier du temple pour les autres années.",
      "es": "2026: abre a las 06:00. Normalmente cierra a las 18:00; Julio-agosto cierra a las 18:30, excepto visitas nocturnas. Las visitas nocturnas del 27 de marzo al 5 de abril, del 14 al 16 de agosto y del 21 al 30 de noviembre cierran a las 21:30, última entrada a las 21:00. Consulte el calendario del templo para conocer otros años.",
    },
    admission: {
      en: "Ordinary admission, listed by Kyoto City: adults ¥500; elementary/junior-high students ¥200. No group discount. The temple lists free entry for a disability-handbook holder and one companion on presenting the original; confirm accepted documents.",
      ja: "京都市の案内による通常拝観料は大人500円、小中学生200円。団体割引なし。寺院は障がい者手帳・療育手帳の原本提示で本人と付添1名を無料と案内しています。適用書類は寺院に確認してください。",
      th: "ค่าเข้าปกติตามข้อมูลเมืองเกียวโต: ผู้ใหญ่ 500 เยน นักเรียนประถม–มัธยมต้น 200 เยน ไม่มีส่วนลดหมู่คณะ วัดระบุว่าผู้ถือสมุดประจำตัวผู้พิการและผู้ติดตาม 1 คนเข้าฟรีเมื่อแสดงฉบับจริง โปรดสอบถามเอกสารที่รับกับวัด",
      "ko": "교토시가 안내하는 일반 입장료는 성인 500엔, 초·중학생 200엔입니다. 단체 할인은 없습니다. 사찰은 장애인 수첩 원본 제시 시 본인과 동반자 1명이 무료라고 안내합니다. 인정되는 서류는 사찰에 확인하세요.",
      "zh-CN": "京都市所列普通票价：成人500日元，小学生及初中生200日元。无团体优惠。寺方说明，出示残疾人手册原件时，本人及一名陪同者可免费入场；请向寺方确认认可的证件。",
      "vi": "Vé tham quan thông thường theo Thành phố Kyoto: người lớn 500 yên; học sinh tiểu học và trung học cơ sở 200 yên. Không giảm giá theo nhóm. Chùa miễn phí cho người có sổ tay khuyết tật và một người đi cùng khi xuất trình bản gốc; hãy xác nhận giấy tờ được chấp nhận với chùa.",
      "fr": "Tarif ordinaire indiqué par la ville de Kyoto : adultes 500 ¥ ; écoliers et collégiens 200 ¥. Pas de réduction de groupe. Le temple indique la gratuité pour le titulaire d’un livret attestant le handicap et un accompagnateur sur présentation de l’original ; confirmez les documents acceptés.",
      "es": "Entrada ordinaria según la ciudad de Kioto: adultos 500 ¥; escolares de primaria y secundaria básica 200 ¥. Sin descuento para grupos. El templo indica entrada gratuita para el titular de un certificado de discapacidad y un acompañante al presentar el original; confirme los documentos aceptados.",
    },
    booking: {
      en: 'No reservation is needed for the 2026 special night viewings. For ordinary visits and other events, confirm the current requirements with the temple.',
      ja: '2026年の夜間特別拝観は予約不要です。通常拝観やその他の行事の条件は寺院に確認してください。',
      th: 'การเข้าชมกลางคืนพิเศษปี 2026 ไม่ต้องจอง สำหรับการเข้าชมปกติและกิจกรรมอื่น โปรดตรวจเงื่อนไขปัจจุบันกับวัด',
      "ko": "2026년 특별야경은 예약이 필요하지 않습니다. 일반 방문 및 기타 행사의 경우 현재 요구 사항을 사찰에 확인하세요.",
      "zh-CN": "2026年特别夜间观赏无需预约。对于普通参观和其他活动，请与寺庙确认当前要求。",
      "vi": "Không cần đặt trước cho buổi xem đêm đặc biệt năm 2026. Đối với các chuyến viếng thăm thông thường và các sự kiện khác, hãy xác nhận các yêu cầu hiện tại với ngôi chùa.",
      "fr": "Aucune réservation n'est nécessaire pour les visites nocturnes spéciales 2026. Pour les visites ordinaires et autres événements, confirmer les exigences en vigueur auprès du temple.",
      "es": "No es necesario reservar para las visitas nocturnas especiales de 2026. Para visitas ordinarias y otros eventos, confirmar con el templo los requisitos vigentes.",
    },
    accessibility: {
      en: 'Follow the temple’s wheelchair route; accessible toilets are provided. Wheelchairs cannot be borrowed at the temple.',
      ja: '寺院の車いす用経路図に従ってください。多目的トイレあり。車いすの貸出はありません。',
      th: 'ใช้แผนที่เส้นทางรถเข็นของวัด มีห้องน้ำรองรับรถเข็น แต่ไม่มีรถเข็นให้ยืม',
      "ko": "사원의 휠체어 경로를 따라가세요. 접근 가능한 화장실이 제공됩니다. 사찰에서는 휠체어를 빌릴 수 없습니다.",
      "zh-CN": "沿着寺庙的轮椅路线行驶；提供无障碍厕所。寺庙内不能借用轮椅。",
      "vi": "Đi theo con đường dành cho xe lăn của ngôi chùa; nhà vệ sinh dễ tiếp cận được cung cấp. Xe lăn không được mượn ở chùa.",
      "fr": "Suivez l’itinéraire du temple en fauteuil roulant ; des toilettes accessibles sont prévues. Les fauteuils roulants ne peuvent pas être empruntés au temple.",
      "es": "Siga la ruta para sillas de ruedas del templo; Se proporcionan baños accesibles. No se pueden prestar sillas de ruedas en el templo.",
    },
    entrance: {
      en: "Wheelchair vehicle access: Chawan-zaka emergency road. Collect the grounds map at Todoroki-mon; check the station approach separately.",
      ja: "車いす利用時の車両での入山は茶わん坂の防災道路入口から。境内図は轟門で配布。駅からの経路は別途確認してください。",
      th: "ผู้ใช้รถเข็นที่มาโดยรถใช้ทางเข้าถนนฉุกเฉินฝั่ง Chawan-zaka รับแผนที่บริเวณวัดที่ Todoroki-mon และตรวจเส้นทางจากสถานีแยกต่างหาก",
      "ko": "휠체어 이용자의 차량 진입은 차완자카 비상도로 입구를 이용합니다. 경내 지도는 도도로키몬에서 받으세요. 역에서 오는 경로는 별도로 확인하세요.",
      "zh-CN": "轮椅使用者乘车进入时，请走茶碗坂的紧急通道入口。境内地图可在轰门领取；从车站前往的路线请另行确认。",
      "vi": "Người dùng xe lăn đi bằng ô tô vào theo đường khẩn cấp phía Chawan-zaka. Nhận bản đồ khuôn viên tại Todoroki-mon; kiểm tra riêng đường từ ga.",
      "fr": "Accès en véhicule pour les personnes en fauteuil : voie de secours de Chawan-zaka. Plan du site à Todoroki-mon ; vérifiez séparément le trajet depuis la gare.",
      "es": "Acceso en vehículo para personas en silla de ruedas: vía de emergencia de Chawan-zaka. Recoja el plano en Todoroki-mon; compruebe aparte el trayecto desde la estación.",
    },
    fieldSources: {
      access: {
        source: 'https://www.kiyomizudera.or.jp/access.php',
        reviewedAt: '2026-10-31',
      },
      hours: {
        source: 'https://www.kiyomizudera.or.jp/access.php',
        reviewedAt: '2026-11-26',
      },
      admission: {
        source: 'https://ja.kyoto.travel/times/morning/article/single.php?id=84',
        reviewedAt: '2026-11-24',
      },
      booking: {
        source: 'https://www.kiyomizudera.or.jp/event/yakan.php',
        reviewedAt: '2026-11-19',
        validThrough: '2026-11-30',
        applicablePeriods: [
          { from: '2026-03-27', through: '2026-04-05' },
          { from: '2026-08-14', through: '2026-08-16' },
          { from: '2026-11-21', through: '2026-11-30' },
        ],
      },
      entrance: {
        source: 'https://www.kiyomizudera.or.jp/faq/',
        reviewedAt: '2026-11-16',
      },
      accessibility: {
        source: 'https://www.kiyomizudera.or.jp/en/faq/',
        reviewedAt: '2026-10-26',
      },
    },
  },
  'tokyo-museum': {
 approach: {
  "source": "https://www.tnm.jp/modules/r_free_page/index.php?id=128",
  "label": {
    "en": "Station approach maps",
    "ja": "駅からの経路案内",
    "th": "แผนที่เส้นทางจากสถานี",
    "ko": "역에서 오는 경로 지도",
    "zh-CN": "车站前往路线图",
    "vi": "Bản đồ đường đi từ ga",
    "fr": "Plans des accès depuis les gares",
    "es": "Mapas de acceso desde las estaciones"
  },
  "note": {
    "en": "JR Ueno Park Exit: about 500 m. JR Uguisudani South Entrance: about 600 m, with narrow and steep paths.",
    "ja": "JR上野駅公園口から約500m。JR鶯谷駅南口から約600mで、狭い歩道や急な坂があります。",
    "th": "JR Ueno ทางออก Park Exit ประมาณ 500 ม. จาก JR Uguisudani ทางเข้า South Entrance ประมาณ 600 ม. มีทางแคบและลาดชัน",
    "ko": "JR 우에노역 공원 출구에서 약 500m입니다. JR 우구이스다니역 남쪽 출입구에서는 약 600m이며 좁고 가파른 길이 있습니다.",
    "zh-CN": "JR上野站公园口约500米；JR莺谷站南口约600米，部分道路狭窄且坡度较陡。",
    "vi": "Cửa Park Exit ga JR Ueno: khoảng 500 m. Cửa phía nam ga JR Uguisudani: khoảng 600 m, có đoạn hẹp và dốc.",
    "fr": "Sortie Park de JR Ueno : environ 500 m. Entrée sud de JR Uguisudani : environ 600 m, avec des passages étroits et pentus.",
    "es": "Salida Park de JR Ueno: unos 500 m. Entrada sur de JR Uguisudani: unos 600 m, con tramos estrechos y pendientes."
  }
},

    source: 'https://www.tnm.jp/modules/r_free_page/index.php?id=113&lang=en',
    reviewedAt: '2026-10-24',
    minutes: 150,
    access: {
      en: 'About 10 minutes on foot from JR Ueno or Uguisudani. Enter through the Main Gate.',
      ja: 'JR上野駅・鶯谷駅から徒歩約10分。正門から入館。',
      th: 'เดินประมาณ 10 นาทีจาก JR Ueno หรือ Uguisudani เข้าทางประตูหลัก',
      "ko": "JR 우에노 또는 우구이스다니에서 도보 약 10분. 메인 게이트를 통해 입장하세요.",
      "zh-CN": "从JR上野或莺谷步行约10分钟。从正门进入。",
      "vi": "Khoảng 10 phút đi bộ từ JR Ueno hoặc Uguisudani. Vào qua Cổng Chính.",
      "fr": "A environ 10 minutes à pied de JR Ueno ou Uguisudani. Entrez par la porte principale.",
      "es": "A unos 10 minutos a pie de JR Ueno o Uguisudani. Ingrese por la puerta principal.",
    },
    hours: {
      en: '09:30–17:00; extended evenings on the official calendar. Last entry 30 minutes before closing. Mondays normally closed; holiday exceptions apply.',
      ja: '9:30〜17:00。延長開館は公式カレンダーを確認。入館は閉館30分前まで。原則月曜休館、祝日は例外あり。',
      th: '09:30–17:00 น. วันเปิดค่ำให้ดูปฏิทินทางการ เข้าก่อนปิด 30 นาที ปกติปิดจันทร์โดยมีข้อยกเว้นวันหยุด',
      "ko": "09:30~17:00에 운영하며 야간 연장일은 공식 운영 일정에 나와 있습니다. 마지막 입장은 폐관 30분 전입니다. 보통 월요일에 쉬지만 공휴일에는 예외가 있습니다.",
      "zh-CN": "09:30–17:00；部分日期延长夜间开放，请查看官方日历。闭馆前30分钟停止入场。通常周一休馆，节假日可能有例外安排。",
      "vi": "09:30–17:00; buổi tối kéo dài theo lịch chính thức. Lần vào cuối cùng là 30 phút trước khi đóng cửa. Thứ Hai thường đóng cửa; áp dụng ngoại lệ ngày lễ.",
      "fr": "09h30-17h00 ; soirées prolongées au calendrier officiel. Dernière entrée 30 minutes avant la fermeture. Les lundis normalement fermés ; des exceptions pour les jours fériés s'appliquent.",
      "es": "09:30–17:00; Tardes extendidas en el calendario oficial. Última entrada 30 minutos antes del cierre. Los lunes normalmente cerrado; Se aplican excepciones en días festivos.",
    },
    admission: {
      en: 'Collection: adults ¥1,000, university students ¥500. Special exhibitions are priced separately; check ID and concession rules.',
      ja: '総合文化展：一般1,000円、大学生500円。特別展は別料金。学生証・減免条件を確認。',
      th: 'นิทรรศการประจำ: ผู้ใหญ่ 1,000 เยน นักศึกษามหาวิทยาลัย 500 เยน นิทรรศการพิเศษต่างราคา ตรวจหลักฐานและเงื่อนไขส่วนลด',
      "ko": "소장품: 어른 1,000엔, 대학생 500엔. 특별전시 가격은 별도로 책정됩니다. ID와 할인 규정을 확인하세요.",
      "zh-CN": "常设展：成人1,000日元，大学生500日元。特别展另行收费；请确认所需证件和优惠条件。",
      "vi": "Bộ sưu tập: người lớn 1.000 yên, sinh viên đại học 500 yên. Triển lãm đặc biệt được định giá riêng; kiểm tra ID và điều kiện giảm giá.",
      "fr": "Collection permanente : adultes 1 000 ¥, étudiants universitaires 500 ¥. Les expositions temporaires ont des tarifs distincts ; vérifiez les justificatifs et les conditions de réduction.",
      "es": "Colección permanente: adultos 1.000 ¥, estudiantes universitarios 500 ¥. Las exposiciones temporales tienen entradas aparte; consulte los documentos exigidos y las condiciones de descuento.",
    },
    booking: {
      en: 'Collection tickets are available online, valid for two months during opening hours. Check special-exhibition ticket conditions separately.',
      ja: '総合文化展のオンライン券は購入から2か月間、開館時間内に有効。特別展の条件は別途確認。',
      th: 'ตั๋วนิทรรศการประจำซื้อออนไลน์ได้ ใช้ภายในสองเดือนในเวลาเปิด ตรวจเงื่อนไขนิทรรศการพิเศษแยกต่างหาก',
      "ko": "컬렉션 티켓은 온라인으로 구매 가능하며 영업시간 중 2개월 동안 유효합니다. 특별전시 티켓 조건을 별도로 확인하세요.",
      "zh-CN": "常设展门票可在线购买，有效期两个月，可在开放时间内使用。特别展门票条件请另行确认。",
      "vi": "Vé triển lãm thường trực bán trực tuyến và có giá trị trong giờ mở cửa trong 2 tháng. Kiểm tra riêng điều kiện vé triển lãm đặc biệt.",
      "fr": "Les billets de la collection permanente sont disponibles en ligne, valables deux mois pendant les heures d'ouverture. Vérifiez séparément les conditions des billets pour les expositions spéciales.",
      "es": "Las entradas para la colección permanente se venden en línea y son válidas durante dos meses dentro del horario de apertura. Consulte por separado las condiciones de las exposiciones temporales.",
    },
    entrance: {
      en: "Use the Main Gate. Suitcases are prohibited; security and bag checks apply.",
      ja: "正門から入館。スーツケースは持ち込めません。保安検査と手荷物検査があります。",
      th: "เข้าทาง Main Gate ห้ามนำกระเป๋าเดินทางเข้าพิพิธภัณฑ์ มีการตรวจความปลอดภัยและสัมภาระ",
      "ko": "정문으로 입장하세요. 여행용 캐리어는 반입할 수 없으며 보안 및 소지품 검사가 있습니다.",
      "zh-CN": "请从正门入馆。禁止携带行李箱入馆，须接受安检和行李检查。",
      "vi": "Vào qua Cổng Chính. Không được mang va li vào; có kiểm tra an ninh và hành lý.",
      "fr": "Entrez par la porte principale. Les valises sont interdites ; contrôles de sécurité et des sacs à l’entrée.",
      "es": "Entre por la puerta principal. No se permiten maletas; hay controles de seguridad y de bolsos.",
    },
    accessibility: {
      en: 'Accessible toilets in exhibition buildings except Hyokeikan. Some entrances have steep ramps; ask staff for assistance. Wheelchair loans are available.',
      ja: '表慶館以外の展示館に多目的トイレ。一部入口は急勾配のため職員に相談。車いす貸出あり。',
      th: 'อาคารจัดแสดงมีห้องน้ำรถเข็นยกเว้น Hyokeikan บางทางเข้ามีทางลาดชัน ขอความช่วยเหลือเจ้าหน้าที่ได้ มีรถเข็นให้ยืม',
      "ko": "효케이칸을 제외한 전시관에 장애인용 화장실이 있습니다. 일부 입구에는 가파른 경사로가 있으므로 직원에게 도움을 요청하세요. 휠체어 대여도 가능합니다.",
      "zh-CN": "除表庆馆外，展览馆内设有无障碍厕所。一些入口有陡峭的坡道；向工作人员寻求帮助。提供轮椅借用服务。",
      "vi": "Có nhà vệ sinh phù hợp cho người khuyết tật trong các tòa nhà triển lãm, trừ Hyokeikan. Một số lối vào có đường dốc cao; hãy nhờ nhân viên hỗ trợ. Có xe lăn cho mượn.",
      "fr": "Toilettes accessibles dans les bâtiments d'exposition sauf Hyokeikan. Certaines entrées ont des rampes raides ; demandez de l’aide au personnel. Des prêts de fauteuils roulants sont disponibles.",
      "es": "Baños accesibles en edificios de exhibición excepto Hyokeikan. Algunas entradas tienen rampas empinadas; pida ayuda al personal. Préstamos para sillas de ruedas están disponibles.",
    },
    fieldSources: {
      hours: {
        source:
          'https://www.tnm.jp/modules/r_free_page/index.php?id=113&lang=en',
        reviewedAt: '2026-11-21',
      },
      admission: {
        source:
          'https://www.tnm.jp/modules/r_free_page/index.php?id=113&lang=en',
        reviewedAt: '2026-11-21',
      },
      booking: {
        source:
          'https://www.tnm.jp/modules/r_free_page/index.php?id=113&lang=en',
        reviewedAt: '2026-11-21',
      },
      entrance: {
        source: 'https://www.tnm.jp/modules/r_free_page/index.php?id=113&lang=en',
        reviewedAt: '2026-11-16',
      },
      accessibility: {
        source: 'https://www.tnm.jp/modules/r_free_page/index.php?id=128',
        reviewedAt: '2026-10-26',
      },
    },
  },
  'kyoto-museum': {
    source: 'https://www.kyohaku.go.jp/eng/visit/access/',
    infoSource: 'https://www.kyohaku.go.jp/eng/visit/info/',
    reviewedAt: '2026-10-24',
    minutes: 120,
    approach: {
      source: 'https://www.kyohaku.go.jp/jp/assets/visit/access/bus-map.pdf',
      label: {
        en: 'Bus-arrival map (PDF)',
        ja: 'バス乗降案内図（PDF）',
        th: 'แผนผังจุดรับส่งรถบัส (PDF)',
        "ko": "버스 도착 지도(PDF)",
        "zh-CN": "巴士抵达指引图（PDF）",
        "vi": "Bản đồ xe buýt đến (PDF)",
        "fr": "Plan d'arrivée des bus (PDF)",
        "es": "Mapa de llegada de autobuses (PDF)",
      },
      note: {
        en: 'For bus arrivals: visitors cannot enter at the West Gate and must continue on foot to the South Gate. This map does not verify a station-to-gate step-free route.',
        ja: 'バス乗降時の案内です。西門からは入館できず、南門まで徒歩で移動します。駅から南門までの段差のない経路を確認した地図ではありません。',
        th: 'สำหรับผู้มาทางรถบัส: เข้าทาง West Gate ไม่ได้ ต้องเดินต่อไป South Gate แผนผังนี้ไม่ได้ยืนยันเส้นทางไร้ขั้นบันไดจากสถานีถึงประตู',
        "ko": "버스로 오는 경우 서문으로 입장할 수 없으며 남문까지 걸어가야 합니다. 이 지도만으로 역에서 남문까지 계단 없이 이동할 수 있는지는 확인할 수 없습니다.",
        "zh-CN": "巴士抵达：游客无法从西门进入，必须继续步行至南门。此地图尚未确认从车站到出入口的无台阶路线。",
        "vi": "Đối với xe buýt đến: du khách không thể vào cổng phía Tây và phải đi bộ đến Cổng phía Nam. Bản đồ này không xác minh lộ trình không có bậc thang từ trạm đến cổng.",
        "fr": "Si vous arrivez en bus, l’accès visiteurs n’est pas possible par la porte ouest : continuez à pied jusqu’à la porte sud. Ce plan ne confirme pas un trajet sans marches depuis la gare jusqu’à cette entrée.",
        "es": "Si llega en autobús, no podrá entrar por la puerta oeste y deberá continuar a pie hasta la puerta sur. Este mapa no confirma una ruta sin escalones entre la estación y dicha entrada.",
      },
    },
    access: {
      en: 'Walk east along Shichijo Street for about seven minutes from Keihan Shichijo Station.',
      ja: '京阪七条駅から七条通を東へ徒歩約7分。',
      th: 'จากสถานีเคฮัง Shichijo เดินไปทางตะวันออกตามถนน Shichijo ประมาณ 7 นาที',
      "ko": "게이한 시치조역에서 시치조 거리를 따라 동쪽으로 약 7분 정도 걸어가세요.",
      "zh-CN": "从京阪七条站沿七条街向东步行约7分钟。",
      "vi": "Đi bộ về phía đông dọc theo Phố Shichijo từ Ga Keihan Shichijo khoảng bảy phút.",
      "fr": "Marchez vers l'est le long de la rue Shichijo pendant environ sept minutes depuis la gare de Keihan Shichijo.",
      "es": "Camine hacia el este por la calle Shichijo durante unos siete minutos desde la estación Keihan Shichijo.",
    },
    hours: {
      en: 'Genji (October 6–November 29, 2026): 09:00–17:30, last entry 17:00. Collection/garden-only days: 09:30–17:00, last entry 16:30. Fridays: all close 20:00, last entry 19:30. Normally closed Mondays (holiday: following day), plus December 28, 2026–January 1, 2027. December 1–20, 2026 is garden-only: galleries closed. Collection resumes December 22; check the calendar.',
      ja: '特別展「源氏物語」（2026/10/6〜11/29）は9:00〜17:30、最終入館17:00。名品ギャラリー・庭園のみは9:30〜17:00、最終16:30。金曜はいずれも20:00まで、最終19:30。原則月曜休館（祝日は翌日）、2026/12/28〜2027/1/1休館。2026/12/1〜20は庭園のみで展示室休止。名品ギャラリーは12/22再開。公式カレンダーも確認。',
      th: 'Genji วันที่ 6 ต.ค.–29 พ.ย. 2026 เปิด 09:00–17:30 น. เข้าสุดท้าย 17:00 น. วันที่จัดแสดงคอลเล็กชันของพิพิธภัณฑ์หรือเปิดเฉพาะสวน เปิด 09:30–17:00 น. เข้าสุดท้าย 16:30 น. ศุกร์ทุกแบบปิด 20:00 น. เข้าสุดท้าย 19:30 น. ปกติปิดจันทร์ (หากเป็นวันหยุดเลื่อนไปวันถัดไป) และ 28 ธ.ค. 2026–1 ม.ค. 2027 วันที่ 1–20 ธ.ค. 2026 เปิดเฉพาะสวน ห้องจัดแสดงปิด กลับมาจัดแสดงคอลเล็กชันวันที่ 22 ธ.ค. โปรดตรวจปฏิทินด้วย',
      "ko": "겐지 특별전(2026년 10월 6일~11월 29일)은 09:00~17:30, 마지막 입장 17:00입니다. 소장품 전시 또는 정원만 개방하는 날은 09:30~17:00, 마지막 입장 16:30입니다. 금요일에는 모두 20:00까지 운영하며 마지막 입장은 19:30입니다. 보통 월요일(공휴일이면 다음 날)과 2026년 12월 28일~2027년 1월 1일에 쉽니다. 2026년 12월 1~20일에는 정원만 개방하고 전시실은 닫습니다. 소장품 전시는 12월 22일 재개됩니다. 운영 일정을 확인하세요.",
      "zh-CN": "源氏特别展（2026年10月6日至11月29日）：09:00–17:30，最后入场17:00。馆藏展或仅开放庭园的日期：09:30–17:00，最后入场16:30。周五均延长至20:00，最后入场19:30。通常周一休馆（逢节假日顺延至次日），2026年12月28日至2027年1月1日也休馆。2026年12月1日至20日仅开放庭园，展厅关闭；12月22日恢复馆藏展。请确认日历。",
      "vi": "Genji (6 tháng 10 – 29 tháng 11 năm 2026): 09:00–17:30, vào cửa lần cuối 17:00. Ngày trưng bày bộ sưu tập của bảo tàng hoặc chỉ mở vườn: 09:30–17:00, vào cửa lần cuối lúc 16:30. Thứ Sáu: đóng cửa lúc 20:00, vào cửa lần cuối lúc 19:30. Thường đóng cửa vào thứ Hai (nếu trùng ngày lễ thì đóng cửa vào hôm sau) và từ ngày 28 tháng 12 năm 2026 đến ngày 1 tháng 1 năm 2027. Từ ngày 1 đến 20 tháng 12 năm 2026 chỉ mở cửa khu vườn, các phòng trưng bày đóng cửa. Các triển lãm bộ sưu tập mở lại ngày 22 tháng 12. Hãy kiểm tra lịch của bảo tàng.",
      "fr": "Genji (6 octobre–29 novembre 2026) : 09:00–17:30, dernière entrée 17:00. Jours d’exposition des collections ou d’ouverture du jardin seul : 09:30–17:00, dernière entrée 16:30. Le vendredi, tous ferment à 20:00, dernière entrée 19:30. Fermeture habituelle le lundi (le lendemain si le lundi est férié), ainsi que du 28 décembre 2026 au 1er janvier 2027. Du 1er au 20 décembre 2026, seul le jardin ouvre : les galeries sont fermées. Les expositions des collections reprennent le 22 décembre. Consultez le calendrier.",
      "es": "Genji (6 de octubre–29 de noviembre de 2026): 09:00–17:30, última entrada 17:00. Días de exposición de las colecciones del museo o de apertura solo del jardín: 09:30–17:00, última entrada 16:30. Los viernes todo cierra a las 20:00, última entrada 19:30. Normalmente cierra los lunes (si es festivo, al día siguiente) y del 28 de diciembre de 2026 al 1 de enero de 2027. Del 1 al 20 de diciembre de 2026 solo abre el jardín; las galerías están cerradas. Las exposiciones de las colecciones se reanudan el 22 de diciembre. Consulte el calendario.",
    },
    admission: {
      en: 'Genji (October 6–November 29, 2026), same-day: adult ¥2,200; university ¥1,200; high school ¥700. Collection: ¥700/¥350 adult/university; garden-only: ¥300/¥150. Student ID required. Genji advance ticket sales ended October 5; group rates and concessions have separate conditions. Confirm the visit type.',
      ja: '特別展「源氏物語」（2026/10/6〜11/29）の当日券は一般2,200円・大学生1,200円・高校生700円。名品ギャラリーは一般700円・大学生350円、庭園のみ300円・150円。学生証が必要。源氏物語展の前売販売は10/5終了。団体料金・減免は別条件。訪問日の公開区分を確認。',
      th: 'Genji วันที่ 6 ต.ค.–29 พ.ย. 2026 ตั๋ววันเข้า: ผู้ใหญ่ 2,200 นักศึกษามหาวิทยาลัย 1,200 มัธยมปลาย 700 เยน เข้าชมคอลเล็กชันของพิพิธภัณฑ์ ผู้ใหญ่/นักศึกษามหาวิทยาลัย 700/350 เยน เฉพาะสวน 300/150 เยน นักเรียน/นักศึกษาต้องแสดงบัตร การขายตั๋วล่วงหน้า Genji สิ้นสุด 5 ต.ค. หมู่คณะและการยกเว้นมีเงื่อนไขแยก ตรวจประเภทการเข้าชมตามวัน',
      "ko": "겐지 특별전(2026년 10월 6일~11월 29일) 당일권은 성인 2,200엔, 대학생 1,200엔, 고등학생 700엔입니다. 소장품 전시는 성인/대학생 700엔/350엔, 정원만 관람하면 300엔/150엔입니다. 학생증이 필요합니다. 겐지전 예매권 판매는 10월 5일 종료되었습니다. 단체 요금과 할인은 별도 조건이 있으므로 관람 유형을 확인하세요.",
      "zh-CN": "源氏特别展（2026年10月6日至11月29日）当日票：成人2,200日元、大学生1,200日元、高中生700日元。馆藏展成人/大学生票为700/350日元；仅庭园票为300/150日元。学生须出示学生证。源氏展预售票已于10月5日停售；团体票和优惠另有条件。请确认参观类型。",
      "vi": "Vé trong ngày cho triển lãm Genji (6 tháng 10 – 29 tháng 11 năm 2026): người lớn 2.200 yên, sinh viên đại học 1.200 yên, học sinh trung học phổ thông 700 yên. Vé xem bộ sưu tập: người lớn 700 yên, sinh viên đại học 350 yên. Vé chỉ vào vườn: 300 và 150 yên tương ứng. Học sinh và sinh viên cần xuất trình thẻ. Vé bán trước cho triển lãm Genji đã ngừng bán ngày 5 tháng 10. Giá vé đoàn và các diện ưu đãi có điều kiện riêng. Hãy kiểm tra loại vé theo ngày tham quan.",
      "fr": "Genji (6 octobre-29 novembre 2026), le jour même : adulte 2 200 ¥ ; étudiant à l’université 1 200 ¥ ; lycéen 700 ¥. Expositions des collections : 700 ¥/350 ¥ adulte/étudiant à l’université ; jardin uniquement : 300 ¥/150 ¥. Justificatif de scolarité requis pour les tarifs étudiants et lycéens. La prévente des billets pour Genji s'est terminée le 5 octobre ; les tarifs de groupe et les réductions ont des conditions distinctes. Confirmez le type de visite.",
      "es": "Genji (6 de octubre–29 de noviembre de 2026), entrada del día: adulto 2.200 ¥; estudiante universitario 1.200 ¥; estudiante de bachillerato 700 ¥. Exposiciones de las colecciones: adulto/universitario 700/350 ¥; solo jardín 300/150 ¥. Se exige carné de estudiante. La venta anticipada de Genji terminó el 5 de octubre; los grupos y descuentos tienen condiciones propias. Confirme el tipo de visita.",
    },
    booking: {
      en: 'The Tale of Genji special exhibition (October 6–November 29, 2026) does not require advance ticket reservations. Check the museum’s requirements for other exhibitions.',
      ja: '特別展「源氏物語 王朝のかがやき」（2026年10月6日〜11月29日）はチケットの事前予約不要。その他の展覧会の条件は博物館に確認してください。',
      th: 'นิทรรศการพิเศษ The Tale of Genji (6 ต.ค.–29 พ.ย. 2026) ไม่ต้องจองตั๋วล่วงหน้า ตรวจเงื่อนไขของนิทรรศการอื่นกับพิพิธภัณฑ์',
      "ko": "겐지 이야기 특별전(2026년 10월 6일~11월 29일)은 사전 티켓 예약이 필요하지 않습니다. 다른 전시회에 대한 박물관의 요구 사항을 확인하세요.",
      "zh-CN": "源氏物语特别展（2026年10月6日至11月29日）无需提前预订门票。检查博物馆对其他展览的要求。",
      "vi": "Triển lãm đặc biệt Tale of Genji (6 tháng 10 – 29 tháng 11 năm 2026) không yêu cầu đặt vé trước. Kiểm tra các yêu cầu của bảo tàng đối với các triển lãm khác.",
      "fr": "L'exposition spéciale Le Dit du Genji (du 6 octobre au 29 novembre 2026) ne nécessite pas de réservation de billets à l'avance. Vérifiez les exigences du musée pour les autres expositions.",
      "es": "La exposición especial La historia de Genji (6 de octubre–29 de noviembre de 2026) no exige reserva anticipada de entradas. Consulte las condiciones del museo para otras exposiciones.",
    },
    entrance: {
      en: 'Use the South Gate visitor entrance. The museum’s bus-arrival guide says visitors cannot enter at the West Gate and must continue to the South Gate.',
      ja: '来館者入口は南門です。博物館のバス乗降案内では、西門から入館できないため南門まで徒歩で移動するよう案内しています。',
      th: 'ใช้ทางเข้าผู้เข้าชมที่ South Gate คู่มือจุดรับส่งรถบัสของพิพิธภัณฑ์ระบุว่าเข้าทาง West Gate ไม่ได้ และต้องเดินต่อไปที่ South Gate',
      "ko": "남문 방문자 입구를 이용하세요. 박물관의 버스 도착 안내에 따르면 방문객은 서문으로 입장할 수 없으며 남문으로 계속 이동해야 합니다.",
      "zh-CN": "使用南门游客入口。博物馆的巴士到达指南称游客不能从西门进入，必须继续前往南门。",
      "vi": "Sử dụng lối vào dành cho du khách Cổng Nam. Hướng dẫn đón xe buýt của bảo tàng cho biết du khách không thể vào Cổng Tây và phải tiếp tục đến Cổng Nam.",
      "fr": "Utilisez l’entrée visiteurs de la porte sud. Le guide d’arrivée des bus du musée indique que les visiteurs ne peuvent pas entrer par la porte ouest et doivent continuer jusqu’à la porte sud.",
      "es": "Utilice la entrada para visitantes de la puerta sur. La guía de llegada de autobuses del museo dice que los visitantes no pueden ingresar por la puerta oeste y deben continuar hasta la puerta sur.",
    },
    accessibility: {
      en: 'A wheelchair ramp is at the South Gate. Accessible toilets on every floor, in the garden and South Gate area. Limited loan wheelchairs; ask staff. Strollers may be restricted in crowded galleries. Check the street approach separately.',
      ja: '南門に車いす用スロープがあります。各階・庭園・南門に多目的トイレ。貸出車いすは台数制限あり、職員に相談。混雑時は展示室のベビーカー利用制限あり。駅からの公道の経路は別途確認してください。',
      th: 'South Gate มีทางลาดรถเข็น มีห้องน้ำรถเข็นทุกชั้น ในสวนและบริเวณประตูใต้ รถเข็นให้ยืมมีจำนวนจำกัด ติดต่อเจ้าหน้าที่ ช่วงคนแน่นอาจจำกัดรถเข็นเด็กในห้องจัดแสดง ตรวจเส้นทางถนนจากสถานีแยกต่างหาก',
      "ko": "남문에 휠체어 경사로가 있습니다. 모든 층과 정원, 남문 구역에 장애인용 화장실이 있습니다. 대여 휠체어는 수량이 한정되어 있으므로 직원에게 문의하세요. 전시실이 혼잡하면 유모차 이용이 제한될 수 있습니다. 거리에서 접근하는 경로는 별도로 확인하세요.",
      "zh-CN": "南门设有轮椅坡道，各楼层、庭园及南门区域均设有无障碍厕所。可借用轮椅，数量有限，请向工作人员咨询。展厅拥挤时可能限制婴儿车进入；从街道前往的路线请另行确认。",
      "vi": "Một đoạn đường dành cho xe lăn nằm ở Cổng phía Nam. Nhà vệ sinh dành cho người khuyết tật ở mỗi tầng, trong sân vườn và khu vực Cổng Nam. Cho mượn xe lăn có giới hạn; hỏi nhân viên. Xe đẩy có thể bị hạn chế trong các phòng trưng bày đông đúc. Kiểm tra cách tiếp cận đường phố một cách riêng biệt.",
      "fr": "Une rampe pour fauteuils roulants se trouve à la porte sud. Toilettes accessibles à tous les étages, dans le jardin et dans la zone Porte Sud. Fauteuils roulants à prêt limité ; demandez au personnel. Les poussettes peuvent être restreintes dans les galeries bondées. Vérifiez l'approche de la rue séparément.",
      "es": "Hay una rampa para sillas de ruedas en la puerta sur. Aseos accesibles en todas las plantas, en el jardín y en la zona de la Puerta Sur. Préstamo limitado de sillas de ruedas; pregunte al personal. Los cochecitos pueden estar restringidos en galerías abarrotadas. Compruebe por separado el recorrido de acceso desde la calle.",
    },
    fieldSources: {
      booking: {
        source: 'https://www.kyohaku.go.jp/eng/',
        reviewedAt: '2026-11-19',
        validThrough: '2026-11-29',
        applicablePeriods: [
          { from: '2026-10-06', through: '2026-11-29' },
        ],
      },
      hours: {
        source: 'https://www.kyohaku.go.jp/eng/visit/info/',
        reviewedAt: '2026-11-26',
      },
      admission: {
        source: 'https://www.kyohaku.go.jp/eng/visit/info/',
        reviewedAt: '2026-11-26',
      },
      entrance: {
        source: 'https://www.kyohaku.go.jp/jp/assets/visit/access/bus-map.pdf',
        reviewedAt: '2026-10-31',
      },
      accessibility: {
        source: 'https://www.kyohaku.go.jp/eng/visit/accessibility/',
        reviewedAt: '2026-10-31',
      },
    },
  },
  'pref:kumamoto:suizenji-jojuen': {
    source:
      'https://www.japan.travel/en/japans-local-treasures/suizenji-jojuen-garden-2020/',
    reviewedAt: '2026-10-25',
    access: {
      en: 'About four minutes on foot from Suizenji Park tram stop, or ten minutes from JR Shin-Suizenji Station.',
      ja: '市電水前寺公園停留場から徒歩約4分、JR新水前寺駅から約10分。',
      th: 'เดินประมาณ 4 นาทีจากป้ายรถราง Suizenji Park หรือประมาณ 10 นาทีจาก JR Shin-Suizenji',
      "ko": "스이젠지 공원 트램 정류장에서 도보로 약 4분, JR 신스이젠지역에서 10분 거리에 있습니다.",
      "zh-CN": "从水前寺公园电车站步行约4分钟，从JR新水前寺站步行约10分钟。",
      "vi": "Khoảng bốn phút đi bộ từ trạm xe điện Công viên Suizenji hoặc mười phút từ Ga JR Shin-Suizenji.",
      "fr": "À environ quatre minutes à pied de l'arrêt de tramway Suizenji Park ou dix minutes de la gare JR Shin-Suizenji.",
      "es": "A unos cuatro minutos a pie desde la parada de tranvía Suizenji Park, o a diez minutos desde la estación JR Shin-Suizenji.",
    },
    fieldSources: {
      hours: {
        source: 'https://www.suizenji.or.jp/en/guide/',
        reviewedAt: '2026-11-24',
      },
      admission: {
        source: 'https://www.suizenji.or.jp/en/guide/',
        reviewedAt: '2026-11-24',
      },
      booking: {
        source: 'https://www.suizenji.or.jp/en/guide/',
        reviewedAt: '2026-11-24',
      },
      entrance: {
        source: 'https://www.suizenji.or.jp/en/guide/',
        reviewedAt: '2026-10-27',
      },
      accessibility: {
        source: 'https://www.suizenji.or.jp/en/guide/',
        reviewedAt: '2026-10-27',
      },
    },
    hours: {
      en: 'Daily 08:30–17:00; last entry 16:30. Event hours can differ.',
      ja: '毎日8:30〜17:00、最終入園16:30。催事時は変更あり。',
      th: 'ทุกวัน 08:30–17:00 น. เข้าสุดท้าย 16:30 น. ช่วงงานกิจกรรมอาจเปลี่ยนเวลา',
      "ko": "매일 08:30~17:00; 마지막 입장 16:30. 행사시간은 다를 수 있습니다.",
      "zh-CN": "每日 08:30–17:00；最后入场时间为 16:30。活动时间可能有所不同。",
      "vi": "Hàng ngày 08:30–17:00; lượt vào cuối cùng 16:30. Giờ sự kiện có thể khác nhau.",
      "fr": "Tous les jours de 8h30 à 17h00 ; dernière entrée 16h30. Les heures des événements peuvent différer.",
      "es": "Todos los días de 08:30 a 17:00; última entrada 16:30. Los horarios del evento pueden diferir.",
    },
    admission: {
      en: 'Ages 16+: ¥500; ages 6–15: ¥200. Check separate group and certificate-holder rules.',
      ja: '16歳以上500円、6〜15歳200円。団体・手帳割引は別途条件を確認。',
      th: 'อายุ 16 ปีขึ้นไป 500 เยน อายุ 6–15 ปี 200 เยน ส่วนลดหมู่คณะและผู้ถือบัตรมีเงื่อนไขแยก',
      "ko": "16세 이상은 500엔, 6~15세는 200엔입니다. 단체 및 증명서 소지자의 별도 이용 조건을 확인하세요.",
      "zh-CN": "16岁及以上500日元；6至15岁200日元。团体和相关证件持有者的规定请另行确认。",
      "vi": "Từ 16 tuổi trở lên: ¥500; 6–15 tuổi: 200 yên. Kiểm tra các quy tắc nhóm và người giữ chứng chỉ riêng biệt.",
      "fr": "16 ans et plus : 500 ¥ ; 6 à 15 ans : 200 ¥. Vérifiez les règles distinctes pour les groupes et les titulaires de certificat.",
      "es": "De 16 años en adelante: 500 ¥; de 6 a 15 años: 200 ¥. Consulte las condiciones específicas para grupos y titulares de certificados.",
    },
    booking: {
      en: 'Japanese/English guided tours require advance contact and an extra fee.',
      ja: '日本語・英語ガイドは事前連絡が必要で別料金。',
      th: 'ทัวร์มีไกด์ภาษาญี่ปุ่นหรืออังกฤษต้องติดต่อล่วงหน้าและมีค่าใช้จ่ายเพิ่ม',
      "ko": "일본어/영어 가이드 투어는 사전 연락이 필요하며 추가 요금이 부과됩니다.",
      "zh-CN": "日语/英语导游服务需要提前联系并收取额外费用。",
      "vi": "Các chuyến tham quan có hướng dẫn viên tiếng Nhật/tiếng Anh yêu cầu liên hệ trước và phải trả thêm phí.",
      "fr": "Les visites guidées en japonais/anglais nécessitent un contact préalable et des frais supplémentaires.",
      "es": "Las visitas guiadas en japonés/inglés requieren contacto previo y una tarifa adicional.",
    },
    entrance: {
      en: 'Use Main or North Gate. East, South and Soseki gates are closed at review.',
      ja: '正門・北門を利用。確認時点で東門・南門・漱石門は閉鎖中。',
      th: 'ใช้ประตูหลักหรือประตูเหนือ ประตูตะวันออก ใต้ และ Soseki ปิดอยู่ ณ วันที่ตรวจสอบ',
      "ko": "정문이나 북문을 이용하세요. 동쪽, 남쪽 및 소세키 게이트는 정보 확인 당시 폐쇄되어 있었습니다.",
      "zh-CN": "使用正门或北门。东门、南门和漱石门在信息核查时关闭。",
      "vi": "Sử dụng Cổng chính hoặc Cổng Bắc. Các cổng Đông, Nam và Soseki đang đóng cửa tại thời điểm kiểm tra thông tin.",
      "fr": "Utilisez la porte principale ou nord. Les portes Est, Sud et Soseki sont fermées au moment de la vérification.",
      "es": "Utilice la puerta principal o norte. Las puertas Este, Sur y Soseki estaban cerradas en la fecha de comprobación.",
    },
    accessibility: {
      en: 'Four loan wheelchairs at the Main Gate ticket office. Ostomate facilities at east toilets; nursing room in the exhibition hall. This does not confirm every path is step-free.',
      ja: '正門券売所に貸出車いす4台。東トイレにオストメイト設備、展示館に授乳室。全経路の段差解消を保証する情報ではありません。',
      th: 'ยืมรถเข็นได้ 4 คันที่เคาน์เตอร์ประตูหลัก ห้องน้ำตะวันออกมีอุปกรณ์รองรับถุงทวารเทียม ห้องให้นมอยู่ในอาคารนิทรรศการ ไม่ได้ยืนยันว่าทุกทางไร้บันได',
      "ko": "정문 매표소에서 휠체어 4대를 대여합니다. 동쪽 화장실에는 장루·요루 이용자를 위한 설비가 있으며 전시관에는 수유실이 있습니다. 모든 경로에 계단이 없다는 뜻은 아닙니다.",
      "zh-CN": "正门售票处备有4辆可借用轮椅。东侧厕所设有造口护理设施，展厅内设有哺乳室。此信息并不代表每条道路均无台阶。",
      "vi": "Cho mượn bốn chiếc xe lăn tại phòng vé Cổng Chính. Cơ sở Ostomate tại nhà vệ sinh phía đông; phòng cho con bú trong phòng triển lãm. Điều này không xác nhận mọi lối đi đều không có bậc thang.",
      "fr": "Quatre fauteuils roulants en prêt à la billetterie de la porte principale. Installations pour stomisés dans les toilettes est ; salle de allaitement dans le hall d'exposition. Cela ne confirme pas que chaque chemin est sans marches.",
      "es": "Cuatro sillas de ruedas en préstamo en la taquilla de la puerta principal. Instalaciones para ostomizados en los baños del este; Sala de lactancia en la sala de exposiciones. Esto no confirma que todos los caminos estén sin escalones.",
    },
  },
  'pref:tochigi:nikko-toshogu': {
    source: 'https://www.japan.travel/en/spot/1482/',
    reviewedAt: '2026-10-25',
    access: {
      en: 'From JR or Tobu Nikko, take the World Heritage sightseeing bus (about 15 minutes). Walking from the station takes about 45 minutes.',
      ja: 'JR・東武日光駅から世界遺産めぐりバス約15分。駅から徒歩では約45分。',
      th: 'จาก JR หรือ Tobu Nikko ใช้บัสชมมรดกโลกประมาณ 15 นาที หากเดินจากสถานีใช้ประมาณ 45 นาที',
      "ko": "JR이나 도부닛코에서 세계유산 관광버스를 타세요(약 15분). 역에서 도보로 약 45분 정도 소요됩니다.",
      "zh-CN": "从JR或东武日光乘坐世界遗产观光巴士（约15分钟）。从车站步行约需45分钟。",
      "vi": "Từ JR hoặc Tobu Nikko, đi xe buýt tham quan Di sản Thế giới (khoảng 15 phút). Đi bộ từ nhà ga mất khoảng 45 phút.",
      "fr": "Depuis JR ou Tobu Nikko, prenez le bus touristique du patrimoine mondial (environ 15 minutes). Marcher depuis la gare prend environ 45 minutes.",
      "es": "Desde JR o Tobu Nikko, tome el autobús turístico World Heritage (unos 15 minutos). Caminar desde la estación dura unos 45 minutos.",
    },
    fieldSources: {
      booking: {
        source: 'https://www.visitnikko.jp/en/spots/nikko-toshogu-shrine/',
        reviewedAt: '2026-11-24',
      },
    },
    booking: {
      en: 'The city guide’s linked online vouchers must be exchanged at Tobu-Nikko Station Tourist Center, not the shrine entrance. Check your selected product’s exchange instructions.',
      ja: '市観光案内のオンライン引換券は東武日光駅ツーリストセンターで交換。神社入口では交換不可。購入商品の引換条件を確認。',
      th: 'เวาเชอร์ออนไลน์ที่คู่มือท่องเที่ยวเมืองลิงก์ไว้ต้องแลกที่ Tobu-Nikko Station Tourist Center ไม่ใช่ทางเข้าศาลเจ้า ตรวจเงื่อนไขของตั๋วที่เลือก',
      "ko": "시티 가이드 연계 온라인 바우처는 신사 입구가 아닌 도부닛코역 관광센터에서 교환해야 합니다. 선택한 상품의 교환 안내를 확인하세요.",
      "zh-CN": "城市指南所链接的网上凭证须在东武日光站游客中心兑换，不能在神社入口兑换。请查看所选产品的凭证兑换说明。",
      "vi": "Các voucher trực tuyến được liên kết của hướng dẫn viên thành phố phải được đổi tại Trung tâm du lịch ga Tobu-Nikko chứ không phải lối vào đền thờ. Kiểm tra hướng dẫn trao đổi sản phẩm đã chọn của bạn.",
      "fr": "Les bons en ligne liés au guide de la ville doivent être échangés au centre touristique de la gare de Tobu-Nikko, et non à l'entrée du sanctuaire. Vérifiez les instructions d’échange du produit sélectionné.",
      "es": "Los vales en línea vinculados a la guía de la ciudad deben canjearse en el centro turístico de la estación Tobu-Nikko, no en la entrada del santuario. Consulta las instrucciones de cambio del producto seleccionado.",
    },
  },
  'pref:fukuoka:dazaifu-tenmangu': {
    source: 'https://www.japan.travel/en/spot/798/',
    reviewedAt: '2026-10-25',
    access: {
      en: 'From Nishitetsu Fukuoka (Tenjin), change at Futsukaichi for Dazaifu. The shrine is about five minutes on foot from Dazaifu Station.',
      ja: '西鉄福岡（天神）から二日市で乗り換え太宰府へ。太宰府駅から徒歩約5分。',
      th: 'จาก Nishitetsu Fukuoka (Tenjin) เปลี่ยนที่ Futsukaichi ไป Dazaifu แล้วเดินจากสถานีประมาณ 5 นาที',
      "ko": "니시테츠 후쿠오카(텐진)에서 후쓰카이치에서 다자이후로 환승하세요. 신사는 다자이후역에서 도보로 약 5분 거리에 있습니다.",
      "zh-CN": "从西铁福冈（天神）出发，在二日市换乘前往太宰府。从太宰府站步行约5分钟。",
      "vi": "Từ Nishitetsu Fukuoka (Tenjin), đổi tàu ở Futsukaichi để đến Dazaifu. Đền thờ cách Ga Dazaifu khoảng năm phút đi bộ.",
      "fr": "Depuis Nishitetsu Fukuoka (Tenjin), changement à Futsukaichi pour Dazaifu. Le sanctuaire se trouve à environ cinq minutes à pied de la gare de Dazaifu.",
      "es": "Desde Nishitetsu Fukuoka (Tenjin), transbordo en Futsukaichi a Dazaifu. El santuario está a unos cinco minutos a pie desde la estación Dazaifu.",
    },
    fieldSources: {
      hours: {
        source: 'https://www.dazaifutenmangu.or.jp/',
        reviewedAt: '2026-11-24',
      },
      admission: {
        source: 'https://www.dazaifutenmangu.or.jp/en/plan/faq/',
        reviewedAt: '2026-11-24',
      },
    },
    hours: {
      en: 'Opens 06:00 from the spring equinox, 06:30 from the autumn equinox. Closes 19:00 Apr–May/Sep–Nov, 19:30 Jun–Aug, 18:30 Dec–Mar. Check temporary changes.',
      ja: '春分の日から6:00、秋分の日から6:30開門。閉門は4〜5月・9〜11月19:00、6〜8月19:30、12〜3月18:30。臨時変更も確認。',
      th: 'เปิด 06:00 น. ตั้งแต่วันวสันตวิษุวัต และ 06:30 น. ตั้งแต่วันศารทวิษุวัต ปิด 19:00 น. เม.ย.–พ.ค./ก.ย.–พ.ย., 19:30 น. มิ.ย.–ส.ค., 18:30 น. ธ.ค.–มี.ค. ตรวจการเปลี่ยนเวลาชั่วคราวด้วย',
      "ko": "춘분부터 06:00, 추분부터 06:30에 개장합니다. 4월~5월/9월~11월 19:00, 6월~8월 19:30, 12월~3월 18:30에 마감됩니다. 임시 변경 사항을 확인하세요.",
      "zh-CN": "从春分起06:00开放，从秋分起06:30开放。闭门时间：4月至5月及9月至11月19:00，6月至8月19:30，12月至3月18:30。临时调整请另行确认。",
      "vi": "Mở cửa lúc 06:00 từ điểm xuân phân, 06:30 từ điểm thu phân. Đóng cửa 19:00 Tháng 4–Tháng 5/Tháng 9–Tháng 11, 19:30 Tháng 6–Tháng 8, 18:30 Tháng 12–Tháng 3. Kiểm tra những thay đổi tạm thời",
      "fr": "Ouverture à 06:00 à partir de l’équinoxe de printemps, à 06:30 à partir de l’équinoxe d’automne. Fermeture à 19:00 en avril–mai et septembre–novembre, à 19:30 en juin–août, à 18:30 en décembre–mars. Vérifiez les changements temporaires.",
      "es": "Abre a las 06:00 a partir del equinoccio de primavera y a las 06:30 a partir del equinoccio de otoño. Cierra a las 19:00 en abril–mayo y septiembre–noviembre; a las 19:30 en junio–agosto; a las 18:30 en diciembre–marzo. Compruebe los cambios temporales.",
    },
    admission: {
      en: 'Ordinary worship and shrine grounds are free. On-site museums and nearby attractions charge separately.',
      ja: '通常参拝・境内は無料。境内の博物館や周辺施設は別途有料。',
      th: 'สักการะตามปกติและเดินในบริเวณศาลเจ้าฟรี พิพิธภัณฑ์ในพื้นที่และสถานที่ใกล้เคียงคิดค่าเข้าแยก',
      "ko": "일반 참배와 신사 경내는 무료입니다. 현장 박물관과 인근 관광 명소에는 별도 요금이 부과됩니다.",
      "zh-CN": "一般的参拜和神社场地都是免费的。现场博物馆和附近的景点单独收费。",
      "vi": "Việc thờ cúng thông thường và khuôn viên đền thờ đều miễn phí. Bảo tàng trong khuôn viên và các điểm tham quan gần đó tính phí riêng.",
      "fr": "La visite ordinaire pour prier et l’accès à l’enceinte du sanctuaire sont gratuits. Les musées sur place et les attractions voisines sont payants séparément.",
      "es": "El culto ordinario y los terrenos del santuario son gratuitos. Los museos en el lugar y las atracciones cercanas cobran por separado.",
    },
  },
  'pref:hiroshima:itsukushima-shrine': {
    source:
      'https://www.japan.travel/en/world-heritage/itsukushima-shinto-shrine/',
    reviewedAt: '2026-10-25',
    access: {
      en: 'From Hiroshima take JR to Miyajimaguchi (about 30 minutes), a ferry to Miyajima (about 10 minutes), then walk about 10 minutes to the shrine.',
      ja: '広島からJRで宮島口へ約30分、フェリーで宮島へ約10分、神社まで徒歩約10分。',
      th: 'จาก Hiroshima ใช้ JR ถึง Miyajimaguchi ราว 30 นาที ต่อเรือไป Miyajima ราว 10 นาที แล้วเดินถึงศาลเจ้าอีกประมาณ 10 นาที',
      "ko": "히로시마에서 JR을 타고 미야지마구치까지(약 30분), 미야지마까지 페리를 타고(약 10분) 그런 다음 약 10분 정도 걸어서 신사까지 가세요.",
      "zh-CN": "从广岛乘坐JR到宫岛口（约30分钟），再乘坐渡轮到宫岛（约10分钟），然后步行约10分钟到达神社。",
      "vi": "Từ Hiroshima đi JR đến Miyajimaguchi (khoảng 30 phút), đi phà tới Miyajima (khoảng 10 phút), sau đó đi bộ khoảng 10 phút là đến đền.",
      "fr": "Depuis Hiroshima, prenez le JR jusqu'à Miyajimaguchi (environ 30 minutes), un ferry pour Miyajima (environ 10 minutes), puis marchez environ 10 minutes jusqu'au sanctuaire.",
      "es": "Desde Hiroshima, tome JR hasta Miyajimaguchi (unos 30 minutos), un ferry hasta Miyajima (unos 10 minutos) y luego camine unos 10 minutos hasta el santuario.",
    },
    fieldSources: {
      hours: {
        source: 'https://itsukushimajinja.jp/en/admission.html',
        reviewedAt: '2026-11-24',
      },
      admission: {
        source: 'https://itsukushimajinja.jp/en/admission.html',
        reviewedAt: '2026-11-24',
      },
    },
    hours: {
      en: 'Normally opens 06:30. Closes 18:00 Mar 1–Oct 14, 17:30 Oct 15–Nov and Jan 4–Feb, 17:00 Dec. Jan 1–3 use special hours.',
      ja: '通常6:30開門。閉門は3/1〜10/14が18:00、10/15〜11月・1/4〜2月が17:30、12月17:00。1/1〜3は特別時間。',
      th: 'ปกติเปิด 06:30 น. ปิด 18:00 น. วันที่ 1 มี.ค.–14 ต.ค., 17:30 น. วันที่ 15 ต.ค.–พ.ย. และ 4 ม.ค.–ก.พ., 17:00 น. ใน ธ.ค. วันที่ 1–3 ม.ค. ใช้เวลาพิเศษ',
      "ko": "보통 06:30에 엽니다. 폐문은 3월 1일~10월 14일 18:00, 10월 15일~11월 및 1월 4일~2월 17:30, 12월 17:00입니다. 1월 1~3일은 특별 운영 시간입니다.",
      "zh-CN": "通常06:30开放。闭门时间：3月1日至10月14日18:00；10月15日至11月以及1月4日至2月17:30；12月17:00。1月1日至3日采用特别开放时间。",
      "vi": "Thường mở cửa lúc 06:30. Đóng cửa lúc 18:00 từ 1/3–14/10; 17:30 từ 15/10–tháng 11 và từ 4/1–tháng 2; 17:00 trong tháng 12. Ngày 1–3/1 áp dụng giờ đặc biệt.",
      "fr": "Ouverture habituelle à 06:30. Fermeture à 18:00 du 1er mars au 14 octobre ; à 17:30 du 15 octobre à novembre et du 4 janvier à février ; à 17:00 en décembre. Horaires spéciaux du 1er au 3 janvier.",
      "es": "Normalmente abre a las 06:30. Cierra a las 18:00 del 1 de marzo al 14 de octubre; a las 17:30 del 15 de octubre a noviembre y del 4 de enero a febrero; y a las 17:00 en diciembre. Del 1 al 3 de enero hay horarios especiales.",
    },
    admission: {
      en: 'Shrine: adults ¥300; high school ¥200; elementary/junior high ¥100. Treasure Hall and combined tickets differ.',
      ja: '神社：大人300円、高校生200円、小中学生100円。宝物館・共通券は別料金。',
      th: 'ศาลเจ้า: ผู้ใหญ่ 300 เยน มัธยมปลาย 200 เยน ประถมและมัธยมต้น 100 เยน หอสมบัติและตั๋วรวมมีราคาแยก',
      "ko": "신사 입장료는 성인 300엔, 고등학생 200엔, 초·중학생 100엔입니다. 보물관과 통합 입장권의 요금은 다릅니다.",
      "zh-CN": "神社：成人300日元；高中生200日元；中小学生100日元。宝物馆和联票有所不同。",
      "vi": "Đền thờ: người lớn ¥300; trung học phổ thông 200 yên; tiểu học/trung học cơ sở 100 yên. Phòng kho báu và vé kết hợp khác nhau.",
      "fr": "Sanctuaire : adultes 300 ¥ ; lycéen 200 ¥ ; écoliers/collégiens 100 ¥. La Salle du Trésor et les billets combinés diffèrent.",
      "es": "Santuario: adultos 300 ¥; estudiantes de bachillerato 200 ¥; escolares de primaria y secundaria básica 100 ¥. El Salón del Tesoro y las entradas combinadas tienen otras tarifas.",
    },
  },
}
export function visitFor(place: Pick<Place, 'id'>) {
  return visitDetails[canonicalPlaceId(place.id)]
}
export const placeCategory = (place: Place) => place.category

export function visitSource(
  visit: Visit,
  field: keyof NonNullable<Visit['fieldSources']>,
): VisitSource {
  return (
    visit.notApplicable?.[field] ||
    visit.fieldSources?.[field] || {
      source:
        (field === 'hours' || field === 'admission') && visit.infoSource
          ? visit.infoSource
          : visit.source,
      reviewedAt: visit.reviewedAt,
    }
  )
}

export const reviewDays: Record<VisitField, number> = {
  access: 180,
  entrance: 180,
  hours: 30,
  admission: 30,
  booking: 30,
  accessibility: 90,
}

export function fieldApplicability(
  visit: Visit | undefined,
  field: VisitField,
  visitDate?: string,
) {
  if (!visit || (!visit[field] && !visit.notApplicable?.[field])) return
  const periods = visitSource(visit, field).applicablePeriods
  if (!periods?.length) return
  if (
    !visitDate ||
    !/^\d{4}-\d{2}-\d{2}$/.test(visitDate) ||
    !Number.isFinite(Date.parse(`${visitDate}T12:00:00Z`)) ||
    new Date(`${visitDate}T12:00:00Z`).toISOString().slice(0, 10) !== visitDate
  )
    return 'dateNeeded' as const
  return periods.some(
    ({ from, through }) => from <= visitDate && visitDate <= through,
  )
    ? ('inPeriod' as const)
    : ('outsidePeriod' as const)
}

export function fieldReview(
  visit: Visit | undefined,
  field: VisitField,
  today: string,
) {
  if (!visit || (!visit[field] && !visit.notApplicable?.[field]))
    return { status: 'unverified' as const }
  const source = visitSource(visit, field)
  const nextReviewBy = new Date(
    Date.parse(source.reviewedAt) + reviewDays[field] * 86400000,
  )
    .toISOString()
    .slice(0, 10)
  return {
    status:
      source.validThrough && today > source.validThrough
        ? ('expired' as const)
        : today > nextReviewBy
          ? ('overdue' as const)
          : visit.notApplicable?.[field]
            ? ('notApplicable' as const)
            : ('reviewed' as const),
    source: source.source,
    reviewedAt: source.reviewedAt,
    nextReviewBy,
    validThrough: source.validThrough,
  }
}
