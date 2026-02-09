import ReactMarkdown from 'react-markdown';
import type { CouncilSession } from '@ai-council/shared';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import toast from 'react-hot-toast';

interface DiscussionViewProps {
  session: CouncilSession;
}

export function DiscussionView({ session }: DiscussionViewProps) {
  const { deliberation, finalResponse, totalTokens } = session;

  if (!deliberation) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        No discussion data available.
      </div>
    );
  }

  const handleCopyFinal = () => {
    if (finalResponse) {
      navigator.clipboard.writeText(finalResponse);
      toast.success('Final response copied to clipboard');
    }
  };

  const handleCopyDiscussion = () => {
    const discussionText = deliberation.discussion
      .map((msg) => `${msg.personaName} (${msg.personaRole}):\n${msg.message}`)
      .join('\n\n---\n\n');

    const fullText = `Question: ${session.question}\n\n${discussionText}\n\n===\n\nFinal Response:\n${finalResponse}`;
    navigator.clipboard.writeText(fullText);
    toast.success('Full discussion copied to clipboard');
  };

  return (
    <div className="space-y-6">
      {/* Discussion Header */}
      <Card className="bg-muted/30">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg">Council Discussion</CardTitle>
              <div className="text-sm text-muted-foreground mt-2 space-y-1">
                <div>
                  {deliberation.totalTurns} total turns •{' '}
                  {deliberation.discussion.length} messages
                  {totalTokens && (
                    <> • {totalTokens.toLocaleString()} tokens</>
                  )}
                </div>
                <div>
                  Status:{' '}
                  <span
                    className={
                      deliberation.reachedConsensus
                        ? 'text-green-600 dark:text-green-400 font-medium'
                        : 'text-yellow-600 dark:text-yellow-400 font-medium'
                    }
                  >
                    {deliberation.reachedConsensus
                      ? '✓ Consensus Reached'
                      : 'Discussion Concluded'}
                  </span>
                  {deliberation.consensusReason && (
                    <span className="text-muted-foreground">
                      {' '}
                      - {deliberation.consensusReason}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyDiscussion}
            >
              Copy All
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Discussion Thread */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Discussion Thread</h3>
        <div className="space-y-3">
          {deliberation.discussion.map((message, index) => (
            <div
              key={`${message.personaId}-${message.turnNumber}`}
              className="flex gap-3 animate-in fade-in slide-in-from-left-2"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              {/* Avatar/Indicator */}
              <div className="flex-shrink-0 mt-1">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                  {message.personaName.substring(0, 2).toUpperCase()}
                </div>
              </div>

              {/* Message Content */}
              <div className="flex-1 min-w-0">
                <Card className="border-l-4 border-l-primary/30">
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="font-semibold text-sm">
                          {message.personaName}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {message.personaRole} • Turn {message.turnNumber + 1}
                        </div>
                      </div>
                      {message.tokensUsed && (
                        <div className="text-xs text-muted-foreground">
                          {message.tokensUsed.toLocaleString()} tokens
                        </div>
                      )}
                    </div>
                    <div className="prose prose-sm max-w-none dark:prose-invert">
                      <ReactMarkdown>{message.message}</ReactMarkdown>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Final Consensus Response */}
      {finalResponse && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="h-px bg-border flex-1" />
            <h3 className="text-lg font-semibold text-primary">
              Final Council Response
            </h3>
            <div className="h-px bg-border flex-1" />
          </div>

          <Card className="bg-primary/5 border-2 border-primary/20">
            <CardHeader>
              <div className="flex items-start justify-between">
                <CardTitle className="text-lg">Consensus Summary</CardTitle>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyFinal}
                >
                  Copy
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none dark:prose-invert">
                <ReactMarkdown>{finalResponse}</ReactMarkdown>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
