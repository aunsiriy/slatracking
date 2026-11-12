function QaoStatusIcon({color}){
  return React.createElement('span',{className:'qao-status-icon qao-status-icon--'+color},React.createElement(Icon,{name:'file-search-02',size:14}));
}

function QirAnnualOverview(){
  const m=window.QIR_ANNUAL_META;
  const rows=[]; // no QIR submitted for this unit/year yet
  return React.createElement(React.Fragment,null,
    React.createElement(window.PageHeader,{
      backHref:'/',
      avatarText:'มจ',
      systemSubtitle:'ข้อเสนอโอกาสในการปรับปรุงกระบวนการ (QIR)',
      breadcrumb:[
        {label:'ข้อเสนอโอกาสในการปรับปรุงฯ (QIR)',href:'/'},
        {label:'P1-P11 / QIR ประจำปี',href:'/p1-p11-overview'},
        {label:'ข้อเสนอโอกาสในการปรับปรุงกระบวนการ (QIR)'}
      ],
      title:m.division,
      subtitle:'ข้อเสนอโอกาสในการปรับปรุงกระบวนการ (QIR) ประจำปี '+m.year
    }),
    React.createElement('main',{className:'qao-page'},
      React.createElement('div',{className:'qao-legend-row'},
        React.createElement('span',{className:'qao-legend-label'},'สถานะ QIR :'),
        window.P11_STATUS_LEGEND.map(s=>React.createElement('span',{key:s.key,className:'qao-legend-item'},React.createElement(QaoStatusIcon,{color:s.color}),s.label))
      ),
      React.createElement('div',{className:'card qao-table-card'},
        React.createElement('table',{className:'qao-table'},
          React.createElement('thead',null,React.createElement('tr',null,
            React.createElement('th',null,'ปี'),
            React.createElement('th',null,'กระบวนการ'),
            React.createElement('th',null,'หน่วยงาน'),
            React.createElement('th',null,'ผู้บันทึก'),
            React.createElement('th',null,'ผู้อนุมัติ'),
            React.createElement('th',null,'รายงานผล')
          )),
          React.createElement('tbody',null,
            rows.length?rows.map((r,i)=>React.createElement('tr',{key:i},
              React.createElement('td',null,r.year),
              React.createElement('td',null,r.process),
              React.createElement('td',null,r.unit),
              React.createElement('td',null,r.recorder),
              React.createElement('td',null,r.approver),
              React.createElement('td',null,r.result)
            )):React.createElement('tr',null,
              React.createElement('td',{colSpan:6},
                React.createElement('div',{className:'qao-empty'},
                  React.createElement('span',{className:'qao-empty-icon'},React.createElement(Icon,{name:'search',size:20})),
                  React.createElement('p',null,'ไม่มีข้อมูลในระบบ')
                )
              )
            )
          )
        )
      )
    )
  );
}

export default QirAnnualOverview;
