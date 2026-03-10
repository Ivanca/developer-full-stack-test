# Rick and Morty Character Browser

A full-stack web application for browsing, filtering, and managing characters from the Rick and Morty universe.

**Stack:** React 18 + TypeScript + Apollo Client + TailwindCSS / Express + GraphQL + Sequelize (PostgreSQL) + Redis

---

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Prerequisites](#prerequisites)
3. [Getting Started](#getting-started)
4. [Running the Application](#running-the-application)
5. [Database Setup](#database-setup)
6. [API Reference](#api-reference)
7. [GraphQL Queries and Mutations](#graphql-queries-and-mutations)
8. [ERD Diagram](#erd-diagram)
9. [Environment Variables](#environment-variables)
10. [Running Tests](#running-tests)
11. [Project Structure](#project-structure)

---

## Architecture Overview

```
rickandmortyapi/
├── client/          # React 18 + TypeScript frontend (Vite)
├── server/          # Express + GraphQL + Sequelize backend
└── docker-compose.yml
```

The frontend communicates exclusively through GraphQL (`/graphql`). The backend caches query results in Redis and persists data in PostgreSQL. A cron job runs every 12 hours to sync new characters from the public Rick and Morty API.

---

## Prerequisites

- Node.js >= 18
- Docker and Docker Compose (for PostgreSQL and Redis)
- npm >= 9

---

## Getting Started

Clone the repository and install dependencies for both apps:

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

Copy env files:

```bash
cp server/.env.example server/.env
```

---

## Running the Application

### 1. Start the database and Redis

```bash
docker-compose up -d
```

### 2. Run migrations and seed data

```bash
cd server
npm run db:migrate
npm run db:seed
```

### 3. Start the backend server

```bash
cd server
npm run dev
```

The GraphQL API will be available at: `http://localhost:4000/graphql`

### 4. Start the frontend

In a new terminal:

```bash
cd client
npm run dev
```

The React app will be available at: `http://localhost:3000`

---

## Database Setup

Migrations are managed with Sequelize CLI.

| Command | Description |
|---|---|
| `npm run db:migrate` | Run all pending migrations |
| `npm run db:migrate:undo` | Undo the last migration |
| `npm run db:seed` | Insert the initial 15 characters |
| `npm run db:seed:undo` | Remove seeded data |

---

## API Reference

The backend exposes a single GraphQL endpoint:

```
POST http://localhost:4000/graphql
```

You can also open the GraphQL Playground in your browser at the same URL.

---

## GraphQL Queries and Mutations

### Queries

#### `characters` - List characters with filtering and pagination

```graphql
query {
  characters(
    filter: { name: "Rick", status: "Alive", species: "Human", gender: "Male" }
    page: 1
    pageSize: 20
    sortBy: "name"
    sortOrder: "ASC"
  ) {
    characters {
      id
      name
      status
      species
      image
    }
    total
    page
    pages
  }
}
```

#### `character` - Get a single character by ID

```graphql
query {
  character(id: "1") {
    id
    name
    status
    species
    gender
    origin
    location
    image
    comments {
      id
      author
      content
      createdAt
    }
  }
}
```

#### `favorites` - Get favorite characters for a session

```graphql
query {
  favorites(sessionId: "your-session-id") {
    id
    name
    image
  }
}
```

#### `comments` - Get comments for a character

```graphql
query {
  comments(characterId: "1") {
    id
    author
    content
    createdAt
  }
}
```

### Mutations

#### `addFavorite` / `removeFavorite`

```graphql
mutation {
  addFavorite(characterId: "1", sessionId: "your-session-id") {
    id
    name
  }
}
```

#### `addComment`

```graphql
mutation {
  addComment(characterId: "1", author: "Ivan", content: "Great character!") {
    id
    author
    content
    createdAt
  }
}
```

#### `softDeleteCharacter` / `restoreCharacter`

```graphql
mutation {
  softDeleteCharacter(id: "1") {
    id
    isDeleted
  }
}
```

---

## ERD Diagram

```
+------------------+       +------------------+       +------------------+
|   Characters     |       |    Favorites     |       |    Comments      |
+------------------+       +------------------+       +------------------+
| id (PK)          |<------| characterId (FK) |       | id (PK)          |
| externalId       |       | sessionId        |<------| characterId (FK) |
| name             |       | id (PK)          |       | author           |
| status           |       | createdAt        |       | content          |
| species          |       | updatedAt        |       | createdAt        |
| type             |       +------------------+       | updatedAt        |
| gender           |                                  +------------------+
| origin           |
| location         |
| image            |
| url              |
| isDeleted        |
| createdAt        |
| updatedAt        |
+------------------+
```

**Relationships:**
- One `Character` can have many `Favorites` (one per sessionId)
- One `Character` can have many `Comments`
- `Favorites` and `Comments` cascade-delete when a Character is hard-deleted

---

## Environment Variables

### Server (`server/.env`)

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4000` | Express server port |
| `CLIENT_URL` | `http://localhost:3000` | CORS allowed origin |
| `DB_HOST` | `localhost` | PostgreSQL host |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_NAME` | `rickandmortydb` | Database name |
| `DB_USER` | `rickmorty` | Database user |
| `DB_PASSWORD` | `rickmorty123` | Database password |
| `REDIS_HOST` | `localhost` | Redis host |
| `REDIS_PORT` | `6379` | Redis port |
| `REDIS_PASSWORD` | *(empty)* | Redis password (optional) |

---

## Running Tests

### Backend

```bash
cd server
npm test
```

Tests are located in `server/src/__tests__/`.

### Frontend

```bash
cd client
npm test
```

Tests are located in `client/src/__tests__/`.

Run with coverage:

```bash
npm run test:coverage
```

---

## Project Structure

```
server/
  src/
    config/         Database + Redis connections
    decorators/     @timingDecorator for query timing
    graphql/        Schema definitions and resolvers
    jobs/           Cron job for character sync (every 12h)
    middleware/     Request logger
    migrations/     Sequelize migrations (Characters, Favorites, Comments)
    models/         Sequelize TypeScript models
    seeders/        Initial 15 characters
    services/       CharacterService (business logic + caching)
    __tests__/      Jest unit tests

client/
  src/
    apollo/         Apollo Client setup
    components/     CharacterCard, SearchFilters, SortControls, Navbar, CommentSection
    graphql/        GQL operation strings
    hooks/          useSessionId
    pages/          CharacterListPage, CharacterDetailPage, FavoritesPage
    types/          Shared TypeScript interfaces
    __tests__/      Vitest unit tests
```

---

## Features

- Browse all characters with responsive grid layout
- Filter by name, status, species, and gender
- Sort characters A-Z or Z-A
- Click any card to view full character details
- Mark characters as favorites (persisted per browser session)
- Add comments to any character
- Soft-delete and restore characters
- Server-side Redis caching with 1-hour TTL
- Cron job to sync characters from the public API every 12 hours
- Method decorator that logs execution time of DB queries
- Request logger middleware on every HTTP request
