# elegiacal & rotten

A poetry and short stories blog built with Next.js 16, featuring a dark aesthetic design for creative expression through words.

## Tech Stack

- **Framework**: Next.js 16.1.1 with App Router
- **Language**: TypeScript 5.7 (strict mode)
- **Styling**: Tailwind CSS 4.1
- **UI Components**: shadcn/ui with Radix UI primitives
- **Animations**: Framer Motion
- **Runtime**: Node.js 22+

## Features

- Static site generation for optimal performance
- SEO optimized with sitemap, robots.txt, and OpenGraph metadata
- Dark mode support with system preference detection
- Accessible design with skip links and ARIA labels
- Contact form with email notifications
- Responsive design for all devices

## Getting Started

### Prerequisites

- Node.js 22.0.0 or higher
- npm 10+

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

### Production Build

```bash
npm run build
npm start
```

## Scripts

| Script                 | Description                  |
| ---------------------- | ---------------------------- |
| `npm run dev`          | Start development server     |
| `npm run build`        | Create production build      |
| `npm start`            | Start production server      |
| `npm run lint`         | Run ESLint                   |
| `npm run lint:fix`     | Fix ESLint errors            |
| `npm run format`       | Format code with Prettier    |
| `npm run format:check` | Check code formatting        |
| `npm run typecheck`    | Run TypeScript type checking |

## Adding Content

Content is managed through TypeScript files in `src/data/`:

### Adding a Poem

Edit `src/data/poems.ts`:

```typescript
import { createContent } from './content-utils';

const poemsInput = [
  // Add your poem here
  {
    type: 'poem' as const,
    title: 'Your Poem Title',
    description: 'A brief description',
    content: `Your poem content here...`,
    publishedAt: '2024-01-15',
    coverImageUrl: '/images/your-cover.jpg',
  },
  // ... existing poems
];
```

### Adding a Short Story

Edit `src/data/stories.ts`:

```typescript
import { createContent } from './content-utils';

const storiesInput = [
  // Add your story here
  {
    type: 'story' as const,
    title: 'Your Story Title',
    description: 'A brief description',
    content: `Your story content here...`,
    publishedAt: '2024-01-15',
    coverImageUrl: '/images/your-cover.jpg',
  },
  // ... existing stories
];
```

The `createContent` utility automatically generates IDs and calculates read times.

## Project Structure

```
src/
├── app/                 # Next.js App Router pages
│   ├── api/            # API routes (email)
│   ├── about/          # About page
│   ├── poems/          # Poems listing page
│   ├── post/[id]/      # Individual post pages
│   ├── quote/          # Quote page
│   ├── short-stories/  # Stories listing page
│   └── support/        # Contact page
├── components/         # React components
│   └── ui/            # shadcn/ui components
├── config/            # Site configuration
├── data/              # Content (poems, stories)
├── lib/               # Utility functions
└── types/             # TypeScript type definitions
```

## Deployment

The site is configured for deployment on Netlify. Simply connect your repository and deploy.

For other platforms, ensure Node.js 22+ is available and run:

```bash
npm run build
```

## License

Private project. All rights reserved.
