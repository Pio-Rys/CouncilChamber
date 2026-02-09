AI Council Application - UI/UX Specification Document
Version: 1.0 Date: October 26, 2023 Status: Initial Draft based on Conceptual Design

1. Introduction & Design Philosophy
This document outlines the user interface and user experience specifications for the "AI Council" desktop web application.

The core concept is to visualize a debate between multiple AI agents. The interface must move beyond a standard chat UI to represent a multi-threaded discussion, showing the flow of arguments, direct replies between specific agents, and a final synthesized verdict.

Design Theme: "Futurystyczna Agora" (Futuristic Agora) / Digital Pantheon. Key Feelings: Serious, advanced, intellectual, transparent, focused.

2. Aesthetics & Style Guide
2.1 Color Palette (Dark Mode)

The theme is dark and high-contrast. Use glowing accents to indicate activity and importance.

Color Name	Hex Code (Approx.)	Usage
Background Deep	#0a0e14	Main app background, darkest areas.
Background Surface	#111827	Card backgrounds, sidebar background, input fields.
Background Light	#1f2937	Hover states, slightly elevated elements.
Accent Primary (Active)	#00f2ea (Cyan)	Active speaker glow, connector threads, primary buttons, active nav items.
Accent Secondary (Verdict)	#ffd700 (Gold/Amber)	Final verdict block border and title, high-priority highlights.
Text Primary	#ffffff	Main body text, headers.
Text Secondary	#9ca3af	Subtitles, roles, timestamps, placeholder text.
Border Subtle	#374151	Dividers, inactive element borders.
2.2 Typography

Use a modern, clean, sans-serif font family with good readability at various sizes (e.g., Inter, Roboto, or Satoshi).

H1 / Page Titles: 24px, Semi-Bold.

H2 / Section Headers: 18px, Medium.

H3 / Persona Names: 16px, Bold.

Body Text: 14px, Regular.

Small Text / Roles / Tags: 12px, Regular/Medium.

2.3 Visual Effects

Glows: Active elements (like the current speaker's avatar) should have a subtle outer glow using the Primary Accent color.

Connector Threads: The lines linking discussions must appear as glowing light trails, not solid borders.

Shadows: Use very soft, deep shadows for elevation on cards to create depth against the dark background.

3. Global Layout Structure (Desktop)
The application uses a fixed three-column layout on desktop screens.

Grid Template (CSS notation approx.): grid-template-columns: 250px minmax(600px, 1fr) 300px;

Left Sidebar (Navigation): Fixed width (e.g., 250px). Persistent across views.

Main Content Area (The Chamber): Flexible width. The central stage for the debate.

Right Panel (Context): Fixed width (e.g., 300px). Shows details of the selected or active persona.

4. Component Specifications
4.1 Left Navigation Sidebar

Container: Background color Background Surface. Full height.

Logo: Located at the top. Stylized 'A' / Pillar icon.

Menu Items:

Vertical list containing Icon + Text label.

Default State: Text color Text Secondary, Icon color Text Secondary.

Hover State: Background slightly lighter (Background Light), text turns White.

Active State:

Prominent vertical bar (approx 4px wide) on the far left edge in Accent Primary.

Text turns White.

Icon turns Accent Primary.

Background might have a very subtle Accent Primary tint.

4.2 Main Content Area - "The Chamber"

This is the core view where the discussion happens.

A. Header & Active Council Bar

Title: "The Chamber: Active Session" (H1).

Council Members Display: A horizontal row of cards representing the personas in the current session.

Persona Card: Contains Circular Avatar (left), Name (top), Role (bottom, Text Secondary).

Active Speaker State: The card of the persona currently generating text must be highlighted.

Visual: A prominent, pulsing ring glow around the avatar in Accent Primary (Cyan). The text might also be slightly brighter.

B. Moderator Input Field

Container: Full width of the main area. Distinct border color (e.g., Accent Primary or a neutral tone) to separate it from the AI responses.

Label: "Moderator Question:" in Accent Primary.

Text: The user's input question displayed clearly.

C. Discussion Timeline (The Core Component)

This is a vertical feed of discussion blocks. Crucially, it is not a flat list. It visualizes threads.

1. Speech Block (Standard):

Layout: Avatar on the left, content block on the right.

Container: Background Surface color, rounded corners, subtle border.

Header: Persona Name (Bold), Role (Text Secondary next to name).

Body: The main argument text.

Citation Highlight: If one AI quotes another, the quoted text within the body should have a distinct style (e.g., indented, italics, slight background tint, or a vertical colored bar on the left).

2. Connector Threads (Visualizing the Flow):

Purpose: To show exactly who is replying to whom.

Visual: A glowing line (Accent Primary cyan color, approx 2px thick with a glow effect).

Pathing: The line should originate from the bottom-left of the parent block containing the argument being replied to. It travels down, then turns right horizontally to point directly at the avatar of the replying persona's block.

Note to Devs: This requires dynamic SVG drawing or clever CSS border/pseudo-element usage based on the relationship between blocks.

3. Drafting/Thinking Indicator:

When: Appears before a full speech block is generated, while the AI is "thinking".

Visual: A smaller, streamlined block.

Avatar on the left with a subtle pulse.

A small bubble containing animated ellipsis dots (...).

Adjacent text like a tooltip: "Drafting thought: [Short summary of intent...]" in Text Secondary.

4. Council Synthesis (Verdict Block):

Placement: Always at the end of the discussion.

Visual Distinction: Must feel weighty and final.

Border: Solid border in Accent Secondary (Gold).

Title: "COUNCIL SYNTHESIS (VERDICT)" in Accent Secondary (Gold), all caps.

Body: The final summarized text. The header "Verdict:" should be bold.

4.3 Right Details Panel - "Persona Details"

This panel updates to show details of the currently active speaker or a manually selected persona from the council bar.

Container: Background Surface color.

Large Profile: A larger version of the persona's avatar with a glow.

Name & Title: Prominent display below the avatar.

Metadata Sections:

Headers: "Archetypes", "Expertise".

Tags/Pills: Expertise areas presented as rounded rectangular tags with a dark background and light text border.

Current Stance Widget: An expandable card (accordion) showing a realtime summary of that specific persona's evolving position in the current debate.

5. UX Behaviors & Interactions
Real-time Streaming: Text in speech blocks should appear as if being typed in real-time (streaming response), not appear instantly in a big chunk.

Auto-scroll: The Main Content Area should automatically scroll smoothly to the bottom as new blocks or drafting indicators appear, keeping the latest activity in view.

Hover on Connectors: Hovering over a cyan connector thread should increase its glow intensity and potentially highlight the two related speech blocks (parent and child) to clarify the relationship in a long thread.

Responsive Design (Brief): On smaller screens (tablet/mobile), the Right Panel should collapse under the main content or become accessible via a tab/modal. The Left Sidebar should become a hamburger menu drawer. The connector lines might need simplification on very narrow screens.