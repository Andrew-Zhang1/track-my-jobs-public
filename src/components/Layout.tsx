import { Outlet, useLocation } from "react-router-dom";
import { Navigation } from "./Navigation";

export function Layout() {
  const location = useLocation();
  
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/': return 'Dashboard';
      case '/kanban': return 'Kanban Board';
      case '/table': return 'Data Table';
      case '/create': return 'Create Workflow';
      default: return 'Job Tracker';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-dashboard">
      <Navigation />
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            {getPageTitle()}
          </h1>
          <div className="h-1 w-20 bg-gradient-primary rounded-full"></div>
        </div>
        <Outlet />
      </main>
    </div>
  );
}