# Lyricove

A modern lyrics experience for discovering, viewing, and saving song lyrics.

## Overview

Lyricove is designed to make searching for and reading lyrics simple, fast, and enjoyable. It provides a clean interface for music fans to find the words to their favorite songs and keep track of tracks they love.

Visit the live website at [lyricove.app](https://lyricove.app).

## Features

- Search for songs and artists
- View formatted lyrics in a distraction-free layout
- Save favorite lyrics for quick access
- Responsive design for desktop and mobile devices
- Fast, intuitive navigation

## Getting Started

### Prerequisites

- Node.js 18 or later
- A package manager such as npm, pnpm, or Yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd Lyricove

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open the local URL printed in your terminal to view the app.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run the linter |

## Project Structure

```text
.
├── src/
│   ├── components/   # Reusable UI components
│   ├── pages/        # Application pages and routes
│   ├── assets/       # Images, fonts, and other bundled assets
│   ├── styles/       # Global and component styles
│   ├── hooks/        # Reusable React hooks
│   ├── utils/        # Shared helper functions
│   └── services/     # API and external service integrations
├── public/           # Publicly accessible static assets
├── tests/            # Test suites and fixtures
├── package.json      # Dependencies and npm scripts
├── vite.config.*     # Vite configuration
├── tsconfig.json     # TypeScript configuration
├── eslint.config.*   # ESLint configuration
├── .gitignore        # Git exclusions
└── README.md         # Project documentation
```

Live project: [lyricove.app](https://lyricove.app)

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push the branch: `git push origin feature/your-feature-name`
5. Open a pull request.

Please keep changes focused and follow the project's existing code style.

## License

License information has not yet been specified. Add a `LICENSE` file to define the terms for using, modifying, and distributing this project.
