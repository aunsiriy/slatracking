const STATUS_STEPS = [
{key:'not_reported',label:'ยังไม่รายงาน',short:'ยังไม่รายงาน',color:'gray',dotColor:'var(--pea-gray-500)',icon:'clock'},
{key:'draft',label:'บันทึกร่าง',short:'บันทึกร่าง',color:'gray-blue',dotColor:'var(--pea-gray-blue-500)',icon:'edit'},
{key:'submitted',label:'ส่งรายงานแล้ว',short:'ส่งแล้ว',color:'blue',dotColor:'var(--pea-blue-500)',icon:'file-text'},
{key:'returned',label:'ถูกคืนแก้ไข',short:'ถูกคืน',color:'orange',dotColor:'var(--pea-orange-500)',icon:'corner-up-left'},
{key:'resubmitted',label:'ส่งใหม่หลังแก้ไข',short:'ส่งใหม่',color:'indigo',dotColor:'var(--pea-indigo-500)',icon:'file-text'},
{key:'certified',label:'รับรองผลแล้ว',short:'รับรองแล้ว',color:'success',dotColor:'var(--pea-fg-success-primary)',icon:'shield-check'},
{key:'locked',label:'ล็อกข้อมูลแล้ว',short:'ล็อกแล้ว',color:'brand',dotColor:'var(--pea-fg-brand-primary)',icon:'lock'}
];

const PERIOD = {
  name:'กรกฎาคม 2569',
  cycle:'รายเดือน',
  openDate:'1 ก.ค. 2569',
  deadline:'15 ส.ค. 2569',
  closeDate:'15 ส.ค. 2569',
  // "วันนี้" ของ prototype คือราว 25 ก.ค. 2569 — เหลือ 21 วันก่อนครบกำหนด 15 ส.ค.
  // รอบเปิดรับ 1 ก.ค. ถึงครบกำหนด 15 ส.ค. = ช่วงรอบ 46 วัน (ใช้คิดแถบความคืบหน้า)
  daysLeft:21,
  windowDays:46,
  status:'open'
};

const ACTIVITY_ALL = [
{id:1,actor:'ฝ่ายบริการลูกค้า เขต 1 (ภาคเหนือ)',action:'ส่งรายงาน SLA',target:'"ระยะเวลาแก้ไขไฟฟ้าขัดข้อง"',statusKey:'submitted',time:'วันนี้ 09:42',audience:['admin','manager']},
{id:2,actor:'กนอ. · สมชาย ตั้งใจดี',action:'คืนแก้ไขรายงาน',target:'"อัตราการติดตั้งมิเตอร์ใหม่" — เอกสารหลักฐานไม่ครบ',statusKey:'returned',time:'วันนี้ 08:15',audience:['admin','manager','province','branch']},
{id:3,actor:'ผู้บริหารกอง · วิภา รักงาน',action:'รับรองผลรายงาน',target:'"อัตราความพึงพอใจลูกค้า"',statusKey:'certified',time:'เมื่อวาน 17:50',audience:['admin','manager']},
{id:4,actor:'กนอ.',action:'แก้ไข BA Master',target:'ปรับค่าเป้าหมาย KPI "เวลาตอบสนอง Call Center" จาก 90% เป็น 92%',statusKey:'locked',time:'เมื่อวาน 14:02',audience:['admin']},
{id:5,actor:'ผู้บริหารสายงาน · ประยุทธ์ มั่นคง',action:'มอบหมาย Learning Form ปี 2569',target:'ให้ 6 หน่วยงานในสายงาน',statusKey:'resubmitted',time:'2 วันที่แล้ว',audience:['admin','manager','province','branch']},
{id:6,actor:'กนอ.',action:'ล็อกข้อมูลรอบรายงาน',target:'มิถุนายน 2569',statusKey:'locked',time:'5 วันที่แล้ว',audience:['admin','manager']},
{id:7,actor:'ฝ่ายปฏิบัติการเขต 4',action:'ส่งรายงานใหม่หลังแก้ไข',target:'"ระยะเวลาการซ่อมแซมระบบจำหน่าย"',statusKey:'resubmitted',time:'6 วันที่แล้ว',audience:['admin']},
{id:8,actor:'ระบบ',action:'สร้าง QIR อัตโนมัติ',target:'จาก KPI ที่ไม่ผ่านเกณฑ์ "อัตราไฟดับเฉลี่ยต่อราย (SAIFI)"',statusKey:'returned',time:'6 วันที่แล้ว',audience:['admin','manager']},
// รายการต่อจากนี้เป็นประวัติย้อนหลัง — หน้าหลักแสดงเฉพาะ ACTIVITY_RECENT_COUNT รายการแรก
// ส่วนที่เหลือดูได้จากป๊อปอัป "ดูทั้งหมด"
{id:9,actor:'การไฟฟ้าส่วนภูมิภาคจังหวัดพิษณุโลก',action:'ส่งรายงานผล P1-P11',target:'รอบมิถุนายน 2569',statusKey:'submitted',time:'7 วันที่แล้ว',audience:['admin','province','branch']},
{id:10,actor:'ฝ่ายพัฒนาระบบดิจิทัล',action:'บันทึกร่าง Learning Form',target:'ส่วนที่ 3 ประเด็นพิจารณา',statusKey:'draft',time:'8 วันที่แล้ว',audience:['admin','manager']},
{id:11,actor:'กนอ. · สมชาย ตั้งใจดี',action:'รับรองผลรายงาน',target:'"ระยะเวลาติดตั้งมิเตอร์ใหม่ไม่เกิน 5 วันทำการ"',statusKey:'certified',time:'9 วันที่แล้ว',audience:['admin','manager']},
{id:12,actor:'การไฟฟ้าส่วนภูมิภาคสาขาบางระกำ',action:'ส่งรายงานผล P1-P11',target:'รอบมิถุนายน 2569',statusKey:'submitted',time:'10 วันที่แล้ว',audience:['admin','province','branch']},
{id:13,actor:'ผู้บริหารสายงาน · ประยุทธ์ มั่นคง',action:'ยืนยันผลคัดเลือก QIR สายงาน',target:'ประจำปี 2569 จำนวน 5 ข้อเสนอ',statusKey:'certified',time:'12 วันที่แล้ว',audience:['admin','manager']},
{id:14,actor:'ฝ่ายบริการลูกค้า เขต 2 (ภาคกลาง)',action:'คืนแก้ไขรายงาน',target:'"เวลาตอบสนอง Call Center 1129" — ข้อมูลไม่ครบรอบเดือน',statusKey:'returned',time:'13 วันที่แล้ว',audience:['admin','manager']},
{id:15,actor:'กนอ.',action:'เปิดรอบรายงาน',target:'มิถุนายน 2569',statusKey:'not_reported',time:'15 วันที่แล้ว',audience:['admin','manager','province','branch']},
{id:16,actor:'ฝ่ายปฏิบัติการเขต 4',action:'บันทึกร่างรายงาน SLA',target:'"อัตราไฟดับเฉลี่ยต่อราย (SAIFI)"',statusKey:'draft',time:'16 วันที่แล้ว',audience:['admin','manager']},
{id:17,actor:'กนอ.',action:'แก้ไข SLA Master',target:'เพิ่มข้อตกลงระดับการให้บริการใหม่ 3 รายการในกระบวนการ E5.1',statusKey:'locked',time:'18 วันที่แล้ว',audience:['admin']},
{id:18,actor:'ผู้บริหารกอง · วิภา รักงาน',action:'มอบหมายผู้รับผิดชอบ SLA',target:'กระบวนการ C7.4 จัดการข้อร้องเรียนลูกค้า',statusKey:'resubmitted',time:'20 วันที่แล้ว',audience:['admin','manager']},
{id:19,actor:'ระบบ',action:'แจ้งเตือนใกล้ครบกำหนดส่ง',target:'รอบมิถุนายน 2569 เหลือเวลา 3 วัน',statusKey:'not_reported',time:'22 วันที่แล้ว',audience:['admin','manager','province','branch']},
{id:20,actor:'กนอ.',action:'ล็อกข้อมูลรอบรายงาน',target:'พฤษภาคม 2569',statusKey:'locked',time:'30 วันที่แล้ว',audience:['admin','manager']}
];

// จำนวนกิจกรรมที่แสดงบนหน้าหลัก ที่เหลือดูได้จากป๊อปอัป "ดูทั้งหมด"
const ACTIVITY_RECENT_COUNT = 5;

const ROLES = {
  admin:{
    key:'admin',roleLabel:'กนอ. (System Admin)',shortLabel:'admin/ กนอ.',division:'กองพัฒนาระบบงานองค์กร (กพอ.)',
    person:'สมหญิง ดูแลดี',initials:'สด',scopeLabel:'ทุกหน่วยงานทั่วองค์กร',empId:'510706',position:'นวธ.6',
    counts:{not_reported:32,draft:58,submitted:96,returned:21,resubmitted:34,certified:152,locked:35},
    bannerText:'มี 12 หน่วยงานยังไม่ส่งรายงาน SLA ประจำเดือนกรกฎาคม 2569',
    kpi:[
      {value:12,label:'หน่วยงานเกินกำหนดส่งวันนี้',cta:'ดูหน่วยงาน',color:'error'},
      {value:28,label:'QIR รอดำเนินการทั่วองค์กร',cta:'ดูรายละเอียด',color:'blue'},
      {value:35,label:'SLA ตกเกณฑ์ที่ต้องติดตาม',cta:'ไปที่รายงาน',color:'success'}
    ],
    // เมนูบน top bar ของ role นี้ อิงฟีเจอร์หลักชุดเดียวกับการ์ดใน cards ด้านล่าง
    nav:[
      {label:'หน้าหลัก',href:'/'},
      {label:'BA & SLA Master',href:'/ba-sla-master'},
      {label:'รายงาน SLA',href:'/sla-overview?role=admin'},
      {label:'Learning Form',href:'/learning-form-overview-admin'},
      {label:'QIR สายงาน',href:'/qir-line-overview?role=admin'},
      {label:'ติดตาม SLA',href:'/sla-status-tracking'},
      {label:'แดชบอร์ด',href:'/sla-dashboard'}
    ],
    cards:{
      ba:{enabled:true,badge:'จัดการได้',cta:'จัดการ BA Master',ctaVariant:'primary',stat:'5 รายการรอตรวจสอบ'},
      sla:{enabled:true,badge:'ภาพรวมองค์กร',cta:'ดูรายงานทั้งหมด',ctaVariant:'secondary',stat:'96 ส่งแล้ว · 21 ถูกคืน',href:'/sla-overview?role=admin'},
      learning:{enabled:true,badge:'ภาพรวมองค์กร',cta:'จัดการ learning form',ctaVariant:'secondary',stat:'8 หน่วยงานอยู่ระหว่างวิเคราะห์',href:'/learning-form-overview-admin'},
      qirLine:{enabled:true,badge:'สายงาน',cta:'ไปที่ QIR',ctaVariant:'secondary',stat:'1 กลุ่มรอคัดเลือก',href:'/qir-line-overview?role=admin'},
      slaTracking:{enabled:true,badge:'SLA Tracking',cta:'ไปที่ติดตามสถานะ SLA',ctaVariant:'secondary',stat:'ติดตามสถานะคำร้อง SLA ทั่วองค์กร',href:'/sla-status-tracking'},
      dashboard:{enabled:true,badge:'ตัวอย่าง (Mock)',cta:'ดูแดชบอร์ด',ctaVariant:'secondary',stat:'ภาพรวมข้อมูล SLA Tracking รายกระบวนการ',href:'/sla-dashboard'}
    }
  },
  manager:{
    key:'manager',roleLabel:'ผู้บริหารระดับฝ่าย/เขต',shortLabel:'สายงาน/ฝ่าย/เขต',division:'ฝ่ายบริการลูกค้า เขต 1 (ภาคเหนือ)',
    person:'ไฟฟ้า สว่างจ้า',initials:'ปม',scopeLabel:'ฝ่ายบริการลูกค้า เขต 1 (ภาคเหนือ)',empId:'431208',position:'ผชก.7',
    counts:{not_reported:2,draft:4,submitted:6,returned:2,resubmitted:3,certified:5,locked:2},
    bannerText:'คุณมีรายการที่ยังไม่รายงาน 4 รายการ ก่อนถึงกำหนดส่ง',
    kpi:[
      {value:8,label:'งานที่ต้องทำวันนี้',cta:'ดูงานของฉัน',color:'success'},
      {value:5,label:'QIR รอดำเนินการ',cta:'ดูรายละเอียด',color:'blue'},
      {value:3,label:'SLA ตกเกณฑ์ที่ต้องรายงานผล',cta:'ไปที่รายงาน',color:'error'}
    ],
    nav:[
      {label:'หน้าหลัก',href:'/'},
      {label:'BA & SLA Master',href:'/ba-structure-view'},
      {label:'รายงาน SLA',href:'/sla-overview'},
      {label:'Learning Form',href:'/learning-form-overview'},
      {label:'QIR สายงาน',href:'/qir-line-overview'},
      {label:'ติดตาม SLA',href:'/sla-status-tracking'},
      {label:'แดชบอร์ด',href:'/sla-dashboard'}
    ],
    cards:{
      ba:{enabled:false,badge:'View only',cta:'ดูโครงสร้าง BA',ctaVariant:'secondary',stat:'อ้างอิงเท่านั้น'},
      sla:{enabled:true,badge:'ต้องดำเนินการ',cta:'ไปที่รายงาน SLA',ctaVariant:'primary',stat:'4 ต้องบันทึก · 2 ถูกคืน',href:'/sla-overview'},
      learning:{enabled:true,badge:'ได้รับมอบหมาย',cta:'ไปที่ Learning Form',ctaVariant:'secondary',stat:'2 รายการรอดำเนินการ',href:'/learning-form-overview'},
      qirLine:{enabled:true,badge:'สายงาน',cta:'ไปที่ QIR',ctaVariant:'secondary',stat:'1 กลุ่มรอคัดเลือก',href:'/qir-line-overview'},
      slaTracking:{enabled:true,badge:'SLA Tracking',cta:'ไปที่ติดตามสถานะ SLA',ctaVariant:'secondary',stat:'ติดตามสถานะคำร้อง SLA ของหน่วยงาน',href:'/sla-status-tracking'},
      dashboard:{enabled:true,badge:'ตัวอย่าง (Mock)',cta:'ดูแดชบอร์ด',ctaVariant:'secondary',stat:'ภาพรวมข้อมูล SLA Tracking รายกระบวนการ',href:'/sla-dashboard'}
    }
  },
  province:{
    key:'province',roleLabel:'การไฟฟ้าส่วนภูมิภาคจังหวัด',shortLabel:'การไฟฟ้าจังหวัด',division:'การไฟฟ้าส่วนภูมิภาคจังหวัดพิษณุโลก',
    person:'มานี ใจดี',initials:'มจ',scopeLabel:'หน่วยงานของฉันเท่านั้น',empId:'301723',position:'พช.5',
    counts:{not_reported:1,draft:1,submitted:1,returned:0,resubmitted:1,certified:1,locked:1},
    bannerText:'คุณมีรายงานผล P1-P11 ที่ต้องติดตามก่อนถึงกำหนดส่ง',
    hideReportTasks:true,
    kpi:[
      {value:2,label:'งานที่ต้องทำวันนี้',cta:'ดูงานของฉัน',color:'success'},
      {value:1,label:'รายงาน P1-P11 รอดำเนินการ',cta:'ไปที่รายงานผล P1-P11',color:'blue'},
      {value:1,label:'SLA ของฉันที่ต้องติดตาม',cta:'ดูผลของฉัน',color:'error'}
    ],
    nav:[
      {label:'หน้าหลัก',href:'/'},
      {label:'BA & SLA Master',href:'/ba-structure-view'},
      {label:'รายงานผล P1-P11',href:'/p1-p11-overview?role=province'},
      {label:'กิจกรรม QIR',href:'/qir-annual-overview'},
      {label:'ติดตาม SLA',href:'/sla-status-tracking'},
      {label:'แดชบอร์ด',href:'/sla-dashboard'}
    ],
    cards:{
      ba:{enabled:false,badge:'View only',cta:'ดูโครงสร้าง BA',ctaVariant:'secondary',stat:'อ้างอิงเท่านั้น'},
      p1p11:{enabled:true,badge:'รายงานประจำปี',cta:'ไปที่รายงานผล P1-P11',ctaVariant:'primary',stat:'รายงานผล P1-P11 และ QIR ประจำปี',href:'/p1-p11-overview?role=province'},
      slaTracking:{enabled:true,badge:'SLA Tracking',cta:'ไปที่ติดตามสถานะ SLA',ctaVariant:'secondary',stat:'ติดตามสถานะคำร้อง SLA ของหน่วยงาน',href:'/sla-status-tracking'},
      dashboard:{enabled:true,badge:'ตัวอย่าง (Mock)',cta:'ดูแดชบอร์ด',ctaVariant:'secondary',stat:'ภาพรวมข้อมูล SLA Tracking รายกระบวนการ',href:'/sla-dashboard'},
      qirActivity:{enabled:true,badge:'กิจกรรม QIR',cta:'ไปที่กิจกรรม QIR',ctaVariant:'secondary',stat:'ข้อเสนอโอกาสในการปรับปรุงกระบวนการ (QIR) ประจำปี',href:'/qir-annual-overview'}
    }
  },
  branch:{
    key:'branch',roleLabel:'การไฟฟ้าส่วนภูมิภาคสาขา',shortLabel:'การไฟฟ้าสาขา',division:'การไฟฟ้าส่วนภูมิภาคสาขาวังทอง',
    person:'มานี ใจดี',initials:'มจ',scopeLabel:'หน่วยงานของฉันเท่านั้น',empId:'301845',position:'พช.4',
    counts:{not_reported:1,draft:1,submitted:1,returned:0,resubmitted:1,certified:1,locked:1},
    bannerText:'คุณมีรายงานผล P1-P11 ที่ต้องติดตามก่อนถึงกำหนดส่ง',
    hideReportTasks:true,
    kpi:[
      {value:2,label:'งานที่ต้องทำวันนี้',cta:'ดูงานของฉัน',color:'success'},
      {value:1,label:'รายงาน P1-P11 รอดำเนินการ',cta:'ไปที่รายงานผล P1-P11',color:'blue'},
      {value:1,label:'SLA ของฉันที่ต้องติดตาม',cta:'ดูผลของฉัน',color:'error'}
    ],
    nav:[
      {label:'หน้าหลัก',href:'/'},
      {label:'BA & SLA Master',href:'/ba-structure-view'},
      {label:'รายงานผล P1-P11',href:'/p1-p11-overview?role=branch'},
      {label:'ติดตาม SLA',href:'/sla-status-tracking'},
      {label:'แดชบอร์ด',href:'/sla-dashboard'}
    ],
    cards:{
      ba:{enabled:false,badge:'View only',cta:'ดูโครงสร้าง BA',ctaVariant:'secondary',stat:'อ้างอิงเท่านั้น'},
      p1p11:{enabled:true,badge:'รายงานประจำปี',cta:'ไปที่รายงานผล P1-P11',ctaVariant:'primary',stat:'รายงานผล P1-P11 และ QIR ประจำปี',href:'/p1-p11-overview?role=branch'},
      slaTracking:{enabled:true,badge:'SLA Tracking',cta:'ไปที่ติดตามสถานะ SLA',ctaVariant:'secondary',stat:'ติดตามสถานะคำร้อง SLA ของหน่วยงาน',href:'/sla-status-tracking'},
      dashboard:{enabled:true,badge:'ตัวอย่าง (Mock)',cta:'ดูแดชบอร์ด',ctaVariant:'secondary',stat:'ภาพรวมข้อมูล SLA Tracking รายกระบวนการ',href:'/sla-dashboard'}
    }
  }
};

const FEATURE_ITEMS = [
];

const HELP_ITEMS = [
{icon:'book',label:'คู่มือการใช้งาน',href:'/user-guide'},
{icon:'help-circle',label:'คำถามที่พบบ่อย (FAQ)',href:'/faqs'},
{icon:'alert-triangle',label:'แจ้งปัญหาการใช้งาน',action:'report'}
];

// เมนูจัดการเนื้อหาส่วนช่วยเหลือ — เห็นเฉพาะ role admin (กนอ.)
const ADMIN_HELP_ITEMS = [
{icon:'book',label:'จัดการคู่มือการใช้งาน',href:'/admin-guide'},
{icon:'bell',label:'จัดการการแจ้งเตือน',href:'/admin-notification'},
{icon:'alert-triangle',label:'จัดการแจ้งปัญหาและข้อเสนอแนะ',href:'/admin-report-issue'},
{icon:'help-circle',label:'จัดการ FAQs',href:'/admin-faqs'}
];

const NOTIFICATIONS = [
{id:1,text:'รายงาน SLA เลขที่ ',ref:'RPT-2569-114',after:' ได้รับการรับรองแล้ว',time:'10 นาทีที่แล้ว',read:false},
{id:2,text:'รายงาน SLA เลขที่ ',ref:'RPT-2569-113',after:' รอการตรวจสอบจากหน่วยงานต้นสังกัด',time:'12/07/2569 16:00',read:false},
{id:3,text:'รายงาน SLA เลขที่ ',ref:'RPT-2569-112',after:' ถูกคืนแก้ไข กรุณาตรวจสอบ',time:'12/07/2569 09:20',read:false},
{id:4,text:'Learning Form ของ ',ref:'ฝ่ายบริการลูกค้า เขต 1',after:' ได้รับมอบหมายใหม่',time:'11/07/2569 14:05',read:false},
{id:5,text:'QIR ประจำปี 2569 ',ref:'',after:'ใกล้ครบกำหนดส่ง (เหลือ 3 วัน)',time:'10/07/2569 08:00',read:false},
{id:6,text:'SLA Master: ',ref:'อัตราการติดตั้งมิเตอร์ใหม่ภายใน 7 วัน',after:' มีการปรับปรุงเกณฑ์',time:'05/07/2569 10:00',read:true},
{id:7,text:'รายงาน SLA เลขที่ ',ref:'RPT-2569-098',after:' ได้รับการรับรองแล้ว',time:'01/07/2569 09:00',read:true}
];

Object.assign(window,{STATUS_STEPS,PERIOD,ACTIVITY_ALL,ACTIVITY_RECENT_COUNT,ROLES,FEATURE_ITEMS,HELP_ITEMS,ADMIN_HELP_ITEMS,NOTIFICATIONS});
