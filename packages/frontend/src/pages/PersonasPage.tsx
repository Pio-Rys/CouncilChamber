import { useState } from 'react';
import type { Persona } from '@ai-council/shared';
import { Button } from '../components/ui/Button';
import { PersonaList } from '../components/personas/PersonaList';
import { PersonaDialog } from '../components/personas/PersonaDialog';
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
import { usePersonas, useDeletePersona } from '../api/personas';
import toast from 'react-hot-toast';

export function PersonasPage() {
  const { data: personas, isLoading } = usePersonas();
  const deleteMutation = useDeletePersona();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPersona, setEditingPersona] = useState<Persona | undefined>();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleCreate = () => {
    setEditingPersona(undefined);
    setDialogOpen(true);
  };

  const handleEdit = (persona: Persona) => {
    setEditingPersona(persona);
    setDialogOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingId) return;

    try {
      await deleteMutation.mutateAsync(deletingId);
      toast.success('Persona deleted successfully');
      setDeleteDialogOpen(false);
      setDeletingId(null);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to delete persona');
    }
  };

  const deletingPersona = personas?.find((p) => p.id === deletingId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Personas</h1>
          <p className="text-muted-foreground mt-2">
            Create and manage AI personas with unique perspectives.
          </p>
        </div>
        <Button onClick={handleCreate}>Create Persona</Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading personas...</p>
        </div>
      ) : (
        <PersonaList
          personas={personas || []}
          onEdit={handleEdit}
          onDelete={handleDeleteClick}
        />
      )}

      <PersonaDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        persona={editingPersona}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Persona</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingPersona?.name}"? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              variant="destructive"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
