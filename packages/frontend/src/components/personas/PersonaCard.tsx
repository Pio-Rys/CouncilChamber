import type { Persona } from '@ai-council/shared';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';

interface PersonaCardProps {
  persona: Persona;
  onEdit: (persona: Persona) => void;
  onDelete: (id: string) => void;
}

export function PersonaCard({ persona, onEdit, onDelete }: PersonaCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <CardTitle className="text-lg">{persona.name}</CardTitle>
        <CardDescription>{persona.role}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1">
        <div className="space-y-2 text-sm">
          <div>
            <span className="font-medium">Model:</span>{' '}
            <span className="text-muted-foreground">{persona.model}</span>
          </div>
          <div>
            <span className="font-medium">Temperature:</span>{' '}
            <span className="text-muted-foreground">{persona.temperature}</span>
          </div>
          <div>
            <span className="font-medium">System Prompt:</span>
            <p className="text-muted-foreground mt-1 line-clamp-3">
              {persona.systemPrompt}
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="gap-2">
        <Button variant="outline" size="sm" onClick={() => onEdit(persona)} className="flex-1">
          Edit
        </Button>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => onDelete(persona.id)}
          className="flex-1"
        >
          Delete
        </Button>
      </CardFooter>
    </Card>
  );
}
