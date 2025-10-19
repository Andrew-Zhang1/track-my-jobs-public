import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Filter, Edit, Trash2, ExternalLink, ChevronUp, ChevronDown, ChevronsUpDown } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import EditWorkflowDialog from "@/components/EditWorkflowDialog";

export default function TableView() {
  const [workflows, setWorkflows] = useState<any[]>([]);
  const [filters, setFilters] = useState({
    search: '',
    type: 'all-types',
    status: 'all-statuses',
    priority: 'all-priorities'
  });
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: 'asc' | 'desc'
  } | null>(null);

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<any | null>(null);

  const getPriorityColor = (priority: string) => {
    return priority === 'high' ? 'bg-destructive text-destructive-foreground' : 'bg-warning text-warning-foreground';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'not yet applied': return 'bg-status-not-applied text-foreground';
      case 'applied': return 'bg-status-applied text-white';
      case 'pre-interview checks': return 'bg-status-interviewing text-white';
      case 'interviewing': return 'bg-status-interviewing text-white';
      case 'rejected': return 'bg-status-rejected text-white';
      case 'engaged': return 'bg-status-engaged text-white';
      case 'ignored': return 'bg-status-ignored text-white';
      case 'archived': return 'bg-secondary text-secondary-foreground';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  useEffect(() => {
    const fetchWorkflows = async () => {
      try {
        // Get current user synchronously
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError) {
          console.error('Error getting user:', userError);
          return;
        }
        if (!user) {
          console.log('No user found');
          return;
        }

        // Filter by current user's ID for proper RLS isolation
        const { data: jobApplications, error: jobError } = await supabase
          .from('job_applications')
          .select('*')
          .eq('user_id', user.id);

        const { data: recruiterEngagements, error: recruiterError } = await supabase
          .from('recruiter_engagements')
          .select('*')
          .eq('user_id', user.id);

      if (jobError) console.error('Error fetching job applications:', jobError);
      if (recruiterError) console.error('Error fetching recruiter engagements:', recruiterError);

      const formattedJobApps = jobApplications?.map(app => ({
        ...app,
        type: 'job-application',
        role: app.role_name,
        url: app.job_url,
        expiryDate: app.expiry_date,
        applicationDate: app.application_date,
        listingDate: app.listing_date,
        employmentType: app.employment_type,
      })) || [];
      const formattedRecruiterEngagements = recruiterEngagements?.map(eng => ({
        ...eng,
        type: 'recruiter-engagement',
        recruiterName: eng.recruiter_name,
        lastContact: eng.last_contact_date,
        engagementDate: eng.engagement_date,
        lastContactDate: eng.last_contact_date,
      })) || [];

      setWorkflows([...formattedJobApps, ...formattedRecruiterEngagements]);
      } catch (error) {
        console.error('Error in fetchWorkflows:', error);
      }
    };

    fetchWorkflows();
  }, []);

  // Sort handler
  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Sorting logic
  const sortData = (data: any[]) => {
    if (!sortConfig) return data;

    return [...data].sort((a, b) => {
      let aValue: string = '';
      let bValue: string = '';

      switch (sortConfig.key) {
        case 'type':
          aValue = a.type === 'job-application' ? 'Job' : 'Recruiter';
          bValue = b.type === 'job-application' ? 'Job' : 'Recruiter';
          break;
        case 'company':
          aValue = a.company || '';
          bValue = b.company || '';
          break;
        case 'details':
          aValue = a.type === 'job-application' ? (a.role || '') : (a.recruiterName || '');
          bValue = b.type === 'job-application' ? (b.role || '') : (b.recruiterName || '');
          break;
        case 'priority':
          aValue = a.priority || '';
          bValue = b.priority || '';
          break;
        case 'status':
          aValue = a.status || '';
          bValue = b.status || '';
          break;
        case 'dateInfo':
          const getFirstDate = (item: any) => {
            return item.expiryDate || item.applicationDate || item.lastContact || '';
          };
          aValue = getFirstDate(a);
          bValue = getFirstDate(b);
          break;
        default:
          return 0;
      }

      if (aValue < bValue) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  };

  // Filter logic
  const filteredData = workflows.filter((item) => {
    const matchesSearch = !filters.search ||
      item.company.toLowerCase().includes(filters.search.toLowerCase()) ||
      (item.role && item.role.toLowerCase().includes(filters.search.toLowerCase())) ||
      (item.recruiterName && item.recruiterName.toLowerCase().includes(filters.search.toLowerCase()));

    const matchesType = filters.type === 'all-types' || item.type === filters.type;
    const matchesStatus = filters.status === 'all-statuses' || item.status === filters.status;
    const matchesPriority = filters.priority === 'all-priorities' || item.priority === filters.priority;

    return matchesSearch && matchesType && matchesStatus && matchesPriority;
  });

  // Apply sorting to filtered data
  const sortedAndFilteredData = sortData(filteredData);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card className="bg-gradient-card shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5" />
            <span>Filters & Search</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search workflows..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                className="pl-9"
              />
            </div>
            <Select value={filters.type} onValueChange={(value) => setFilters(prev => ({ ...prev, type: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-types">All Types</SelectItem>
                <SelectItem value="job-application">Job Applications</SelectItem>
                <SelectItem value="recruiter-engagement">Recruiter Engagement</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filters.status} onValueChange={(value) => setFilters(prev => ({ ...prev, status: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
                <SelectContent>
                <SelectItem value="all-statuses">All Statuses</SelectItem>
                <SelectItem value="not yet applied">Not Yet Applied</SelectItem>
                <SelectItem value="applied">Applied</SelectItem>
                <SelectItem value="pre-interview checks">Pre-Interview Checks</SelectItem>
                <SelectItem value="interviewing">Interviewing</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="engaged">Engaged</SelectItem>
                <SelectItem value="ignored">Ignored</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filters.priority} onValueChange={(value) => setFilters(prev => ({ ...prev, priority: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="All Priorities" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-priorities">All Priorities</SelectItem>
                <SelectItem value="high">High Priority</SelectItem>
                <SelectItem value="medium">Medium Priority</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card className="bg-gradient-card shadow-card">
        <CardHeader>
          <CardTitle>All Workflows ({sortedAndFilteredData.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('type')}
                      className="h-auto p-0 font-medium hover:bg-transparent"
                    >
                      Type
                      {sortConfig?.key === 'type' ? (
                        sortConfig.direction === 'asc' ? (
                          <ChevronUp className="ml-2 h-4 w-4" />
                        ) : (
                          <ChevronDown className="ml-2 h-4 w-4" />
                        )
                      ) : (
                        <ChevronsUpDown className="ml-2 h-4 w-4" />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('company')}
                      className="h-auto p-0 font-medium hover:bg-transparent"
                    >
                      Company
                      {sortConfig?.key === 'company' ? (
                        sortConfig.direction === 'asc' ? (
                          <ChevronUp className="ml-2 h-4 w-4" />
                        ) : (
                          <ChevronDown className="ml-2 h-4 w-4" />
                        )
                      ) : (
                        <ChevronsUpDown className="ml-2 h-4 w-4" />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('details')}
                      className="h-auto p-0 font-medium hover:bg-transparent"
                    >
                      Details
                      {sortConfig?.key === 'details' ? (
                        sortConfig.direction === 'asc' ? (
                          <ChevronUp className="ml-2 h-4 w-4" />
                        ) : (
                          <ChevronDown className="ml-2 h-4 w-4" />
                        )
                      ) : (
                        <ChevronsUpDown className="ml-2 h-4 w-4" />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('priority')}
                      className="h-auto p-0 font-medium hover:bg-transparent"
                    >
                      Priority
                      {sortConfig?.key === 'priority' ? (
                        sortConfig.direction === 'asc' ? (
                          <ChevronUp className="ml-2 h-4 w-4" />
                        ) : (
                          <ChevronDown className="ml-2 h-4 w-4" />
                        )
                      ) : (
                        <ChevronsUpDown className="ml-2 h-4 w-4" />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('status')}
                      className="h-auto p-0 font-medium hover:bg-transparent"
                    >
                      Status
                      {sortConfig?.key === 'status' ? (
                        sortConfig.direction === 'asc' ? (
                          <ChevronUp className="ml-2 h-4 w-4" />
                        ) : (
                          <ChevronDown className="ml-2 h-4 w-4" />
                        )
                      ) : (
                        <ChevronsUpDown className="ml-2 h-4 w-4" />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead>
                    <Button
                      variant="ghost"
                      onClick={() => handleSort('dateInfo')}
                      className="h-auto p-0 font-medium hover:bg-transparent"
                    >
                      Date Info
                      {sortConfig?.key === 'dateInfo' ? (
                        sortConfig.direction === 'asc' ? (
                          <ChevronUp className="ml-2 h-4 w-4" />
                        ) : (
                          <ChevronDown className="ml-2 h-4 w-4" />
                        )
                      ) : (
                        <ChevronsUpDown className="ml-2 h-4 w-4" />
                      )}
                    </Button>
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedAndFilteredData.map((item) => (
                  <TableRow key={item.id} className="hover:bg-muted/20">
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-xs">
                        {item.type === 'job-application' ? 'Job' : 'Recruiter'}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{item.company}</TableCell>
                    <TableCell>
                      {item.type === 'job-application' ? (
                        <div className="space-y-1">
                          <div className="font-medium text-sm">{item.role}</div>
                          <div className="text-xs text-muted-foreground">{item.location}</div>
                        </div>
                      ) : (
                        <div className="text-sm">{item.recruiterName}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge className={getPriorityColor(item.priority)}>
                        {item.priority}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(item.status)}>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {item.expiryDate && `Expires: ${item.expiryDate}`}
                      {item.applicationDate && `Applied: ${item.applicationDate}`}
                      {item.lastContact && `Last Contact: ${item.lastContact}`}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end space-x-2">
                        {item.url && (
                          <Button variant="ghost" size="sm" asChild>
                            <a href={item.url} target="_blank" rel="noopener noreferrer">
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedItem(item);
                            setIsEditOpen(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <EditWorkflowDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        item={selectedItem}
        onSave={async (updates) => {
          if (!selectedItem) return;

          try {
            const tableName = selectedItem.type === 'job-application'
              ? 'job_applications'
              : 'recruiter_engagements';

            // Convert UI field names to database column names
            const dbUpdates: any = {
              status: updates.status,
              application_date: updates.applicationDate ? new Date(updates.applicationDate).toISOString().split('T')[0] : null,
              company: updates.company,
              location: updates.location,
              employment_type: updates.employmentType,
              priority: updates.priority,
              listing_date: updates.listingDate ? new Date(updates.listingDate).toISOString().split('T')[0] : null,
              expiry_date: updates.expiryDate ? new Date(updates.expiryDate).toISOString().split('T')[0] : null,
              job_url: updates.jobUrl,
              role_summary: updates.jobSummary,
            };

            // Remove null values to avoid overwriting with null
            Object.keys(dbUpdates).forEach(key => {
              if (dbUpdates[key] === undefined || dbUpdates[key] === '') {
                delete dbUpdates[key];
              }
            });

            const { error } = await supabase
              .from(tableName)
              .update(dbUpdates)
              .eq('id', selectedItem.id);

            if (error) {
              console.error('Error updating workflow:', error);
              return;
            }

            // Refresh data from database to ensure UI shows the latest data
            const { data: jobApplications } = await supabase
              .from('job_applications')
              .select('*');

            const { data: recruiterEngagements } = await supabase
              .from('recruiter_engagements')
              .select('*');

            const formattedJobApps = jobApplications?.map(app => ({
              ...app,
              type: 'job-application',
              role: app.role_name,
              url: app.job_url,
              expiryDate: app.expiry_date,
              applicationDate: app.application_date,
              listingDate: app.listing_date,
              employmentType: app.employment_type,
              jobUrl: app.job_url,
              jobSummary: app.role_summary,
            })) || [];

            const formattedRecruiterEngagements = recruiterEngagements?.map(eng => ({
              ...eng,
              type: 'recruiter-engagement',
              recruiterName: eng.recruiter_name,
              lastContact: eng.last_contact_date,
              engagementDate: eng.engagement_date,
              lastContactDate: eng.last_contact_date,
            })) || [];

            setWorkflows([...formattedJobApps, ...formattedRecruiterEngagements]);
          } catch (error) {
            console.error('Error saving workflow:', error);
          }
        }}
      />
    </div>
  );
}
