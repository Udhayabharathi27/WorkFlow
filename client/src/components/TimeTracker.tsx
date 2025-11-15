import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Clock, Play, Square } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface TimeTrackerProps {
  jobId: string;
  jobNumber: string;
}

export default function TimeTracker({ jobId, jobNumber }: TimeTrackerProps) {
  const { toast } = useToast();
  const [notes, setNotes] = useState("");
  const [elapsedTime, setElapsedTime] = useState(0);

  // Fetch active time entry
  const { data: activeEntry } = useQuery<any>({
    queryKey: ["/api/time-entries/active"],
    refetchInterval: 5000, // Refresh every 5 seconds to keep timer updated
  });

  // Fetch time entries for this job
  const { data: timeEntries = [] } = useQuery<any[]>({
    queryKey: ["/api/jobs", jobId, "time-entries"],
    queryFn: async () => {
      const response = await fetch(`/api/jobs/${jobId}/time-entries`, {
        credentials: "include",
      });
      if (!response.ok) throw new Error("Failed to fetch time entries");
      return response.json();
    },
  });

  // Start time tracking mutation
  const startTimerMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/time-entries/start", { jobId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs", jobId, "time-entries"] });
      toast({
        title: "Timer Started",
        description: "Time tracking has begun for this job.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to start timer",
        variant: "destructive",
      });
    },
  });

  // Stop time tracking mutation
  const stopTimerMutation = useMutation({
    mutationFn: async () => {
      if (!activeEntry) return;
      return await apiRequest("POST", `/api/time-entries/${activeEntry.id}/stop`, { notes });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries/active"] });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs", jobId, "time-entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/time-entries"] });
      setNotes("");
      toast({
        title: "Timer Stopped",
        description: "Time entry has been saved.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to stop timer",
        variant: "destructive",
      });
    },
  });

  // Calculate elapsed time for active timer
  useEffect(() => {
    if (!activeEntry || !activeEntry.startTime) {
      setElapsedTime(0);
      return;
    }

    const calculateElapsed = () => {
      const start = new Date(activeEntry.startTime).getTime();
      const now = Date.now();
      const elapsed = Math.floor((now - start) / 1000); // seconds
      setElapsedTime(elapsed);
    };

    calculateElapsed();
    const interval = setInterval(calculateElapsed, 1000);

    return () => clearInterval(interval);
  }, [activeEntry]);

  const formatElapsedTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return "0m";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  const isActiveForThisJob = activeEntry && activeEntry.jobId === jobId;
  const isActiveForOtherJob = activeEntry && activeEntry.jobId !== jobId;

  return (
    <Card data-testid="card-time-tracker">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Time Tracking
        </CardTitle>
        <CardDescription>
          Track time spent working on this job
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isActiveForThisJob && (
          <div className="rounded-md bg-primary/10 border border-primary/20 p-4" data-testid="active-timer">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Timer Running</p>
                <p className="text-3xl font-bold font-mono" data-testid="text-elapsed-time">
                  {formatElapsedTime(elapsedTime)}
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center">
                <div className="h-6 w-6 rounded-full bg-primary animate-pulse" />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add notes about your work..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-24 resize-y"
                data-testid="input-timer-notes"
              />
            </div>

            <Button
              onClick={() => stopTimerMutation.mutate()}
              disabled={stopTimerMutation.isPending}
              className="w-full mt-4"
              variant="destructive"
              data-testid="button-stop-timer"
            >
              <Square className="h-4 w-4 mr-2" />
              Stop Timer
            </Button>
          </div>
        )}

        {!activeEntry && (
          <Button
            onClick={() => startTimerMutation.mutate()}
            disabled={startTimerMutation.isPending}
            className="w-full"
            data-testid="button-start-timer"
          >
            <Play className="h-4 w-4 mr-2" />
            Start Timer
          </Button>
        )}

        {isActiveForOtherJob && (
          <div className="rounded-md bg-amber-500/10 border border-amber-500/20 p-4" data-testid="other-job-timer">
            <p className="text-sm text-amber-700 dark:text-amber-400">
              You have an active timer running for job <strong>{activeEntry.job?.jobNumber}</strong>.
              Please stop that timer before starting a new one.
            </p>
          </div>
        )}

        {timeEntries.length > 0 && (
          <div className="space-y-2 pt-4 border-t">
            <h4 className="text-sm font-medium">Recent Time Entries</h4>
            <div className="space-y-2" data-testid="list-time-entries">
              {timeEntries.slice(0, 5).map((entry: any) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-3 rounded-md bg-muted/50 hover-elevate"
                  data-testid={`time-entry-${entry.id}`}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium">{entry.user?.name}</p>
                      {entry.endTime && (
                        <span className="text-sm text-muted-foreground">
                          {formatDuration(entry.duration)}
                        </span>
                      )}
                      {!entry.endTime && (
                        <span className="text-sm text-primary font-medium">Running...</span>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(entry.startTime), { addSuffix: true })}
                    </p>
                    {entry.notes && (
                      <p className="text-sm text-muted-foreground mt-1">{entry.notes}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
