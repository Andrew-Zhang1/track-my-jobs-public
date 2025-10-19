import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Briefcase,
  Clock,
  CheckCircle,
  Users,
  TrendingUp,
  AlertTriangle
} from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../contexts/AuthContext";

export function Dashboard() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState({
    notYetApplied: 0,
    weeklyApplied: 0,
    nearingExpiry: 0,
    staleRecruiters: 0,
    totalActive: 0,
    thisWeekActivity: 0
  });
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user?.id) return;

      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

      const { data: jobApplications, error: jobError } = await supabase
        .from('job_applications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      const { data: recruiterEngagements, error: recruiterError } = await supabase
        .from('recruiter_engagements')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (jobError) console.error('Error fetching job applications:', jobError);
      if (recruiterError) console.error('Error fetching recruiter engagements:', recruiterError);

      const allWorkflows = [
        ...(jobApplications?.map(app => ({ ...app, type: 'job-application', role: app.role_name, date: app.created_at })) || []),
        ...(recruiterEngagements?.map(eng => ({ ...eng, type: 'recruiter-engagement', recruiter: eng.recruiter_name, date: eng.created_at })) || [])
      ];
      
      allWorkflows.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

      setRecentActivity(allWorkflows.slice(0, 3));

      const notYetApplied = jobApplications?.filter(app => app.status === 'not yet applied').length || 0;
      const weeklyApplied = jobApplications?.filter(app =>
        app.status !== 'not yet applied' &&
        new Date(app.created_at) > new Date(sevenDaysAgo)
      ).length || 0;
      const nearingExpiry = jobApplications?.filter(app => app.expiry_date && new Date(app.expiry_date) > new Date() && new Date(app.expiry_date) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).length || 0;
      const staleRecruiters = recruiterEngagements?.filter(eng => eng.last_contact_date && new Date(eng.last_contact_date) < new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)).length || 0;
      const totalActive = allWorkflows.length;
      const thisWeekActivity = allWorkflows.filter(wf => new Date(wf.date) > new Date(sevenDaysAgo)).length;

      setMetrics({
        notYetApplied,
        weeklyApplied,
        nearingExpiry,
        staleRecruiters,
        totalActive,
        thisWeekActivity
      });
    };

    fetchDashboardData();
  }, [user?.id]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'applied': return 'bg-status-applied text-white';
      case 'interviewing': return 'bg-status-interviewing text-white';
      case 'engaged': return 'bg-status-engaged text-white';
      case 'archived': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="space-y-8">
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Not Yet Applied
            </CardTitle>
            <Briefcase className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{metrics.notYetApplied}</div>
            <p className="text-xs text-muted-foreground">
              Ready for application
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Weekly Applications
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{metrics.weeklyApplied}</div>
            <p className="text-xs text-muted-foreground">
              Applied this week
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Nearing Expiry
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-warning">{metrics.nearingExpiry}</div>
            <p className="text-xs text-muted-foreground">
              Expire within 7 days
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Stale Recruiters
            </CardTitle>
            <Users className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{metrics.staleRecruiters}</div>
                    <p className="text-xs text-muted-foreground">
                      &gt;3 days since contact
                    </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Active
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{metrics.totalActive}</div>
            <p className="text-xs text-muted-foreground">
              Workflows in progress
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-smooth">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              This Week
            </CardTitle>
            <Clock className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{metrics.thisWeekActivity}</div>
            <p className="text-xs text-muted-foreground">
              New activities
            </p>
          </CardContent>
        </Card>
      </div>


    </div>
  );
}
