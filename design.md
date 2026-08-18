# Charades PWA --- Information Architecture, User Flows & Design System

## 1. Product Direction

Build a mobile-first Charades / Heads Up PWA focused initially on
**Telugu movies and Telugu actors**.

The product should feel like a **premium party game**, not a utility or
dashboard.

The supplied reference screens establish the interaction model:

-   Full-screen mobile experience.
-   Strong illustrated deck cards.
-   Horizontal category filters.
-   Three-column deck grid on phone-sized layouts.
-   Bottom-sheet / drawer interactions.
-   Large rounded controls.
-   Minimal navigation during play.
-   Short onboarding/tutorial carousel.
-   Optional subscription/paywall.
-   Replay history.
-   Game settings.
-   Tilt-based gameplay.

### Visual direction change

Keep the interaction patterns and information hierarchy from the
references, but replace the light/blue visual language with:

> **Near-black foundation + dark surfaces + one strong brand accent +
> restrained semantic colors.**

Do not simply invert the existing blue UI. Rebuild the visual hierarchy
around black surfaces.

------------------------------------------------------------------------

# 2. Information Architecture

``` text
APP
│
├── Home
│   ├── Category filters
│   │   ├── All
│   │   ├── Popular
│   │   ├── Party
│   │   ├── Telugu Cinema
│   │   └── More
│   │
│   ├── My / Featured Decks
│   │   ├── Telugu Movies
│   │   ├── Telugu Actors
│   │   ├── Telugu Actresses
│   │   └── Mixed Telugu Cinema
│   │
│   ├── Deck Grid
│   └── Menu
│       ├── How to Play
│       ├── Change Language
│       ├── Replays
│       ├── Settings
│       ├── Subscription
│       ├── Support
│       └── Rate App
│
├── Deck Details
│   ├── Deck artwork
│   ├── Description
│   ├── Select more decks
│   ├── See all
│   ├── Game mode
│   │   ├── Hold & Guess
│   │   └── Pass & Play
│   ├── Round duration
│   └── Start
│
├── Game
│   ├── Ready / orientation
│   ├── Active card
│   ├── Correct
│   ├── Skip / Pass
│   ├── Timer
│   └── Finish
│
├── Results
│   ├── Score
│   ├── Correct cards
│   ├── Skipped cards
│   ├── Replay
│   └── Home
│
├── Replays
│   ├── Recording list
│   ├── Empty state
│   └── Replay viewer
│
├── Settings
│   ├── Vibrations
│   ├── Sounds
│   ├── Record replays
│   ├── Round duration
│   └── Subscription
│
├── Subscription
│   ├── Feature list
│   ├── Weekly
│   ├── Monthly
│   ├── Annual
│   ├── Terms
│   ├── Privacy
│   └── Restore purchases
│
└── Support / About
```

------------------------------------------------------------------------

# 3. Primary Navigation Model

There should be very little persistent navigation.

The **Home screen is the hub**.

``` text
                 ┌───────────────┐
                 │     HOME      │
                 └───────┬───────┘
                         │
        ┌────────────────┼────────────────┐
        │                │                │
        ▼                ▼                ▼
   Deck Details       Replays          Settings
        │
        ▼
      Game
        │
        ▼
     Results
        │
        └──────────────► Home
```

Use overlays/drawers instead of routes for lightweight secondary tasks.

### Use routes for

-   Home
-   Deck Details
-   Game
-   Results
-   Replays

### Use drawers/dialogs for

-   How to Play
-   Settings
-   Menu
-   Language
-   Subscription where appropriate
-   Confirmation prompts

------------------------------------------------------------------------

# 4. Home Screen

The home screen should closely preserve the reference information
hierarchy.

## Structure

``` text
┌─────────────────────────────────┐
│                         [ Menu ] │
│                                 │
│          CHARADES               │
│                                 │
│ [All] [Popular] [Party] [Telugu]│
│                                 │
│ My Decks                  [Grid]│
│                                 │
│ ┌─────┐ ┌─────┐ ┌─────┐        │
│ │     │ │     │ │     │        │
│ │deck │ │deck │ │deck │        │
│ │     │ │     │ │     │        │
│ └─────┘ └─────┘ └─────┘        │
│                                 │
│ ┌─────┐ ┌─────┐ ┌─────┐        │
│ │     │ │     │ │     │        │
│ └─────┘ └─────┘ └─────┘        │
│                                 │
└─────────────────────────────────┘
```

### Header

-   Brand/title on left or centered.
-   Menu button on right.
-   Menu is a rounded pill/icon button.
-   Avoid a conventional desktop navigation bar.

### Category filters

Use a horizontally scrollable `ToggleGroup` / segmented category row.

Recommended initial filters:

-   All
-   Popular
-   Party
-   Telugu Cinema
-   Actors
-   Movies

The active category gets the strongest contrast.

### Deck grid

Use a 3-column grid on phone layouts.

Deck cards:

-   1:1-ish visual ratio.
-   Strong artwork.
-   Large title integrated into artwork.
-   Rounded corners.
-   Very small metadata.
-   Optional lock badge.

Do not use generic shadcn Card styling for the deck artwork. `Card` can
provide semantics, but the visual card is a custom composition.

------------------------------------------------------------------------

# 5. Deck Data Model

A deck should be a first-class domain object.

``` ts
type Deck = {
  id: string
  slug: string
  title: string
  description: string
  artwork: string
  category: DeckCategory
  language: "en" | "te"
  access: "free" | "premium"
  cardCount: number
  tags: string[]
}
```

For Telugu cinema:

``` text
telugu-movies
telugu-actors
telugu-actresses
telugu-classics
telugu-mass-movies
telugu-comedy-movies
telugu-characters
telugu-mixed-cinema
```

The deck should not contain every card inline on the home page.

Fetch/load card pools when required.

------------------------------------------------------------------------

# 6. Deck Details Screen

When a user taps a deck, show the deck detail experience represented by
the reference screens.

``` text
┌─────────────────────────────────┐
│                             [X] │
│                                 │
│        ┌─────────────┐          │
│        │             │          │
│        │   ARTWORK   │          │
│        │             │          │
│        └─────────────┘          │
│                                 │
│        Telugu Movies            │
│                                 │
│   Popular Telugu movies from    │
│   different eras and genres.    │
│                                 │
│ Select more              See All│
│                                 │
│ [deck] [deck] [deck] →          │
│                                 │
│ GAME MODE                       │
│ ┌─────────────────────────────┐ │
│ │ ● Hold & Guess              │ │
│ │   Classic forehead mode     │ │
│ └─────────────────────────────┘ │
│ ┌─────────────────────────────┐ │
│ │ ○ Pass & Play               │ │
│ │   New guesser every turn    │ │
│ └─────────────────────────────┘ │
│                                 │
│ Round duration                  │
│ [ − ]          01:00      [ + ] │
│                                 │
│          [ START ]              │
└─────────────────────────────────┘
```

------------------------------------------------------------------------

# 7. Game Mode Selection

The game mode is a **required setup choice immediately before Start**.

Use a Base UI / shadcn `RadioGroup`.

Do not use two unrelated buttons that behave like a radio group.

## Option 1 --- Hold & Guess

Classic mode.

``` text
Hold & Guess

Place the phone on your forehead.
Everyone else gives clues.
Tilt to mark correct or skip.
```

Gameplay:

``` text
Same player
    ↓
Card
    ↓
Correct / Skip
    ↓
Next card
    ↓
Same player
```

The player keeps the phone until the round timer expires.

## Option 2 --- Pass & Play

Rotating-guesser mode.

``` text
Pass & Play

One person guesses each turn.
Everyone else gives clues.
After the card, pass the phone.
```

Gameplay:

``` text
Player A
    ↓
Card
    ↓
Correct / Skip
    ↓
Pass phone
    ↓
Player B
    ↓
New card
```

### Critical behavior

Never reveal the next card before the next player has received the
phone.

``` text
Turn complete
     ↓
PASS THE PHONE
     ↓
Next player presses READY
     ↓
New card revealed
```

------------------------------------------------------------------------

# 8. Start Game Flow

``` text
Home
  ↓
Tap Deck
  ↓
Deck Details
  ↓
Optional: select additional decks
  ↓
Select Game Mode
  ↓
Set Round Duration
  ↓
Tap START
  ↓
Game Ready Screen
  ↓
Start Turn
```

If the deck is premium and unavailable:

``` text
Deck Details
  ↓
Locked deck
  ↓
Subscription
  ↓
Purchase / Restore
  ↓
Return to Deck
```

------------------------------------------------------------------------

# 9. How to Play

The reference uses a multi-step onboarding carousel.

Implement this as a **bottom drawer**, not a page.

Use the shadcn/ui Base UI Drawer.

The current shadcn drawer implementation uses Base UI, and the Base UI
drawer supports swipe dismissal and snap points. Keep the implementation
compatible with the current Base UI-backed shadcn drawer API.

## Drawer behavior

``` text
Home
  ↓
Menu
  ↓
How to Play
  ↓
Bottom Drawer
```

The drawer should:

-   Open from the bottom.
-   Have a visible swipe handle.
-   Cover approximately 80--90% of the viewport when expanded.
-   Support swipe-to-dismiss.
-   Trap focus appropriately.
-   Keep the underlying Home screen visually dimmed.
-   Use a scrollable content region if necessary.

## How-to-play pages

### Page 1 --- Select a Deck

``` text
Select a Deck

Choose a deck from a variety of
themed options.

[deck artwork]

● ○ ○ ○

[Next]
```

### Page 2 --- Hold & Guess

``` text
Hold & Guess

Place your phone on your forehead
so friends can see the word.

They'll act or give hints to
help you guess.

● ● ○ ○

[Next]
```

### Page 3 --- Tilt to Answer

``` text
Tilt to Answer

Tilt down → Skip
Tilt up   → Correct

● ● ● ○

[Next]
```

### Page 4 --- Be Quick

``` text
Be quick!

Guess as many as you can
before time runs out.

● ● ● ●

[Close]
```

The content should change depending on the selected mode where
necessary.

For Pass & Play, explain that the phone is passed after each turn.

------------------------------------------------------------------------

# 10. Menu

Use a lightweight popover/menu anchored to the Menu button.

Reference structure:

``` text
Menu
├── How to Play
├── Change Language
├── Replays
├── Settings
├── Support
└── Rate App
```

Keep it visually closer to a floating dark surface than a traditional
dropdown.

Use shadcn/Base UI `DropdownMenu` or `Popover` depending on interaction
requirements.

Do not navigate for every menu item.

------------------------------------------------------------------------

# 11. Settings

Open Settings as a full-height mobile drawer.

``` text
Settings

Enable vibrations             [ON]

Enable sounds                 [ON]

Record replays                [OFF]

Round duration

[ − ]          01:00          [ + ]

Manage Subscription           >

                         [Close]
```

Use:

-   `Switch`
-   `Button`
-   `Separator`
-   `Drawer`
-   `Slider` only if a continuous duration control is desired.

Round duration should use discrete values rather than a free numeric
field.

Example:

``` text
30s
45s
60s
90s
120s
```

------------------------------------------------------------------------

# 12. Replays

Replays are a separate destination.

Empty state:

``` text
Replays

No recordings yet.

Start playing Charades
to record videos!

0 replays • 0 KB used

Up to 20 newest replays will be stored
```

If recording is enabled:

``` text
Replay
├── thumbnail
├── date
├── deck
├── score
└── duration
```

Use local device storage for MVP.

Do not require an account.

------------------------------------------------------------------------

# 13. Subscription

The reference uses a long-form paywall.

Retain the structure but adapt the content.

``` text
Full Access

• Telugu cinema decks
• Actor & actress decks
• 10K+ movie cards
• Custom decks
• Mix multiple decks
• Family / group sharing

──────────────

Weekly
3 days free, then ₹XX/week

Monthly
3 days free, then ₹XX/month

Annual
3 days free, then ₹XXX/year

Terms of Use
Privacy Policy
Restore Purchases

[ TRY IT FOR FREE ]
No payment due now
```

Pricing is configuration data, not hard-coded UI content.

------------------------------------------------------------------------

# 14. Game Architecture

Use a single game engine with mode-specific rules.

``` text
                    ┌───────────────────┐
                    │   Game Session    │
                    └─────────┬─────────┘
                              │
                ┌─────────────┴─────────────┐
                │                           │
          Hold & Guess                 Pass & Play
                │                           │
          Same player                 Rotate player
          until timeout               after each card
                │                           │
                └─────────────┬─────────────┘
                              │
                         Game Engine
                              │
                   ┌──────────┼──────────┐
                   │          │          │
                 Queue      Timer      Score
                   │          │          │
                   └──────────┼──────────┘
                              │
                           Results
```

The card model should be generic.

``` ts
type GameCard = {
  id: string
  deckId: string
  type: "movie" | "actor" | "actress" | "character"
  title: string
  subtitle?: string
  image?: string
}
```

------------------------------------------------------------------------

# 15. Game Flow --- Hold & Guess

``` text
Deck Details
    ↓
Select Hold & Guess
    ↓
Start
    ↓
Ready / orientation
    ↓
Timer starts
    ↓
Card shown
    ↓
┌───────────────┐
│               │
Correct       Skip
│               │
└───────┬───────┘
        ↓
Next Card
        ↓
Timer continues
        ↓
Time expires
        ↓
Results
```

The phone stays with the same guesser.

------------------------------------------------------------------------

# 16. Game Flow --- Pass & Play

``` text
Deck Details
    ↓
Select Pass & Play
    ↓
Start
    ↓
Player 1 Ready
    ↓
Card 1
    ↓
Correct / Skip
    ↓
Turn Result
    ↓
PASS THE PHONE
    ↓
Player 2 Ready
    ↓
Card 2
    ↓
Correct / Skip
    ↓
Turn Result
    ↓
PASS THE PHONE
    ↓
...
    ↓
Final Results
```

This mode must never automatically advance into a visible next card.

------------------------------------------------------------------------

# 17. Gameplay Screen

The gameplay screen is intentionally outside the normal application
chrome.

Hide:

-   Menu
-   Deck navigation
-   Category filters
-   Settings
-   Non-game controls

Show only:

``` text
┌─────────────────────────────────┐
│                                 │
│            00:58                │
│                                 │
│                                 │
│         [ ANSWER CARD ]         │
│                                 │
│                                 │
│                                 │
│        SKIP      CORRECT        │
│                                 │
└─────────────────────────────────┘
```

Use a full-viewport black background.

------------------------------------------------------------------------

# 18. Tilt Interaction

For Hold & Guess:

``` text
Tilt down → Skip
Tilt up   → Correct
```

Requirements:

-   Device orientation permission only after user interaction.
-   Calibrate neutral position.
-   Use hysteresis/debounce.
-   Require return to neutral before another action.
-   Prevent double triggers.
-   Provide visible touch fallback.
-   Respect reduced-motion preferences.

If sensors are unavailable:

``` text
[ SKIP ]        [ CORRECT ]
```

must remain usable.

For Pass & Play, touch buttons should be primary because the phone is
handed between players.

Tilt can remain an optional enhancement.

------------------------------------------------------------------------

# 19. Turn Handoff Screen

Pass & Play needs a dedicated handoff state.

``` text
TURN COMPLETE

Ravi
+1 point

──────────────

PASS THE PHONE

Give the phone to:

Sravani

[ READY ]
```

The next card remains hidden.

Only pressing READY reveals the next card.

------------------------------------------------------------------------

# 20. Results Screen

Follow the reference results structure but adapt it for actual scoring.

``` text
You got 8 cards!

Great job!

✓ Pushpa 2
✓ RRR
✓ Baahubali
✓ Jersey

× Agent
× Orange

[ Play This Deck Again ]
```

For Pass & Play:

``` text
FINAL SCORE

Ravi        8
Sravani     7
Karthik     5
Priya       4

🏆 Ravi wins!
```

Include:

-   Correct cards.
-   Skipped cards.
-   Score.
-   Accuracy.
-   Optional replay recording.
-   Play again.
-   Home.

------------------------------------------------------------------------

# 21. Design System

## 21.1 Color philosophy

Replace the reference's blue palette with a dark cinematic palette.

### Base

``` text
Background:       #08090B
Surface:          #111318
Surface Elevated: #181B21
Surface Strong:   #20242C
Border:           #292E37
Text Primary:     #FAFAFA
Text Secondary:   #A7ADB8
Text Muted:       #737985
```

### Brand accent

Use a warm cinematic amber:

``` text
Brand:            #FFB020
Brand Hover:      #FFC34D
Brand Strong:     #F59E0B
Brand Foreground: #111111
```

The amber is the primary brand accent.

Do not turn every element amber.

Use it selectively for:

-   Primary CTA.
-   Active category.
-   Selected radio option.
-   Important highlights.
-   Progress indicators.
-   Brand moments.

### Semantic colors

``` text
Success:          #22C55E
Success Strong:   #16A34A

Danger:           #EF4444
Danger Strong:    #DC2626

Warning:          #F59E0B

Info:             #38BDF8
```

Semantic colors are not part of the brand palette.

------------------------------------------------------------------------

# 22. CSS Variables

Use CSS variables as the source of truth.

``` css
:root {
  --background: #08090b;
  --foreground: #fafafa;

  --card: #111318;
  --card-foreground: #fafafa;

  --popover: #111318;
  --popover-foreground: #fafafa;

  --primary: #ffb020;
  --primary-foreground: #111111;

  --secondary: #181b21;
  --secondary-foreground: #fafafa;

  --muted: #181b21;
  --muted-foreground: #a7adb8;

  --accent: #ffb020;
  --accent-foreground: #111111;

  --destructive: #ef4444;
  --destructive-foreground: #ffffff;

  --border: #292e37;
  --input: #20242c;
  --ring: #ffb020;

  --radius: 1rem;
}
```

Keep the shadcn semantic naming intact.

Do not scatter raw colors throughout components.

------------------------------------------------------------------------

# 23. Typography

The reference uses a friendly rounded display style.

Use a rounded geometric sans for headings and UI.

Recommended:

``` text
Primary:
Nunito Sans / similar rounded sans

Fallback:
ui-sans-serif,
system-ui,
sans-serif
```

Hierarchy:

``` text
App title:       48–64px / bold
Screen title:    30–40px / bold
Section title:   22–28px / semibold
Card title:      18–24px / bold
Body:            15–17px
Button:          16–18px / semibold
Timer:           28–40px / bold
```

Do not reproduce the exact typeface from the screenshots if it is
unavailable.

Match the **weight, roundness, scale, and friendliness** instead.

------------------------------------------------------------------------

# 24. Shape Language

The reference has highly rounded geometry.

Use:

``` text
Small control:    12–14px
Card:             16–20px
Large surface:    24–32px
Pill:             9999px
```

Avoid sharp corners except for deliberate game elements.

------------------------------------------------------------------------

# 25. Buttons

Primary CTA:

``` text
height: 56–64px
radius: 9999px
font-size: 18px
font-weight: 700
background: brand
foreground: brand-foreground
```

Example:

``` text
[        START        ]
```

Secondary button:

``` text
background: surface-elevated
border: 1px solid border
```

Icon buttons:

-   Minimum 44×44px.
-   Prefer 48×48px for gameplay.
-   Use Lucide icons.

Use shadcn `Button` as the primitive.

------------------------------------------------------------------------

# 26. Radio Group --- Game Mode

Use Base UI-backed shadcn `RadioGroup`.

The visual presentation should be custom.

``` text
GAME MODE

┌─────────────────────────────────┐
│ ●  Hold & Guess                 │
│    Classic forehead mode        │
└─────────────────────────────────┘

┌─────────────────────────────────┐
│ ○  Pass & Play                  │
│    New guesser every turn       │
└─────────────────────────────────┘
```

Selected:

-   Brand border.
-   Subtle brand-tinted surface.
-   Filled radio indicator.

Unselected:

-   Neutral border.
-   Dark surface.

The entire card should be clickable.

Do not use a tiny standalone radio control.

------------------------------------------------------------------------

# 27. Deck Card

Deck cards are the most visual element on Home.

``` text
aspect-ratio: 1 / 1.12
border-radius: 18px
overflow: hidden
```

Use:

``` text
image
gradient overlay
title
optional lock badge
optional category icon
```

Example:

``` text
┌───────────────┐
│               │
│    ARTWORK    │
│               │
│               │
│ TELUGU        │
│ MOVIES        │
└───────────────┘
```

Do not place generic `CardHeader/CardContent` around artwork if it
compromises the visual composition.

------------------------------------------------------------------------

# 28. Drawer

Use the current shadcn/ui **Base UI-backed Drawer**.

Recommended structure:

``` text
Drawer
├── DrawerTrigger
└── DrawerContent
    ├── DrawerHeader
    │   ├── DrawerTitle
    │   └── DrawerDescription
    ├── Scrollable Content
    └── DrawerFooter
```

For How to Play:

``` text
Drawer
  swipeDirection="down"
  snapPoints={[0.72, 0.92]}
```

Use the current Base UI-backed API rather than the older Vaul API.

Do not write `direction="bottom"` or `asChild` if using the current Base
UI version.

Use the current shadcn/Base UI `render` composition where required.

------------------------------------------------------------------------

# 29. Component Mapping

Prefer shadcn/Base UI primitives wherever they fit.

  Product element          Primitive
  ------------------------ ------------------------------------
  Primary CTA              Button
  Menu                     DropdownMenu
  How to Play              Drawer
  Settings                 Drawer
  Game mode                RadioGroup
  Settings toggles         Switch
  Duration                 Button Group / Slider
  Deck                     Custom composition using Card
  Category filters         ToggleGroup
  Confirmation             Dialog
  Subscription choice      RadioGroup
  Toast feedback           Sonner
  Loading                  Skeleton
  Scrollable drawer        Scroll Area / flex overflow region
  Icons                    Lucide
  Tooltips                 Tooltip
  Tabs where appropriate   Tabs
  Divider                  Separator

Build product-specific components on top of these primitives.

------------------------------------------------------------------------

# 30. Suggested Component Tree

``` text
App
├── AppRouter
│
├── HomePage
│   ├── HomeHeader
│   │   └── MenuButton
│   ├── CategoryFilters
│   ├── DeckSection
│   │   ├── SectionHeader
│   │   └── DeckGrid
│   │       └── DeckCard
│   └── AppMenu
│
├── DeckPage
│   ├── DeckHero
│   ├── DeckDescription
│   ├── RelatedDeckCarousel
│   ├── GameModeSelector
│   ├── DurationControl
│   └── StartGameButton
│
├── GamePage
│   ├── GameHeader
│   ├── GameTimer
│   ├── GameCard
│   ├── TiltIndicator
│   └── GameControls
│
├── TurnHandoff
│   ├── TurnResult
│   ├── NextPlayer
│   └── ReadyButton
│
├── ResultsPage
│   ├── ResultsHeader
│   ├── ScoreSummary
│   ├── CardResults
│   └── ResultsActions
│
├── HowToPlayDrawer
├── SettingsDrawer
├── SubscriptionDrawer
└── ReplayPage
```

------------------------------------------------------------------------

# 31. Layout Rules

Use a mobile-first layout.

Target primary design width:

``` text
390px
```

Support:

``` text
320px → 430px
```

For larger screens:

-   Keep the game surface constrained.
-   Center the app.
-   Do not stretch deck cards excessively.
-   Use a maximum content width around 480--560px.

The app should feel like a mobile game even when opened on desktop.

------------------------------------------------------------------------

# 32. Safe Areas

Because this is a PWA, respect:

``` css
padding-top: env(safe-area-inset-top);
padding-bottom: env(safe-area-inset-bottom);
padding-left: env(safe-area-inset-left);
padding-right: env(safe-area-inset-right);
```

Especially for:

-   Gameplay
-   Bottom CTAs
-   Drawers
-   Results
-   Full-screen layouts

------------------------------------------------------------------------

# 33. Motion

Motion should make the game feel alive but never slow down interaction.

Use:

-   Deck card press scale.
-   Drawer slide.
-   Page transitions.
-   Card swipe/flip.
-   Correct success animation.
-   Skip animation.
-   Timer urgency.

Avoid excessive spring effects on every element.

Recommended transition duration:

``` text
micro:      120–180ms
normal:     200–280ms
drawer:     300–400ms
```

Respect:

``` css
@media (prefers-reduced-motion: reduce)
```

------------------------------------------------------------------------

# 34. Game Feedback

Correct:

``` text
✓
CORRECT
+1
```

Use success green.

Skip:

``` text
×
SKIPPED
```

Use destructive red.

Do not use brand amber for success/failure semantics.

------------------------------------------------------------------------

# 35. Accessibility

All controls must be keyboard and screen-reader accessible even though
the primary target is mobile.

Requirements:

-   Visible focus states.
-   `aria-label` for icon-only buttons.
-   Proper radio group labeling.
-   Proper drawer title/description.
-   Minimum 44px interactive targets.
-   Do not rely only on color.
-   Respect reduced motion.
-   Respect device text scaling where practical.

For game actions, provide accessible labels:

``` text
"Mark card as correct"
"Skip card"
"Start turn"
"Pass phone to next player"
```

------------------------------------------------------------------------

# 36. State Model

Keep setup state separate from active game state.

``` ts
type GameSetup = {
  deckIds: string[]
  mode: "hold-and-guess" | "pass-and-play"
  durationSeconds: number
}

type GameSession = {
  id: string
  setup: GameSetup
  queue: GameCard[]
  currentIndex: number
  currentPlayerId?: string
  players?: Player[]
  status:
    | "ready"
    | "playing"
    | "handoff"
    | "finished"
}
```

Do not let React component-local state become the source of truth for
the complete game.

------------------------------------------------------------------------

# 37. Data Architecture

Keep external data separate from game state.

``` text
TMDB
  ↓
TMDB service
  ↓
Normalized movie/person records
  ↓
Deck builder
  ↓
GameCard[]
  ↓
GameSession
  ↓
UI
```

The game engine should not know TMDB response formats.

------------------------------------------------------------------------

# 38. PWA Requirements

The application should be installable and usable as a mobile app.

Requirements:

-   Web manifest.
-   App icons.
-   Standalone display.
-   Theme color.
-   Offline app shell.
-   Cached UI assets.
-   Cached recent deck metadata.
-   Game queue available after game starts.

Do not make an active game depend on network availability.

------------------------------------------------------------------------

# 39. Implementation Rules

1.  Use TypeScript.
2.  Use shadcn/ui with the Base UI component implementation.
3.  Use `cn()` for conditional class composition.
4.  Keep semantic design tokens in CSS variables.
5.  Do not hard-code repeated colors in JSX.
6.  Do not create a custom primitive when a shadcn/Base UI primitive
    already exists.
7.  Product-specific visuals may be custom compositions.
8.  Keep game logic independent from UI.
9.  Keep TMDB integration independent from game logic.
10. Prefer composition over deeply nested conditional components.
11. Avoid unnecessary global state.
12. Use local state for transient UI such as drawers.
13. Persist only meaningful preferences/session data.
14. Do not make the Home screen depend on live TMDB requests for every
    render.
15. Preload the game card queue before gameplay begins.

------------------------------------------------------------------------

# 40. Critical UX Rules

### Rule 1 --- The card is the star

During gameplay, nothing should compete with the answer card.

### Rule 2 --- No navigation during gameplay

Once the game starts, remove normal app navigation.

### Rule 3 --- Pass & Play must protect the next answer

Never reveal the next card before the next player is ready.

### Rule 4 --- Skip is a first-class action

Users should never feel trapped with a bad card.

### Rule 5 --- Setup should be short

The ideal path is:

``` text
Home
→ Deck
→ Game Mode
→ Start
```

### Rule 6 --- Dark does not mean flat

Use several dark surface levels:

``` text
background
surface
elevated
interactive
```

### Rule 7 --- Accent is scarce

Amber should communicate:

-   selection
-   primary action
-   brand
-   progress

It should not color every card or every icon.

------------------------------------------------------------------------

# 41. Final Visual Target

The resulting app should preserve the **friendly, playful, illustrated
party-game character** of the reference screens while changing the
visual identity to:

``` text
OLD
Bright blue
Light surfaces
White CTA
Pastel cards

NEW
Near-black background
Dark layered surfaces
Amber brand accent
White typography
High-contrast game states
Colorful deck artwork
```

The visual hierarchy should be:

``` text
                    BRAND
                      ↓
                 DECK ARTWORK
                      ↓
                  GAME MODE
                      ↓
                   PRIMARY
                     CTA
```

not:

``` text
Everything is equally colorful.
```

------------------------------------------------------------------------

# 42. MVP Screen Inventory

Implement these screens first:

``` text
01  Home
02  Menu
03  How To Play Drawer
04  Deck Details / Game Setup
05  Settings Drawer
06  Subscription
07  Game Ready
08  Gameplay
09  Pass & Play Handoff
10  Results
11  Replays
```

The **Pass & Play Handoff** screen only appears for Pass & Play.

------------------------------------------------------------------------

# 43. MVP User Flows

## First-time user

``` text
Open PWA
 ↓
Home
 ↓
Tap How to Play
 ↓
How-to-play Drawer
 ↓
Close
 ↓
Choose Telugu Movies
 ↓
Deck Details
 ↓
Choose Hold & Guess / Pass & Play
 ↓
Start
 ↓
Game
```

## Returning user

``` text
Open PWA
 ↓
Home
 ↓
Choose deck
 ↓
Select mode
 ↓
Start
 ↓
Game
```

## Pass & Play

``` text
Deck
 ↓
Pass & Play
 ↓
Start
 ↓
Player 1 Ready
 ↓
Card
 ↓
Correct / Skip
 ↓
Handoff
 ↓
Player 2 Ready
 ↓
Card
 ↓
Correct / Skip
 ↓
Handoff
 ↓
...
 ↓
Results
```

## Hold & Guess

``` text
Deck
 ↓
Hold & Guess
 ↓
Start
 ↓
Ready
 ↓
Card
 ↓
Correct / Skip
 ↓
Next Card
 ↓
...
 ↓
Timer Ends
 ↓
Results
```

## Premium deck

``` text
Home
 ↓
Premium deck
 ↓
Deck Details
 ↓
Subscribe
 ↓
Subscription
 ↓
Purchase / Restore
 ↓
Deck Details
 ↓
Start
```

------------------------------------------------------------------------

# 44. Definition of Done

The UI is complete when:

-   Home visually reads as a party-game deck library.
-   Deck artwork dominates the deck grid.
-   Category filters are horizontally scrollable.
-   Menu is lightweight and does not become a full navigation page.
-   How-to-play is implemented as a bottom Drawer.
-   Settings is implemented as a Drawer.
-   Game mode is a RadioGroup immediately before Start.
-   Hold & Guess and Pass & Play have clearly different turn behavior.
-   Pass & Play rotates the guesser after every card.
-   Pass & Play never reveals the next card before handoff.
-   Gameplay is full-screen and distraction-free.
-   Tilt controls work where supported.
-   Touch controls remain available.
-   Results clearly distinguish correct and skipped cards.
-   Dark visual hierarchy is consistent.
-   Amber is used as the primary brand accent rather than replacing
    every blue with amber.
-   Components are built from shadcn/Base UI primitives where
    applicable.
-   Custom components are reserved for product-specific visual patterns.
-   The UI works at 320--430px widths and remains centered on larger
    screens.
-   Safe-area insets are handled correctly.
-   Reduced-motion preferences are respected.
