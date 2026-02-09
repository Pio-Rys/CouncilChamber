import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Label } from '../components/ui/Label';
import { useSettings, useUpdateApiKey, useTestApiKey } from '../api/settings';
import toast from 'react-hot-toast';

export function SettingsPage() {
  const { data: settings } = useSettings();
  const updateMutation = useUpdateApiKey();
  const testMutation = useTestApiKey();

  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);

  const handleSave = async () => {
    if (!apiKey.trim()) {
      toast.error('Please enter an API key');
      return;
    }

    try {
      await updateMutation.mutateAsync(apiKey);
      toast.success('API key saved successfully');
      setApiKey('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to save API key');
    }
  };

  const handleTest = async () => {
    try {
      await testMutation.mutateAsync(apiKey || undefined);
      toast.success('API key is valid!');
    } catch (error) {
      toast.error('API key is invalid or expired');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-2">
          Configure your AI Council application settings.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Anthropic API Key</CardTitle>
          <CardDescription>
            Enter your Anthropic API key to enable AI persona functionality.
            Get your API key from{' '}
            <a
              href="https://console.anthropic.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              console.anthropic.com
            </a>
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {settings?.hasApiKey && (
            <div className="p-3 bg-muted rounded-md">
              <p className="text-sm text-muted-foreground">
                Current API key: {settings.apiKey}
              </p>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="apiKey">
              {settings?.hasApiKey ? 'Update API Key' : 'API Key'}
            </Label>
            <Input
              id="apiKey"
              type={showKey ? 'text' : 'password'}
              placeholder="sk-ant-..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="showKey"
                checked={showKey}
                onChange={(e) => setShowKey(e.target.checked)}
                className="rounded border-input"
              />
              <label htmlFor="showKey" className="text-sm text-muted-foreground">
                Show API key
              </label>
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={updateMutation.isPending || !apiKey.trim()}
            >
              {updateMutation.isPending ? 'Saving...' : 'Save API Key'}
            </Button>
            <Button
              variant="outline"
              onClick={handleTest}
              disabled={testMutation.isPending || (!apiKey.trim() && !settings?.hasApiKey)}
            >
              {testMutation.isPending ? 'Testing...' : 'Test Connection'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About</CardTitle>
          <CardDescription>AI Council Application</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            <span className="font-medium">Version:</span> 1.0.0
          </p>
          <p className="text-muted-foreground">
            Create multiple AI personas and explore problems from different perspectives.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
