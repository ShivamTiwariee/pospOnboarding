require('dotenv').config();
console.log("SMTP_PASS Length:", process.env.SMTP_PASS?.length);
const app = require('./app');
const { sequelize } = require('./models');
const seedDatabase = require('./config/seedDatabase');
const fs = require('fs');
const path = require('path');

const mysql = require('mysql2/promise');

const PORT = process.env.PORT || 5000;

const createDatabaseIfNotExists = async () => {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || ''
  });
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'posp_onboarding'}\`;`);
  await connection.end();
  console.log('Database verification/creation complete.');
};

const createMockTrainingFiles = () => {
  const dir = path.join(__dirname, 'uploads', 'training');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  // Seed basic text files as placeholders for PDF reads
  const mockFiles = ['mod1.pdf', 'mod2.pdf', 'mod3.pdf', 'mod4.pdf'];
  mockFiles.forEach(file => {
    const filePath = path.join(dir, file);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, `Mock PDF content for course module ${file}. Complete reading this file to progress.`);
    }
  });
};

const startServer = async () => {
  try {
    // 0. Ensure Database exists
    await createDatabaseIfNotExists();

    // 1. Connect and Sync Database
    await sequelize.authenticate();
    console.log('Database connected successfully.');
    
    // Sync models safely without alter to prevent index accumulation
    await sequelize.sync({ force: false });
    console.log('Database synchronized.');

    // Dynamic schema update: Add videoUrl column to questions table if not exists
    try {
      const queryInterface = sequelize.getQueryInterface();
      const tableInfo = await queryInterface.describeTable('questions');
      if (!tableInfo.videoUrl) {
        const { DataTypes } = require('sequelize');
        await queryInterface.addColumn('questions', 'videoUrl', {
          type: DataTypes.STRING,
          allowNull: true
        });
        console.log('Added videoUrl column to questions table dynamically.');
      }
    } catch (migErr) {
      console.error('Failed to add videoUrl column to questions table:', migErr);
    }

    // Dynamic schema update: Add loginAttempts & lockoutUntil to users table if not exists
    try {
      const queryInterface = sequelize.getQueryInterface();
      const tableInfo = await queryInterface.describeTable('users');
      if (!tableInfo.loginAttempts) {
        const { DataTypes } = require('sequelize');
        await queryInterface.addColumn('users', 'loginAttempts', {
          type: DataTypes.INTEGER,
          defaultValue: 0,
          allowNull: false
        });
        console.log('Added loginAttempts column to users table.');
      }
      if (!tableInfo.lockoutUntil) {
        const { DataTypes } = require('sequelize');
        await queryInterface.addColumn('users', 'lockoutUntil', {
          type: DataTypes.DATE,
          allowNull: true
        });
        console.log('Added lockoutUntil column to users table.');
      }
    } catch (migErr) {
      console.error('Failed to add lockout columns to users table:', migErr);
    }

    // Dynamic schema update: Add panNumber & aadhaarNumber to posp_profiles table if not exists
    try {
      const queryInterface = sequelize.getQueryInterface();
      const tableInfo = await queryInterface.describeTable('posp_profiles');
      if (!tableInfo.panNumber) {
        const { DataTypes } = require('sequelize');
        await queryInterface.addColumn('posp_profiles', 'panNumber', {
          type: DataTypes.STRING,
          allowNull: true
        });
        console.log('Added panNumber column to posp_profiles table.');
      }
      if (!tableInfo.aadhaarNumber) {
        const { DataTypes } = require('sequelize');
        await queryInterface.addColumn('posp_profiles', 'aadhaarNumber', {
          type: DataTypes.STRING,
          allowNull: true
        });
        console.log('Added aadhaarNumber column to posp_profiles table.');
      }
    } catch (migErr) {
      console.error('Failed to add identity columns to posp_profiles table:', migErr);
    }

    // 2. Seed Default Data
    await seedDatabase();

    // 3. Create mock files for PDF training downloads
    createMockTrainingFiles();

    // 4. Verify SMTP configuration on startup
    const nodemailer = require('nodemailer');
    const transportConfig = {
      host: process.env.SMTP_HOST || 'sandbox.smtp.mailtrap.io',
      port: parseInt(process.env.SMTP_PORT || '2525', 10),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    };
    if (process.env.SMTP_HOST === 'smtp.gmail.com') {
      delete transportConfig.host;
      delete transportConfig.port;
      transportConfig.service = 'gmail';
    }
    const checkTransporter = nodemailer.createTransport(transportConfig);
    checkTransporter.verify((err) => {
      if (err) {
        console.log(`⚠️ SMTP Startup Check Failed: ${err.message}`);
      } else {
        console.log('✅ SMTP Startup Check: Connection is active and verified!');
      }
    });

    // 5. Listen on Port
    app.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
      if (process.env.WHATSAPP_PROVIDER === 'baileys') {
        const { initWhatsApp } = require('./whatsapp/whatsappService');
        initWhatsApp();
      }
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
