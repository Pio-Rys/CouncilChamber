import type { CouncilSession } from '@ai-council/shared';
import { ResponseCard } from './ResponseCard';

interface ResponseListProps {
  session: CouncilSession;
}

export function ResponseList({ session }: ResponseListProps) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">Responses</h2>
          <p className="text-sm text-muted-foreground mt-1">
            {session.responses.length} responses
            {session.totalTokens && (
              <> • {session.totalTokens.toLocaleString()} total tokens</>
            )}
          </p>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        {session.responses.map((response, index) => (
          <ResponseCard key={`${response.personaId}-${index}`} response={response} />
        ))}
      </div>
    </div>
  );
}
