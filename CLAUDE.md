# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Open Lovable is an AI-powered React application builder that uses Next.js 15 with App Router, TypeScript, and E2B sandboxes for isolated code execution. It allows users to chat with AI to create React applications instantly.

## Essential Commands

### Development
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Lint code
npm run lint

# Run tests
npm run test:all        # All tests
npm run test:integration # Integration tests only
npm run test:api        # API tests only
npm run test:code       # Code execution tests only
```

## Architecture Overview

### API Endpoints Structure
All API endpoints are in `/app/api/` and handle:
- **Sandbox Management**: `/create`, `/status`, `/stop`, `/restart`, `/reset`, `/list`
- **Code Operations**: `/generate-code`, `/apply-code`, `/detect-packages`, `/install-packages`
- **File Operations**: `/files`, `/read-file`, `/search-files`
- **Monitoring**: `/check-vite-error`, `/check-vite-output`

### Key Architectural Decisions

1. **Sandbox Execution Model**: Uses E2B sandboxes with 15-minute timeout, Vite dev server on port 5173
2. **AI Provider Strategy**: Multi-provider support with unified interface, defaults to Kimi K2 Instruct
3. **Streaming Architecture**: All AI responses use streaming for real-time updates
4. **Package Management**: XML-based package detection from AI responses with automatic npm installation
5. **Error Recovery**: Comprehensive error detection for Vite, HMR issues with automatic recovery

### State Management Pattern
- Global sandbox state managed in main page component
- Conversation context maintained across interactions
- File manifest tracking for all sandbox files

### Component Organization
- `/components/ui/`: Reusable UI primitives (shadcn/ui pattern)
- `/components/`: Application-specific components (SandboxPreview, CodeApplicationProgress)
- `/lib/`: Utility functions and AI-related helpers
- `/types/`: TypeScript type definitions
- `/config/`: Centralized configuration

### Critical Files to Understand
- `/app/page.tsx`: Main application logic and state management
- `/config/app.config.ts`: All configuration constants and settings
- `/app/api/apply-code/route.ts`: Core code application logic
- `/lib/edit-intent-analyzer.ts`: AI intent analysis for code edits

## Important Constraints

1. **File Size Limits**: Maximum 1MB per file for reading
2. **Sandbox Timeout**: 15 minutes per sandbox session
3. **Package Installation**: Uses `--legacy-peer-deps` for compatibility
4. **Excluded Files**: node_modules, dist, build, coverage, .git, lock files
5. **Text File Extensions**: Specific list in config for file type detection

## Testing Approach

Tests are located in `/test/` directory with separate package.json. Always run `npm run test:all` after significant changes to ensure:
- E2B sandbox operations work correctly
- API endpoints respond properly
- Code generation and application functions work
- Package detection and installation succeeds

## Environment Variables Required

```bash
E2B_API_KEY=          # Required for sandbox functionality
FIRECRAWL_API_KEY=    # Required for web scraping

# At least one AI provider key:
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
GEMINI_API_KEY=
GROQ_API_KEY=
```

## Common Development Patterns

### Adding New API Endpoints
1. Create route in `/app/api/[endpoint-name]/route.ts`
2. Follow existing error handling patterns with try-catch
3. Return NextResponse with appropriate status codes
4. Add corresponding types in `/types/` if needed

### Modifying AI Behavior
1. Check `/config/app.config.ts` for model settings
2. Update system prompts in relevant API routes
3. Test with different AI providers for consistency

### Working with Sandboxes
1. Always check sandbox status before operations
2. Handle sandbox lifecycle (create, restart, stop)
3. Monitor Vite output for errors
4. Implement proper cleanup on errors

### UI Component Updates
1. Follow existing shadcn/ui patterns in `/components/ui/`
2. Use Tailwind CSS classes consistently
3. Maintain dark mode support
4. Keep animations smooth with Framer Motion where appropriate