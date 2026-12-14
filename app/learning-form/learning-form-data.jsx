const LF_YEARS=['2568','2567','2566'];
const LF_BA_PROCESS_OPTIONS=[
{key:'s131',label:'E6.2 กระบวนการบริหารจัดการโครงการ',objective:'เพื่อพัฒนาและปรับปรุงระบบงาน/กระบวนการให้สอดคล้องกับแผนยุทธศาสตร์และความต้องการของหน่วยงาน'},
{key:'s132',label:'E6.3 กระบวนการพัฒนาระบบดิจิทัล',objective:'เพื่อทบทวนและออกแบบโครงสร้างองค์กรให้เหมาะสมกับภารกิจและทิศทางการดำเนินงานในอนาคต'}
];
const LF_QIR_CRITERIA_OPTIONS=[
{key:'revenue',label:'1 เพิ่มรายได้จากการดำเนินงาน ลดค่าใช้จ่ายจากการปรับปรุงการดำเนินงาน'},
{key:'hours',label:'2. ลดชั่วโมงการทำงาน'},
{key:'headcount',label:'3. ลดจำนวนพนักงานในการดำเนินงาน'},
{key:'digital',label:'4. ใช้ระบบ Digital / Automation มาใช้ ลดขั้นตอนการดำเนินงาน'}
];
const LF_FORM_YEAR_FALLBACK='2569';
const LF_META={year:'2568',formYear:LF_FORM_YEAR_FALLBACK,ba:'S1.3',baLabel:'กระบวนการพัฒนาองค์กรและบริหารการเปลี่ยนแปลง',
 processName:(typeof window!=='undefined'&&window.lfFormTitle)?window.lfFormTitle(LF_FORM_YEAR_FALLBACK):'แบบฟอร์มการประเมินและปรับปรุงกระบวนการของ กฟภ. ประจำปี '+LF_FORM_YEAR_FALLBACK,
 objective:'เพื่อพัฒนาโครงสร้างองค์กรและบริหารการเปลี่ยนแปลงให้สอดคล้องกับแผนยุทธศาสตร์ขององค์กร',
 division:'ฝ่ายพัฒนาระบบดิจิทัล (ฝพจ.)',
 createdDate:'15 กรกฎาคม 2568',
 recorder:{name:'ธนพร เสมาไชย',role:'ผู้บันทึกข้อมูล',position:'หผ.พร.(ภ)',empId:'498230',tel:'9527'},
 reviewer:{name:'สวิชญา พฤกษหิรัญ',role:'ผู้ตรวจสอบข้อมูล',position:'อก.นอ.',empId:'489717',tel:'9520'},
 approver:{name:'ธงชัย มีนวล',role:'ผู้อนุมัติข้อมูล',position:'อฝ.พป.',empId:'327575',tel:'6844'},
 participants:[
  {name:'พรศักดิ์ รอดรักษา',position:'รก.นอ.',empId:'261517',tel:'9521'},
  {name:'รวี ว่องวีระยุทธ์',position:'รก.นอ.',empId:'491667',tel:'9522'}
 ]};

const LF_ANALYSIS_OPTIONS=[
{key:'on_target',label:'ผลการดำเนินงานเป็นไปตาม/ดีกว่าเป้าหมาย/ดีกว่าอดีต'},
{key:'below_target',label:'ผลการดำเนินงานต่ำกว่าเป้าหมาย'},
{key:'below_past',label:'ผลการดำเนินงานต่ำกว่าอดีต'},
{key:'below_peer',label:'ผลการดำเนินงานต่ำกว่าคู่แข่ง/คู่เทียบ (ถ้ามี)'}
];
const LF_FOLLOWUP_OPTIONS=[
{key:'km',label:'จัดทำองค์ความรู้ (KM) (โปรดระบุส่วนที่ 6)'},
{key:'target',label:'ปรับปรุงค่าเป้าหมาย'},
{key:'process',label:'ปรับปรุงกระบวนการ'}
];

const LF_LEADING_METRICS=[
{id:1,subProcess:'E6.2.1 งานบริหารจัดการโครงการ',step:'E6.2 กระบวนการบริหารจัดการโครงการ',metric:'ความสำเร็จในการเบิกจ่ายงบประมาณได้ตามเป้าหมายโครงการไม่น้อยกว่าร้อยละ 80 ของจำนวนโครงการทั้งหมด โดยใช้ข้อมูลจากระบบรายงานผล DTO dashboard',
 isCritical:false,isControl:false,
 target:'ภายในระยะเวลาที่กำหนด',result2568:'ดำเนินการได้ตามกำหนด',result2567:'ดำเนินการได้ตามกำหนด',result2566:'ดำเนินการได้ตามกำหนด',
 analysis:'on_target',followup:['km'],analysisDetail:'ผลการดำเนินงานของ SLA ในทุกขั้นตอนเป็นไปตามเป้าหมาย',
 improvementDetail:'ปรับตัวชี้วัด ให้แสดงผลลัพธ์ของกระบวนการและครอบคลุมกระบวนการทำงาน'},
{id:2,subProcess:'E6.2.2 งานบริหารสัญญา',step:'E6.2 กระบวนการบริหารจัดการโครงการ',metric:'ความสำเร็จในการบริหารสัญญาให้เป็นไปตามข้อกำหนดของสัญญา',
 isCritical:true,isControl:false,
 target:'ภายในระยะเวลาที่กำหนด',result2568:'ดำเนินการได้ตามกำหนด',result2567:'ดำเนินการได้ตามกำหนด',result2566:'ดำเนินการได้ตามกำหนด',
 analysis:'on_target',followup:[],analysisDetail:'ผลการดำเนินงานของ SLA ในทุกขั้นตอนเป็นไปตามเป้าหมาย',improvementDetail:'ไม่มี'},
{id:3,subProcess:'E6.3.2 งานพัฒนาระบบดิจิทัล',step:'E6.3 กระบวนการพัฒนาระบบดิจิทัล',metric:'ความสำเร็จของการดำเนินงานตามแผนงาน ไม่น้อยกว่าร้อยละ 70',
 isCritical:false,isControl:true,
 target:'ร้อยละ 100',result2568:'ร้อยละ 100',result2567:'ร้อยละ 100',result2566:'ร้อยละ 100',
 analysis:'on_target',followup:['km'],analysisDetail:'ผลการดำเนินงานของ SLA ในทุกขั้นตอนเป็นไปตามเป้าหมาย',
 improvementDetail:'ปรับตัวชี้วัด ให้แสดงผลลัพธ์ของกระบวนการและครอบคลุมกระบวนการทำงาน'}
];

const LF_LAGGING_METRICS=[
{id:4,subProcess:'E6.2 กระบวนการบริหารจัดการโครงการ',step:'E6.2 กระบวนการบริหารจัดการโครงการ',metric:'ความสำเร็จของการดำเนินงานตามแผนปฏิบัติการดิจิทัล',
 isCritical:false,isControl:false,
 target:'ภายในระยะเวลาที่กำหนด',result2568:'ภายในระยะเวลาที่กำหนด',result2567:'ภายในระยะเวลาที่กำหนด',result2566:'ภายในระยะเวลาที่กำหนด',
 analysis:'on_target',followup:['km'],analysisDetail:'การเตรียมความพร้อมโครงสร้างองค์กรและบุคลากร/การออกแบบกระบวนการทางธุรกิจ เป็นไปตามเป้าหมาย',improvementDetail:'ไม่มี'},
{id:5,subProcess:'E6.3 กระบวนการพัฒนาระบบดิจิทัล',step:'E6.3 กระบวนการพัฒนาระบบดิจิทัล',metric:'ความสำเร็จของการดำเนินงานตามแผนปฏิบัติการดิจิทัล',
 isCritical:false,isControl:false,
 target:'ภายในระยะเวลาที่กำหนด',result2568:'ภายในระยะเวลาที่กำหนด',result2567:'ภายในระยะเวลาที่กำหนด',result2566:'ภายในระยะเวลาที่กำหนด',
 analysis:'on_target',followup:['km'],analysisDetail:'การพัฒนาระบบดิจิทัลเป็นไปตามแผนปฏิบัติการที่กำหนด',improvementDetail:'ไม่มี'}
];

const LF_CONTROL_CRITERIA=[
{key:'oversight',label:'ไม่มีการกำกับดูแลให้ปฏิบัติตามแนวทาง / มาตรฐาน / ข้อกำหนด',tag:'O,C'},
{key:'tools',label:'เครื่องมือ วัสดุ อุปกรณ์ ยานพาหนะไม่เพียงพอ / ไม่ตรงความต้องการ / ไม่พร้อมใช้',tag:'O'},
{key:'staff',label:'บุคลากรไม่เพียงพอ / ไม่มีความชำนาญ',tag:'O'},
{key:'criteria',label:'หลักเกณฑ์ / แนวทาง / วิธีปฏิบัติ ไม่ครอบคลุม ไม่ชัดเจน',tag:'O'},
{key:'system',label:'ไม่มีระบบสารสนเทศ / ระบบสารสนเทศไม่สามารถสนับสนุนการดำเนินงานได้อย่างมีประสิทธิภาพ',tag:'O'},
{key:'data',label:'ข้อมูลผิดพลาด ไม่ตรงกับการดำเนินงานจริง',tag:'R'}
];

const LF_ISSUES=[
{key:'kpi',title:'1. ความครบถ้วนและคุณภาพของ KPIs ตามวัตถุประสงค์ของกระบวนการ',hint:'ครบถ้วนของ Leading/Lagging และคุณภาพตัวชี้วัด (วัดได้ สอดคล้องวัตถุประสงค์ ครอบคลุม Critical step)',
 analysis:'ตัวชี้วัด ยังไม่สะท้อนถึงประสิทธิภาพของกระบวนการที่แท้จริง และยังไม่ครอบคลุมประสิทธิผลกระบวนการ',
 direction:'ปรับตัวชี้วัด ให้แสดงผลลัพธ์ของกระบวนการ และครอบคลุมกระบวนการทำงาน'},
{key:'seam',title:'2. ข้อสังเกตจากการประเมินผล SE-AM',hint:'ข้อสังเกตจากการประเมินผล SE-AM ในปีล่าสุดที่เกี่ยวข้องกับกระบวนการ',analysis:'ไม่มี',direction:''},
{key:'integration',title:'3. การบูรณาการ',hint:'การบูรณาการที่สำคัญตามเกณฑ์การประเมินผล SE-AM',analysis:'ไม่มี',direction:''},
{key:'practice',title:'4. แนวปฏิบัติที่ดีหรือมาตรฐาน',hint:'วิธีปฏิบัติที่ทำให้องค์กรประสบความสำเร็จ หรือข้อกำหนด/มาตรฐานที่ใช้เทียบ เช่น ISO',analysis:'ไม่มี',direction:''},
{key:'other',title:'5. อื่นๆ',hint:'เช่น ข้อสังเกตของคณะกรรมการ คณะอนุกรรมการฯ เป็นต้น',analysis:'คณะกรรมการและคณะอนุกรรมการฯ ไม่มีข้อสังเกตที่เกี่ยวข้องกับการดำเนินงานตามกระบวนการฯ',direction:''}
];

const LF_PRIORITY_DURATIONS=[
{key:'y1',label:'ภายในปีนี้',hint:'ปรับปรุง/เพิ่มขั้นตอนที่ทำได้ทันที โดยไม่ต้องเตรียมทรัพยากรเพิ่ม และรับผิดชอบ 1-2 หน่วยงาน'},
{key:'y2',label:'ภายใน 2 ปี',hint:'ใช้เวลาดำเนินการ 2 ปี บูรณาการ 3 หน่วยงาน หรือต้องใช้เทคโนโลยีดิจิทัลที่มีแผนรองรับแล้ว'},
{key:'y3',label:'ภายใน 3 ปีขึ้นไป',hint:'ใช้เวลาดำเนินการ 3 ปีขึ้นไป บูรณาการตั้งแต่ 3 หน่วยงานขึ้นไปหรือหน่วยงานภายนอก หรือยังไม่มีแผนรองรับเทคโนโลยี'}
];

const LF_PRIORITIES=[
{id:1,rank:1,direction:'ปรับตัวชี้วัด ให้แสดงผลลัพธ์ของกระบวนการ และครอบคลุมกระบวนการทำงาน',process:'S1.3 กระบวนการพัฒนาองค์กรและบริหารการเปลี่ยนแปลง',method:'ปรับปรุงตัวชี้วัด ให้แสดงผลลัพธ์ของกระบวนการ และครอบคลุมกระบวนการทำงาน',duration:'y1'}
];

const LF_QIR_ACTIVITIES=[
{id:1,activity:'จัดทำแนวทางปรับปรุงตัวชี้วัดกระบวนการ',weight:50,saved:true},
{id:2,activity:'สื่อสารและอบรมการใช้ตัวชี้วัดใหม่ให้หน่วยงาน',weight:50,saved:true}
];

const LF_KNOWLEDGE=[
{id:1,type:'existing',topic:'การสื่อสารเพื่อให้เกิดประสิทธิผลด้านการตระหนักรับรู้',contentId:'KM-123',location:'ระบบ KM-Si',shareMethod:'เผยแพร่ผ่านระบบ KM-Si และการอบรมภายในหน่วยงาน'}
];

const LF_QIR_QUARTERLY_REPORT=[
{division:'สายงานบริการและการตลาด',process:'S1.3 กระบวนการพัฒนาองค์กรและบริหารการเปลี่ยนแปลง',q1:92,q2:95,q3:97,q4:null},
{division:'เขต 1 (ภาคเหนือ)',process:'S2.1 กระบวนการบำรุงรักษาระบบจำหน่าย',q1:88,q2:90,q3:93,q4:null}
];
const LF_QIR_ANNUAL_REPORT=[
{division:'สายงานบริการและการตลาด',process:'S1.3 กระบวนการพัฒนาองค์กรและบริหารการเปลี่ยนแปลง',improvement:'ปรับปรุงขั้นตอนอนุมัติให้ใช้ระบบดิจิทัลทั้งหมด',ba:'S1.3',progress:78},
{division:'เขต 1 (ภาคเหนือ)',process:'S2.1 กระบวนการบำรุงรักษาระบบจำหน่าย',improvement:'จัดทำแผนบำรุงรักษาเชิงป้องกันแบบพยากรณ์',ba:'S2.1',progress:65}
];
const LF_CURRENT_USER={empId:'602385',name:'วิภาวี ศรีสุข',position:'วิศวกร 6',tel:'9515'};
const LF_EMPLOYEES={
'602385':{name:'วิภาวี ศรีสุข',position:'วิศวกร 6',tel:'9515'},
'498230':{name:'ธนพร เสมาไชย',position:'หผ.พร.(ภ)',tel:'9527'},
'489717':{name:'สวิชญา พฤกษหิรัญ',position:'อก.นอ.',tel:'9520'},
'327575':{name:'ธงชัย มีนวล',position:'อฝ.พป.',tel:'6844'},
'261517':{name:'พรศักดิ์ รอดรักษา',position:'รก.นอ.',tel:'9521'},
'491667':{name:'รวี ว่องวีระยุทธ์',position:'รก.นอ.',tel:'9522'},
'514286':{name:'ปิยวัฒน์ อนุกูลสวัสดิ์',position:'วิศวกรไฟฟ้า 5',tel:'8801'},
'514287':{name:'ญาณิศา อุ่นศิริ',position:'นักวิเคราะห์นโยบายและแผน 5',tel:'8802'},
'514288':{name:'นภวรรณ สายเชื้อ',position:'เจ้าหน้าที่บริหารงานทั่วไป 4',tel:'8803'},
'542561':{name:'ชัยวัฒน์ ดำรงกิจ',position:'วิศวกรไฟฟ้า 4',tel:'8811'},
'542567':{name:'อัจฉรา บุญมาก',position:'นักบัญชี 5',tel:'8812'},
'542570':{name:'ทศพร แก้วมณี',position:'ช่างเทคนิค 4',tel:'8813'},
'542580':{name:'พิมพ์ใจ วงศ์สวัสดิ์',position:'หัวหน้าแผนกบุคคล',tel:'8814'},
// ผู้คัดเลือก QIR ของเขต และผู้อนุมัติรายงาน QIR รายไตรมาส — เก็บไว้ที่เดียวกับคนอื่น
// จะได้ไม่ต้องไปตั้งรหัส/เบอร์ซ้ำในแต่ละหน้า
'481203':{name:'ดำรงค์ ศักดิ์สิทธิ์',position:'ผู้ช่วยผู้ว่าการเขต',tel:'7103'},
'470915':{name:'ปราณี มั่นคง',position:'ผู้ช่วยผู้ว่าการดิจิทัลและการสื่อสาร (ดิจิทัล)',tel:'9501'}
};
const LF_AVATARS={
'602385':'/assets/avatars/avatar-602385.jpg',
'489717':'/assets/avatars/avatar-489717.jpg',
'327575':'/assets/avatars/avatar-327575.jpg',
'261517':'/assets/avatars/avatar-261517.jpg',
'491667':'/assets/avatars/avatar-491667.jpg'
};
function lfLookupEmployee(empId){return LF_EMPLOYEES[empId]||null;}

// ---- โหมดเปิดฟอร์ม (?status=&ref= จากหน้าภาพรวม) ----
// บอกว่าแต่ละขั้นตอนควรมีข้อมูลกรอกไว้แค่ไหน เพื่อให้แต่ละสถานะเปิดมาแล้วเห็นความคืบหน้าต่างกัน
// empty = ยังไม่กรอก (เทา) · partial = กรอกไม่ครบ (เหลือง) · full = ครบแล้ว (เขียว)
const LF_FILL_BY_STATUS={
  pending:  ['empty','empty','empty','empty','empty','empty','empty'],
  draft:    ['full','full','partial','partial','empty','empty','empty'],
  overdue:  ['full','empty','partial','empty','empty','empty','empty'],
  certified:['full','full','full','full','full','full','full']
};
function lfQueryParam(name){try{return new URLSearchParams(window.location.search).get(name)||'';}catch(e){return '';}}
const LF_STATUS=LF_FILL_BY_STATUS[lfQueryParam('status')]?lfQueryParam('status'):'pending';
const LF_REF=lfQueryParam('ref');
const LF_BACK=lfQueryParam('back')||'/learning-form-overview';
function lfFill(step){return (LF_FILL_BY_STATUS[LF_STATUS]||[])[step]||'empty';}
Object.assign(window,{LF_YEARS,LF_META,LF_ANALYSIS_OPTIONS,LF_FOLLOWUP_OPTIONS,LF_LEADING_METRICS,LF_LAGGING_METRICS,LF_ISSUES,LF_PRIORITY_DURATIONS,LF_PRIORITIES,LF_QIR_ACTIVITIES,LF_QIR_CRITERIA_OPTIONS,LF_KNOWLEDGE,LF_QIR_QUARTERLY_REPORT,LF_QIR_ANNUAL_REPORT,LF_CONTROL_CRITERIA,LF_BA_PROCESS_OPTIONS,LF_CURRENT_USER,LF_EMPLOYEES,LF_AVATARS,lfLookupEmployee,
  LF_STATUS,LF_REF,LF_BACK,lfFill});
