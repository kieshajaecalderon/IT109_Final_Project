# Canteen Hub – Frontend

**IT 109 – Final Project**

Canteen Hub is a campus canteen ordering and management platform that connects customers with campus canteens.

This branch contains the Next.js frontend application. The Laravel backend is maintained separately in the `backend` and `develop` branches.

## Technology Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- Node.js and npm

## Features

- User registration and login interface
- Google OAuth sign-in integration
- Customer dashboard
- Canteen browsing and menu viewing
- Shopping cart
- Checkout interface
- Order management
- Vendor dashboard and menu management
- Runner dashboard and delivery management
- Admin dashboard and management pages

## Requirements

- Node.js
- npm
- Git
- Laravel backend running locally for API integration

## Installation

Clone the repository:

```bash
git clone https://github.com/kieshajaecalderon/IT109_Final_Project.git
```

Navigate to the frontend directory:

```bash
cd IT109_Final_Project/frontend
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file inside `frontend/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Running the Development Server

```bash
npm run dev
```

Open http://localhost:3000.

## Production Build

```bash
npm run build
```

## Project Structure

```text
frontend/
├── app/
├── components/
├── lib/
├── public/
├── package.json
├── package-lock.json
└── next.config.ts
```

## Backend Integration

The frontend communicates with the Laravel REST API.

Default backend URL: `http://localhost:8000`

API base URL: `http://localhost:8000/api/v1`

Google sign-in redirects users to the backend OAuth endpoint.

## Git Branches

| Branch | Purpose |
|---|---|
| `main` | Stable project version |
| `develop` | Main integration branch |
| `backend` | Laravel backend development |
| `feature/frontend` | Next.js frontend development |

## Academic Information

**Course:** IT 109  
**Project:** Canteen Hub – Final Project

Developed for academic purposes.
