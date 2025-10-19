import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '../lib/supabaseClient';

export default function DataMigration() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isMigrating, setIsMigrating] = useState(false);
  const [migrationComplete, setMigrationComplete] = useState(false);
  const [jobApplicationsCount, setJobApplicationsCount] = useState(0);
  const [recruiterEngagementsCount, setRecruiterEngagementsCount] = useState(0);

  useEffect(() => {
    const checkUnassignedData = async () => {
      if (!user?.id) return;

      // Count workflows that don't have a user_id assigned
      const { count: jobCount } = await supabase
        .from('job_applications')
        .select('*', { count: 'exact', head: true })
        .is('user_id', null);

      const { count: recruiterCount } = await supabase
        .from('recruiter_engagements')
        .select('*', { count: 'exact', head: true })
        .is('user_id', null);

      setJobApplicationsCount(jobCount || 0);
      setRecruiterEngagementsCount(recruiterCount || 0);
    };

    checkUnassignedData();
  }, [user?.id]);

  const handleMigration = async () => {
    if (!user?.id) return;

    setIsMigrating(true);
    try {
      // Update job applications
      const { error: jobError } = await supabase
        .from('job_applications')
        .update({ user_id: user.id })
        .is('user_id', null);

      if (jobError) throw jobError;

      // Update recruiter engagements
      const { error: recruiterError } = await supabase
        .from('recruiter_engagements')
        .update({ user_id: user.id })
        .is('user_id', null);

      if (recruiterError) throw recruiterError;

      // Recheck counts to verify migration
      const { count: remainingJobs } = await supabase
        .from('job_applications')
        .select('*', { count: 'exact', head: true })
        .is('user_id', null);

      const { count: remainingRecruiters } = await supabase
        .from('recruiter_engagements')
        .select('*', { count: 'exact', head: true })
        .is('user_id', null);

      if ((remainingJobs || 0) > 0 || (remainingRecruiters || 0) > 0) {
        throw new Error('Some data may not have been migrated successfully');
      }

      setMigrationComplete(true);
      toast({
        title: 'Migration Complete',
        description: `Successfully migrated ${jobApplicationsCount} job applications and ${recruiterEngagementsCount} recruiter engagements to your account.`,
      });

      // Hide counts after migration
      setJobApplicationsCount(0);
      setRecruiterEngagementsCount(0);

    } catch (error) {
      console.error('Migration error:', error);
      toast({
        title: 'Migration Failed',
        description: error instanceof Error ? error.message : 'Failed to migrate data to your account',
        variant: 'destructive',
      });
    } finally {
      setIsMigrating(false);
    }
  };

  // Don't show the migration component if there's no unassigned data
  if (jobApplicationsCount === 0 && recruiterEngagementsCount === 0 && !migrationComplete) {
    return null;
  }

  return (
    <Card className="mb-6 bg-yellow-50 border-yellow-200">
      <CardHeader>
        <CardTitle className="text-yellow-800 flex items-center gap-2">
          Data Migration Required
        </CardTitle>
      </CardHeader>
      <CardContent>
        {migrationComplete ? (
          <div className="text-green-800">
            ✅ Migration completed successfully! All existing workflows have been assigned to your account.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="text-yellow-800">
              You have existing workflow data that needs to be assigned to your account:
              <ul className="mt-2 list-disc list-inside">
                <li>{jobApplicationsCount} job applications</li>
                <li>{recruiterEngagementsCount} recruiter engagements</li>
              </ul>
            </div>
            <Button
              onClick={handleMigration}
              disabled={isMigrating}
              className="bg-yellow-600 hover:bg-yellow-700"
            >
              {isMigrating ? 'Migrating...' : 'Migrate Data to My Account'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
