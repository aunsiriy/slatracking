'use client';

import '@/src/shared/icons.jsx';
import '@/src/shared/select-menu.jsx';
import '@/src/shared/page-header.jsx';
import '@/src/shared/org-units-data.jsx';
import '@/src/shared/submission-overview.jsx';
import '../learning-form-overview/learning-form-overview-data.jsx';
import './learning-form-overview-admin-data.jsx';
import './learning-form-overview-admin-track-data.jsx';
import App from './learning-form-overview-admin-app.jsx';
import './page.css';

export default function View() {
  return <App />;
}
