# Guitar Practice Assistant — Project Reference

> **Purpose:** This document is the single source of truth for the Guitar Practice Assistant app.
> Use it with Claude Code to maintain consistency across all development sessions.

---

## Project Overview

A locally-hosted Django web application for personal guitar practice assistance.
Runs on PC via `localhost`. Uses Claude AI API features when online; degrades gracefully when offline.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Backend | Python / Django |
| Database | SQLite (file-based) |
| Frontend | HTML, CSS, JavaScript |
| Fretboard Display | Interactive SVG / Canvas |
| AI Integration | Anthropic Claude API (online mode only) |
| Version Control | Git / GitHub |

---

## Application Modes

- **Online mode** — Full AI features via Claude API (practice assistant chat, chord suggestions, etc.)
- **Offline mode** — All visual/interactive tools work without internet; AI features hidden or disabled with clear UI indicator

---

## Feature List

### 1. Fretboard Visualizer
- Interactive SVG/canvas fretboard display
- Support for multiple tunings:
  - Standard (EADGBE)
  - Drop D (DADGBE)
  - Open G (DGDGBD)
  - User-configurable tunings (future phase)
- Highlight notes/positions dynamically based on selected feature (chords, scales, etc.)

### 2. Chord Inversions
- Select any chord (e.g. Cmaj, Amin, G7)
- Display **all voicings and inversions** across the full fretboard
- Show fingering positions, root notes, and inversion type (root, 1st, 2nd, 3rd)
- Filter by position/area of the neck (e.g. open position, 5th fret area, etc.)

### 3. Circle of Fifths
- Interactive circle of fifths diagram
- Click a key to see:
  - Related major/minor chords
  - Common chord progressions for that key
  - Relative major/minor relationships
  - Modal relationships (future phase)
- Visual chord progression advice (e.g. I–IV–V, ii–V–I)

### 4. Scale Visualizer
- Display scales on the fretboard:
  - Pentatonic major/minor
  - Major / Natural minor
  - All 7 modes (Ionian, Dorian, Phrygian, etc.)
- Highlight root notes distinctly
- Show scale pattern across full neck or in a position box

### 5. Chord Progressions
- Suggest common chord progressions based on selected key and style
- Styles to support:
  - Rock / Pop
  - Blues
  - Jazz (future phase)
- Show progressions using Roman numeral notation (I, IV, V, etc.) and actual chord names
- Clickable chords that trigger fretboard display

### 6. Note Trainer Game
- Interactive game to drill knowledge of all notes on the fretboard
- Game modes:
  - **Find the note** — highlight a fret, user names the note
  - **Find the fret** — show a note name, user clicks the correct fret position(s)
- Score tracking per session
- Configurable: specific strings, fret range, include/exclude sharps/flats
- Progress saved to SQLite database

### 7. Practice Session Assistant (AI Chat)
- Chat interface powered by Claude API
- Context-aware to the current tool/feature being used
- Example capabilities:
  - "What chords work well with this progression?"
  - "Explain this mode to me"
  - "Give me a practice exercise for this scale"
- **Online only** — chat input disabled with message when offline
- Conversation history stored per session in SQLite

---

## Database — SQLite Schema (Planned)

```
user_settings         — tuning preference, theme, default key, etc.
practice_sessions     — date, duration, features used
note_trainer_scores   — date, mode, score, fret range
chat_history          — session_id, timestamp, role, message
```

---

## Project Structure (Target)

```
guitar_assistant/
├── manage.py
├── db.sqlite3
├── guitar_assistant/          # Django project settings
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py
├── core/                      # Main app
│   ├── models.py
│   ├── views.py
│   ├── urls.py
│   └── templates/
│       └── core/
│           ├── base.html
│           ├── fretboard.html
│           ├── circle_of_fifths.html
│           ├── scale_visualizer.html
│           ├── chord_inversions.html
│           ├── progressions.html
│           ├── note_trainer.html
│           └── chat.html
├── static/
│   ├── css/
│   ├── js/
│   │   ├── fretboard.js       # SVG fretboard rendering engine
│   │   ├── music_theory.js    # Chord/scale/note logic
│   │   └── circle.js          # Circle of fifths rendering
│   └── img/
└── requirements.txt
```

---

## Music Theory Logic (Core Rules)

These rules must be consistent across all features:

- **12 notes:** C, C#/Db, D, D#/Eb, E, F, F#/Gb, G, G#/Ab, A, A#/Bb, B
- **Standard tuning string order (low to high):** E2, A2, D3, G3, B3, E4
- **Chord inversions:** Root position, 1st inversion (3rd in bass), 2nd inversion (5th in bass)
- **Fretboard:** 6 strings, display frets 0–22 (full neck), highlight nut at fret 0
- **Fret markers at:** 3, 5, 7, 9, 12 (double), 15, 17, 19, 21

---

## UI/UX Notes

- Mobile-responsive but **PC-first** layout
- Dark theme preferred (consistent with existing Django golf app style)
- Teal accent colour for highlights/active elements
- SVG fretboard should be horizontally scrollable on smaller screens
- Navigation: sidebar or top nav linking all tools
- Clear online/offline status indicator in header

---

## Claude API Integration

```python
# Example API call pattern (views.py)
import anthropic

client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

def get_ai_response(user_message, context=""):
    message = client.messages.create(
        model="claude-opus-4-5",
        max_tokens=1024,
        system=f"You are a guitar practice assistant. {context}",
        messages=[{"role": "user", "content": user_message}]
    )
    return message.content[0].text
```

- API key stored in `.env` file, loaded via `python-decouple` or `django-environ`
- **Never commit API key to Git** — add `.env` to `.gitignore`
- Wrap all API calls in `try/except` — catch `anthropic.APIConnectionError` for offline fallback

---

## Development Phases

### Phase 1 — Proof of Concept (Current)
- [ ] Django project setup
- [ ] SVG fretboard component (standard tuning)
- [ ] Chord inversions display
- [ ] Basic chord selector UI

### Phase 2 — Core Features
- [ ] Circle of fifths (interactive)
- [ ] Scale visualizer
- [ ] Chord progressions
- [ ] Multiple tuning support

### Phase 3 — Games & AI
- [ ] Note trainer game
- [ ] SQLite models + session tracking
- [ ] Claude API chat integration
- [ ] Online/offline detection

### Phase 4 — Polish
- [ ] User settings persistence
- [ ] Practice session history
- [ ] Performance/speed optimisation
- [ ] Capo position calculator (optional)

---

## Key Libraries / Dependencies

```
django
anthropic
python-decouple       # for .env API key management
```

---

## Notes for Claude Code Sessions

- Always check this file at the start of a session for context
- The fretboard SVG logic lives in `static/js/fretboard.js` — treat it as a standalone engine
- Music theory calculations should be in `static/js/music_theory.js` (JS) or a Django utility module — keep them DRY
- The AI chat context should include which tool/page the user is currently on
- Prefer class-based views (CBVs) for consistency with Django conventions
- Run locally with: `python manage.py runserver`
