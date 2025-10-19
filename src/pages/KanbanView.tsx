import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Filter, Search, Plus } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { DndContext, pointerWithin, useDroppable } from "@dnd-kit/core";
import { SortableContext, useSortable, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import EditWorkflowDialog from "@/components/EditWorkflowDialog";

const jobApplicationColumns = [
  { id: 'not yet applied', title: 'Not Yet Applied', color: 'status-not-applied' },
  { id: 'applied', title: 'Applied', color: 'status-applied' },
  { id: 'pre-interview checks', title: 'Pre-Interview Checks', color: 'status-interviewing' },
  { id: 'interviewing', title: 'Interviewing', color: 'status-interviewing' }
];

const recruiterEngagementColumns = [
  { id: 'not yet engaged', title: 'Not Yet Engaged', color: 'status-not-applied' },
  { id: 'engaged', title: 'Engaged', color: 'status-applied' },
  { id: 'followed up once', title: 'Followed Up Once', color: 'status-interviewing' },
  { id: 'followed up twice', title: 'Followed Up Twice', color: 'status-interviewing' },
  { id: 'ignored', title: 'Ignored', color: 'status-rejected' }
];

const DraggableCard = ({ workflow, children, onCardClick }: { workflow: any, children: React.ReactNode, onCardClick: (workflow: any) => void }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: workflow.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const [clickStart, setClickStart] = useState<{ x: number; y: number } | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    setClickStart({ x: e.clientX, y: e.clientY });
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (isDragging) {
      setClickStart(null);
      return;
    }

    // Check if mouse moved more than 5 pixels (indicating a drag attempt)
    if (clickStart && Math.abs(e.clientX - clickStart.x) < 5 && Math.abs(e.clientY - clickStart.y) < 5) {
      onCardClick(workflow);
    }
    setClickStart(null);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      className={isDragging ? 'opacity-50' : 'cursor-pointer'}
    >
      {children}
    </div>
  );
};

const DroppableColumn = ({ id, children }: { id: string, children: React.ReactNode }) => {
  const { setNodeRef, isOver } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      className={`relative min-h-[500px] p-2 rounded-md transition-colors ${
        isOver ? 'bg-muted/50 ring-2 ring-primary' : ''
      }`}
    >
      {children}
    </div>
  );
};

export default function KanbanView() {
  const navigate = useNavigate();
  const [jobApplicationWorkflows, setJobApplicationWorkflows] = useState<any>({});
  const [recruiterEngagementWorkflows, setRecruiterEngagementWorkflows] = useState<any>({});
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedWorkflow, setSelectedWorkflow] = useState<any>(null);
  const [filters, setFilters] = useState({
    search: '',
    company: 'all-companies',
    priority: 'all-priorities',
    type: 'all-types'
  });

  const getPriorityColor = (priority: string) => {
    return priority === 'high' ? 'bg-destructive text-destructive-foreground' : 'bg-warning text-warning-foreground';
  };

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

    if (!jobApplications && !recruiterEngagements) {
      console.log('No data found for current user');
      return;
    }

    const jobApplicationWorkFlows = jobApplications?.reduce((acc, app) => {
      const status = app.status;
      if (!acc[status]) {
        acc[status] = [];
      }
      acc[status].push({
        ...app,
        type: 'job-application',
        role: app.role_name,
        // Format database columns to camelCase for consistency
        applicationDate: app.application_date,
        listingDate: app.listing_date,
        expiryDate: app.expiry_date,
        employmentType: app.employment_type,
        jobUrl: app.job_url,
        jobSummary: app.role_summary,
      });
      return acc;
    }, {} as any) || {};

    const recruiterEngagementWorkFlows = recruiterEngagements?.reduce((acc, eng) => {
      const status = eng.status;
      if (!acc[status]) {
        acc[status] = [];
      }
      acc[status].push({ ...eng, type: 'recruiter-engagement', recruiter: eng.recruiter_name });
      return acc;
    }, {} as any) || {};

    setJobApplicationWorkflows(jobApplicationWorkFlows);
    setRecruiterEngagementWorkflows(recruiterEngagementWorkFlows);
    } catch (error) {
      console.error('Error in fetchWorkflows:', error);
    }
  };

  useEffect(() => {
    fetchWorkflows();
  }, []);

  // Filter logic for job applications - using useMemo to ensure re-calculation
  const filteredJobApplicationWorkflows = useMemo(() => {
    return Object.keys(jobApplicationWorkflows).reduce((acc, status) => {
      acc[status] = jobApplicationWorkflows[status].filter((workflow: any) => {
        const matchesSearch = !filters.search ||
          workflow.company.toLowerCase().includes(filters.search.toLowerCase()) ||
          (workflow.role && workflow.role.toLowerCase().includes(filters.search.toLowerCase()));

        const matchesType = filters.type === 'all-types' || workflow.type === filters.type;
        const matchesPriority = filters.priority === 'all-priorities' || workflow.priority === filters.priority;
        const matchesCompany = filters.company === 'all-companies' ||
          workflow.company.toLowerCase().includes(filters.company);

        return matchesSearch && matchesType && matchesPriority && matchesCompany;
      });
      return acc;
    }, {} as any);
  }, [jobApplicationWorkflows, filters]); // Dependencies: raw state + filters

  // Filter logic for recruiter engagements - using useMemo to ensure re-calculation
  const filteredRecruiterEngagementWorkflows = useMemo(() => {
    return Object.keys(recruiterEngagementWorkflows).reduce((acc, status) => {
      acc[status] = recruiterEngagementWorkflows[status].filter((workflow: any) => {
        const matchesSearch = !filters.search ||
          workflow.company.toLowerCase().includes(filters.search.toLowerCase()) ||
          (workflow.recruiter && workflow.recruiter.toLowerCase().includes(filters.search.toLowerCase()));

        const matchesType = filters.type === 'all-types' || workflow.type === filters.type;
        const matchesPriority = filters.priority === 'all-priorities' || workflow.priority === filters.priority;
        const matchesCompany = filters.company === 'all-companies' ||
          workflow.company.toLowerCase().includes(filters.company);

        return matchesSearch && matchesType && matchesPriority && matchesCompany;
      });
      return acc;
    }, {} as any);
  }, [recruiterEngagementWorkflows, filters]); // Dependencies: raw state + filters

  const handleCardClick = (workflow: any) => {
    setSelectedWorkflow(workflow);
    setEditDialogOpen(true);
  };

  const handleSaveWorkflow = async (updates: Record<string, any>) => {
    if (!selectedWorkflow) return;

    const tableName = selectedWorkflow.type === 'job-application' ? 'job_applications' : 'recruiter_engagements';

    try {
      const { error } = await supabase
        .from(tableName)
        .update(updates)
        .eq('id', selectedWorkflow.id);

      if (error) {
        console.error('Error updating workflow:', error);
        return;
      }

      // Refresh data from database to ensure UI shows the latest data
      await fetchWorkflows();

      setSelectedWorkflow(null);
      setEditDialogOpen(false);
    } catch (error) {
      console.error('Error saving workflow:', error);
    }
  };

  const handleDragEnd = async (event: any) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId !== overId) {
      // Determine which board this belongs to
      const isJobBoard = over.id.includes('job-');
      const isRecruiterBoard = over.id.includes('recruiter-');

      let workflows, setWorkflows, tableName;

      if (isJobBoard) {
        workflows = jobApplicationWorkflows;
        setWorkflows = setJobApplicationWorkflows;
        tableName = 'job_applications';
      } else if (isRecruiterBoard) {
        workflows = recruiterEngagementWorkflows;
        setWorkflows = setRecruiterEngagementWorkflows;
        tableName = 'recruiter_engagements';
      } else {
        return; // Invalid drop target
      }

      let activeWorkflow: any;
      let sourceStatus: any;

      // Find the active workflow and its source status
      for (const status in workflows) {
        const workflow = workflows[status].find((w: any) => w.id === activeId);
        if (workflow) {
          activeWorkflow = workflow;
          sourceStatus = status;
          break;
        }
      }

      if (!activeWorkflow) {
        console.log('Workflow not found in frontend state:', activeId);
        console.log('Available workflows:', workflows);
        return;
      }

      // Determine target status and validate it
      let targetStatus = overId.replace('job-', '').replace('recruiter-', '');

      // Check if dropping on a card within a sortable context
      if (over.data.current?.sortable?.containerId) {
        targetStatus = over.data.current.sortable.containerId.replace('job-', '').replace('recruiter-', '');
      }

      // Validate that target status is allowed for this table type
      const validColumns = isJobBoard ? jobApplicationColumns : recruiterEngagementColumns;
      const validColumn = validColumns.find(c => c.id === targetStatus);

      if (!validColumn) {
        return; // Invalid target status, don't proceed with the update
      }

      if (!targetStatus || sourceStatus === targetStatus) {
        return;
      }

      // Optimistically update the UI
      const optimisticUpdate = (prev: any) => {
        const newWorkflows = { ...prev };

        // Remove from the source column
        newWorkflows[sourceStatus] = newWorkflows[sourceStatus].filter((w: any) => w.id !== activeId);

        // Add to the target column
        if (!newWorkflows[targetStatus]) {
          newWorkflows[targetStatus] = [];
        }
        newWorkflows[targetStatus].push({ ...activeWorkflow, status: targetStatus });



        return newWorkflows;
      };

      setWorkflows(optimisticUpdate);

      // Update the backend
      const { error } = await supabase
        .from(tableName)
        .update({ status: targetStatus })
        .eq('id', activeId);

      if (error) {
        console.error('Error updating workflow status:', error);
        // Revert the UI change if the backend update fails
        setWorkflows((prev: any) => {
          const revertedWorkflows = { ...prev };

          revertedWorkflows[targetStatus] = revertedWorkflows[targetStatus].filter((w: any) => w.id !== activeId);

          if (!revertedWorkflows[sourceStatus]) {
            revertedWorkflows[sourceStatus] = [];
          }
          revertedWorkflows[sourceStatus].push(activeWorkflow);

          return revertedWorkflows;
        });
      }
    }
  };

  return (
    <DndContext collisionDetection={pointerWithin} onDragEnd={handleDragEnd}>
      <div className="space-y-6">
        {/* Filters */}
        <Card className="bg-gradient-card shadow-card">
          <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="w-5 h-5" />
            <span>Filters</span>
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
            <Select value={filters.company} onValueChange={(value) => setFilters(prev => ({ ...prev, company: value }))}>
              <SelectTrigger>
                <SelectValue placeholder="All Companies" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all-companies">All Companies</SelectItem>
                <SelectItem value="techcorp">TechCorp</SelectItem>
                <SelectItem value="startupxyz">StartupXYZ</SelectItem>
                <SelectItem value="megatech">MegaTech</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Job Applications Kanban Board */}
      <Card className="bg-gradient-card shadow-card mb-6">
        <CardHeader>
          <CardTitle>Job Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {jobApplicationColumns.map((column) => (
              <DroppableColumn key={`job-${column.id}`} id={`job-${column.id}`}>
                <SortableContext items={filteredJobApplicationWorkflows[column.id]?.map((w: any) => w.id) || []}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-foreground flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full bg-${column.color}`}></div>
                    <span>{column.title}</span>
                    <Badge variant="secondary" className="ml-2">
                      {filteredJobApplicationWorkflows[column.id]?.length || 0}
                    </Badge>
                  </h3>
                </div>

                <div className="space-y-3 min-h-[500px]">
                  {filteredJobApplicationWorkflows[column.id]?.map((workflow: any) => (
                    <DraggableCard key={workflow.id} workflow={workflow} onCardClick={handleCardClick}>
                      <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-smooth cursor-move">
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1 flex-1">
                            <h4 className="font-medium text-sm text-foreground">
                              {workflow.role}
                            </h4>
                            <p className="text-xs text-muted-foreground">{workflow.company}</p>
                          </div>
                          <Badge className={getPriorityColor(workflow.priority)} variant="secondary">
                            {workflow.priority}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <Badge variant="outline" className="text-xs">
                            Job
                          </Badge>
                          {workflow.expiry_date && (
                            <span className={new Date(workflow.expiry_date) <= new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) ? 'text-warning font-medium' : ''}>
                              {Math.ceil((new Date(workflow.expiry_date).getTime() - Date.now()) / (24 * 60 * 60 * 1000))} days left
                            </span>
                          )}
                        </div>
                        </CardContent>
                      </Card>
                    </DraggableCard>
                  ))}

                  <Button
                    variant="outline"
                    className="w-full border-dashed border-2 h-16 text-muted-foreground hover:text-foreground hover:border-primary transition-smooth"
                    onClick={() => navigate('/create')}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Application
                  </Button>
                </div>
                </SortableContext>
              </DroppableColumn>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recruiter Engagements Kanban Board */}
      <Card className="bg-gradient-card shadow-card">
        <CardHeader>
          <CardTitle>Recruiter Engagements</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-6 overflow-x-auto pb-4">
            {recruiterEngagementColumns.map((column) => (
              <DroppableColumn key={`recruiter-${column.id}`} id={`recruiter-${column.id}`}>
                <SortableContext items={filteredRecruiterEngagementWorkflows[column.id]?.map((w: any) => w.id) || []}>
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-foreground flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full bg-${column.color}`}></div>
                    <span>{column.title}</span>
                    <Badge variant="secondary" className="ml-2">
                      {filteredRecruiterEngagementWorkflows[column.id]?.length || 0}
                    </Badge>
                  </h3>
                </div>

                <div className="space-y-3 min-h-[500px]">
                  {filteredRecruiterEngagementWorkflows[column.id]?.map((workflow: any) => (
                    <DraggableCard key={workflow.id} workflow={workflow} onCardClick={handleCardClick}>
                      <Card className="bg-gradient-card shadow-card hover:shadow-elevated transition-smooth cursor-move">
                        <CardContent className="p-4 space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="space-y-1 flex-1">
                            <h4 className="font-medium text-sm text-foreground">
                              {workflow.recruiter_name}
                            </h4>
                            <p className="text-xs text-muted-foreground">{workflow.company}</p>
                          </div>
                          <Badge className={getPriorityColor(workflow.priority)} variant="secondary">
                            {workflow.priority}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <Badge variant="outline" className="text-xs">
                            Recruiter
                          </Badge>
                          {workflow.last_contact_date && (
                            <span>Contact {Math.floor((Date.now() - new Date(workflow.last_contact_date).getTime()) / (24 * 60 * 60 * 1000))}d ago</span>
                          )}
                        </div>
                        </CardContent>
                      </Card>
                    </DraggableCard>
                  ))}

                  <Button
                    variant="outline"
                    className="w-full border-dashed border-2 h-16 text-muted-foreground hover:text-foreground hover:border-primary transition-smooth"
                    onClick={() => navigate('/create')}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add Engagement
                  </Button>
                </div>
                </SortableContext>
              </DroppableColumn>
            ))}
          </div>
        </CardContent>
      </Card>

      <EditWorkflowDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        item={selectedWorkflow}
        onSave={handleSaveWorkflow}
      />
    </div>
  </DndContext>
  );
}
