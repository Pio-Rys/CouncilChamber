import { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import type { CouncilSession, DiscussionMessage } from '@ai-council/shared';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import toast from 'react-hot-toast';

interface ChamberViewProps {
  session: CouncilSession;
  question: string;
}

export function ChamberView({ session, question }: ChamberViewProps) {
  const { deliberation, finalResponse } = session;
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activePersonaId, setActivePersonaId] = useState<string | null>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [deliberation?.discussion]);

  if (!deliberation) {
    return (
      <div className="text-center py-8 text-[hsl(var(--text-secondary))]">
        No discussion data available.
      </div>
    );
  }

  const handleCopyFinal = () => {
    if (finalResponse) {
      navigator.clipboard.writeText(finalResponse);
      toast.success('Final response copied');
    }
  };

  const handleCopyDiscussion = () => {
    const discussionText = deliberation.discussion
      .map((msg) => `${msg.personaName} (${msg.personaRole}):\n${msg.message}`)
      .join('\n\n---\n\n');

    const fullText = `Question: ${question}\n\n${discussionText}\n\n===\n\nFinal Response:\n${finalResponse}`;
    navigator.clipboard.writeText(fullText);
    toast.success('Full discussion copied');
  };

  // Get unique personas for the council bar
  const uniquePersonas = Array.from(
    new Map(
      deliberation.discussion.map((msg) => [
        msg.personaId,
        { id: msg.personaId, name: msg.personaName, role: msg.personaRole }
      ])
    ).values()
  );

  return (
    <div className="h-screen flex flex-col bg-[hsl(var(--background-deep))]">
      {/* Header & Council Bar */}
      <div className="border-b border-[hsl(var(--border-subtle))] bg-[hsl(var(--background-surface))] p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-[hsl(var(--text-primary))]">
              The Chamber: Active Session
            </h1>
            <p className="text-sm text-[hsl(var(--text-secondary))] mt-1">
              {deliberation.totalTurns} turns •{' '}
              {deliberation.reachedConsensus ? (
                <span className="text-[hsl(var(--accent-primary))]">✓ Consensus Reached</span>
              ) : (
                <span className="text-[hsl(var(--text-secondary))]">Discussion Concluded</span>
              )}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopyDiscussion}
            className="border-[hsl(var(--accent-primary))] text-[hsl(var(--accent-primary))] hover:bg-[hsl(var(--accent-primary)/0.1)]"
          >
            Copy All
          </Button>
        </div>

        {/* Council Members Display */}
        <div className="flex gap-4 overflow-x-auto pb-2">
          {uniquePersonas.map((persona) => {
            const isActive = activePersonaId === persona.id;
            return (
              <div
                key={persona.id}
                className={`flex items-center gap-3 p-3 rounded-lg bg-[hsl(var(--background-light))] min-w-[200px] cursor-pointer transition-all ${
                  isActive ? 'ring-2 ring-[hsl(var(--accent-primary))]' : ''
                }`}
                onClick={() => setActivePersonaId(persona.id)}
              >
                <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-[hsl(var(--accent-primary))] to-[hsl(var(--accent-secondary))] flex items-center justify-center text-lg font-bold text-[hsl(var(--background-deep))] ${
                  isActive ? 'avatar-ring-active' : 'avatar-ring'
                }`}>
                  {persona.name.substring(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm text-[hsl(var(--text-primary))] truncate">
                    {persona.name}
                  </div>
                  <div className="text-xs text-[hsl(var(--text-secondary))] truncate">
                    {persona.role}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Moderator Question */}
      <div className="border-b-2 border-[hsl(var(--accent-primary))] bg-[hsl(var(--background-surface))] p-6">
        <div className="text-sm font-medium text-[hsl(var(--accent-primary))] mb-2">
          MODERATOR QUESTION:
        </div>
        <div className="text-base text-[hsl(var(--text-primary))]">
          {question}
        </div>
      </div>

      {/* Discussion Timeline */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto discussion-scroll p-6 space-y-6"
      >
        {deliberation.discussion.map((message, index) => {
          const isActive = activePersonaId === message.personaId;
          const prevMessage = index > 0 ? deliberation.discussion[index - 1] : null;
          const isReply = prevMessage && prevMessage.personaId !== message.personaId;

          return (
            <div key={`${message.personaId}-${message.turnNumber}`} className="relative">
              {/* Connector Thread (if replying to different persona) */}
              {isReply && (
                <div className="absolute -top-6 left-0 w-full h-6">
                  <svg className="w-full h-full" style={{ overflow: 'visible' }}>
                    <path
                      d={`M 30 0 L 30 12 L 60 12 L 60 24`}
                      className="connector-thread"
                    />
                  </svg>
                </div>
              )}

              {/* Speech Block */}
              <div className="flex gap-4 group">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-[hsl(var(--accent-primary))] to-[hsl(var(--accent-secondary))] flex items-center justify-center text-lg font-bold text-[hsl(var(--background-deep))] ${
                    isActive ? 'avatar-ring-active' : ''
                  }`}>
                    {message.personaName.substring(0, 2).toUpperCase()}
                  </div>
                </div>

                {/* Content Block */}
                <div className="flex-1 min-w-0">
                  <Card className="bg-[hsl(var(--background-surface))] border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--accent-primary)/0.5)] transition-colors">
                    <CardContent className="pt-4">
                      {/* Header */}
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="font-bold text-base text-[hsl(var(--text-primary))]">
                            {message.personaName}
                          </div>
                          <div className="text-xs text-[hsl(var(--text-secondary))]">
                            {message.personaRole} • Turn {message.turnNumber + 1}
                          </div>
                        </div>
                        {message.tokensUsed && (
                          <div className="text-xs text-[hsl(var(--text-secondary))]">
                            {message.tokensUsed.toLocaleString()} tokens
                          </div>
                        )}
                      </div>

                      {/* Body */}
                      <div className="prose prose-sm dark:prose-invert max-w-none text-[hsl(var(--text-primary))]">
                        <ReactMarkdown>{message.message}</ReactMarkdown>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          );
        })}

        {/* Council Synthesis (Verdict Block) */}
        {finalResponse && (
          <div className="mt-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="h-px bg-[hsl(var(--border-subtle))] flex-1" />
              <div className="text-sm font-medium text-[hsl(var(--accent-secondary))] uppercase tracking-wider">
                Final Synthesis
              </div>
              <div className="h-px bg-[hsl(var(--border-subtle))] flex-1" />
            </div>

            <div className="verdict-block rounded-lg p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="text-lg font-bold text-[hsl(var(--accent-secondary))] uppercase tracking-wide">
                  COUNCIL SYNTHESIS (VERDICT)
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyFinal}
                  className="border-[hsl(var(--accent-secondary))] text-[hsl(var(--accent-secondary))] hover:bg-[hsl(var(--accent-secondary)/0.1)]"
                >
                  Copy
                </Button>
              </div>

              <div className="space-y-4">
                <div className="prose prose-sm dark:prose-invert max-w-none text-[hsl(var(--text-primary))]">
                  <ReactMarkdown>{finalResponse}</ReactMarkdown>
                </div>
              </div>

              {deliberation.consensusReason && (
                <div className="mt-4 pt-4 border-t border-[hsl(var(--accent-secondary)/0.3)]">
                  <div className="text-xs text-[hsl(var(--text-secondary))]">
                    <span className="font-medium">Consensus: </span>
                    {deliberation.consensusReason}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
