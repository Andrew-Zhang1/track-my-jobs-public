import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Sparkles, Briefcase, Users, Plus, X } from "lucide-react";
import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "@/components/ui/use-toast";
import { extractJobDetails } from "../lib/aiService";
import { useNavigate } from "react-router-dom";

export default function CreateWorkflow() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [workflowType, setWorkflowType] = useState('job-application');
  const [skills, setSkills] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState('');
  const [aiUrl, setAiUrl] = useState('');
  const [isAutoCompleting, setIsAutoCompleting] = useState(false);

  // Confirmation Dialog State
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const [duplicateType, setDuplicateType] = useState<'job-application' | 'recruiter-engagement' | null>(null);
  const [duplicateInfo, setDuplicateInfo] = useState<{ company: string; match: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Job Application State
  const [jobUrl, setJobUrl] = useState('');
  const [roleName, setRoleName] = useState('');
  const [company, setCompany] = useState('');
  const [location, setLocation] = useState('');
  const [employmentType, setEmploymentType] = useState('');
  const [priority, setPriority] = useState('');
  const [listingDate, setListingDate] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [applicationDate, setApplicationDate] = useState(''); // User-defined application date
  const [roleSummary, setRoleSummary] = useState('');
  const [jobNotes, setJobNotes] = useState('');

  // Recruiter Engagement State
  const [recruiterCompany, setRecruiterCompany] = useState('');
  const [recruiterName, setRecruiterName] = useState('');
  const [recruiterUrl, setRecruiterUrl] = useState('');
  const [recruiterPriority, setRecruiterPriority] = useState('');
  const [lastContact, setLastContact] = useState('');
  const [engagementDate, setEngagementDate] = useState(''); // User-defined engagement date
  const [recruiterNotes, setRecruiterNotes] = useState('');


  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter(skill => skill !== skillToRemove));
  };

  const handleAutoComplete = async () => {
    if (!aiUrl.trim()) return;

    setIsAutoCompleting(true);
    try {
      const jobDetails = await extractJobDetails(aiUrl);

      // Populate the form fields with extracted data
      setJobUrl(aiUrl);
      setRoleName(jobDetails.roleName);
      setCompany(jobDetails.company);
      setLocation(jobDetails.location);
      setEmploymentType(jobDetails.employmentType);
      setRoleSummary(jobDetails.roleSummary);
      setSkills(jobDetails.skills);
      setListingDate(jobDetails.jobListingDate);
      setExpiryDate(jobDetails.applicationExpiryDate);

      // Set URL in the job URL field as well
      setAiUrl('');

      toast({
        title: "Success",
        description: "Job details extracted successfully!",
      });
    } catch (error) {
      console.error('Error in auto-complete:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to extract job details. Please check your API key and try again.",
        variant: "destructive",
      });
    } finally {
      setIsAutoCompleting(false);
    }
  };

  const checkJobApplicationDuplicate = async () => {
    try {
      const { data, error } = await supabase
        .from('job_applications')
        .select('id, created_at, status')
        .eq('company', company.trim())
        .eq('role_name', roleName.trim())
        .eq('user_id', user.id);

      if (error) {
        console.error('Error checking for duplicate job:', error);
        return false;
      }

      return data && data.length > 0;
    } catch (error) {
      console.error('Error in duplicate check:', error);
      return false;
    }
  };

  const checkRecruiterEngagementDuplicate = async () => {
    try {
      const { data, error } = await supabase
        .from('recruiter_engagements')
        .select('id, created_at, status')
        .eq('company', recruiterCompany.trim())
        .eq('recruiter_name', recruiterName.trim())
        .eq('user_id', user.id);

      if (error) {
        console.error('Error checking for duplicate recruiter:', error);
        return false;
      }

      return data && data.length > 0;
    } catch (error) {
      console.error('Error in duplicate check:', error);
      return false;
    }
  };

  const handleSubmit = async () => {
    setIsProcessing(true);

    try {
      if (workflowType === 'job-application') {
        // Validate required fields
        if (!company.trim() || !roleName.trim()) {
          toast({
            title: "Validation Error",
            description: "Company and Role Name are required.",
            variant: "destructive",
          });
          return;
        }

        // Check for duplicates
        const isDuplicate = await checkJobApplicationDuplicate();
        if (isDuplicate) {
          setDuplicateType('job-application');
          setDuplicateInfo({
            company: company.trim(),
            match: roleName.trim(),
          });
          setShowDuplicateDialog(true);
          setIsProcessing(false);
          return;
        }

        await createJobApplication();
      } else if (workflowType === 'recruiter-engagement') {
        // Validate required fields
        if (!recruiterCompany.trim() || !recruiterName.trim()) {
          toast({
            title: "Validation Error",
            description: "Company Name and Recruiter Name are required.",
            variant: "destructive",
          });
          return;
        }

        // Check for duplicates
        const isDuplicate = await checkRecruiterEngagementDuplicate();
        if (isDuplicate) {
          setDuplicateType('recruiter-engagement');
          setDuplicateInfo({
            company: recruiterCompany.trim(),
            match: recruiterName.trim(),
          });
          setShowDuplicateDialog(true);
          setIsProcessing(false);
          return;
        }

        await createRecruiterEngagement();
      }
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      toast({
        title: "Error",
        description: "There was an error processing your request.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const createJobApplication = async () => {
    const { data, error } = await supabase
      .from('job_applications')
      .insert([
        {
          job_url: jobUrl,
          role_name: roleName,
          company: company,
          location: location,
          employment_type: employmentType,
          priority: priority,
          listing_date: listingDate || null,
          expiry_date: expiryDate || null,
          application_date: applicationDate || null,
          role_summary: roleSummary,
          skills: skills,
          status: applicationDate ? 'applied' : 'not yet applied',
          notes: jobNotes || null,
          user_id: user.id,
        },
      ]);

    if (error) {
      toast({
        title: "Error",
        description: "There was an error creating the workflow.",
        variant: "destructive",
      });
      console.error("Error inserting data:", error);
    } else {
      toast({
        title: "Success",
        description: "Job application workflow created successfully.",
      });
      // Reset form
      setJobUrl('');
      setRoleName('');
      setCompany('');
      setLocation('');
      setEmploymentType('');
      setPriority('');
      setListingDate('');
      setExpiryDate('');
      setApplicationDate('');
      setRoleSummary('');
      setSkills([]);
      setJobNotes('');
    }
  };

  const createRecruiterEngagement = async () => {
    const { data, error } = await supabase
      .from('recruiter_engagements')
      .insert([
        {
          company: recruiterCompany,
          recruiter_name: recruiterName,
          recruiter_url: recruiterUrl || null,
          priority: recruiterPriority,
          last_contact_date: lastContact || null,
          engagement_date: engagementDate || null,
          notes: recruiterNotes || null,
          user_id: user.id,
        },
      ]);

    if (error) {
      toast({
        title: "Error",
        description: "There was an error creating the workflow.",
        variant: "destructive",
      });
      console.error("Error inserting data:", error);
    } else {
      toast({
        title: "Success",
        description: "Recruiter engagement workflow created successfully.",
      });
      // Reset form
      setRecruiterCompany('');
      setRecruiterName('');
      setRecruiterUrl('');
      setRecruiterPriority('');
      setLastContact('');
      setEngagementDate('');
      setRecruiterNotes('');
    }
  };

  const handleConfirmDuplicate = async () => {
    if (duplicateType === 'job-application') {
      await createJobApplication();
    } else if (duplicateType === 'recruiter-engagement') {
      await createRecruiterEngagement();
    }
    setShowDuplicateDialog(false);
    setDuplicateType(null);
    setDuplicateInfo(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* AI Auto-Complete */}
      <Card className="bg-gradient-card shadow-card border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-primary">
            <Sparkles className="w-5 h-5" />
            <span>AI Auto-Complete</span>
            <Badge variant="secondary" className="bg-primary/10 text-primary">Beta</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="ai-url">Paste Job URL or LinkedIn Profile</Label>
            <div className="flex space-x-2">
              <Input
                id="ai-url"
                placeholder="https://company.com/jobs/senior-developer"
                value={aiUrl}
                onChange={(e) => setAiUrl(e.target.value)}
                className="flex-1"
              />
              <Button 
                onClick={handleAutoComplete}
                disabled={!aiUrl.trim() || isAutoCompleting}
                className="bg-gradient-primary hover:shadow-glow"
              >
                {isAutoCompleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Auto-Fill
                  </>
                )}
              </Button>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Our AI will automatically extract job details, company information, and requirements from the URL
          </p>
        </CardContent>
      </Card>

      {/* Workflow Form */}
      <Card className="bg-gradient-card shadow-card">
        <CardHeader>
          <CardTitle>Create New Workflow</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={workflowType} onValueChange={setWorkflowType} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="job-application" className="flex items-center space-x-2">
                <Briefcase className="w-4 h-4" />
                <span>Job Application</span>
              </TabsTrigger>
              <TabsTrigger value="recruiter-engagement" className="flex items-center space-x-2">
                <Users className="w-4 h-4" />
                <span>Recruiter Engagement</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="job-application" className="space-y-6 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="job-url">Job URL *</Label>
                  <Input id="job-url" placeholder="https://company.com/jobs/..." value={jobUrl} onChange={(e) => setJobUrl(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role-name">Role Name *</Label>
                  <Input id="role-name" placeholder="Senior Software Engineer" value={roleName} onChange={(e) => setRoleName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="company">Company *</Label>
                  <Input id="company" placeholder="TechCorp Inc." value={company} onChange={(e) => setCompany(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Location *</Label>
                  <Input id="location" placeholder="San Francisco, CA" value={location} onChange={(e) => setLocation(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="employment-type">Employment Type</Label>
                  <Select onValueChange={setEmploymentType} value={employmentType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select employment type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full-time">Full-time</SelectItem>
                      <SelectItem value="part-time">Part-time</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                      <SelectItem value="freelance">Freelance</SelectItem>
                      <SelectItem value="internship">Internship</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select onValueChange={setPriority} value={priority}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="listing-date">Job Listing Date</Label>
                  <Input id="listing-date" type="date" value={listingDate} onChange={(e) => setListingDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiry-date">Application Expiry Date</Label>
                  <Input id="expiry-date" type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="application-date">Application Date</Label>
                  <Input id="application-date" type="date" value={applicationDate} onChange={(e) => setApplicationDate(e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="role-summary">Role Summary</Label>
                <Textarea 
                  id="role-summary" 
                  placeholder="Brief 2-sentence summary of the role..."
                  className="min-h-[80px]"
                  value={roleSummary} 
                  onChange={(e) => setRoleSummary(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Skills Required</Label>
                <div className="flex space-x-2">
                  <Input
                    placeholder="Add a skill..."
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  />
                  <Button type="button" onClick={addSkill} variant="outline">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {skills.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="ml-1 hover:text-destructive"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="job-notes">Notes</Label>
                <Textarea
                  id="job-notes"
                  placeholder="Add any additional notes or commentary about this job application..."
                  className="min-h-[80px]"
                  value={jobNotes}
                  onChange={(e) => setJobNotes(e.target.value)}
                />
              </div>
            </TabsContent>

            <TabsContent value="recruiter-engagement" className="space-y-6 mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="recruiter-company">Company Name *</Label>
                  <Input id="recruiter-company" placeholder="TechCorp Inc." value={recruiterCompany} onChange={(e) => setRecruiterCompany(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="recruiter-name">Recruiter Name *</Label>
                  <Input id="recruiter-name" placeholder="Sarah Johnson" value={recruiterName} onChange={(e) => setRecruiterName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="recruiter-url">Recruiter URL</Label>
                  <Input id="recruiter-url" placeholder="https://linkedin.com/in/recruiter-name" value={recruiterUrl} onChange={(e) => setRecruiterUrl(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="recruiter-priority">Priority</Label>
                  <Select onValueChange={setRecruiterPriority} value={recruiterPriority}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last-contact">Date of Last Contact</Label>
                  <Input id="last-contact" type="date" value={lastContact} onChange={(e) => setLastContact(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="engagement-date">Engagement Date</Label>
                  <Input id="engagement-date" type="date" value={engagementDate} onChange={(e) => setEngagementDate(e.target.value)} />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="recruiter-notes">Notes</Label>
                <Textarea
                  id="recruiter-notes"
                  placeholder="Add any additional notes or commentary about this recruiter engagement..."
                  className="min-h-[80px]"
                  value={recruiterNotes}
                  onChange={(e) => setRecruiterNotes(e.target.value)}
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-end space-x-4 mt-8 pt-6 border-t border-border">
            <Button variant="outline" onClick={() => navigate("/")} disabled={isProcessing}>Cancel</Button>
            <Button className="bg-gradient-primary hover:shadow-glow" onClick={handleSubmit} disabled={isProcessing}>
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Processing...
                </>
              ) : (
                'Create Workflow'
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Duplicate Confirmation Dialog */}
      <AlertDialog open={showDuplicateDialog} onOpenChange={setShowDuplicateDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Potential Duplicate Entry</AlertDialogTitle>
            <AlertDialogDescription>
              {duplicateType === 'job-application' ? (
                <>
                  We found an existing job application for <strong>{duplicateInfo?.company}</strong> - <strong>{duplicateInfo?.match}</strong>.
                  Do you want to create another entry for this same role/company combination?
                </>
              ) : duplicateType === 'recruiter-engagement' ? (
                <>
                  We found an existing recruiter engagement for <strong>{duplicateInfo?.company}</strong> - <strong>{duplicateInfo?.match}</strong>.
                  Do you want to create another entry for this same recruiter/company combination?
                </>
              ) : (
                'A duplicate entry was detected. Do you want to proceed with creating this record?'
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowDuplicateDialog(false)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDuplicate}>Yes, Create Anyway</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
