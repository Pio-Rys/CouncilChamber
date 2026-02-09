# Deliberative Council Feature

## Overview

The deliberative council feature allows your AI personas to engage in a structured discussion among themselves before providing a final consensus response to the user. Instead of receiving multiple separate perspectives, you'll see a chat-like conversation where personas build on each other's ideas, challenge assumptions, and work toward a synthesized conclusion.

## How It Works

### 1. Discussion Phase

When you ask a question, the council enters a deliberation phase where:

- **Round-robin turns**: Personas take turns responding in sequence
- **Context awareness**: Each persona sees all previous messages in the discussion
- **Intelligent responses**: Later speakers can build on, challenge, or synthesize earlier points
- **Turn limits**: Configurable limits prevent endless discussions:
  - **Max turns per persona**: Default 2 (each persona speaks up to 2 times)
  - **Max total turns**: Default 6 (discussion ends after 6 total messages)

### 2. Consensus Detection

After each round of discussion (when all personas have spoken at least once), the system automatically checks if consensus has been reached by analyzing:

- Key points of agreement
- Whether major concerns have been addressed
- If a coherent synthesis is possible
- If further discussion would be repetitive

### 3. Final Response

Once consensus is reached or turn limits are met, the system generates a comprehensive final response that:

- Synthesizes key insights from all perspectives
- Identifies points of agreement and convergence
- Acknowledges remaining differences or tensions
- Provides a balanced, actionable conclusion

## UI Features

### Discussion Thread View

The new UI displays the deliberation as a chat-like conversation:

- **Avatar indicators**: Visual representation of each persona
- **Turn numbers**: Track the flow of conversation
- **Status indicators**: See if consensus was reached
- **Token tracking**: Monitor API usage per message and total

### Consensus Summary

A highlighted final response section shows:

- The synthesized consensus from all personas
- A clear visual separation from the discussion
- Easy copy functionality for both discussion and final response

## Configuration

### Default Settings

```typescript
{
  maxTurnsPerPersona: 2,  // Each persona can speak up to 2 times
  maxTotalTurns: 6         // Max 6 total messages in the discussion
}
```

### Customization

You can adjust these parameters in `CouncilPage.tsx`:

```typescript
const session = await deliberateMutation.mutateAsync({
  question,
  maxTurnsPerPersona: 3,  // Allow more back-and-forth
  maxTotalTurns: 10,       // Longer discussions
});
```

## API Endpoints

### Deliberative Mode (New)
```
POST /api/council/deliberate
```

**Request Body:**
```json
{
  "question": "Your question here",
  "personaIds": ["optional", "array", "of", "ids"],
  "maxTurnsPerPersona": 2,
  "maxTotalTurns": 6
}
```

### Legacy Parallel Mode (Still Available)
```
POST /api/council/ask
```

The original parallel mode remains available if you want independent responses.

## Example Discussion Flow

**Question:** "Should we adopt a microservices architecture for our e-commerce platform?"

**Turn 1 - Pragmatic Engineer:**
> "Let me address the practical considerations..."

**Turn 2 - Visionary:**
> "Building on the engineer's points about complexity, I see an opportunity..."

**Turn 3 - Devil's Advocate:**
> "I appreciate both perspectives, but I'm concerned about..."

**Turn 4 - Pragmatic Engineer:**
> "The devil's advocate raises valid points. Perhaps a hybrid approach..."

**Turn 5 - Visionary:**
> "Yes, I think we're converging on a phased migration strategy..."

**Turn 6 - Devil's Advocate:**
> "I can support this approach if we address the monitoring concerns..."

**Status:** ✓ Consensus Reached - Key points of agreement emerged on phased migration

**Final Response:** A comprehensive synthesis addressing all perspectives with an actionable recommendation.

## Benefits

1. **Deeper Analysis**: Personas can respond to and refine each other's ideas
2. **Synthesized Output**: One coherent response instead of multiple disconnected perspectives
3. **Visible Process**: See how different viewpoints interact and evolve
4. **Quality Control**: Consensus detection ensures meaningful alignment
5. **Configurable Depth**: Adjust turn limits based on question complexity

## Best Practices

### For Complex Questions

- Increase `maxTotalTurns` to 10-12
- Allow 3 turns per persona
- Use diverse personas with distinct perspectives

### For Quick Consultations

- Keep default limits (6 total turns, 2 per persona)
- Use 2-3 focused personas
- Ask specific, bounded questions

### Persona Design

Create personas that:
- Have genuinely different perspectives
- Are willing to challenge each other respectfully
- Can build on others' ideas constructively
- Bring complementary expertise

## Technical Details

### Consensus Detection

The system uses Claude Sonnet 4.5 to analyze the discussion and determine if consensus has been reached. It looks for:

- Explicit agreement on key points
- Resolution of initial disagreements
- Emergence of synthesized solutions
- Diminishing marginal value in continued discussion

### Token Efficiency

- First message: Simple prompt with just the question
- Subsequent messages: Include full conversation history
- Consensus check: Efficient analysis after each full round
- Final synthesis: Comprehensive summary generation

Typical token usage: 5,000-15,000 tokens for a 6-turn discussion with 3 personas.

## Troubleshooting

**Discussion seems repetitive:**
- Reduce `maxTotalTurns` to force earlier consensus
- Ensure personas have distinct system prompts
- Ask more specific questions

**No consensus reached:**
- This is expected for genuinely complex or controversial questions
- The final synthesis will still provide value by highlighting the tensions
- Consider whether the question needs refinement

**Too slow:**
- Reduce `maxTotalTurns` and `maxTurnsPerPersona`
- Use fewer personas (2-3 is often sufficient)
- Use faster models (Haiku/Sonnet instead of Opus)

## Future Enhancements

Potential improvements being considered:

- Real-time streaming of discussion messages
- User interruption to add context mid-discussion
- Discussion templates for different question types
- Persona-specific turn limits
- Vote-based consensus detection
- Save and replay discussion history

---

For questions or issues, please open a GitHub issue.
