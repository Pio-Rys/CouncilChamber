# Quick Start Guide

This guide will help you get the AI Council application running in minutes.

## Prerequisites

- Node.js 18.0.0 or higher
- An Anthropic API key from [console.anthropic.com](https://console.anthropic.com/)

## Installation Steps

### 1. Install Dependencies

```bash
npm install
```

This will install all dependencies for the monorepo (backend, frontend, and shared packages).

### 2. Configure Environment

Option A: Use .env file (recommended for development)
```bash
cp .env.example .env
```

Then edit `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=your_key_here
```

Option B: Configure through the UI
- Skip the .env setup
- Configure the API key through the Settings page after starting the app

### 3. Start the Application

```bash
npm run dev
```

This starts both servers:
- Backend API: http://localhost:3000
- Frontend: http://localhost:5173

## First Steps

1. **Open the application**
   - Navigate to http://localhost:5173 in your browser

2. **Configure API Key** (if not using .env)
   - Click "Settings" in the navigation
   - Enter your Anthropic API key
   - Click "Test Connection" to verify
   - Click "Save API Key"

3. **Create Your First Persona**
   - Click "Personas" in the navigation
   - Click "Create Persona"
   - Fill in the details:
     - Name: "Tech Lead"
     - Role: "Senior Software Architect"
     - System Prompt: "You are an experienced software architect with 15 years of experience. You focus on scalability, maintainability, and best practices. Provide practical technical advice."
     - Model: claude-sonnet-4-5-20250929
     - Temperature: 0.6
   - Click "Create"

4. **Create More Personas** (optional but recommended)

   Example 2 - The Innovator:
   - Name: "Dr. Vision"
   - Role: "Innovation Strategist"
   - System Prompt: "You are a forward-thinking innovation strategist. Think creatively about future possibilities and challenge conventional approaches. Focus on transformative potential."
   - Model: claude-opus-4-6
   - Temperature: 0.9

   Example 3 - The Critic:
   - Name: "Critical Analyst"
   - Role: "Risk Assessor"
   - System Prompt: "You are a critical analyst focused on finding potential problems. Be skeptical and constructively challenge ideas. Point out risks, edge cases, and failure modes."
   - Model: claude-sonnet-4-5-20250929
   - Temperature: 0.5

5. **Ask Your First Question**
   - Click "Ask Council" in the navigation
   - Type a question, for example:
     ```
     Should we migrate our monolithic application to microservices?
     We have a team of 10 developers and 100,000 active users.
     ```
   - Click "Ask Council"
   - Wait for all personas to respond (usually 10-30 seconds)
   - Review the diverse perspectives!

## Tips for Getting Started

1. **Start with 2-3 personas** with clearly different perspectives
2. **Be specific in system prompts** - the more detail, the better the persona's character
3. **Adjust temperature**:
   - 0.3-0.5 for analytical, consistent responses
   - 0.6-0.8 for balanced creativity
   - 0.9-1.0 for highly creative, diverse responses
4. **Ask detailed questions** - provide context for better answers
5. **Iterate on personas** - edit and refine them based on the responses you get

## Common Issues

**Backend won't start:**
```bash
# Check if port 3000 is in use
lsof -i :3000
# Kill the process if needed
kill -9 <PID>
```

**Frontend won't connect:**
- Verify backend is running at http://localhost:3000
- Check browser console for errors
- Verify VITE_API_URL in packages/frontend/.env

**API key errors:**
- Verify your key at console.anthropic.com
- Check you have available credits
- Try the "Test Connection" button in Settings

## Building for Production

```bash
# Build all packages
npm run build

# Start backend only
cd packages/backend
npm start
```

Then serve the frontend static files from `packages/frontend/dist` using your preferred web server (nginx, Apache, etc.).

## Next Steps

- Explore the README.md for detailed documentation
- Create persona templates for different use cases
- Experiment with different Claude models
- Try complex questions that benefit from multiple perspectives

## Getting Help

- Check the main README.md for comprehensive documentation
- Review example personas for inspiration
- Experiment with different system prompts and temperatures

Enjoy exploring problems through multiple AI perspectives!
