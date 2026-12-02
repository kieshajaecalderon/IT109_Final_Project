# Canteen Hub API

**IT 109 – Final Project**

A RESTful backend API for Canteen Hub, a canteen ordering and management system designed to connect customers with campus canteens.

## Project Overview

Canteen Hub allows users to browse canteens, explore available menu items, manage shopping carts, and prepare orders through a centralized platform.

This repository contains the backend implementation, built with Laravel. It provides API endpoints for authentication, user profiles, addresses, canteens, menu items, and shopping cart management.

## Technology Stack

| Technology | Purpose |
|---|---|
| PHP | Backend programming language |
| Laravel | Backend framework |
| MySQL | Relational database |
| Laravel Sanctum | API token authentication |
| Laravel Socialite | Google OAuth integration |
| Google OAuth 2.0 | User authentication |
| REST API | Frontend-backend communication |

## Implemented Features

### 1. Authentication
- Google OAuth 2.0 authentication
- Laravel Sanctum personal access tokens
- Authentication code exchange
- Protected API routes
- Authenticated user information

### 2. User Management
- User profile retrieval and management
- User profile information
- Address management

### 3. Geographic Data
- Philippine region information
- Province information
- City and municipality information
- Barangay information
- Geographic address selection

### 4. Canteen Management
- Canteen categories
- Canteen listing
- Canteen information retrieval
- Canteen management endpoints

### 5. Menu Management
- Menu item listing
- Menu item creation and management
- Menu item details
- Availability management
- Pricing and preparation time information

### 6. Shopping Cart
- Cart retrieval
- Add items to cart
- Cart item management
- Quantity management

## Requirements

Before installing the project, make sure you have:

- PHP 8.2 or later (compatible with the installed Laravel version)
- Composer
- MySQL
- Git
- Node.js and npm (only if frontend assets are needed)

## Installation Guide

### 1. Clone the repository

```bash
git clone https://github.com/kieshajaecalderon/IT109_Final_Project.git
```

### 2. Navigate to the backend directory

```bash
cd IT109_Final_Project
```

If the repository contains the Laravel backend at its root, continue with the next step.

### 3. Install dependencies

```bash
composer install
```

### 4. Create the environment file

```bash
cp .env.example .env
```

On Windows Command Prompt, you can use:

```cmd
copy .env.example .env
```

### 5. Generate the application key

```bash
php artisan key:generate
```

### 6. Configure the database

Update your `.env` file with your local MySQL database credentials.

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=canteen_hub
DB_USERNAME=root
DB_PASSWORD=
```

Create the database in MySQL before running migrations.

### 7. Configure Google OAuth

Set up your Google OAuth credentials in the Google Cloud Console.

Configure the required environment variables in `.env` according to the project's authentication configuration.

**Important:** Never commit `.env` or expose Google OAuth client secrets, application keys, or access tokens.

### 8. Run database migrations

```bash
php artisan migrate
```

### 9. Start the Laravel development server

```bash
php artisan serve
```

The backend API will be available at:

```text
http://localhost:8000
```

## API Information

**Base URL:**

```text
http://localhost:8000/api/v1
```

### Main API Modules

| Module | Description |
|---|---|
| Authentication | Google OAuth and Sanctum authentication |
| User | Authenticated user information |
| Profiles | User profile management |
| Addresses | User address management |
| Geographic Data | Philippine geographic information |
| Categories | Canteen category management |
| Canteens | Canteen information and management |
| Menu Items | Menu item management |
| Cart | Shopping cart and cart item management |

For the exact HTTP methods, route paths, request parameters, and response formats, refer to the Laravel route definitions in `routes/api.php`.

## API Testing

You can test the API using:

- Postman
- Insomnia
- cURL
- Browser (for accessible GET endpoints)

Example:

```bash
curl http://localhost:8000/api/v1/canteens
```

For protected endpoints, include the Sanctum bearer token:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
Accept: application/json
```

## Git Branching Strategy

The project uses the following branches:

| Branch | Purpose |
|---|---|
| `main` | Stable production-ready version |
| `develop` | Main integration branch |
| `backend` | Backend API development |

New features should be developed in separate feature branches and integrated into `develop` through Pull Requests.

## Project Structure

```text
canteen-hub-api/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   └── Middleware/
│   └── Models/
├── bootstrap/
├── config/
├── database/
│   ├── migrations/
│   ├── seeders/
│   └── factories/
├── routes/
│   ├── api.php
│   └── web.php
├── storage/
├── tests/
├── .env.example
├── composer.json
└── README.md
```

## Development Team

**Course:** IT 109

**Project:** Canteen Hub – Final Project

## License

This project was developed for academic purposes as part of the IT 109 Final Project.