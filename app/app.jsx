import Image from 'next/image';

const {Button,Badge,Dot,Avatar,FeaturedIcon,FeaturedIconOutline,Textarea,Tag}=window.DesignSystem_cbd181;

function Hero({role}){
  const p=window.PERIOD;
  const glance=[
    {icon:'file-text',value:role.kpi[0].value,label:role.kpi[0].label,color:'brand'},
    {icon:'book',value:role.kpi[1].value,label:role.kpi[1].label,color:'blue'},
    {icon:'alert-triangle',value:role.kpi[2].value,label:role.kpi[2].label,color:'warning'},
    {icon:'shield-check',value:role.counts.certified,label:'รับรองผลแล้ว',color:'success'}
  ];
  return React.createElement('section',{className:'hero',style:{background:'url("/assets/Container10.png") center / cover no-repeat'}},
    React.createElement('div',{className:'hero-waves','aria-hidden':'true'},
      React.createElement('span',{className:'hero-wave hero-wave--1'}),
      React.createElement('span',{className:'hero-wave hero-wave--2'}),
      React.createElement('span',{className:'hero-wave hero-wave--3'})
    ),
    React.createElement('div',{className:'hero-text'},
      React.createElement(Badge,{label:`รอบ ${p.name} · เปิดรับข้อมูล`,type:'pill-color',color:'success',icon:'dot',size:'md'}),
      React.createElement('h1',null,'ระบบติดตามข้อตกลงการให้บริการ',React.createElement('br',null),'(SLA Tracking System)'),
      React.createElement('p',null,'ภาพรวมสถานะการรายงาน SLA และงานที่ต้องดำเนินการของคุณวันนี้')
    )
  );
}

const KPI_COLOR_VARS={success:'var(--pea-fg-success-primary)',blue:'var(--pea-blue-600)',error:'var(--pea-fg-error-primary)'};
function KpiCards({kpi}){
  const items=kpi.slice(2);
  return React.createElement('section',{className:'kpi-grid',style:{gridTemplateColumns:`repeat(${items.length},1fr)`}},
    items.map((k,i)=>React.createElement('div',{key:i,className:'card kpi-card'},
      React.createElement('div',{className:'kpi-value',style:{color:KPI_COLOR_VARS[k.color]}},k.value),
      React.createElement('div',{className:'kpi-label'},k.label),
      React.createElement(Button,{variant:'link-color',size:'sm',trailingIcon:React.createElement(Icon,{name:'arrow-right',size:15})},k.cta)
    ))
  );
}

function SectionHeader({title,className}){
  return React.createElement('div',{className:'section-header'+(className?' '+className:'')},
    React.createElement('h2',null,title)
  );
}

const FEATURE_COLOR_VARS={brand:{bg:'var(--pea-bg-brand-primary)',fg:'var(--pea-fg-brand-primary)'},gray:{bg:'var(--pea-bg-tertiary)',fg:'var(--pea-fg-tertiary)'}};
function FeatureCard({icon,color,title,desc,cta,href}){
  const c=FEATURE_COLOR_VARS[color]||FEATURE_COLOR_VARS.gray;
  return React.createElement('div',{className:'card feature-card'},
    React.createElement('div',{className:'feature-icon',style:{background:c.bg,color:c.fg}},
      React.createElement(Icon,{name:icon,size:20})
    ),
    React.createElement('div',{className:'feature-body'},
      React.createElement('h4',null,title),
      React.createElement('p',null,desc),
      React.createElement(Button,{variant:'link-color',size:'sm',trailingIcon:React.createElement(Icon,{name:'arrow-right',size:15}),onClick:()=>{if(href)window.location.href=href;}},cta)
    )
  );
}

function ReportTasksRow(){
  const items=[
    {icon:'file-text',color:'brand',title:'รายงานผล SLA รายเดือน',desc:'กรอกผล ตรวจสอบ และติดตามสถานะ SLA ประจำเดือนของหน่วยงาน',cta:'ไปที่รายงาน SLA',href:'/sla-report-form'},
    {icon:'bar-chart-01',color:'brand',title:'รายงานผล QIR รายไตรมาส',desc:'รายงานความคืบหน้ากิจกรรม QIR ที่คัดเลือกไว้ เป็นรายไตรมาส',cta:'ไปที่รายงาน QIR',href:'/qir-line-overview'}
  ];
  return React.createElement('div',{className:'feature-row'},
    items.map((f,i)=>React.createElement(FeatureCard,{key:i,...f}))
  );
}

function FeatureRow(){
  return React.createElement('div',{className:'feature-row'},
    window.FEATURE_ITEMS.map((f,i)=>React.createElement(FeatureCard,{key:i,...f}))
  );
}

function HelpSection({onReport}){
  return React.createElement('div',{className:'help-row'},
    window.HELP_ITEMS.map((h,i)=>React.createElement('a',{key:i,href:h.href||'#',className:'card help-card',
      onClick:h.action==='report'?e=>{e.preventDefault();onReport();}:undefined},
      React.createElement(Icon,{name:h.icon,size:20}),
      React.createElement('span',null,h.label)
    ))
  );
}

const REPORT_TYPE_OPTIONS=[
  {value:'bug',label:'แจ้งปัญหาการใช้งาน'},
  {value:'suggestion',label:'ข้อเสนอแนะ'},
  {value:'question',label:'สอบถามการใช้งาน'},
  {value:'other',label:'อื่นๆ'}
];

function ReportIssueModal({onClose,onSubmit}){
  const [type,setType]=React.useState('');
  const [detail,setDetail]=React.useState('');
  const canSubmit=!!type&&!!detail.trim();
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card report-modal',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'report-modal-head'},
        React.createElement(FeaturedIconOutline,{icon:'alert-circle',size:'lg',color:'brand'}),
        React.createElement('button',{type:'button',className:'report-modal-close','aria-label':'ปิด',onClick:onClose},React.createElement(Icon,{name:'x',size:22}))
      ),
      React.createElement('h3',{className:'report-modal-title'},'แจ้งปัญหาและข้อเสนอแนะ'),
      React.createElement('div',{className:'report-modal-field'},
        React.createElement('span',{className:'report-modal-label'},'ประเภทการแจ้ง'),
        React.createElement(window.SelectMenu,{value:type,onChange:setType,placeholder:'เลือกประเภทการแจ้ง',options:REPORT_TYPE_OPTIONS,ariaLabel:'ประเภทการแจ้ง'})
      ),
      React.createElement('div',{className:'report-modal-field'},
        React.createElement(Textarea,{label:'รายละเอียด',placeholder:'ระบุ...',value:detail,onChange:setDetail})
      ),
      React.createElement('div',{className:'report-modal-foot'},
        React.createElement(Button,{variant:'secondary',size:'lg',onClick:onClose},'ยกเลิก'),
        React.createElement(Button,{variant:'primary',size:'lg',isDisabled:!canSubmit,onClick:()=>onSubmit()},'ส่ง')
      )
    )
  );
}

// กนอ. เป็นคนดูแลเนื้อหาในส่วนช่วยเหลือเอง จึงมีแถวเมนูจัดการต่อท้ายให้เฉพาะ role นี้
function AdminHelpSection(){
  return React.createElement('div',{className:'help-row help-row--admin'},
    window.ADMIN_HELP_ITEMS.map((h,i)=>React.createElement('a',{key:i,href:h.href||'#',className:'card help-card'},
      React.createElement(Icon,{name:h.icon,size:20}),
      React.createElement('span',null,h.label)
    ))
  );
}

function SiteFooter(){
  return React.createElement('footer',{className:'site-footer'},
    React.createElement('div',{className:'brand-mark footer-brand'},
      React.createElement(Image,{className:'brand-logo footer-logo',src:'/assets/sla-logo-checkmark.png',alt:'SLA',width:36,height:36}),
      React.createElement('span',{className:'footer-word'},'PEA-SLA Tracking System')
    ),
    React.createElement('span',{className:'footer-copy'},'© 2569 การไฟฟ้าส่วนภูมิภาค. สงวนลิขสิทธิ์.')
  );
}

function NotificationPanel({notifications,setNotifications,onClose}){
  const [tab,setTab]=React.useState('all');
  const unread=notifications.filter(n=>!n.read);
  const list=tab==='all'?notifications:unread;
  function markAllRead(){setNotifications(list0=>list0.map(n=>({...n,read:true})));}
  function deleteAll(){setNotifications([]);}
  return React.createElement('div',{className:'notif-panel'},
    React.createElement('div',{className:'notif-panel-head'},
      React.createElement('h3',null,'แจ้งเตือน'),
      notifications.length>0&&React.createElement(Button,{variant:'secondary',size:'sm',onClick:deleteAll},'ลบทั้งหมด')
    ),
    React.createElement('div',{className:'notif-tabs'},
      React.createElement('button',{type:'button',className:'notif-tab'+(tab==='all'?' is-active':''),onClick:()=>setTab('all')},'ทั้งหมด'),
      React.createElement('button',{type:'button',className:'notif-tab'+(tab==='unread'?' is-active':''),onClick:()=>setTab('unread')},'ยังไม่อ่าน',unread.length>0&&React.createElement('span',{className:'notif-tab-count'},unread.length))
    ),
    React.createElement('div',{className:'notif-list'},
      list.length?list.map(n=>React.createElement('div',{key:n.id,className:'notif-item'+(n.read?'':' notif-item--unread')},
        React.createElement('div',{className:'notif-item-body'},
          React.createElement('p',null,n.text,n.ref&&React.createElement('span',{className:'notif-ref'},n.ref),n.after),
          React.createElement('a',{href:'#',className:'notif-detail-link'},'ดูรายละเอียด'),
          React.createElement('div',{className:'notif-item-time'},n.time)
        ),
        !n.read&&React.createElement('span',{className:'notif-dot'})
      )):React.createElement('div',{className:'notif-empty'},
        React.createElement(Icon,{name:'bell',size:26}),
        React.createElement('h4',null,'ไม่มีการแจ้งเตือน'),
        React.createElement('p',null,'รอติดตาม! การแจ้งเตือนเกี่ยวกับกิจกรรมของคุณจะแสดงขึ้นที่นี่')
      )
    ),
    React.createElement(Button,{variant:'primary',size:'md',className:'notif-mark-btn',isDisabled:unread.length===0,leadingIcon:React.createElement(Icon,{name:'check',size:16}),onClick:markAllRead},'ทำเครื่องหมายว่าอ่านแล้ว')
  );
}

function TopBar({role,setRoleKey}){
  const [menuOpen,setMenuOpen]=React.useState(false);
  const [navOpen,setNavOpen]=React.useState(false);
  const [notifOpen,setNotifOpen]=React.useState(false);
  const [notifications,setNotifications]=React.useState(()=>window.NOTIFICATIONS.slice());
  const unreadCount=notifications.filter(n=>!n.read).length;
  const NAV_BY_ROLE={
    admin:{ba:'/ba-sla-master',sla:'/sla-overview',learning:'/learning-form-overview-admin'},
    manager:{ba:'/ba-structure-view',sla:'/sla-overview',learning:'/learning-form-overview'},
    province:{ba:'/ba-structure-view',sla:'/sla-status-tracking',learning:'/learning-form-overview-province'},
    branch:{ba:'/ba-structure-view',sla:'/sla-status-tracking',learning:'/learning-form-overview-province'}
  };
  const nav=NAV_BY_ROLE[role.key]||NAV_BY_ROLE.manager;
  const navLinks=[
    {label:'Dashboard',href:'/'},
    {label:'BA & SLA Master',href:nav.ba},
    {label:'รายงาน SLA',href:nav.sla,disabled:!nav.sla},
    {label:'Learning Form & QIR',href:nav.learning}
  ];
  function goNav(e,link){
    e.preventDefault();
    if(link.disabled||!link.href)return;
    window.location.href=link.href;
  }
  return React.createElement('header',{className:'topbar'},
    React.createElement('div',{className:'topbar-left'},
      React.createElement('div',{className:'brand-mark'},
        React.createElement(Image,{className:'brand-logo',src:'/sla-logo.svg',alt:'SLA',width:36,height:36}),
        React.createElement('div',{className:'brand-word'},
          React.createElement('span',{className:'brand-word-title'},'SLA Tracking System')
        )
      ),
      React.createElement('nav',{className:'topnav'},
        navLinks.map(l=>
          React.createElement('a',{key:l.label,href:l.disabled?undefined:(l.href||'#'),className:'topnav-link'+(l.label==='Dashboard'?' active':'')+(l.disabled?' is-disabled':''),'aria-disabled':l.disabled?'true':undefined,onClick:e=>goNav(e,l)},l.label)
        )
      ),
      React.createElement('div',{className:'nav-menu'},
        React.createElement(Button,{variant:'tertiary',size:'sm',iconOnly:true,leadingIcon:React.createElement(Icon,{name:'layout-grid',size:19}),onClick:()=>setNavOpen(v=>!v),'aria-label':'เมนู','aria-expanded':navOpen}),
        navOpen&&React.createElement('div',{className:'nav-dropdown'},
          navLinks.map(l=>React.createElement('a',{key:l.label,href:l.disabled?undefined:(l.href||'#'),className:'dropdown-item'+(l.disabled?' is-disabled':''),'aria-disabled':l.disabled?'true':undefined,onClick:e=>goNav(e,l)},l.label))
        )
      )
    ),
    React.createElement('div',{className:'topbar-right'},
      React.createElement('div',{className:'role-switcher-wrap'},
        React.createElement('span',{className:'role-switcher-label'},'role:'),
        React.createElement(window.SelectMenu,{
          className:'role-switcher-select',
          style:{width:'168px'},
          ariaLabel:'สลับมุมมองตาม Role (สำหรับตรวจสอบ)',
          value:role.key,
          options:Object.values(window.ROLES).map(r=>({value:r.key,label:r.shortLabel})),
          onChange:setRoleKey
        })
      ),
      React.createElement('div',{className:'icon-btn-wrap'},
        React.createElement(Button,{variant:'tertiary',size:'sm',iconOnly:true,leadingIcon:React.createElement(Icon,{name:'bell',size:19}),onClick:()=>setNotifOpen(v=>!v),'aria-label':'การแจ้งเตือน '+unreadCount+' รายการ'}),
        unreadCount>0&&React.createElement('span',{className:'notif-count'},unreadCount),
        notifOpen&&React.createElement(NotificationPanel,{notifications:notifications,setNotifications:setNotifications,onClose:()=>setNotifOpen(false)})
      ),
      React.createElement('div',{className:'user-menu'},
        React.createElement(Button,{variant:'tertiary',size:'lg',className:'user-trigger-btn',onClick:()=>setMenuOpen(v=>!v),'aria-expanded':menuOpen,
          leadingIcon:React.createElement(Avatar,{variant:'text',size:'sm',text:role.initials}),
          trailingIcon:React.createElement(Icon,{name:'chevron-down',size:16})},
          React.createElement('span',{className:'user-trigger-text'},
            React.createElement('span',{className:'user-name'},role.person),
            React.createElement('span',{className:'user-role'},role.roleLabel)
          )
        ),
        menuOpen&&React.createElement(UserMenu,{role,setRoleKey})
      )
    )
  );
}

// เมนูโปรไฟล์: ข้อมูลผู้ใช้ > ทางกลับไประบบ Work D > ช่องสลับ EMP ID สำหรับทีมพัฒนา > ออกจากระบบ
function UserMenu({role,setRoleKey}){
  const [editing,setEditing]=React.useState(false);
  const [empId,setEmpId]=React.useState(role.empId);
  const [error,setError]=React.useState('');
  React.useEffect(()=>{setEmpId(role.empId);setEditing(false);setError('');},[role.key]);
  // ใช้สำหรับเทสต์เท่านั้น — พิมพ์รหัสพนักงานของอีก role แล้วหน้าจะสลับไปเป็น role นั้น
  function applyEmpId(){
    const match=Object.keys(window.ROLES).find(k=>window.ROLES[k].empId===empId.trim());
    if(!match){setError('ไม่พบรหัสพนักงานนี้ในข้อมูลทดสอบ');return;}
    setError('');
    setEditing(false);
    setRoleKey(match);
  }
  return React.createElement('div',{className:'user-dropdown'},
    React.createElement('div',{className:'umenu-profile'},
      React.createElement(Avatar,{variant:'text',size:'lg',text:role.initials}),
      React.createElement('div',{className:'umenu-profile-info'},
        React.createElement('div',{className:'umenu-name'},role.person),
        React.createElement('div',{className:'umenu-line'},React.createElement('strong',null,'รหัสพนักงาน:'),' ',role.empId),
        React.createElement('div',{className:'umenu-line'},React.createElement('strong',null,'ตำแหน่ง:'),' ',role.position),
        React.createElement('div',{className:'umenu-line'},React.createElement('strong',null,'สังกัด:'),' ',role.division)
      )
    ),
    React.createElement('a',{href:'#',className:'umenu-workd'},
      React.createElement('span',{className:'umenu-workd-mark'},'W'),
      React.createElement('span',null,'กลับสู่ระบบ Work D')
    ),
    React.createElement('div',{className:'umenu-dev'},
      React.createElement('div',{className:'umenu-dev-head'},'Dev: เปลี่ยน EMP ID'),
      React.createElement('div',{className:'umenu-dev-row'},
        editing
          ?React.createElement('input',{className:'umenu-dev-input',value:empId,autoFocus:true,
              onChange:e=>{setEmpId(e.target.value.replace(/[^0-9]/g,''));setError('');},
              onKeyDown:e=>{if(e.key==='Enter')applyEmpId();}})
          :React.createElement('span',{className:'umenu-dev-value'},role.empId),
        React.createElement('button',{type:'button',className:'umenu-dev-link',
          onClick:()=>{editing?applyEmpId():setEditing(true);}},editing?'บันทึก':'แก้ไข')
      ),
      error&&React.createElement('div',{className:'umenu-dev-error'},error)
    ),
    React.createElement('a',{href:'#',className:'umenu-logout'},
      React.createElement(Icon,{name:'log-out-01',size:20}),
      'ออกจากระบบ'
    )
  );
}

function NoticeBanner({role,onDismiss}){
  return React.createElement('div',{className:'notice-banner',role:'status'},
    React.createElement(Icon,{name:'alert-triangle',size:20,className:'notice-icon'}),
    React.createElement('div',{className:'notice-text'},
      React.createElement('strong',null,`เหลืออีก ${window.PERIOD.daysLeft} วัน `),
      `ก่อนถึงกำหนดส่งรายงาน SLA ประจำเดือน ${window.PERIOD.name} (${window.PERIOD.deadline}) — ${role.bannerText}`
    ),
    React.createElement(Button,{variant:'link-color',size:'sm',trailingIcon:React.createElement(Icon,{name:'arrow-right',size:16})},'ไปที่รายการ'),
    React.createElement(Button,{variant:'tertiary',size:'sm',iconOnly:true,className:'notice-close',leadingIcon:React.createElement(Icon,{name:'x',size:16}),'aria-label':'ปิดการแจ้งเตือน',onClick:onDismiss})
  );
}

function StatusSummaryBar({counts}){
  const total=window.STATUS_STEPS.reduce((s,st)=>s+counts[st.key],0);
  return React.createElement('section',{className:'card status-bar-card','aria-label':'สรุปสถานะ Workflow 7 สถานะ'},
    React.createElement('div',{className:'card-head'},
      React.createElement('h2',{className:'card-title'},'สถานะรายงาน SLA รอบนี้'),
      React.createElement('span',{className:'card-head-meta'},`ทั้งหมด ${total} รายการ · อัปเดตล่าสุด 30 วิ ก่อนหน้า`)
    ),
    React.createElement('div',{className:'status-bar'},
      window.STATUS_STEPS.map((st,i)=>
        React.createElement('div',{key:st.key,className:'status-cell',tabIndex:0,role:'button','aria-label':`${st.label} ${counts[st.key]} รายการ`},
          React.createElement('div',{className:'status-cell-top'},
            React.createElement(Dot,{size:'sm',color:st.dotColor}),
            React.createElement('span',{className:'status-count'},counts[st.key])
          ),
          React.createElement('span',{className:'status-label'},st.label)
        )
      )
    )
  );
}

function ModuleCard({title,desc,descStyle,badge,cta,ctaVariant,stat,enabled,accent,href,cardStyle,titleStyle,img}){
  return React.createElement('div',{className:'card module-card-v2'+(accent?' is-accent':'')+(enabled?'':' is-view-only'),style:cardStyle},
    React.createElement('div',{className:'module-card-dots','aria-hidden':'true'}),
    React.createElement('div',{className:'module-card-top'},
      React.createElement(Badge,{label:badge,type:'pill-color',color:accent?'gray':'brand',size:'sm',className:accent?'module-badge-onaccent':''}),
      React.createElement('h3',{className:'module-card-title',style:titleStyle},title),
      React.createElement('p',{className:'module-card-desc',style:descStyle},desc)
    ),
    React.createElement('div',{className:'module-card-art'},
      React.createElement(Image,{src:img,alt:title,fill:true,sizes:'104px',className:'module-card-art-img'})
    ),
    React.createElement('div',{className:'module-card-footer-v2'},
      React.createElement(Button,{variant:accent?'secondary':ctaVariant,size:'md',className:accent?'module-cta-onaccent':'',trailingIcon:React.createElement(Icon,{name:'arrow-right',size:16}),onClick:()=>{if(href)window.location.href=href;}},cta)
    )
  );
}

function ModuleCards({role}){
  const c=role.cards;
  if(c.p1p11){
    const p1CardCount=['ba','p1p11','slaTracking','dashboard','qirActivity'].filter(k=>c[k]).length;
    return React.createElement('section',{className:'module-grid'+(p1CardCount===4?' is-4':'')},
      React.createElement(ModuleCard,{title:'BA & SLA Master',desc:'โครงสร้างสถาปัตยกรรมธุรกิจและตัวชี้วัด SLA ต้นแบบขององค์กร',img:'/assets/SLAandBAmaster.png',href:'/ba-structure-view',cardStyle:{backgroundColor:'var(--pea-base-white)'},titleStyle:{color:'var(--pea-base-black)'},descStyle:{color:'var(--pea-base-black)'},...c.ba}),
      React.createElement(ModuleCard,{title:'รายงานผล SLA (P1-P11)',desc:'- ดูภาพรวมและรายงานผล SLA รายเดือน กระบวนการ P1-P11',img:'/assets/SLAtracking.webp',cardStyle:{backgroundColor:'var(--pea-base-white)'},titleStyle:{color:'var(--pea-base-black)'},descStyle:{color:'var(--pea-base-black)'},...c.p1p11}),
      React.createElement(ModuleCard,{title:'ติดตามสถานะ SLA',desc:'ค้นหาและติดตามสถานะคำร้อง SLA ของหน่วยงานแบบรายเหตุการณ์',img:'/assets/sla%20tracking.png',cardStyle:{backgroundColor:'var(--pea-base-white)'},titleStyle:{color:'var(--pea-base-black)'},descStyle:{color:'var(--pea-base-black)'},...c.slaTracking}),
      React.createElement(ModuleCard,{title:'แดชบอร์ด',desc:'แดชบอร์ดภาพรวมข้อมูล SLA Tracking รายกระบวนการ',img:'/assets/Learningform.webp',cardStyle:{backgroundColor:'var(--pea-base-white)'},titleStyle:{color:'var(--pea-base-black)'},descStyle:{color:'var(--pea-base-black)'},...c.dashboard}),
      c.qirActivity&&React.createElement(ModuleCard,{title:'กิจกรรม QIR',desc:'ข้อเสนอโอกาสในการปรับปรุงกระบวนการ (QIR) ประจำปีของหน่วยงาน',img:'/assets/qir-line-building.png',cardStyle:{backgroundColor:'var(--pea-base-white)'},titleStyle:{color:'var(--pea-base-black)'},descStyle:{color:'var(--pea-base-black)'},...c.qirActivity})
    );
  }
  const cardCount=['ba','sla','learning','qirLine','slaTracking','dashboard'].filter(k=>c[k]).length;
  return React.createElement('section',{className:'module-grid'+(cardCount===4?' is-4':'')},
    React.createElement(ModuleCard,{title:'BA & SLA Master',desc:'โครงสร้างสถาปัตยกรรมธุรกิจและตัวชี้วัด SLA ต้นแบบขององค์กร',img:'/assets/SLAandBAmaster.png',href:role.key==='admin'?'/ba-sla-master':'/ba-structure-view',cardStyle:{backgroundColor:'var(--pea-base-white)'},titleStyle:{color:'var(--pea-base-black)'},descStyle:{color:'var(--pea-base-black)'},...c.ba}),
    React.createElement(ModuleCard,{title:'รายงานผล SLA',desc:['- รายงานผล SLA รายเดือน สำนักใหญ่และสายงานภาค',React.createElement('br',{key:'br1'}),'- ดูภาพรวมและติดตามรายงานผล SLA รายเดือน',React.createElement('br',{key:'br2'}),'- Dashboard SLA รายเดือน'],img:'/assets/SLAtracking.webp',cardStyle:{backgroundColor:'var(--pea-base-white)'},titleStyle:{color:'var(--pea-base-black)'},descStyle:{color:'var(--pea-base-black)'},...c.sla}),
    React.createElement(ModuleCard,{title:'Learning Form & กิจกรรม QIR',desc:'ทบทวน SLA ที่ไม่ผ่านเกณฑ์และวางแผนปรับปรุงกระบวนการ',img:'/assets/qir-line-building.png',...c.learning}),
    c.qirLine&&React.createElement(ModuleCard,{title:'เสนอคัดเลือก & รายงานผล QIR',desc:['ภาพรวมคัดเลือก QIR สำหรับสายงาน',React.createElement('br',{key:'br'}),'และรายงานความคืบหน้า QIR รายไตรมาส'],img:'/assets/document-approved-3d-icon.png',cardStyle:{backgroundColor:'var(--pea-base-white)'},titleStyle:{color:'var(--pea-base-black)'},...c.qirLine}),
    c.slaTracking&&React.createElement(ModuleCard,{title:'ติดตามสถานะ SLA',desc:'ค้นหาและติดตามสถานะคำร้อง SLA ของหน่วยงานแบบรายเหตุการณ์',img:'/assets/sla%20tracking.png',cardStyle:{backgroundColor:'var(--pea-base-white)'},titleStyle:{color:'var(--pea-base-black)'},descStyle:{color:'var(--pea-base-black)'},...c.slaTracking}),
    c.dashboard&&React.createElement(ModuleCard,{title:'แดชบอร์ด',desc:'แดชบอร์ดภาพรวมข้อมูล SLA Tracking รายกระบวนการ',img:'/assets/Learningform.webp',cardStyle:{backgroundColor:'var(--pea-base-white)'},titleStyle:{color:'var(--pea-base-black)'},descStyle:{color:'var(--pea-base-black)'},...c.dashboard})
  );
}

function ActivityList({items}){
  return React.createElement('ul',{className:'activity-list'},
    items.map(a=>{
      const st=window.STATUS_STEPS.find(s=>s.key===a.statusKey);
      return React.createElement('li',{key:a.id,className:'activity-item'},
        React.createElement('div',{className:'activity-dot'},React.createElement(Dot,{size:'sm'})),
        React.createElement('div',{className:'activity-body'},
          React.createElement('p',{className:'activity-line'},React.createElement('strong',null,a.actor),' ',a.action,' ',React.createElement('span',{className:'activity-target'},a.target)),
          React.createElement('div',{className:'activity-meta'},
            React.createElement(Badge,{label:st.label,type:'badge-color',color:st.color==='gray-blue'?'gray-blue':st.color,size:'sm'}),
            React.createElement('span',{className:'activity-time'},a.time)
          )
        )
      );
    })
  );
}

function ActivityAllModal({items,onClose}){
  return React.createElement('div',{className:'modal-overlay',onClick:onClose},
    React.createElement('div',{className:'modal-card activity-modal',onClick:e=>e.stopPropagation()},
      React.createElement('div',{className:'activity-modal-head'},
        React.createElement('div',null,
          React.createElement('h3',null,'กิจกรรมทั้งหมด (Audit Trail)'),
          React.createElement('p',null,items.length+' เหตุการณ์')
        ),
        React.createElement('button',{type:'button',className:'activity-modal-close','aria-label':'ปิด',onClick:onClose},React.createElement(Icon,{name:'x',size:20}))
      ),
      React.createElement('div',{className:'activity-modal-body'},
        React.createElement(ActivityList,{items})
      )
    )
  );
}

function ActivityFeed({role}){
  const [allOpen,setAllOpen]=React.useState(false);
  const items=window.ACTIVITY_ALL.filter(a=>a.audience.includes(role.key));
  // หน้าหลักแสดงเฉพาะรายการล่าสุด ส่วนประวัติเต็มอยู่ในป๊อปอัป "ดูทั้งหมด"
  const recent=items.slice(0,window.ACTIVITY_RECENT_COUNT);
  return React.createElement(React.Fragment,null,
    React.createElement('section',{className:'card activity-card'},
      React.createElement('div',{className:'card-head'},
        React.createElement('span',{className:'card-head-meta'},`${recent.length} เหตุการณ์ล่าสุด`),
        items.length>recent.length&&React.createElement(Button,{variant:'link-color',size:'sm',onClick:()=>setAllOpen(true)},'ดูทั้งหมด')
      ),
      React.createElement(ActivityList,{items:recent})
    ),
    allOpen&&React.createElement(ActivityAllModal,{items,onClose:()=>setAllOpen(false)})
  );
}

function PeriodWidget(){
  const p=window.PERIOD;
  const pct=Math.round(((25-p.daysLeft)/25)*100);
  return React.createElement('div',{className:'card side-card period-widget'},
    React.createElement('div',{className:'side-card-head'},
      React.createElement(Icon,{name:'calendar',size:18}),
      React.createElement('h3',null,'รอบรายงานปัจจุบัน')
    ),
    React.createElement('div',{className:'period-name-row'},
      React.createElement('span',{className:'period-name'},p.name),
      React.createElement(Badge,{label:'เปิดรับข้อมูล',type:'pill-color',color:'success',icon:'dot',size:'sm'})
    ),
    React.createElement('div',{className:'period-progress'},
      React.createElement('div',{className:'period-progress-bar'},React.createElement('div',{className:'period-progress-fill',style:{width:pct+'%'}}))
    ),
    React.createElement('dl',{className:'period-dates'},
      React.createElement('div',null,React.createElement('dt',null,'เปิดรับ'),React.createElement('dd',null,p.openDate)),
      React.createElement('div',null,React.createElement('dt',null,'ครบกำหนดส่ง'),React.createElement('dd',{className:'is-warn'},p.deadline)),
      React.createElement('div',null,React.createElement('dt',null,'ปิดรอบ'),React.createElement('dd',null,p.closeDate))
    ),
    React.createElement('div',{className:'period-countdown'},
      React.createElement(Icon,{name:'clock',size:15}),
      `เหลือเวลาอีก ${p.daysLeft} วัน`
    )
  );
}

function RoleInfoCard({role}){
  return React.createElement('div',{className:'card side-card role-card'},
    React.createElement('div',{className:'role-card-top'},
      React.createElement(Avatar,{variant:'text',size:'lg',text:role.initials}),
      React.createElement('div',null,
        React.createElement('p',{className:'role-card-name'},role.person),
        React.createElement('p',{className:'role-card-role'},role.roleLabel)
      )
    ),
    React.createElement('div',{className:'role-card-row'},
      React.createElement(Icon,{name:'map-pin',size:15}),
      React.createElement('span',null,role.division)
    ),
    React.createElement('div',{className:'role-card-row'},
      React.createElement(Icon,{name:'shield-check',size:15}),
      React.createElement('span',null,'ขอบเขตข้อมูล: ',role.scopeLabel)
    )
  );
}

function App(){
  const [roleKey,setRoleKey]=React.useState('admin');
  const [bannerOpen,setBannerOpen]=React.useState(true);
  const [reportOpen,setReportOpen]=React.useState(false);
  const [reportSent,setReportSent]=React.useState(false);
  const role=window.ROLES[roleKey];
  function submitReport(){
    setReportOpen(false);
    setReportSent(true);
    setTimeout(()=>setReportSent(false),3500);
  }
  return React.createElement(React.Fragment,null,
    React.createElement(TopBar,{role,setRoleKey}),
    React.createElement('main',{className:'page'},
      bannerOpen&&React.createElement(NoticeBanner,{role,onDismiss:()=>setBannerOpen(false)}),
      React.createElement(Hero,{role}),
      React.createElement('div',{className:'layout'},
        React.createElement('div',{className:'layout-main'},
          !role.hideReportTasks&&React.createElement(SectionHeader,{title:'งานที่ต้องรายงาน'}),
          !role.hideReportTasks&&React.createElement(ReportTasksRow,null),
          React.createElement(SectionHeader,{title:'ฟีเจอร์หลัก'}),
          React.createElement(ModuleCards,{role}),
          React.createElement(FeatureRow,null),
          React.createElement(SectionHeader,{title:'กิจกรรมล่าสุด (Audit Trail)'}),
          React.createElement(ActivityFeed,{role})
        ),
        React.createElement('aside',{className:'layout-side'},
          React.createElement(PeriodWidget,null),
          React.createElement(RoleInfoCard,{role})
        )
      ),
      React.createElement(SectionHeader,{title:'ช่วยเหลือ',className:'section-header-help'}),
      React.createElement(HelpSection,{onReport:()=>setReportOpen(true)}),
      role.key==='admin'&&React.createElement(SectionHeader,{title:'จัดการเนื้อหาส่วนช่วยเหลือ',className:'section-header-help'}),
      role.key==='admin'&&React.createElement(AdminHelpSection,null)
    ),
    React.createElement(SiteFooter,null),
    reportOpen&&React.createElement(ReportIssueModal,{onClose:()=>setReportOpen(false),onSubmit:submitReport}),
    reportSent&&React.createElement('div',{className:'report-toast'},React.createElement(Icon,{name:'check',size:16}),'ส่งเรื่องแจ้งเรียบร้อยแล้ว ทีมงานจะติดต่อกลับ')
  );
}

export default App;
