'use client';

import '@/src/shared/icons.jsx';
import '@/src/shared/select-menu.jsx';
import '@/src/shared/page-header.jsx';
import '@/src/shared/p11-overview-data.jsx';
import '@/src/shared/legacy-sidebar.jsx';
import '@/src/shared/legacy-sidebar.css';
import QirAnnualOverview from './qir-annual-overview-app.jsx';
import '../qir-annual-form/page.css';
import './page.css';

export default function View() {
  return <QirAnnualOverview />;
}
