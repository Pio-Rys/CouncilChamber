import { useState } from 'react';
import { useSessions, useSession, useDeleteSession, useDeleteAllSessions } from '../api/sessions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { ChamberView } from '../components/council/ChamberView';
import toast from 'react-hot-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../components/ui/AlertDialog';

export function HistoryPage() {
  const { data: sessions, isLoading } = useSessions();
  const [selectedSessionId, setSelectedSessionId] = useState<string | undefined>();
  const { data: selectedSession } = useSession(selectedSessionId);
  const deleteMutation = useDeleteSession();
  const deleteAllMutation = useDeleteAllSessions();
  const [showDeleteAllDialog, setShowDeleteAllDialog] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Session deleted');
      if (selectedSessionId === id) {
        setSelectedSessionId(undefined);
      }
      setDeleteConfirmId(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete session');
    }
  };

  const handleDeleteAll = async () => {
    try {
      await deleteAllMutation.mutateAsync();
      toast.success('All sessions deleted');
      setSelectedSessionId(undefined);
      setShowDeleteAllDialog(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete sessions');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  };

  const truncateQuestion = (question: string, maxLength = 80) => {
    if (question.length <= maxLength) return question;
    return question.substring(0, maxLength) + '...';
  };

  // If viewing a specific session, show it in Chamber view
  if (selectedSession) {
    return <ChamberView session={selectedSession} question={selectedSession.question} />;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[hsl(var(--accent-primary))]"></div>
          <p className="text-[hsl(var(--text-secondary))] mt-4">Loading history...</p>
        </div>
      </div>
    );
  }

  const hasSessions = sessions && sessions.length > 0;

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[hsl(var(--text-primary))]">Session History</h1>
            <p className="text-[hsl(var(--text-secondary))] mt-2">
              View and manage your past council sessions
            </p>
          </div>
          {hasSessions && (
            <Button
              variant="destructive"
              onClick={() => setShowDeleteAllDialog(true)}
              disabled={deleteAllMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              Delete All
            </Button>
          )}
        </div>

        {!hasSessions ? (
          <Card className="bg-[hsl(var(--background-surface))] border-[hsl(var(--border-subtle))]">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <p className="text-lg text-[hsl(var(--text-secondary))]">No sessions yet</p>
                <p className="text-sm text-[hsl(var(--text-secondary))] mt-2">
                  Ask your council a question to create your first session
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {sessions.map((session) => (
              <Card
                key={session.id}
                className={`cursor-pointer transition-all bg-[hsl(var(--background-surface))] hover:border-[hsl(var(--accent-primary))] ${
                  selectedSessionId === session.id
                    ? 'border-[hsl(var(--accent-primary))] ring-2 ring-[hsl(var(--accent-primary)/0.3)]'
                    : 'border-[hsl(var(--border-subtle))]'
                }`}
                onClick={() => setSelectedSessionId(session.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-sm line-clamp-2 text-[hsl(var(--text-primary))]">
                        {truncateQuestion(session.question)}
                      </CardTitle>
                      <CardDescription className="text-xs mt-1 text-[hsl(var(--text-secondary))]">
                        {formatDate(session.createdAt)}
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 flex-shrink-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeleteConfirmId(session.id);
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 6h18" />
                        <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                        <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                      </svg>
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="flex items-center gap-3 text-xs text-[hsl(var(--text-secondary))]">
                    {session.hasDeliberation && (
                      <>
                        <span>{session.totalTurns} turns</span>
                        {session.reachedConsensus && (
                          <span className="text-[hsl(var(--accent-primary))]">
                            ✓ Consensus
                          </span>
                        )}
                      </>
                    )}
                    {session.totalTokens > 0 && (
                      <span>{session.totalTokens.toLocaleString()} tokens</span>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteConfirmId !== null}
        onOpenChange={(open) => !open && setDeleteConfirmId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Session</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this session? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteConfirmId && handleDelete(deleteConfirmId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete All Confirmation Dialog */}
      <AlertDialog
        open={showDeleteAllDialog}
        onOpenChange={setShowDeleteAllDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete All Sessions</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete all {sessions?.length} sessions? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAll}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
