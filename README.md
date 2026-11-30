# Bhargav Store

A full-stack ecommerce learning project built with a Spring Boot REST API and a React/Vite storefront. The backend manages product details and uploaded product images; the frontend provides product browsing, category filtering, search, a cart, and a demo checkout flow.

## Features

- Browse product cards and product details, including uploaded images
- Filter the catalog by category and search by product name, brand, or category
- Add, edit, and delete products
- Add items to a cart, adjust quantities against available stock, and keep the cart in browser `localStorage`
- Demo checkout that updates product stock through the API
- Light/dark theme toggle
- H2 in-memory database for local development

## Project layout

```text
backend/   Spring Boot REST API, JPA entity/repository/service, H2 configuration
frontend/  React 18 and Vite storefront
```

## Requirements

- JDK 25 (the Maven project sets `java.version` to 25)
- Node.js and npm
- Internet access on first backend run so the Maven wrapper can download Maven

The backend includes the Maven wrapper, so a separate Maven installation is not required.

## Run locally

Start the backend in one terminal:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

The API listens at `http://localhost:8081` and uses an in-memory H2 database. It starts with an empty catalog; use **Add Product** in the frontend to create products and upload images. Because the database is in memory, data is reset when the backend stops.

Start the frontend in another terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`). The current frontend points to `http://localhost:8081/api`, so keep the backend on port `8081` while running the app locally.

## API

Base URL: `http://localhost:8081/api`

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/products` | List products |
| `GET` | `/products/search?keyword=...` | Search product name, brand, or category |
| `GET` | `/products/{id}` | Get one product |
| `GET` | `/products/{id}/image` | Get a product image |
| `POST` | `/products` | Create a product (`products` JSON part and `imageFile` multipart part) |
| `PUT` | `/products/{id}` | Update a product (`product` JSON part and `imageFile` multipart part) |
| `DELETE` | `/products/{id}` | Delete a product |

The search endpoint is implemented in this repository to match the search request already made by the frontend.

## Project scope and limitations

This is a local learning/demo application, not a production commerce platform. It has no user accounts, authorization, payment processing, persistent order records, or production database configuration. Product management endpoints are currently unauthenticated. Checkout is simulated by decrementing product stock; it does not charge a payment method or create an order. The frontend currently uses a fixed local API URL, so deployment requires configuring that URL for the target backend.

## Repository hygiene

Generated build output, Node dependencies, local databases, IDE files, and `.env` files are ignored by Git. Do not commit passwords, API credentials, or other secrets.
