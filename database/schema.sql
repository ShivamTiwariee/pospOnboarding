-- Create database
CREATE DATABASE IF NOT EXISTS `posp_onboarding`;
USE `posp_onboarding`;

-- Create roles table
CREATE TABLE IF NOT EXISTS `roles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `uuid` VARCHAR(36) NOT NULL UNIQUE,
  `name` VARCHAR(50) NOT NULL UNIQUE,
  `permissions` JSON,
  `status` VARCHAR(20) DEFAULT 'active',
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  `deletedAt` DATETIME
);

-- Create users table
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `uuid` VARCHAR(36) NOT NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `mobile` VARCHAR(15) NOT NULL UNIQUE,
  `passwordHash` VARCHAR(255) NOT NULL,
  `roleId` INT NOT NULL,
  `otp` VARCHAR(6),
  `otpExpiresAt` DATETIME,
  `refreshToken` TEXT,
  `status` VARCHAR(20) DEFAULT 'pending',
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  `deletedAt` DATETIME,
  FOREIGN KEY (`roleId`) REFERENCES `roles`(`id`)
);

-- Create posp_profiles table
CREATE TABLE IF NOT EXISTS `posp_profiles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `uuid` VARCHAR(36) NOT NULL UNIQUE,
  `userId` INT NOT NULL UNIQUE,
  `fullName` VARCHAR(100),
  `fatherName` VARCHAR(100),
  `motherName` VARCHAR(100),
  `dob` VARCHAR(20),
  `gender` VARCHAR(10),
  `currentAddress` TEXT,
  `permanentAddress` TEXT,
  `state` VARCHAR(50),
  `district` VARCHAR(50),
  `city` VARCHAR(50),
  `pincode` VARCHAR(6),
  `qualification` VARCHAR(50),
  `passingYear` VARCHAR(4),
  `institute` VARCHAR(100),
  `bankName` VARCHAR(100),
  `branch` VARCHAR(100),
  `ifsc` VARCHAR(11),
  `accountHolder` VARCHAR(100),
  `accountNumber` VARCHAR(30),
  `digitalConsent` BOOLEAN DEFAULT FALSE,
  `status` VARCHAR(20) DEFAULT 'draft',
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  `deletedAt` DATETIME,
  FOREIGN KEY (`userId`) REFERENCES `users`(`id`)
);

-- Create misp_profiles table
CREATE TABLE IF NOT EXISTS `misp_profiles` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `uuid` VARCHAR(36) NOT NULL UNIQUE,
  `userId` INT NOT NULL UNIQUE,
  `businessName` VARCHAR(150),
  `businessType` VARCHAR(50),
  `vehicleType` VARCHAR(50),
  `gstNumber` VARCHAR(15),
  `panNumber` VARCHAR(10),
  `address` TEXT,
  `dpDetails` VARCHAR(100),
  `bankName` VARCHAR(100),
  `branch` VARCHAR(100),
  `ifsc` VARCHAR(11),
  `accountHolder` VARCHAR(100),
  `accountNumber` VARCHAR(30),
  `agreementSigned` BOOLEAN DEFAULT FALSE,
  `status` VARCHAR(20) DEFAULT 'draft',
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  `deletedAt` DATETIME,
  FOREIGN KEY (`userId`) REFERENCES `users`(`id`)
);

-- Create user_documents table
CREATE TABLE IF NOT EXISTS `user_documents` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `uuid` VARCHAR(36) NOT NULL UNIQUE,
  `userId` INT NOT NULL,
  `documentType` VARCHAR(50) NOT NULL,
  `fileUrl` VARCHAR(255) NOT NULL,
  `fileName` VARCHAR(255) NOT NULL,
  `status` VARCHAR(20) DEFAULT 'pending',
  `verifiedBy` INT,
  `remarks` TEXT,
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  `deletedAt` DATETIME,
  FOREIGN KEY (`userId`) REFERENCES `users`(`id`)
);

-- Create master_data table
CREATE TABLE IF NOT EXISTS `master_data` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `uuid` VARCHAR(36) NOT NULL UNIQUE,
  `type` VARCHAR(50) NOT NULL,
  `code` VARCHAR(50) NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `parentId` INT,
  `metadata` JSON,
  `status` VARCHAR(20) DEFAULT 'active',
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  `deletedAt` DATETIME
);

-- Create questions table
CREATE TABLE IF NOT EXISTS `questions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `uuid` VARCHAR(36) NOT NULL UNIQUE,
  `questionText` TEXT NOT NULL,
  `optionA` VARCHAR(255) NOT NULL,
  `optionB` VARCHAR(255) NOT NULL,
  `optionC` VARCHAR(255) NOT NULL,
  `optionD` VARCHAR(255) NOT NULL,
  `correctOption` CHAR(1) NOT NULL,
  `marks` INT DEFAULT 1,
  `negativeMarks` FLOAT DEFAULT 0.0,
  `status` VARCHAR(20) DEFAULT 'active',
  `createdAt` DATETIME NOT NULL,
  `updatedAt` DATETIME NOT NULL,
  `deletedAt` DATETIME
);
