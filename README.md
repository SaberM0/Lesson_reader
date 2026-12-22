# Boston English Center — Interactive Digital Lesson Reader

A production-quality, responsive interactive digital lesson reader built with **React**, **TypeScript**, and **Vite**, inspired by [Boston English Center's lesson reader](https://bostonenglishcenter.com/free-english-materials/meet-and-greet) and implementing all 17 slides of **A2 Advanced — Unit 4: Common Complaints, Lesson 2: Restaurant Complaints**.

---

<img width="1917" height="912" alt="Capture d&#39;écran 2026-12-22 103827" src="https://github.com/user-attachments/assets/bcecdaf5-3d22-4a49-bb8f-b91697edc58b" />

<img width="1917" height="906" alt="Capture d&#39;écran 2026-12-22 103841" src="https://github.com/user-attachments/assets/8a2156b2-e8b1-4b35-9016-a12fbe61019c" />


## Features

- **17-Slide Complete Lesson**: Faithful reproduction of every slide in the official presentation, preserving sequence, educational wording, dialogues, vocabulary, and exercises.
- **Boston English Center Reader Shell**: Full-viewport (`100dvh`) application layout with top navigation bar, zero-padded slide counter (`01 / 17`), progress bar, and a 17-item slide index sidebar (collapsible off-canvas drawer on tablet and mobile).
- **Keyboard & Fullscreen Support**:
  - `ArrowRight` / `ArrowLeft` for slide navigation (automatically disabled when typing in inputs or textareas).
  - Native Fullscreen API toggle with `Esc` to exit.
- **Interactive Learning Activities**:
  - **Matching Activities** (Slides 3 & 8): Click/tap pairing with validation, answer reveal, and reset.
  - **Mixed Comprehension Quiz** (Slide 7): Multiple-choice, case-insensitive fill-in-the-blank, and True/False sections.
  - **Listening & Comprehension** (Slide 10): Browser Web Speech API (TTS) playback with honest fallback notice (since no pre-recorded audio files were supplied), toggleable dialogue script, and 5 comprehension questions.
  - **Role-Play Dialogues & Pronunciation** (Slides 5, 6, 9, 11): Speaker-colored transcripts, role-play line hiding (`Play Customer` / `Play Waiter`), and word-level TTS pronunciation.
  - **Language Reference Chart** (Slide 12): 3-column restaurant apologies infographic (*Apologizing*, *Accepting an Apology*, *Refusing an Apology*).
  - **Sentence Unjumble** (Slide 13): Interactive word-bank reordering for 7 complaint sentences.
  - **Category Sorting** (Slides 14 & 15): Group-sort exercises for complaint functions (4 groups) and restaurant situations (7 situations).
  - **Guided Email Writing** (Slide 16): Live 40–60 word counter, clickable expression chips, 4-point checklist, and auto-saved draft.
  - **Lesson Reflection & Summary** (Slide 17): Takeaway input and completion metrics.
- **Local Progress Persistence**: Current slide, visited slides, completed activities, writing draft, and reflection are persisted in `localStorage`.
- **Responsive & Accessible**: Adapted layouts for desktop (`1440px`), tablet (`1024px`, `768px`), and mobile (`390px`, `320px`) with semantic HTML, ARIA attributes, keyboard navigation, and `prefers-reduced-motion` support.

---

## Tech Stack

- **React 19** + **TypeScript**
- **Vite**
- **Lucide React** for interface icons
- **Modular CSS** with CSS Custom Properties (`variables.css`, `globals.css`)

---

## Getting Started

```bash
npm install
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

### Type Checking

```bash
npx tsc --noEmit
```
