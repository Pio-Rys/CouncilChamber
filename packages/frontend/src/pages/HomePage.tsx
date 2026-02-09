import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { usePersonas } from '../api/personas';

export function HomePage() {
  const { data: personas } = usePersonas();

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-6">
          <h1 className="text-5xl font-bold tracking-tight text-[hsl(var(--text-primary))]">
            Welcome to AI Council
          </h1>
          <p className="text-xl text-[hsl(var(--text-secondary))] max-w-2xl mx-auto leading-relaxed">
            Create multiple AI personas with unique perspectives and watch them deliberate
            in <span className="text-[hsl(var(--accent-primary))] font-semibold">The Chamber</span> to
            reach consensus on complex questions.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card className="bg-[hsl(var(--background-surface))] border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--accent-primary)/0.5)] transition-colors">
            <CardHeader>
              <CardTitle className="text-lg text-[hsl(var(--text-primary))]">Personas</CardTitle>
              <CardDescription className="text-[hsl(var(--text-secondary))]">
                {personas?.length || 0} personas created
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/personas">
                <Button className="w-full bg-[hsl(var(--background-light))] text-[hsl(var(--text-primary))] hover:bg-[hsl(var(--accent-primary))] hover:text-[hsl(var(--background-deep))] border border-[hsl(var(--border-subtle))]">
                  Manage Personas
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(var(--background-surface))] border-[hsl(var(--border-subtle))] hover:border-[hsl(var(--accent-primary)/0.5)] transition-colors">
            <CardHeader>
              <CardTitle className="text-lg text-[hsl(var(--text-primary))]">The Chamber</CardTitle>
              <CardDescription className="text-[hsl(var(--text-secondary))]">
                Watch personas deliberate and reach consensus
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/council">
                <Button
                  className="w-full bg-[hsl(var(--accent-primary))] text-[hsl(var(--background-deep))] hover:bg-[hsl(var(--accent-primary)/0.9)] font-semibold"
                  disabled={!personas || personas.length === 0}
                >
                  Enter The Chamber
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {(!personas || personas.length === 0) && (
          <Card className="border-[hsl(var(--accent-primary))] bg-[hsl(var(--background-surface))]">
            <CardHeader>
              <CardTitle className="text-lg text-[hsl(var(--text-primary))]">Get Started</CardTitle>
              <CardDescription className="text-[hsl(var(--text-secondary))]">
                Create your first persona to begin using the AI Council
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/personas">
                <Button className="bg-[hsl(var(--accent-primary))] text-[hsl(var(--background-deep))] hover:bg-[hsl(var(--accent-primary)/0.9)] font-semibold">
                  Create Your First Persona
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        {/* Feature Highlights */}
        <div className="grid gap-4 md:grid-cols-3 mt-12">
          <div className="p-6 rounded-lg bg-[hsl(var(--background-surface))] border border-[hsl(var(--border-subtle))]">
            <div className="w-12 h-12 rounded-full bg-[hsl(var(--accent-primary)/0.2)] flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-[hsl(var(--accent-primary))]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-[hsl(var(--text-primary))] mb-2">Deliberative Discussion</h3>
            <p className="text-xs text-[hsl(var(--text-secondary))]">Watch AI personas debate and build on each other's ideas</p>
          </div>

          <div className="p-6 rounded-lg bg-[hsl(var(--background-surface))] border border-[hsl(var(--border-subtle))]">
            <div className="w-12 h-12 rounded-full bg-[hsl(var(--accent-secondary)/0.2)] flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-[hsl(var(--accent-secondary))]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-[hsl(var(--text-primary))] mb-2">Consensus Building</h3>
            <p className="text-xs text-[hsl(var(--text-secondary))]">AI-powered detection of agreement and synthesized responses</p>
          </div>

          <div className="p-6 rounded-lg bg-[hsl(var(--background-surface))] border border-[hsl(var(--border-subtle))]">
            <div className="w-12 h-12 rounded-full bg-[hsl(var(--accent-primary)/0.2)] flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-[hsl(var(--accent-primary))]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-sm font-semibold text-[hsl(var(--text-primary))] mb-2">Session History</h3>
            <p className="text-xs text-[hsl(var(--text-secondary))]">Review past discussions and track consensus over time</p>
          </div>
        </div>
      </div>
    </div>
  );
}
