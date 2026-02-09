import type { Persona } from '@ai-council/shared';
import { PersonaCard } from './PersonaCard';

interface PersonaListProps {
  personas: Persona[];
  onEdit: (persona: Persona) => void;
  onDelete: (id: string) => void;
}

export function PersonaList({ personas, onEdit, onDelete }: PersonaListProps) {
  if (personas.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-lg text-muted-foreground">No personas yet.</p>
        <p className="text-sm text-muted-foreground mt-2">
          Create your first persona to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {personas.map((persona) => (
        <PersonaCard
          key={persona.id}
          persona={persona}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
