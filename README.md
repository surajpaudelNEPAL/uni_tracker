# UniTracker React

Modern Chrome extension for tracking university applications, built with React + TypeScript + Vite.

## Setup

```bash
# Install dependencies
npm install

# Development
npm run dev

# Build for production
npm run build

# Type check
npm run type-check
```

## Loading the Extension

1. Build the project: `npm run build`
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode"
4. Click "Load unpacked"
5. Select the `dist` folder

## Tech Stack

- **React 18** - UI library
- **TypeScript 5** - Type safety
- **Vite 5** - Build tool
- **Tailwind CSS** - Styling
- **React Quill** - Rich text editor
- **React Icons** - Icon library

## Project Structure

```
src/
├── components/       # React components
├── hooks/           # Custom hooks
├── services/        # Business logic
├── types/           # TypeScript types
├── utils/           # Utility functions
├── App.tsx          # Main component
└── main.tsx         # Entry point
```

## Features

✅ Add, edit, and delete university applications
✅ Rich text notes with Quill editor
✅ Deadline tracking with visual indicators
✅ Priority flagging
✅ Quick links (Course, Apply, Funds, Criteria)
✅ Custom data fields
✅ Chrome storage integration
✅ Responsive design
✅ Type-safe with TypeScript
