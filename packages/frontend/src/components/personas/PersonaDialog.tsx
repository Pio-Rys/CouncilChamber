import type { Persona } from '@ai-council/shared';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/Dialog';
import { PersonaForm } from './PersonaForm';
import { useCreatePersona, useUpdatePersona } from '../../api/personas';
import toast from 'react-hot-toast';

interface PersonaDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  persona?: Persona;
}

export function PersonaDialog({ open, onOpenChange, persona }: PersonaDialogProps) {
  const createMutation = useCreatePersona();
  const updateMutation = useUpdatePersona();

  const isEditing = !!persona;

  const handleSubmit = async (data: any) => {
    try {
      if (isEditing) {
        await updateMutation.mutateAsync({ id: persona.id, input: data });
        toast.success('Persona updated successfully');
      } else {
        await createMutation.mutateAsync(data);
        toast.success('Persona created successfully');
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save persona');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {isEditing ? 'Edit Persona' : 'Create New Persona'}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the persona details below.'
              : 'Define a new AI persona with unique characteristics.'}
          </DialogDescription>
        </DialogHeader>
        <PersonaForm
          persona={persona}
          onSubmit={handleSubmit}
          onCancel={() => onOpenChange(false)}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
        />
      </DialogContent>
    </Dialog>
  );
}
