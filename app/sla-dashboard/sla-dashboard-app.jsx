import Image from 'next/image';

const {Badge}=window.DesignSystem_cbd181;

// This page is a static mock — not a wired-up dashboard. The feature already
// exists in the legacy SLA Tracking system; this placeholder just gives the
// dev team a route/card to link it in from, with a reference screenshot of
// what the real dashboard (per-process KPIs, charts, map) looks like there.
function SlaDashboardMock(){
  return React.createElement(React.Fragment,null,
    React.createElement('div',{className:'sdm-note'},
      React.createElement(Icon,{name:'alert-triangle',size:18}),
      React.createElement('div',null,
        React.createElement('strong',null,'หมายเหตุสำหรับทีมพัฒนา'),
        React.createElement('p',null,'หน้านี้ยังไม่เชื่อมต่อข้อมูลจริง — แสดงเป็นภาพตัวอย่างรูปแบบแดชบอร์ด SLA Tracking รายกระบวนการ (ตัวกรองพื้นที่/เหตุการณ์/วันเวลา, การ์ดสรุปผล, กราฟสาเหตุ, 10 อันดับสาขา, แผนที่) เพื่อให้ทีมพัฒนาเชื่อมฟีเจอร์เดิมมาแสดงที่จุดนี้'),
        React.createElement('p',null,'ให้เชื่อมมาจากหน้า ',
          React.createElement('a',{className:'sdm-note-link',href:'https://slatracking-dev.pea.co.th/dashboard',target:'_blank',rel:'noreferrer'},'https://slatracking-dev.pea.co.th/dashboard'),
          ' โดยแสดงผลอยู่ภายในระบบใหม่ ไม่ให้ผู้ใช้หลุดออกไปยังระบบเดิม'
        )
      )
    ),
    // ครอบด้วย sidebar ของระบบเดิม (เมนูแดชบอร์ดกางค้าง) เหมือนหน้ากลุ่ม p1-p11
    React.createElement('div',{className:'lgshell'},
      React.createElement(window.LegacySidebar,{active:['dashboard','dash-summary'],nav:['dashboard','tracking','qir','requests'],admin:false}),
      React.createElement('div',{className:'lgmain'},
        React.createElement(window.PageHeader,{
          backHref:'/',
          avatarText:'มจ',
          breadcrumb:[{label:'หน้าหลัก',href:'/'},{label:'แดชบอร์ด SLA Tracking'}],
          title:'แดชบอร์ด SLA Tracking',
          titleExtra:React.createElement(Badge,{label:'ตัวอย่าง (Mock)',type:'pill-color',color:'warning',size:'sm'}),
          subtitle:'ภาพตัวอย่างอ้างอิงจากแดชบอร์ด SLA Tracking ที่มีอยู่แล้วในระบบเดิม สำหรับทีมพัฒนาเชื่อมต่อข้อมูลจริงมาแสดงในตำแหน่งนี้'
        }),
        React.createElement('main',{className:'sdm-page'},
          React.createElement('div',{className:'card sdm-frame'},
            React.createElement(Image,{src:'/assets/sla-dashboard-overview-mock.png',alt:'ตัวอย่างแดชบอร์ด SLA Tracking',width:2218,height:1456,className:'sdm-img'})
          )
        )
      )
    )
  );
}

export default SlaDashboardMock;
