import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ExternalLink } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

interface EditWorkflowDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  item: any | null;
  onSave: (updates: Record<string, any>) => void;
}

const toDateInput = (value?: string | Date | null) => {
  if (!value) return "";
  try {
    const d = typeof value === "string" ? new Date(value) : value;
    if (Number.isNaN(d.getTime())) return "";
    return d.toISOString().slice(0, 10);
  } catch {
    return "";
  }
};

export default function EditWorkflowDialog({ open, onOpenChange, item, onSave }: EditWorkflowDialogProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const isJob = useMemo(() => item?.type === "job-application", [item]);

  const [form, setForm] = useState<Record<string, any>>({
    status: "",
    applicationDate: "",
    company: "",
    location: "",
    employmentType: "",
    priority: "",
    listingDate: "",
    expiryDate: "",
    jobUrl: "",
    jobSummary: "",
    recruiterName: "",
    recruiterUrl: "",
    lastContactDate: "",
    engagementDate: "",
    notes: "",
  });

  useEffect(() => {
    if (!item) return;

    if (isJob) {
      setForm({
        status: item.status ?? "",
        applicationDate: toDateInput(item.applicationDate),
        company: item.company ?? item.companyName ?? "",
        location: item.location ?? "",
        employmentType: item.employmentType ?? "",
        priority: item.priority ?? "",
        listingDate: toDateInput(item.listingDate),
        expiryDate: toDateInput(item.expiryDate),
        jobUrl: item.jobUrl ?? item.job_url ?? "",
        jobSummary: item.jobSummary ?? item.job_summary ?? "",
        recruiterName: "",
        recruiterUrl: "",
        lastContactDate: "",
        engagementDate: "",
        notes: item.notes ?? item.notes ?? "",
      });
    } else {
      // Recruiter Engagement
      setForm({
        status: item.status ?? "",
        applicationDate: "",
        company: item.company ?? item.companyName ?? "",
        location: "",
        employmentType: "",
        priority: item.priority ?? "",
        listingDate: "",
        expiryDate: "",
        jobUrl: "",
        jobSummary: "",
        recruiterName: item.recruiter ?? item.recruiter_name ?? item.recruiterName ?? "",
        recruiterUrl: item.recruiterUrl ?? item.recruiter_url ?? "",
        lastContactDate: toDateInput(item.lastContactDate ?? item.last_contact_date),
        engagementDate: toDateInput(item.engagementDate ?? item.engagement_date),
        notes: item.notes ?? "",
      });
    }
  }, [item, isJob]);

  if (!item) return null;

  const handleCancel = () => {
    onOpenChange(false);
    // If canceling from create page, navigate to dashboard
    if (location.pathname === '/create') {
      setTimeout(() => navigate('/'), 100);
    }
    // Otherwise, stay on current page (previously implemented behavior)
  };

  const handleSave = () => {
    const updates: Record<string, any> = {
      status: form.status || item.status,
      priority: form.priority || item.priority,
      company: form.company || item.company,
    };

    if (isJob) {
      updates.application_date = form.applicationDate ? new Date(form.applicationDate).toISOString().split('T')[0] : null;
      updates.location = form.location || item.location;
      updates.employment_type = form.employmentType || item.employmentType;
      updates.listing_date = form.listingDate ? new Date(form.listingDate).toISOString().split('T')[0] : null;
      updates.expiry_date = form.expiryDate ? new Date(form.expiryDate).toISOString().split('T')[0] : null;
      updates.job_url = form.jobUrl || item.jobUrl || item.job_url;
      updates.role_summary = form.jobSummary || item.jobSummary || item.job_summary;
    } else {
      updates.recruiter_name = form.recruiterName || null;
      updates.recruiter_url = form.recruiterUrl || null;
      updates.last_contact_date = form.lastContactDate ? new Date(form.lastContactDate).toISOString().split('T')[0] : null;
      updates.engagement_date = form.engagementDate ? new Date(form.engagementDate).toISOString().split('T')[0] : null;
    }

    // Add notes field to all updates
    updates.notes = form.notes || null;

    onSave(updates);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Edit {isJob ? "Job Application" : "Recruiter Engagement"}</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-2">
          {/* Status */}
          <div className="space-y-2">
            <label className="text-sm">Status</label>
            <Select
              value={form.status}
              onValueChange={(v) => setForm((f) => ({ ...f, status: v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                {isJob ? (
                  <>
                    <SelectItem value="not yet applied">Not Yet Applied</SelectItem>
                    <SelectItem value="applied">Applied</SelectItem>
                    <SelectItem value="pre-interview checks">Pre-Interview Checks</SelectItem>
                    <SelectItem value="interviewing">Interviewing</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </>
                ) : (
                  <>
                    <SelectItem value="engaged">Engaged</SelectItem>
                    <SelectItem value="followed up once">Followed Up Once</SelectItem>
                    <SelectItem value="followed up twice">Followed Up Twice</SelectItem>
                    <SelectItem value="ignored">Ignored</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </>
                )}
              </SelectContent>
            </Select>
          </div>

          {/* Priority */}
          <div className="space-y-2">
            <label className="text-sm">Priority</label>
            <Select
              value={form.priority}
              onValueChange={(v) => setForm((f) => ({ ...f, priority: v }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Company */}
          <div className="space-y-2">
            <label className="text-sm">Company</label>
            <Input
              value={form.company}
              onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
              placeholder="Company name"
            />
          </div>

          {/* Location - only show for job applications */}
          {isJob && (
            <div className="space-y-2">
              <label className="text-sm">Location</label>
              <Input
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="City, Country"
              />
            </div>
          )}

          {/* Recruiter Name - only show for recruiter engagements */}
          {!isJob && (
            <div className="space-y-2">
              <label className="text-sm">Recruiter Name</label>
              <Input
                value={form.recruiterName}
                onChange={(e) => setForm((f) => ({ ...f, recruiterName: e.target.value }))}
                placeholder="Sarah Johnson"
              />
            </div>
          )}

          {/* Employment Type - only show for job applications */}
          {isJob && (
            <div className="space-y-2">
              <label className="text-sm">Employment Type</label>
              <Select
                value={form.employmentType}
                onValueChange={(v) => setForm((f) => ({ ...f, employmentType: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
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
          )}

          {/* Application Date - only show for job applications */}
          {isJob && (
            <div className="space-y-2">
              <label className="text-sm">Application Date</label>
              <Input
                type="date"
                value={form.applicationDate}
                onChange={(e) => setForm((f) => ({ ...f, applicationDate: e.target.value }))}
              />
            </div>
          )}

          {/* Engagement Date - only show for recruiter engagements */}
          {!isJob && (
            <div className="space-y-2">
              <label className="text-sm">Engagement Date</label>
              <Input
                type="date"
                value={form.engagementDate}
                onChange={(e) => setForm((f) => ({ ...f, engagementDate: e.target.value }))}
              />
            </div>
          )}

          {/* Listing Date - only show for job applications */}
          {isJob && (
            <div className="space-y-2">
              <label className="text-sm">Job Listing Date</label>
              <Input
                type="date"
                value={form.listingDate}
                onChange={(e) => setForm((f) => ({ ...f, listingDate: e.target.value }))}
              />
            </div>
          )}

          {/* Expiry Date - only show for job applications */}
          {isJob && (
            <div className="space-y-2">
              <label className="text-sm">Application Expiry Date</label>
              <Input
                type="date"
                value={form.expiryDate}
                onChange={(e) => setForm((f) => ({ ...f, expiryDate: e.target.value }))}
              />
            </div>
          )}

          {/* Last Contact Date - only show for recruiter engagements */}
          {!isJob && (
            <div className="space-y-2">
              <label className="text-sm">Last Contact Date</label>
              <Input
                type="date"
                value={form.lastContactDate}
                onChange={(e) => setForm((f) => ({ ...f, lastContactDate: e.target.value }))}
              />
            </div>
          )}

          {/* Job URL - only show for job applications */}
          {isJob && (
            <div className="space-y-2">
              <label className="text-sm">Job URL</label>
              <div className="flex items-center space-x-2">
                <Input
                  type="url"
                  value={form.jobUrl}
                  onChange={(e) => setForm((f) => ({ ...f, jobUrl: e.target.value }))}
                  placeholder="https://company.com/job/..."
                  className="flex-1"
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (form.jobUrl) {
                      window.open(form.jobUrl, '_blank');
                    }
                  }}
                  disabled={!form.jobUrl}
                  className="p-2"
                >
                  <ExternalLink className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {/* Job Summary - only show for job applications */}
          {isJob && (
            <div className="space-y-2">
              <label className="text-sm">Job Summary</label>
              <Textarea
                value={form.jobSummary}
                onChange={(e) => setForm((f) => ({ ...f, jobSummary: e.target.value }))}
                placeholder="Job description, requirements, and details..."
                rows={3}
              />
            </div>
          )}

          {/* Recruiter URL - only show for recruiter engagements */}
          {!isJob && (
            <div className="space-y-2">
              <label className="text-sm">Recruiter URL</label>
              <Input
                type="url"
                value={form.recruiterUrl}
                onChange={(e) => setForm((f) => ({ ...f, recruiterUrl: e.target.value }))}
                placeholder="https://linkedin.com/in/recruiter-name"
              />
            </div>
          )}
        </div>

        {/* Notes field - show for both job applications and recruiter engagements */}
        <div className="py-2">
          <div className="space-y-2">
            <label className="text-sm">Notes</label>
            <Textarea
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Add any additional notes or commentary..."
              rows={4}
              className="min-h-[100px]"
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleCancel} type="button">
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
