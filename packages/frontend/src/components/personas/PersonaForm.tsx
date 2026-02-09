import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ANTHROPIC_MODELS, type Persona } from '@ai-council/shared';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Label } from '../ui/Label';

const personaSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  role: z.string().min(1, 'Role is required'),
  systemPrompt: z.string().min(1, 'System prompt is required'),
  model: z.enum(ANTHROPIC_MODELS as unknown as [string, ...string[]]),
  temperature: z.coerce.number().min(0).max(1),
});

type PersonaFormData = z.infer<typeof personaSchema>;

interface PersonaFormProps {
  persona?: Persona;
  onSubmit: (data: PersonaFormData) => void;
  onCancel: () => void;
  isSubmitting?: boolean;
}

export function PersonaForm({ persona, onSubmit, onCancel, isSubmitting }: PersonaFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<PersonaFormData>({
    resolver: zodResolver(personaSchema),
    defaultValues: persona
      ? {
          name: persona.name,
          role: persona.role,
          systemPrompt: persona.systemPrompt,
          model: persona.model,
          temperature: persona.temperature,
        }
      : {
          model: 'claude-sonnet-4-5-20250929',
          temperature: 0.7,
        },
  });

  const temperature = watch('temperature', 0.7);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          placeholder="e.g., Dr. Sarah Chen"
          {...register('name')}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="role">Role</Label>
        <Input
          id="role"
          placeholder="e.g., AI Ethics Researcher"
          {...register('role')}
        />
        {errors.role && (
          <p className="text-sm text-destructive">{errors.role.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="systemPrompt">System Prompt</Label>
        <Textarea
          id="systemPrompt"
          placeholder="Describe the persona's expertise, perspective, and how they should respond..."
          rows={6}
          {...register('systemPrompt')}
        />
        {errors.systemPrompt && (
          <p className="text-sm text-destructive">{errors.systemPrompt.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="model">Model</Label>
          <select
            id="model"
            {...register('model')}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {ANTHROPIC_MODELS.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
          {errors.model && (
            <p className="text-sm text-destructive">{errors.model.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="temperature">
            Temperature ({temperature})
          </Label>
          <Input
            id="temperature"
            type="number"
            step="0.1"
            min="0"
            max="1"
            {...register('temperature')}
          />
          {errors.temperature && (
            <p className="text-sm text-destructive">{errors.temperature.message}</p>
          )}
        </div>
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="submit" disabled={isSubmitting} className="flex-1">
          {isSubmitting ? 'Saving...' : persona ? 'Update' : 'Create'}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
