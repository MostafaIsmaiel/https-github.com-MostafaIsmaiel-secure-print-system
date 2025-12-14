# Secure Print System

A secure document verification system using digital signatures and cryptographic hashing.

## Features

-   Generate secure print codes with digital signatures
-   Verify document authenticity
-   Prevent tampering and forgery
-   PostgreSQL database integration

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables in `.env`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=secure_print
DB_USER=postgres
DB_PASSWORD=your_password
```

3. Generate cryptographic keys:

```bash
npx tsx scripts/generate-keys.ts
```

4. Set up the database (create tables for users, printers, and print_jobs)

5. Run the development server:

```bash
npm run dev
```

## API Endpoints

### POST /generate

Generate a secure print code

**Request:**

```json
{
    "user_id": "uuid",
    "printer_id": "uuid"
}
```

**Response:**

```json
{
    "printed_code": "uuid-𓂀",
    "signature": "base64_signature"
}
```

### POST /verify

Verify a printed document

**Request:**

```json
{
    "printed_code": "uuid-𓂀"
}
```

**Response:**

```json
{
    "valid": true,
    "message": "✅ Authentic Print",
    "data": {
        "printed_at": "timestamp",
        "full_name": "User Name",
        "printer_name": "Printer Name"
    }
}
```

## Development

-   `npm run dev` - Start development server with hot reload
-   `npm run build` - Build for production
-   `npm start` - Start production server
-   `npm run format` - Format code with Prettier

## Technology Stack

-   Node.js + Express
-   TypeScript
-   PostgreSQL
-   Crypto (RSA-2048 signatures)
-   UUID v4
