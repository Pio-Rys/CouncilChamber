import { useState } from 'react';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Textarea';
import { Card, CardContent } from '../ui/Card';

interface QuestionInputProps {
  onSubmit: (question: string) => void;
  isLoading: boolean;
}

export function QuestionInput({ onSubmit, isLoading }: QuestionInputProps) {
  const [question, setQuestion] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (question.trim()) {
      onSubmit(question.trim());
    }
  };

  const charCount = question.length;
  const maxChars = 2000;

  return (
    <Card className="bg-[hsl(var(--background-surface))] border-[hsl(var(--border-subtle))]">
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Textarea
              placeholder="Ask your question to the council..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={6}
              disabled={isLoading}
              className="resize-none bg-[hsl(var(--background-light))] border-[hsl(var(--border-subtle))] text-[hsl(var(--text-primary))] placeholder:text-[hsl(var(--text-secondary))] focus:border-[hsl(var(--accent-primary))] focus:ring-[hsl(var(--accent-primary))]"
            />
            <div className="flex items-center justify-between text-sm">
              <span className="text-[hsl(var(--text-secondary))]">
                {charCount} / {maxChars} characters
              </span>
              {charCount > maxChars && (
                <span className="text-red-500">
                  Character limit exceeded
                </span>
              )}
            </div>
          </div>
          <Button
            type="submit"
            disabled={
              isLoading ||
              !question.trim() ||
              charCount > maxChars
            }
            className="w-full bg-[hsl(var(--accent-primary))] text-[hsl(var(--background-deep))] hover:bg-[hsl(var(--accent-primary)/0.9)] font-semibold"
          >
            {isLoading ? 'Asking Council...' : 'Enter The Chamber'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
