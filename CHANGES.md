# Deliberative Council Implementation - Changes Summary

## Overview

The council has been upgraded from a parallel response system to a **deliberative discussion system** where personas converse among themselves before presenting a final consensus response.

## What Changed

### Backend Changes

#### 1. **Updated Types** (`packages/shared/src/types.ts`)
- Added `DiscussionMessage` interface for chat-like messages
- Added `CouncilDeliberation` interface for discussion metadata
- Extended `CouncilSession` to include deliberation data
- Added configuration options (`maxTurnsPerPersona`, `maxTotalTurns`)

#### 2. **New Service** (`packages/backend/src/services/deliberative-council.ts`)
- `askDeliberativeCouncil()`: Main orchestration function
- `generatePersonaResponse()`: Creates context-aware responses
- `checkForConsensus()`: Automatic consensus detection
- `generateConsensusResponse()`: Synthesizes final response

**Key Features:**
- Round-robin discussion with full conversation history
- Intelligent consensus detection after each round
- Configurable turn limits (default: 2 per persona, 6 total)
- Token tracking for each message and total usage

#### 3. **Updated Routes** (`packages/backend/src/routes/council.ts`)
- New endpoint: `POST /api/council/deliberate`
- Legacy endpoint: `POST /api/council/ask` (still available)

### Frontend Changes

#### 1. **Updated API Client** (`packages/frontend/src/api/council.ts`)
- Added `useDeliberativeCouncil()` hook
- Kept `useAskCouncil()` for backward compatibility

#### 2. **New Component** (`packages/frontend/src/components/council/DiscussionView.tsx`)
- Chat-like discussion thread display
- Avatar indicators for each persona
- Turn numbers and token tracking
- Consensus status indicator
- Separate final response section with highlighting
- Copy buttons for individual messages and full discussion

#### 3. **Updated Page** (`packages/frontend/src/pages/CouncilPage.tsx`)
- Now uses deliberative council by default
- Updated loading messages
- Displays `DiscussionView` instead of `ResponseList`
- Shows question context card

### Documentation

#### 1. **New Documentation**
- `DELIBERATIVE_COUNCIL.md`: Comprehensive feature guide
- `CHANGES.md`: This summary document

#### 2. **Updated Documentation**
- `README.md`: Updated features list and usage guide

## Migration Notes

### For Users

**Good news!** No migration needed. The changes are:
- ✅ Backward compatible (old data structure still works)
- ✅ Automatic (UI now uses deliberative mode by default)
- ✅ Improved (better output quality with consensus)

**What you'll notice:**
- Discussion takes slightly longer (sequential vs parallel)
- Output is more coherent and synthesized
- You see the conversation process, not just final answers
- Token usage is tracked per message

### For Developers

**If you're customizing the app:**

1. **To use legacy parallel mode:**
```typescript
import { useAskCouncil } from '../api/council';
const askMutation = useAskCouncil();
```

2. **To customize turn limits:**
```typescript
const session = await deliberateMutation.mutateAsync({
  question,
  maxTurnsPerPersona: 3,  // Allow more turns
  maxTotalTurns: 10,       // Longer discussions
});
```

3. **To access discussion data:**
```typescript
const { deliberation, finalResponse } = session;
const messages = deliberation?.discussion || [];
```

## Configuration Options

### Default Values

```typescript
{
  maxTurnsPerPersona: 2,  // Each persona speaks max 2 times
  maxTotalTurns: 6         // Max 6 messages total
}
```

### Recommended Settings

**Quick questions (tactical):**
```typescript
{ maxTurnsPerPersona: 1, maxTotalTurns: 3 }
```

**Standard questions (default):**
```typescript
{ maxTurnsPerPersona: 2, maxTotalTurns: 6 }
```

**Complex questions (strategic):**
```typescript
{ maxTurnsPerPersona: 3, maxTotalTurns: 10 }
```

## Performance Impact

### Response Time
- **Before**: ~5-10 seconds (parallel requests)
- **After**: ~20-40 seconds (sequential discussion)
- **Why**: Sequential processing + consensus detection

### Token Usage
- **Before**: ~2,000-5,000 tokens per session
- **After**: ~5,000-15,000 tokens per session
- **Why**: Longer prompts with conversation history

### Quality
- **Significantly improved**: More coherent, synthesized responses
- **Better alignment**: Perspectives are integrated, not isolated
- **More insightful**: Personas build on each other's ideas

## Testing the Changes

### 1. Start the Application

```bash
npm run dev
```

### 2. Create Test Personas

Create at least 2-3 personas with distinct perspectives (e.g., "Optimist", "Skeptic", "Pragmatist").

### 3. Ask a Question

Try a question like:
> "Should we migrate our monolithic application to microservices?"

### 4. Observe the Discussion

You should see:
- ✅ Sequential messages from different personas
- ✅ Personas referencing each other's points
- ✅ A consensus status indicator
- ✅ A final synthesized response

### 5. Check Token Usage

Token counts should display for:
- Each individual message
- Total session usage

## Troubleshooting

### Issue: Discussion seems slow
**Solution**: Reduce turn limits or use fewer personas

### Issue: No consensus reached
**Expected**: Complex questions may not reach consensus
**Result**: Final synthesis will still be valuable

### Issue: Responses too short
**Solution**: Increase `maxTurnsPerPersona` to allow more development

### Issue: Repetitive discussion
**Solution**:
- Ensure personas have distinct system prompts
- Ask more specific questions
- Reduce turn limits

## Rollback Instructions

If you need to revert to the parallel mode:

1. **Update `CouncilPage.tsx`:**
```typescript
import { useAskCouncil } from '../api/council';
// Replace useDeliberativeCouncil with useAskCouncil

const askMutation = useAskCouncil();
// Replace deliberateMutation with askMutation
```

2. **Update the response display:**
```typescript
import { ResponseList } from '../components/council/ResponseList';
// Replace DiscussionView with ResponseList
```

The legacy endpoint (`/api/council/ask`) remains fully functional.

## Future Enhancements

Planned improvements:
- [ ] Real-time streaming of discussion messages
- [ ] User ability to interject mid-discussion
- [ ] Configurable consensus threshold
- [ ] Discussion history persistence
- [ ] Export discussions as PDF/Markdown
- [ ] Persona-specific turn limits
- [ ] Custom discussion templates

## Questions?

See [DELIBERATIVE_COUNCIL.md](./DELIBERATIVE_COUNCIL.md) for detailed documentation or open a GitHub issue.
