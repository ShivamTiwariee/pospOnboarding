# InsurePortal - Backend Server

This is the Express.js / Sequelize Node backend API server for the POSP Onboarding Portal.

## 🛠️ Technology Stack
- Node.js & Express.js
- Sequelize ORM
- MySQL Database
- JWT authentication
- AES-256-CBC request-response encryption

## 💻 Setup & Start

### 1. Installation
Install project dependencies:
```bash
npm install
```

### 2. Environment Configurations
Create a `.env` file in the server directory with the following variables:
```env
PORT=5000
NODE_ENV=development

# Database Settings
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASS=your_mysql_password
DB_NAME=posp_onboarding

# Security & JWT
JWT_SECRET=your_jwt_secret_hex_key
JWT_REFRESH_SECRET=your_jwt_refresh_hex_key
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
ENCRYPTION_KEY=4b0ec0c7134b093235cc6175e18038b2c21c242a2ef8e44d8f2f416a3b81231e

# SMTP Mail Server (Gmail Example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=no-reply@insuranceportal.com

# WhatsApp Gateway
WHATSAPP_PROVIDER=baileys
UPLOAD_DIR=uploads
```

### 3. Run Server
Start the development server with automatic file reload:
```bash
npm run dev
```
