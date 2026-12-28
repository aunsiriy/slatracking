// Reached from the การไฟฟ้าจังหวัด homepage card ("กิจกรรม QIR"). The province
// does not need a list page of its own — it only ever has its own single QIR
// form — so this route renders the /qir-annual-form screen directly, with a
// note telling the dev team where the real data comes from.
import QirAnnualForm from '../qir-annual-form/qir-annual-app.jsx';

function QirAnnualOverview(){
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'qaonote'},
      React.createElement(Icon,{name:'alert-triangle',size:18}),
      React.createElement('div',null,
        React.createElement('strong',null,'หมายเหตุสำหรับทีมพัฒนา'),
        React.createElement('p',null,'หน้านี้ให้เชื่อมต่อข้อมูลไปที่ระบบเดิม (SLA Tracking Phase 1) ในส่วนของข้อเสนอโอกาสในการปรับปรุงกระบวนการ (QIR) ประจำปี'),
        React.createElement('p',null,'โดยให้ filter เป็นแบบฟอร์ม QIR ของการไฟฟ้าส่วนภูมิภาคจังหวัดที่ผู้ใช้สังกัดอยู่เท่านั้น ผู้ใช้จะเข้ามาที่หน้าบันทึกฟอร์มของตัวเองได้ทันที ไม่ต้องเลือกหน่วยงานก่อน')
      )
    ),
    // ครอบด้วย sidebar ของระบบเดิมชุดเดียวกับหน้า p1-p11-overview (เมนู QIR กางค้าง)
    React.createElement('div',{className:'lgshell'},
      React.createElement(window.LegacySidebar,{active:['qir','qir-annual'],nav:['dashboard','tracking','qir','requests'],admin:false}),
      React.createElement('div',{className:'lgmain'},
        React.createElement(QirAnnualForm,{backHref:'/',avatarText:'มจ'})
      )
    )
  );
}

export default QirAnnualOverview;
