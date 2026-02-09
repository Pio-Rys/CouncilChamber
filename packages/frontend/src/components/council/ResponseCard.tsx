import ReactMarkdown from 'react-markdown';
import type { CouncilResponse } from '@ai-council/shared';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import toast from 'react-hot-toast';

interface ResponseCardProps {
  response: CouncilResponse;
}

export function ResponseCard({ response }: ResponseCardProps) {
  const handleCopy = () => {
    navigator.clipboard.writeText(response.response);
    toast.success('Response copied to clipboard');
  };

  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{response.personaName}</CardTitle>
            <CardDescription>{response.personaRole}</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={handleCopy}>
            Copy
          </Button>
        </div>
      </CardHeader>
      <CardContent className="flex-1">
        {response.error ? (
          <div className="text-sm text-destructive">
            Error: {response.error}
          </div>
        ) : (
          <>
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <ReactMarkdown>{response.response}</ReactMarkdown>
            </div>
            <div className="mt-4 pt-4 border-t text-xs text-muted-foreground space-y-1">
              <div>Model: {response.model}</div>
              {response.tokensUsed && (
                <div>Tokens: {response.tokensUsed.toLocaleString()}</div>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
