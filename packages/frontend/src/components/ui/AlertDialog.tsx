import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';
import { Button } from './Button';

interface AlertDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
}

export function AlertDialog({ open, onOpenChange, children }: AlertDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm"
        onClick={() => onOpenChange(false)}
      />
      <div className="relative z-50 w-full max-w-md">
        {children}
      </div>
    </div>
  );
}

export function AlertDialogContent({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'bg-background border rounded-lg shadow-lg p-6 mx-4',
        className
      )}
    >
      {children}
    </div>
  );
}

export function AlertDialogHeader({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={cn('mb-4', className)}>{children}</div>;
}

export function AlertDialogTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2 className={cn('text-lg font-semibold', className)}>{children}</h2>
  );
}

export function AlertDialogDescription({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn('text-sm text-muted-foreground', className)}>{children}</p>
  );
}

export function AlertDialogFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex gap-2 justify-end', className)}>{children}</div>
  );
}

interface AlertDialogActionProps {
  onClick: () => void;
  variant?: 'default' | 'destructive';
  className?: string;
  children: ReactNode;
}

export function AlertDialogAction({ onClick, variant = 'default', className, children }: AlertDialogActionProps) {
  return (
    <Button onClick={onClick} variant={variant} className={className}>
      {children}
    </Button>
  );
}

export function AlertDialogCancel({ children }: { children: ReactNode }) {
  return (
    <Button variant="outline">
      {children}
    </Button>
  );
}
