import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import AuroraBackground from '../components/AuroraBackground';
import AmbientBackdrop from '../components/three/AmbientBackdrop';
import AiAssistant from '../components/AiAssistant';

/** Authenticated application shell: ambient background + sidebar + top bar + content. */
export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="relative min-h-screen">
      <AuroraBackground />
      <AmbientBackdrop />

      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="relative z-10 lg:pl-64">
        <Topbar onOpenSidebar={() => setSidebarOpen(true)} />
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>

      <AiAssistant />
    </div>
  );
}
