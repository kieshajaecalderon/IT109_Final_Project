# IT109_Final_Project

## Canteen Hub API

Backend API for the IT109 Final Project, built using Laravel.

## About the Project

Canteen Hub is a canteen ordering and management system. This repository contains the backend implementation, including API endpoints, authentication, user management, canteen management, menu items, and cart functionality.

## Technology Stack

- Laravel
- PHP
- MySQL
- Laravel Sanctum
- Laravel Socialite
- Google OAuth 2.0

## Installation

1. Clone the repository.
2. Install dependencies:

   ```bash
   composer install
   ```

3. Create your environment file:

   ```bash
   cp .env.example .env
   ```

4. Generate the application key:

   ```bash
   php artisan key:generate
   ```

5. Configure your database and Google OAuth credentials in `.env`.
6. Run migrations:

   ```bash
   php artisan migrate
   ```

7. Start the development server:

   ```bash
   php artisan serve
   ```

## API Base URL

```text
http://localhost:8000/api/v1
```

## Authentication

The backend supports Google OAuth authentication and Laravel Sanctum personal access tokens.

## Development

This project is developed as part of the IT 109 Final Project.
