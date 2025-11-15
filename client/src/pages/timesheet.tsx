import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Clock, Calendar, FileText, ChevronLeft } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { useAuth } from "@/lib/auth";

export default function Timesheet() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch all time entries for current user
  const { data: timeEntries = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/time-entries"],
  });

  // Calculate total time spent
  const totalMinutes = timeEntries.reduce((sum, entry) => {
    return sum + (entry.duration || 0);
  }, 0);

  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  // Filter time entries by search
  const filteredEntries = timeEntries.filter(entry => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    return (
      entry.job?.jobNumber?.toLowerCase().includes(searchLower) ||
      entry.job?.clientName?.toLowerCase().includes(searchLower) ||
      entry.notes?.toLowerCase().includes(searchLower)
    );
  });

  const formatDuration = (minutes: number | null) => {
    if (!minutes) return "0m";
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground font-medium">Loading timesheet...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-purple-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <div className="max-w-7xl mx-auto p-8 space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => setLocation("/dashboard")}
            data-testid="link-dashboard"
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>

        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
              My Timesheet
            </h1>
            <p className="text-lg text-muted-foreground font-medium">
              Track your time across all jobs
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="shadow-xl border-l-4 border-blue-500">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20">
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-blue-600" />
                Total Time
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-4xl font-bold" data-testid="text-total-hours">
                {totalHours}h {remainingMinutes}m
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                {totalMinutes} minutes total
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-l-4 border-purple-500">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20">
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-purple-600" />
                Entries
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-4xl font-bold" data-testid="text-total-entries">
                {timeEntries.length}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Time entries logged
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-xl border-l-4 border-amber-500">
            <CardHeader className="bg-gradient-to-r from-amber-50 to-amber-100 dark:from-amber-950/20 dark:to-amber-900/20">
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-amber-600" />
                Average
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <p className="text-4xl font-bold">
                {timeEntries.length > 0 ? formatDuration(Math.floor(totalMinutes / timeEntries.length)) : "0m"}
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Per entry
              </p>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-xl">
          <CardHeader>
            <CardTitle>Time Entries</CardTitle>
            <CardDescription>
              All your recorded time entries
            </CardDescription>
            <div className="pt-4">
              <Input
                placeholder="Search by job number, client, or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-entries"
              />
            </div>
          </CardHeader>
          <CardContent>
            {filteredEntries.length === 0 ? (
              <div className="text-center py-12">
                <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                <p className="text-muted-foreground font-medium">
                  {searchQuery ? "No matching time entries found" : "No time entries yet"}
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  {!searchQuery && "Start tracking time on your jobs to see entries here"}
                </p>
              </div>
            ) : (
              <div className="space-y-3" data-testid="list-all-time-entries">
                {filteredEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between p-4 rounded-lg border bg-muted/30 hover-elevate transition-all"
                    data-testid={`entry-${entry.id}`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <button
                          onClick={() => setLocation(`/jobs/${entry.job?.id}`)}
                          className="text-sm font-bold text-primary hover:underline"
                          data-testid={`link-job-${entry.job?.id}`}
                        >
                          {entry.job?.jobNumber}
                        </button>
                        <span className="text-sm text-muted-foreground">
                          {entry.job?.clientName}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(entry.startTime), "MMM dd, yyyy")}
                        </span>
                        <span>
                          {format(new Date(entry.startTime), "h:mm a")}
                          {entry.endTime && ` - ${format(new Date(entry.endTime), "h:mm a")}`}
                        </span>
                      </div>
                      {entry.notes && (
                        <p className="text-sm text-muted-foreground mt-2 italic">
                          "{entry.notes}"
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      {entry.endTime ? (
                        <p className="text-2xl font-bold" data-testid={`duration-${entry.id}`}>
                          {formatDuration(entry.duration)}
                        </p>
                      ) : (
                        <p className="text-sm text-primary font-semibold">
                          Running...
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(entry.startTime), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
