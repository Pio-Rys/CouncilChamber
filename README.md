# AI Council Application

An interactive application for creating multiple AI personas with unique perspectives and asking them questions to explore problems from different angles.

## Features

- **Multiple AI Personas**: Create, edit, and delete AI personas with configurable personalities
- **Customizable Traits**: Configure name, role, system prompt, model selection, and temperature for each persona
- **Deliberative Council Mode**: Watch personas discuss among themselves and reach consensus before providing a final response
- **Interactive Discussion**: See a chat-like conversation where personas build on each other's ideas and challenge assumptions
- **Consensus Detection**: Automatic detection of when meaningful agreement has been reached
- **Configurable Limits**: Control discussion depth with turn limits per persona and total discussion
- **Session History**: View all past council sessions with full conversation history
- **History Management**: Delete individual sessions or clear all history
- **Dark Mode**: Toggle between light and dark themes with persistent preference
- **Modern UI**: Clean, responsive interface built with React and Tailwind CSS
- **Secure Backend**: Node.js backend handles API key management and data persistence with SQLite

## Architecture

This is a monorepo project with three packages:

- `packages/backend` - Fastify server with SQLite database and Anthropic SDK integration
- `packages/frontend` - React + TypeScript frontend with Vite
- `packages/shared` - Shared TypeScript types used by both frontend and backend

## Prerequisites

- **Node.js** 18.0.0 or higher
- **npm** (comes with Node.js)
- **Anthropic API Key** - Get yours at [console.anthropic.com](https://console.anthropic.com/)

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd execcouncil
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the root directory:
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and add your Anthropic API key:
   ```
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   PORT=3000
   NODE_ENV=development
   DATABASE_PATH=./data/council.db
   FRONTEND_URL=http://localhost:5173
   ```

   Alternatively, you can configure the API key through the Settings page in the application UI.

## Development

### Start both frontend and backend

```bash
npm run dev
```

This will start:
- Backend server at `http://localhost:3000`
- Frontend dev server at `http://localhost:5173`

### Start individually

**Backend only:**
```bash
npm run dev:backend
```

**Frontend only:**
```bash
npm run dev:frontend
```

## Building for Production

```bash
npm run build
```

This builds both the backend and frontend packages.

To start the backend in production:
```bash
cd packages/backend
npm start
```

## Usage Guide

### 1. Configure API Key

- Navigate to the **Settings** page
- Enter your Anthropic API key
- Click "Test Connection" to verify it works
- Click "Save API Key" to store it

### 2. Create Personas

- Go to the **Personas** page
- Click "Create Persona"
- Fill in the persona details:
  - **Name**: The persona's name (e.g., "Dr. Sarah Chen")
  - **Role**: Their expertise or role (e.g., "AI Ethics Researcher")
  - **System Prompt**: Detailed description of their perspective and how they should respond
  - **Model**: Select the Claude model to use
  - **Temperature**: Control randomness (0.0 = focused, 1.0 = creative)
- Click "Create" to save

### 3. Ask the Council

- Navigate to the **Ask Council** page
- Type your question in the text area
- Click "Ask Council"
- Watch as council members deliberate:
  - Personas discuss the question among themselves
  - Each persona can see and respond to others' points
  - Discussion continues until consensus or turn limit
- Review the chat-like discussion thread
- Read the final consensus response that synthesizes all perspectives
- Copy the discussion or final response using "Copy" buttons

**Note**: The council now uses **Deliberative Mode** by default, where personas converse among themselves before providing a synthesized final response. See [DELIBERATIVE_COUNCIL.md](./DELIBERATIVE_COUNCIL.md) for details.

### 4. View History

- Navigate to the **History** page
- View all past council sessions
- Click on a session to see the full discussion
- Delete individual sessions or clear all history
- Sessions are automatically saved after each council discussion

### 5. Manage Personas

- Edit existing personas to refine their personalities
- Delete personas you no longer need
- Create specialized personas for different domains (technical, creative, critical, etc.)

### 6. Dark Mode

- Click the theme toggle button in the top navigation
- Switch between light and dark themes
- Theme preference is automatically saved

## Project Structure

```
execcouncil/
├── packages/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── db/           # Database schema and connection
│   │   │   ├── routes/       # API endpoints
│   │   │   ├── services/     # Business logic
│   │   │   ├── app.ts        # Fastify app configuration
│   │   │   └── index.ts      # Entry point
│   │   └── package.json
│   ├── frontend/
│   │   ├── src/
│   │   │   ├── api/          # API client and React Query hooks
│   │   │   ├── components/   # React components
│   │   │   ├── pages/        # Page components
│   │   │   ├── lib/          # Utilities
│   │   │   ├── App.tsx       # Main app component
│   │   │   └── main.tsx      # Entry point
│   │   └── package.json
│   └── shared/
│       ├── src/
│       │   └── types.ts      # Shared TypeScript types
│       └── package.json
├── package.json              # Root package with workspaces
└── README.md
```

## API Endpoints

### Health
- `GET /api/health` - Health check

### Personas
- `GET /api/personas` - List all personas
- `GET /api/personas/:id` - Get single persona
- `POST /api/personas` - Create persona
- `PUT /api/personas/:id` - Update persona
- `DELETE /api/personas/:id` - Delete persona

### Council
- `POST /api/council/deliberate` - Ask question to deliberative council (recommended)
- `POST /api/council/ask` - Ask question to council (legacy parallel mode)

### Sessions (History)
- `GET /api/sessions` - List all sessions
- `GET /api/sessions/:id` - Get specific session
- `DELETE /api/sessions/:id` - Delete session
- `DELETE /api/sessions` - Delete all sessions

### Settings
- `GET /api/settings` - Get settings (masked API key)
- `PUT /api/settings/api-key` - Update API key
- `POST /api/settings/test-api-key` - Test API key validity

## Technology Stack

### Backend
- **Fastify** - Fast and low overhead web framework
- **SQLite** (better-sqlite3) - Embedded database
- **Anthropic SDK** - Official Claude API client
- **TypeScript** - Type safety

### Frontend
- **React 19** - UI library
- **Vite** - Build tool and dev server
- **TypeScript** - Type safety
- **Tailwind CSS** - Utility-first CSS framework
- **React Query** - Server state management
- **React Router** - Client-side routing
- **React Hook Form** + **Zod** - Form handling and validation
- **React Hot Toast** - Toast notifications
- **React Markdown** - Markdown rendering

## Tips for Best Results

1. **Create Diverse Personas**: Design personas with different backgrounds, expertise, and thinking styles
2. **Detailed System Prompts**: The more specific you are about a persona's perspective, the better the responses
3. **Use Appropriate Models**: Claude Opus for complex reasoning, Sonnet for balanced performance, Haiku for speed
4. **Adjust Temperature**: Lower for analytical tasks, higher for creative exploration
5. **Iterate on Prompts**: Refine your persona descriptions based on the responses you receive

## Example Personas

Here are some example persona configurations to get started:

**The Pragmatic Engineer**
- Role: Senior Software Engineer
- System Prompt: "You are a pragmatic software engineer with 15 years of experience. Focus on practical solutions, maintainability, and real-world constraints. Consider technical debt, scalability, and team dynamics."
- Model: claude-sonnet-4-5-20250929
- Temperature: 0.5

**The Visionary**
- Role: Innovation Strategist
- System Prompt: "You are a forward-thinking innovation strategist. Think big picture, challenge assumptions, and explore unconventional possibilities. Focus on long-term impact and transformative potential."
- Model: claude-opus-4-6
- Temperature: 0.9

**The Devil's Advocate**
- Role: Critical Analyst
- System Prompt: "You are a critical analyst whose job is to find flaws and potential problems. Be skeptical, point out risks, and challenge ideas constructively. Consider edge cases and failure modes."
- Model: claude-sonnet-4-5-20250929
- Temperature: 0.6

## Troubleshooting

**Backend won't start:**
- Check that port 3000 is available
- Verify DATABASE_PATH directory exists or can be created
- Ensure Node.js version is 18+ (`node --version`)

**Frontend can't connect to backend:**
- Verify backend is running at `http://localhost:3000`
- Check CORS settings in `packages/backend/src/app.ts`
- Verify VITE_API_URL in `packages/frontend/.env`

**API key issues:**
- Verify your Anthropic API key is valid at console.anthropic.com
- Check that you have available credits
- Test the key using the "Test Connection" button in Settings

**Database issues:**
- Delete `packages/backend/data/council.db` to reset the database
- The database will be recreated on next server start

## License

This project is licensed under the MIT License.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## Support

For issues, questions, or suggestions, please open an issue on GitHub.
