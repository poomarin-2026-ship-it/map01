export type MapZoneId = 'front' | 'center' | 'left' | 'right';

export interface MapLocation {
  id: string;
  name: string;
  subtitle: string;
  zone: MapZoneId;
  zoneLabel: string;
  /** World X, Z center of the 3D landmark */
  position: [number, number];
  /** Vertical offset above ground for the floating Thai label */
  labelHeight: number;
  /** Preferred camera offset [dx, dy, dz] when zooming into this location */
  cameraOffset: [number, number, number];
  /** Priority for screen-space label de-cluttering (1 = highest) */
  priority: 1 | 2 | 3;
  description: string;
  highlights: string[];
}

export const ZONE_META: Record<
  MapZoneId,
  { label: string; color: string; dotColor: string }
> = {
  front: {
    label: 'ด้านหน้า (ทิศใต้)',
    color: '#b45309',
    dotColor: '#f59e0b',
  },
  center: {
    label: 'โซนกลาง',
    color: '#be185d',
    dotColor: '#ec4899',
  },
  left: {
    label: 'โซนซ้าย',
    color: '#0f766e',
    dotColor: '#14b8a6',
  },
  right: {
    label: 'โซนขวา',
    color: '#15803d',
    dotColor: '#22c55e',
  },
};

export const OVERVIEW_CAMERA = {
  position: [-3, 40, 56] as [number, number, number],
  target: [-3.5, 0, 2] as [number, number, number],
};

export const MAP_LOCATIONS: MapLocation[] = [
  // ===== ด้านหน้า (ทิศใต้) =====
  {
    id: 'entrance-sign',
    name: 'ศูนย์การเรียนรู้เศรษฐกิจพอเพียง',
    subtitle: 'ป้ายทางเข้าหลัก (ทิศใต้)',
    zone: 'front',
    zoneLabel: 'ด้านหน้า (ทิศใต้)',
    position: [0, 26],
    labelHeight: 6.2,
    cameraOffset: [0, 7.5, 16],
    priority: 1,
    description:
      'ซุ้มประตูไม้และป้ายชื่อทางเข้าศูนย์การเรียนรู้เศรษฐกิจพอเพียง จุดเริ่มต้นของเส้นทางศึกษาดูงานฐานการเรียนรู้ชีววิถีภายในโรงเรียน',
    highlights: ['ป้ายชื่อทางเข้า', 'ซุ้มประตูไม้', 'ทางเดินหลักสู่โซนกลาง'],
  },
  {
    id: 'front-fence',
    name: 'รั้วซ้ายขวา',
    subtitle: 'แนวรั้วด้านหน้าทิศใต้',
    zone: 'front',
    zoneLabel: 'ด้านหน้า (ทิศใต้)',
    position: [-14, 26.5],
    labelHeight: 3.2,
    cameraOffset: [-4, 6.5, 13],
    priority: 3,
    description:
      'แนวรั้วไม้ธรรมชาติทอดยาวทั้งฝั่งซ้ายและขวาของประตูทางเข้า ล้อมรอบพื้นที่ศูนย์การเรียนรู้เพื่อความเป็นสัดส่วนและสวยงาม',
    highlights: ['รั้วไม้แนวยาวซ้าย-ขวา', 'พุ่มไม้ริมรั้ว', 'จุดเริ่มต้นแนวเขต'],
  },

  // ===== โซนกลาง =====
  {
    id: 'pink-creeper-arch',
    name: 'ซุ้มพวงชมพู',
    subtitle: 'ซุ้มโค้งกลางทางเดินและโอ่งน้ำ 6 ใบ',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    position: [0, 8],
    labelHeight: 6.2,
    cameraOffset: [8, 7, 13],
    priority: 1,
    description:
      'ซุ้มโค้งประดับดอกพวงชมพูสีชมพูสดใส ตั้งตระหง่านกลางทางเดินหินอ่อน ขนาบข้างด้วยโอ่งน้ำดินเผาขนาดใหญ่ 6 ใบ สำหรับกักเก็บน้ำและปรับภูมิทัศน์',
    highlights: ['ดอกพวงชมพูบานสะพรั่ง', 'โอ่งน้ำโบราณ 6 ใบ', 'แนวพุ่มไม้สองข้างทาง'],
  },
  {
    id: 'chrysanthemum',
    name: 'ดอกเก็กฮวย',
    subtitle: 'แปลงดอกเก็กฮวยสีเหลืองทอง',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    position: [-12, -18],
    labelHeight: 3.4,
    cameraOffset: [7, 7, 12],
    priority: 1,
    description:
      'ทุ่งดอกเก็กฮวยสีเหลืองอร่ามพร้อมทางเดินดินตรงกลางสำหรับเก็บเกี่ยวผลผลิตและทำน้ำสมุนไพรเพื่อสุขภาพ',
    highlights: ['ดอกเก็กฮวยออร์แกนิก', 'แปรรูปชาสมุนไพร', 'ร่มเงาไม้ยืนต้นด้านหลัง'],
  },
  {
    id: 'chicken-coop',
    name: 'เล้าไก่',
    subtitle: 'ฐานเลี้ยงไก่ไข่อารมณ์ดี',
    zone: 'center',
    zoneLabel: 'โซนกลาง',
    position: [-23, -3.5],
    labelHeight: 4.3,
    cameraOffset: [9, 6.5, 10],
    priority: 1,
    description:
      'โรงเรือนเลี้ยงไก่ไข่แบบปล่อยลาน มีคอกไม้ระบายอากาศดี แม่ไก่ช่วยกำจัดเศษวัชพืชและให้มูลไก่สำหรับทำปุ๋ยหมัก',
    highlights: ['ไก่ไข่ปล่อยลาน', 'โรงเรือนโปร่งสบาย', 'มูลไก่ทำปุ๋ยหมัก'],
  },

  // ===== โซนซ้าย =====
  {
    id: 'reception',
    name: 'ซุ้มรับรอง',
    subtitle: 'อาคารต้อนรับและนิทรรศการ',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-15, 20],
    labelHeight: 5.5,
    cameraOffset: [10, 7, 11],
    priority: 1,
    description:
      'อาคารรับรองหลังคากระเบื้องสีส้มสำหรับต้อนรับคณะศึกษาดูงาน จัดแสดงองค์ความรู้เศรษฐกิจพอเพียงและจุดพักผ่อน',
    highlights: ['จุดต้อนรับผู้เยี่ยมชม', 'ห้องจัดแสดงผลงาน', 'โคมไฟส่องสว่างยามค่ำ'],
  },
  {
    id: 'dragon-tea',
    name: 'ชาเสือมังกร',
    subtitle: 'ศาลาและแปลงสมุนไพรชาเสือมังกร',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-15, 11.5],
    labelHeight: 5.0,
    cameraOffset: [10, 6.5, 10],
    priority: 2,
    description:
      'เรือนหลังคาแดงและแปลงปลูกสมุนไพรชาเสือมังกร พืชสมุนไพรท้องถิ่นที่นำมาตากแห้งและชงเป็นเครื่องดื่มต้อนรับแขก',
    highlights: ['แปลงสมุนไพรท้องถิ่น', 'โรงเรือนตากใบชา', 'ชิมชาสมุนไพรสด'],
  },
  {
    id: 'pig-pen',
    name: 'คอกหมู',
    subtitle: 'ฐานเลี้ยงสุกรหลุมชีวภาพ',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-25.5, 15.5],
    labelHeight: 4.5,
    cameraOffset: [10, 6.5, 10],
    priority: 1,
    description:
      'คอกหมูหลุมไร้กลิ่น ใช้จุลินทรีย์ EM ผสมแกลบและขี้เลื่อยรองพื้นคอก ช่วยลดกลิ่นและผลิตปุ๋ยอินทรีย์คุณภาพสูง',
    highlights: ['สุกรหลุมไร้กลิ่น', 'ปูพื้นด้วยแกลบและ EM', 'โรงเรือนหลังคาแดง'],
  },
  {
    id: 'microorganism-bank',
    name: 'ธนาคารจุลินทรีย์',
    subtitle: 'เรือนไม้เก็บรักษาหัวเชื้อจุลินทรีย์',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-25.5, 5.5],
    labelHeight: 4.8,
    cameraOffset: [10, 6.5, 10],
    priority: 2,
    description:
      'เรือนไม้สไตล์กระท่อมซุงสำหรับเพาะเลี้ยงและจัดเก็บหัวเชื้อจุลินทรีย์ท้องถิ่น น้ำหมักชีวภาพ และสารไล่แมลงธรรมชาติ',
    highlights: ['หัวเชื้อจุลินทรีย์ท้องถิ่น', 'ถังหมักชีวภาพ', 'แจกจ่ายน้ำหมักชุมชน'],
  },
  {
    id: 'em-plot',
    name: 'แปลงการใช้ EM',
    subtitle: 'แปลงสาธิตการบำรุงดินด้วย EM',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-15, 3],
    labelHeight: 3.4,
    cameraOffset: [9, 6.5, 10],
    priority: 2,
    description:
      'แปลงผักสาธิตที่รดด้วยน้ำหมักจุลินทรีย์ EM เพื่อเปรียบเทียบการเจริญเติบโต ความร่วนซุยของดิน และความต้านทานโรคพืช',
    highlights: ['แปลงผักปลอดสารพิษ', 'ถังผสมน้ำหมัก EM', 'ดินร่วนซุยอุดมสมบูรณ์'],
  },
  {
    id: 'fish-pond-left',
    name: 'บ่อปลา (ฝั่งซ้าย)',
    subtitle: 'บ่อเลี้ยงปลานิลและปลาดุก',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-15, -6],
    labelHeight: 3.2,
    cameraOffset: [9, 7, 11],
    priority: 2,
    description:
      'บ่อน้ำใสเลี้ยงปลาน้ำจืดแบบธรรมชาติ ใช้น้ำหมัก EM ช่วยปรับสมดุลคุณภาพน้ำและลดก๊าซแอมโมเนียในบ่อ',
    highlights: ['ปลานิลและปลาทับทิม', 'บำบัดน้ำด้วยจุลินทรีย์', 'ไม้ประดับริมตลิ่ง'],
  },
  {
    id: 'compost-pile',
    name: 'กองปุ๋ยหมัก',
    subtitle: 'คอกหมักปุ๋ยอินทรีย์ 3 ช่อง',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-25.5, -12],
    labelHeight: 3.4,
    cameraOffset: [9, 6.5, 10],
    priority: 2,
    description:
      'จุดหมักปุ๋ยอินทรีย์จากเศษใบไม้ หญ้าแห้ง และมูลสัตว์จากเล้าไก่และคอกหมู หมุนเวียนกลับมาเป็นปุ๋ยบำรุงแปลงผักทั้งศูนย์ฯ',
    highlights: ['ปุ๋ยหมักไม่พลิกกลับกอง', 'ใช้เศษใบไม้ในโรงเรียน', 'ลดขยะอินทรีย์เป็นศูนย์'],
  },
  {
    id: 'mango-tree',
    name: 'ต้นมะม่วง',
    subtitle: 'สวนไม้ผลต้นมะม่วงพันธุ์พื้นบ้าน',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [-25, -20],
    labelHeight: 5.8,
    cameraOffset: [9, 7.5, 12],
    priority: 2,
    description:
      'ต้นมะม่วงทรงพุ่มใหญ่ให้ร่มเงาและความชุ่มชื้นทางทิศตะวันตกเฉียงเหนือ ออกผลดกตามฤดูกาลและใช้บำรุงดินรอบโคนต้น',
    highlights: ['ผลมะม่วงสุกสีทอง', 'ร่มเงาธรรมชาติ', 'ห่มดินด้วยฟางข้าว'],
  },
  {
    id: 'nursery',
    name: 'โรงเพาะชำ',
    subtitle: 'โรงเรือนโค้งเพาะกล้าไม้',
    zone: 'left',
    zoneLabel: 'โซนซ้าย',
    position: [0, -15.5],
    labelHeight: 5.8,
    cameraOffset: [10, 7.5, 13],
    priority: 1,
    description:
      'โรงเรือนโครงเหล็กทรงโค้งสีขาวสำหรับเพาะเมล็ดพันธุ์ผักสวนครัวและกล้าไม้ยืนต้น ควบคุมความชื้นและแสงแดดอย่างเหมาะสม',
    highlights: ['โรงเรือนโค้งสีขาว', 'โต๊ะวางถาดเพาะกล้า', 'ระบบพ่นหมอกอัตโนมัติ'],
  },

  // ===== โซนขวา =====
  {
    id: 'welcome-sign',
    name: 'ป้ายยินดีต้อนรับ',
    subtitle: 'ป้ายต้อนรับผู้มาเยือนโซนขวา',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [8, 22],
    labelHeight: 3.8,
    cameraOffset: [-6, 5.5, 10],
    priority: 2,
    description:
      'ป้ายไม้ยินดีต้อนรับสู่โซนเกษตรผสมผสานฝั่งขวา พร้อมแผนผังเส้นทางชมคลองไส้ไก่ แปลงผัก และฟาร์มเห็ด',
    highlights: ['จุดแนะนำเส้นทางโซนขวา', 'ประดับดอกไม้สีสดใส', 'โคมไฟทางเดิน'],
  },
  {
    id: 'canal-swale',
    name: 'คลองไส้ไก่',
    subtitle: 'คลองคดเคี้ยวกระจายความชุ่มชื้น',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [20, 10],
    labelHeight: 3.0,
    cameraOffset: [-10, 9, 13],
    priority: 1,
    description:
      'คลองไส้ไก่ตามแนวพระราชดำริ คดเคี้ยวพาดผ่านโซนขวาเพื่อชะลอน้ำ กระจายความชุ่มชื้นให้แปลงผัก ไม้ผล และเป็นแหล่งอาศัยของสัตว์น้ำ',
    highlights: ['ชะลอและกักเก็บน้ำ', 'ผักตบชวาและจอกแหน', 'สะพานไม้ข้ามคลอง'],
  },
  {
    id: 'vegetable-plot',
    name: 'แปลงผัก',
    subtitle: 'แปลงผักสวนครัวผสมผสาน',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [15.5, 1],
    labelHeight: 3.4,
    cameraOffset: [-9, 7.5, 11],
    priority: 1,
    description:
      'แปลงปลูกผักปลอดสารพิษขนาดใหญ่ ปลูกกะหล่ำปลี แครอท ต้นหอม และผักกาดสลับแถวอย่างเป็นระเบียบข้างคลองไส้ไก่',
    highlights: ['กะหล่ำปลีและผักกาด', 'แครอทและต้นหอม', 'รดน้ำจากคลองไส้ไก่'],
  },
  {
    id: 'soursop-tree',
    name: 'ต้นทุเรียนเทศ',
    subtitle: 'ไม้ยืนต้นสมุนไพรทุเรียนเทศ',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [10.5, -7],
    labelHeight: 6.4,
    cameraOffset: [-8, 7.5, 12],
    priority: 2,
    description:
      'ต้นทุเรียนเทศทรงสูงใบเขียวเข้มใกล้แปลงผัก เป็นทั้งไม้ผลและพืชสมุนไพรที่มีคุณค่าทางโภชนาการสูง',
    highlights: ['ทรงพุ่มสูงเด่น', 'ผลทุเรียนเทศสีเขียว', 'สมุนไพรพื้นบ้าน'],
  },
  {
    id: 'banana-grove',
    name: 'ต้นกล้วย',
    subtitle: 'ดงกล้วย 4 กอริมสวน',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [20, -13],
    labelHeight: 5.0,
    cameraOffset: [-8, 7, 12],
    priority: 1,
    description:
      'แนวปลูกกล้วยน้ำว้า 4 กอใหญ่ ช่วยเก็บความชุ่มชื้นในดิน เป็นไม้พี่เลี้ยงให้ไม้ยืนต้น และนำทุกส่วนมาใช้ประโยชน์ได้',
    highlights: ['เครือกล้วยสีเหลืองทอง', 'ใบตองและหยวกกล้วย', 'กักเก็บน้ำใต้ดิน'],
  },
  {
    id: 'planting-bed',
    name: 'แปลงปลูก',
    subtitle: 'กระบะแปลงปลูกหมายเลข 18',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [18, -22],
    labelHeight: 3.4,
    cameraOffset: [-8, 7.5, 11],
    priority: 2,
    description:
      'กระบะไม้ยกพื้นหมายเลข 18 สำหรับการเรียนรู้การปลูกผักแบบแบ่งแปลงทดลองของนักเรียนแต่ละชั้นปี',
    highlights: ['กระบะไม้ยกพื้น #18', 'ผักสลัดและสมุนไพร', 'ป้ายรหัสแปลงนักเรียน'],
  },
  {
    id: 'tamarind-fence',
    name: 'รั้วต้นมะขาม',
    subtitle: 'แนวรั้วกินได้ต้นมะขามฝั่งขวา',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [31, -2],
    labelHeight: 5.0,
    cameraOffset: [-11, 7, 10],
    priority: 3,
    description:
      'แนวต้นมะขามที่ปลูกเรียงรายเป็นรั้วกินได้ริมเขตแดนด้านขวา ให้ทั้งร่มเงา บังลม และยอดมะขามอ่อนสำหรับประกอบอาหาร',
    highlights: ['รั้วต้นไม้กินได้', 'แนวกันลมธรรมชาติ', 'ใบอ่อนและฝักมะขาม'],
  },
  {
    id: 'trees-grove',
    name: 'ต้นไม้',
    subtitle: 'สวนป่าและไม้ยืนต้นร่มรื่น',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [29, -19],
    labelHeight: 5.8,
    cameraOffset: [-10, 8, 11],
    priority: 3,
    description:
      'กลุ่มไม้ยืนต้นนานาพันธุ์ในโซนตะวันออกเฉียงเหนือ ช่วยดูดซับคาร์บอน สร้างความหลากหลายทางชีวภาพและร่มเงาเย็นสบาย',
    highlights: ['ป่า 3 อย่าง ประโยชน์ 4 อย่าง', 'ร่มเงาเย็นสบาย', 'ถิ่นอาศัยของนก'],
  },
  {
    id: 'fish-pond-right',
    name: 'บ่อปลา (ฝั่งขวา)',
    subtitle: 'บ่อเลี้ยงปลาเชื่อมคลองไส้ไก่',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [10.5, 13.5],
    labelHeight: 3.2,
    cameraOffset: [-8, 7, 11],
    priority: 2,
    description:
      'บ่อปลาธรรมชาติที่เชื่อมต่อระบบน้ำกับคลองไส้ไก่ มีท่าน้ำไม้เล็กๆ สำหรับให้นักเรียนฝึกสังเกตระบบนิเวศและการให้อาหารปลา',
    highlights: ['ท่าน้ำไม้ริมบ่อ', 'ปลาตะเพียนและปลานิล', 'เชื่อมน้ำจากคลองไส้ไก่'],
  },
  {
    id: 'frog-pond',
    name: 'บ่อกบ',
    subtitle: 'บ่อกบและใบบัวแสนน่ารัก',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [26.5, 20.5],
    labelHeight: 3.2,
    cameraOffset: [-9, 6.5, 11],
    priority: 1,
    description:
      'บ่ออนุบาลกบในกระชังและธรรมชาติ ตกแต่งด้วยใบบัวขนาดใหญ่ ดอกบัวสีชมพู และกบน้อยช่วยควบคุมแมลงศัตรูพืช',
    highlights: ['กบบนใบบัว', 'ดอกบัวสีชมพู', 'แหล่งโปรตีนในโรงเรียน'],
  },
  {
    id: 'bamboo-structure',
    name: 'โครงไม้ไผ่',
    subtitle: 'ซุ้มโครงไม้ไผ่ปลูกไม้เลื้อย',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [10, -18],
    labelHeight: 4.5,
    cameraOffset: [-8, 6.5, 10],
    priority: 2,
    description:
      'โครงสร้างทรงสามเหลี่ยมทำจากลำไม้ไผ่ในท้องถิ่น ใช้สำหรับปลูกผักไม้เลื้อย เช่น แตงกวา บวบ และถั่วฝักยาว',
    highlights: ['ไม้ไผ่ท้องถิ่น', 'ค้างผักไม้เลื้อย', 'ร่มเงาทางเดิน'],
  },
  {
    id: 'restroom',
    name: 'ห้องน้ำ',
    subtitle: 'อาคารห้องน้ำสะอาดเพื่อผู้มาเยือน',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [28.5, 8],
    labelHeight: 4.5,
    cameraOffset: [-10, 6.5, 10],
    priority: 2,
    description:
      'อาคารสุขาประหยัดพลังงานและบำบัดน้ำเสียด้วยถังดักไขมันและบ่อกรองชีวภาพก่อนปล่อยสู่สวนไม้ประดับ',
    highlights: ['สุขาประหยัดน้ำ', 'ไฟส่องสว่างอัตโนมัติ', 'ใกล้ทางเดินหลัก'],
  },
  {
    id: 'caretaker-house',
    name: 'บ้านพัก',
    subtitle: 'บ้านพักผู้ดูแลศูนย์การเรียนรู้',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [29, 15.5],
    labelHeight: 5.2,
    cameraOffset: [-10, 7, 11],
    priority: 1,
    description:
      'บ้านพักสไตล์กระท่อมอบอุ่นของผู้ดูแลศูนย์การเรียนรู้ มีระเบียงไม้และโคมไฟหน้าบ้านที่สว่างไสวในเวลากลางคืน',
    highlights: ['บ้านพักผู้ดูแล', 'โคมไฟระเบียงยามค่ำคืน', 'สวนครัวข้างบ้าน'],
  },
  {
    id: 'mushroom-farm',
    name: 'ฟาร์มเห็ด',
    subtitle: 'โรงเรือนเพาะเห็ดนางฟ้าและเห็ดขอน',
    zone: 'right',
    zoneLabel: 'โซนขวา',
    position: [28, -10.5],
    labelHeight: 4.8,
    cameraOffset: [-10, 6.5, 10],
    priority: 1,
    description:
      'โรงเรือนพรางแสงสำหรับเพาะเห็ดนางฟ้าภูฏาน เห็ดหูหนู และเห็ดขอนขาว ใช้ก้อนเชื้อที่นักเรียนร่วมกันอัดและนึ่งฆ่าเชื้อ',
    highlights: ['เห็ดนางฟ้าภูฏาน', 'ก้อนเชื้อเห็ดปลอดสาร', 'โรงเรือนพรางแสง'],
  },
];
