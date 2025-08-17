# MedTrack Hub Frontend

> Modern medical education platform frontend built with Next.js 14, TypeScript, and Tailwind CSS.

[![Next.js](https://img.shields.io/badge/Next.js-14+-black.svg)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue.svg)](https://typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3+-cyan.svg)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn/ui-Latest-purple.svg)](https://ui.shadcn.com/)

## Quick Start

First, install dependencies:

```bash
pnpm install
```

Then, run the development server:

```bash
pnpm dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

## Features

### 🎨 Modern UI/UX
- **App Router**: Next.js 14 App Router architecture
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **UI Components**: Custom components built with shadcn/ui
- **Dark Mode**: System-aware dark mode support
- **Animations**: Smooth transitions with Framer Motion

### 🔐 Authentication
- **JWT Authentication**: Secure token-based auth
- **Two-Factor Auth**: TOTP-based 2FA support
- **Protected Routes**: Role-based access control
- **Session Management**: Secure session handling

### 📚 Learning Features
- **Course Dashboard**: Interactive course management
- **Progress Tracking**: Visual progress indicators
- **Interactive Quizzes**: Real-time quiz interface
- **Study Materials**: PDF and video content support
- **Clinical Cases**: Interactive case studies

### 🤖 AI Integration
- **AI Tutor**: Claude-powered learning assistant
- **Smart Search**: AI-enhanced content search
- **Study Recommendations**: Personalized suggestions
- **Performance Analytics**: AI-driven insights

## Project Structure

```
frontend/
├── src/
│   ├── app/              # App Router pages
│   ├── components/       # Reusable UI components
│   ├── lib/             # Utilities and configurations
│   ├── hooks/           # Custom React hooks
│   ├── store/           # State management
│   └── types/           # TypeScript definitions
├── public/              # Static assets
└── styles/             # Global styles
```

## Development

```bash
# Run with hot reload
pnpm dev

# Run type checking
pnpm type-check

# Run tests
pnpm test

# Build for production
pnpm build
```

## Environment Variables

Create a `.env.local` file:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3002
NEXT_PUBLIC_ANALYTICS_URL=http://localhost:5000
NEXT_PUBLIC_CLAUDE_API_KEY=your_claude_api_key
```

## Learn More

- [Project Documentation](../docs/)
- [API Documentation](../docs/api/)
- [Contributing Guide](../docs/CONTRIBUTING.md)
