# Session History & Dark Mode - Feature Documentation

## Overview

Two major features have been added to the AI Council application:

1. **Session History** - Persistent storage and management of all council sessions
2. **Dark Mode** - Theme toggle with automatic preference saving

---

## Session History

### What It Does

Every council discussion is automatically saved to the database, allowing you to:
- Review past conversations and decisions
- Track how the council approached different questions
- Manage your session history (view, delete individual, or clear all)
- See metadata like token usage, consensus status, and turn counts

### Database Schema

Three tables work together to store session data:

**council_sessions**
- Stores session metadata (question, timestamps, consensus info)
- Fields: id, question, created_at, total_tokens, reached_consensus, consensus_reason, total_turns, final_response

**discussion_messages**
- Stores individual messages in deliberative sessions
- Fields: id, session_id, persona_id, persona_name, persona_role, message, turn_number, tokens_used, timestamp

**council_responses**
- Stores responses from legacy parallel mode (backward compatibility)
- Fields: id, session_id, persona_id, persona_name, persona_role, response, model, tokens_used, error

### Backend Implementation

#### New Service: `session-history.ts`

```typescript
// Save a session after creation
saveSession(session: CouncilSession): void

// Get all sessions (returns summaries)
getAllSessions(): SessionSummary[]

// Get full session details by ID
getSessionById(id: string): CouncilSession | null

// Delete specific session
deleteSession(id: string): boolean

// Delete all sessions
deleteAllSessions(): number
```

#### New API Routes: `/api/sessions`

- `GET /api/sessions` - List all sessions
- `GET /api/sessions/:id` - Get specific session
- `DELETE /api/sessions/:id` - Delete session
- `DELETE /api/sessions` - Delete all sessions

#### Auto-Save

Sessions are automatically saved when created:
- Deliberative council sessions save full discussion
- Legacy parallel mode sessions save individual responses
- Save happens in `deliberative-council.ts` after generating final response
- Non-blocking (won't fail the request if save fails)

### Frontend Implementation

#### New Page: `HistoryPage.tsx`

**Layout:**
- **Left Panel (1/3)**: Scrollable list of sessions
  - Shows question preview (truncated)
  - Displays creation date
  - Shows turns, consensus status, token count
  - Click to view full details
  - Delete button for each session

- **Right Panel (2/3)**: Selected session details
  - Full question display
  - Complete discussion thread (uses DiscussionView component)
  - Final consensus response

**Features:**
- Real-time updates after deletions
- Confirmation dialogs for delete actions
- Empty state when no sessions exist
- Loading states
- Responsive design (stacks on mobile)

#### API Client: `sessions.ts`

React Query hooks for session management:
```typescript
useSessions()           // Get all sessions
useSession(id)          // Get specific session
useDeleteSession()      // Delete session mutation
useDeleteAllSessions()  // Delete all sessions mutation
```

### Usage

1. **View History**
   - Navigate to "History" in the top navigation
   - See chronological list of all sessions

2. **Review Session**
   - Click any session in the list
   - Full discussion appears on the right
   - Scroll through conversation thread
   - Read final consensus response

3. **Delete Session**
   - Click trash icon on individual session
   - Confirm in dialog
   - Session removed from list

4. **Clear All History**
   - Click "Delete All" button
   - Confirm in dialog
   - All sessions removed

### Data Persistence

- Sessions stored in SQLite database
- Database file: `data/council.db` (configurable via DATABASE_PATH)
- Survives server restarts
- Foreign key constraints ensure referential integrity
- Cascade deletes clean up related data

---

## Dark Mode

### What It Does

Toggle between light and dark color schemes:
- Clean, high-contrast dark theme
- Smooth transitions between modes
- Persistent preference (saved to localStorage)
- System preference detection on first load

### Implementation

#### Theme Provider: `ThemeContext.tsx`

React context that manages theme state:
```typescript
interface ThemeContextType {
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (theme: Theme) => void;
}
```

**Features:**
- Checks localStorage first for saved preference
- Falls back to system preference (prefers-color-scheme)
- Applies theme by adding/removing 'dark' class on document root
- Auto-saves preference on change

#### Theme Toggle: `ThemeToggle.tsx`

Button component in header navigation:
- Sun icon in dark mode (click for light)
- Moon icon in light mode (click for dark)
- Accessible with aria-label
- Smooth icon transitions

#### CSS Variables: `index.css`

Complete color system for both themes:
- All UI colors defined as HSL variables
- Light mode: bright backgrounds, dark text
- Dark mode: dark backgrounds, light text
- Improved dark mode contrast for better readability

**Key Variables:**
```css
--background
--foreground
--card
--primary
--secondary
--muted
--accent
--destructive
--border
```

### Usage

1. **Toggle Theme**
   - Click sun/moon icon in top navigation
   - Theme switches immediately
   - All components update automatically

2. **Automatic Save**
   - Preference saved to localStorage
   - Persists across browser sessions
   - No need to set again

3. **System Default**
   - First visit detects system preference
   - Respects OS/browser dark mode setting
   - Can override manually anytime

### Component Support

All components automatically support dark mode:
- Cards, buttons, inputs, dialogs
- Text colors adjust for contrast
- Borders and backgrounds themed
- No component-specific changes needed

---

## Technical Details

### Session History Performance

**Indexing:**
- Indexed on created_at for fast chronological queries
- Indexed on foreign keys for efficient joins
- Indexed on turn_number for ordered message retrieval

**Query Optimization:**
- Session list returns summaries (not full data)
- Full session loaded only when selected
- Pagination could be added for 1000+ sessions

**Storage:**
- Typical session: 5-20 KB
- 100 sessions: ~1 MB
- SQLite handles millions of rows efficiently

### Dark Mode Performance

**CSS Variables:**
- No JavaScript for theme application
- Pure CSS transitions (performant)
- Single class toggle on root element
- All colors update instantly

**No Flash:**
- Theme applied before render
- localStorage read synchronously
- No white flash on dark mode load

### Browser Compatibility

**Session History:**
- Works in all modern browsers
- Requires JavaScript enabled
- No special requirements

**Dark Mode:**
- CSS custom properties (IE11+)
- prefers-color-scheme (all modern browsers)
- localStorage (universal support)

---

## Configuration

### Session History

**Database Location:**
```env
DATABASE_PATH=./data/council.db
```

**Disable Auto-Save:**
Comment out save in `deliberative-council.ts`:
```typescript
// saveSession(session);
```

### Dark Mode

**Default Theme:**
Modify ThemeContext initial state:
```typescript
const [theme, setThemeState] = useState<Theme>('dark'); // Force dark
```

**Disable System Detection:**
Remove prefers-color-scheme check in ThemeContext

**Customize Colors:**
Edit CSS variables in `index.css`

---

## Migration Notes

### Existing Users

**No Action Required:**
- Existing app works without changes
- New features are additive
- No breaking changes

**Database:**
- Schema updates applied automatically on startup
- Existing personas and settings preserved
- New tables created if not exist

**Frontend:**
- New routes added
- Existing routes unchanged
- Theme defaults to system preference

### Developers

**API Additions:**
- 4 new session endpoints
- Backward compatible
- No changes to existing endpoints

**Frontend Additions:**
- New page: HistoryPage
- New context: ThemeContext
- New component: ThemeToggle
- Updated: Layout (added links)
- Updated: App (added providers)

---

## Future Enhancements

### Session History

- [ ] Search and filter sessions
- [ ] Export sessions as JSON/PDF
- [ ] Session tags/categories
- [ ] Share sessions via URL
- [ ] Session analytics/insights
- [ ] Bulk operations (select multiple)

### Dark Mode

- [ ] Multiple theme options (not just light/dark)
- [ ] Custom color schemes
- [ ] Auto-switch based on time of day
- [ ] Per-page theme overrides
- [ ] High contrast mode

---

## Troubleshooting

### Session History

**Sessions not saving:**
- Check database permissions
- Verify DATABASE_PATH is writable
- Check server logs for errors

**Sessions not loading:**
- Verify database file exists
- Check browser console for API errors
- Test `/api/sessions` endpoint directly

**Delete not working:**
- Check foreign key constraints
- Verify session ID is correct
- Check server logs

### Dark Mode

**Theme not persisting:**
- Check localStorage is enabled
- Verify browser allows localStorage
- Clear cache and try again

**Theme not applying:**
- Check .dark class on <html> element
- Verify CSS variables are loaded
- Check for CSS conflicts

**Colors look wrong:**
- Clear browser cache
- Check for CSS overrides
- Verify index.css is loaded

---

## Testing

### Session History

1. **Create Session**
   ```bash
   # Ask council a question
   # Check History page shows new session
   ```

2. **View Session**
   ```bash
   # Click session in list
   # Verify full discussion loads
   ```

3. **Delete Session**
   ```bash
   # Click delete on session
   # Confirm dialog
   # Verify session removed
   ```

4. **Clear All**
   ```bash
   # Click "Delete All"
   # Confirm dialog
   # Verify all sessions removed
   ```

### Dark Mode

1. **Toggle Theme**
   ```bash
   # Click theme toggle
   # Verify immediate switch
   # Check all components update
   ```

2. **Persistence**
   ```bash
   # Toggle to dark
   # Refresh page
   # Verify still dark
   ```

3. **System Default**
   ```bash
   # Clear localStorage
   # Set OS to dark mode
   # Visit app
   # Verify loads in dark mode
   ```

---

## Support

For issues or questions:
1. Check troubleshooting section above
2. Review server logs for errors
3. Check browser console for frontend errors
4. Open GitHub issue with details

---

## Credits

- Session history inspired by chat application patterns
- Dark mode follows modern web design best practices
- UI components built with Tailwind CSS
- Data persistence via SQLite
