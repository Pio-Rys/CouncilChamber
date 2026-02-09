import { useState } from 'react';
import type { CouncilSession } from '@ai-council/shared';
import { QuestionInput } from '../components/council/QuestionInput';
import { ChamberView } from '../components/council/ChamberView';
import { useDeliberativeCouncil } from '../api/council';
import { usePersonas } from '../api/personas';
import toast from 'react-hot-toast';
import { Card, CardContent } from '../components/ui/Card';

export function CouncilPage() {
  const { data: personas } = usePersonas();
  const deliberateMutation = useDeliberativeCouncil();
  const [currentSession, setCurrentSession] = useState<CouncilSession | null>(null);
  const [questionHistory, setQuestionHistory] = useState<string>('');

  const handleAskQuestion = async (question: string) => {
    try {
      setQuestionHistory(question);
      // Use deliberative council with configurable limits
      const session = await deliberateMutation.mutateAsync({
        question,
        maxTurnsPerPersona: 2, // Each persona can speak up to 2 times
        maxTotalTurns: 6, // Max 6 total messages in the discussion
      });
      setCurrentSession(session);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to ask council');
    }
  };

  const hasPersonas = personas && personas.length > 0;

  // If there's an active session, show the Chamber view
  if (currentSession && !deliberateMutation.isPending) {
    return <ChamberView session={currentSession} question={questionHistory} />;
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-[hsl(var(--text-primary))]">
            Ask the Council
          </h1>
          <p className="text-[hsl(var(--text-secondary))] mt-2">
            Ask a question and watch your personas deliberate together to reach a consensus response.
          </p>
        </div>

        {!hasPersonas ? (
          <Card className="bg-[hsl(var(--background-surface))] border-[hsl(var(--border-subtle))]">
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <p className="text-lg text-[hsl(var(--text-secondary))]">
                  You need to create at least one persona before asking questions.
                </p>
                <p className="text-sm text-[hsl(var(--text-secondary))] mt-2">
                  Go to the Personas page to create your first persona.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : (
          <>
            <QuestionInput
              onSubmit={handleAskQuestion}
              isLoading={deliberateMutation.isPending}
            />

            {deliberateMutation.isPending && (
              <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-[hsl(var(--accent-primary))]"></div>
                <p className="text-[hsl(var(--text-secondary))] mt-4">
                  Council members are deliberating...
                </p>
                <p className="text-sm text-[hsl(var(--text-secondary))] mt-2">
                  This may take a minute as personas discuss and reach consensus
                </p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
