'use client';

import '@/src/shared/icons.jsx';
import '@/src/shared/page-header.jsx';
import '@/src/shared/legacy-sidebar.jsx';
import '@/src/shared/legacy-sidebar.css';
import SlaDashboardMock from './sla-dashboard-app.jsx';
import './page.css';

export default function View() {
  return <SlaDashboardMock />;
}
