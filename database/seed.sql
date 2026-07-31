USE `posp_onboarding`;

-- Seed Roles
INSERT INTO `roles` (`id`, `uuid`, `name`, `permissions`, `status`, `createdAt`, `updatedAt`) VALUES
(1, UUID(), 'Super Admin', '["manage_users", "manage_masters", "view_reports", "manage_training", "manage_assessment"]', 'active', NOW(), NOW()),
(2, UUID(), 'Admin', '["verify_applications", "manage_posp", "manage_misp", "manage_dp", "view_reports"]', 'active', NOW(), NOW()),
(3, UUID(), 'POSP User', '["view_training", "take_assessment", "download_certificate"]', 'active', NOW(), NOW()),
(4, UUID(), 'MISP User', '["view_misp_dashboard", "upload_misp_docs"]', 'active', NOW(), NOW()),
(5, UUID(), 'DP User', '["verify_assigned_applications"]', 'active', NOW(), NOW());

-- Seed Masters & Training Modules
INSERT INTO `master_data` (`id`, `uuid`, `type`, `code`, `name`, `parentId`, `metadata`, `status`, `createdAt`, `updatedAt`) VALUES
(1, UUID(), 'STATE', 'MH', 'Maharashtra', NULL, NULL, 'active', NOW(), NOW()),
(2, UUID(), 'STATE', 'KA', 'Karnataka', NULL, NULL, 'active', NOW(), NOW()),
(3, UUID(), 'CITY', 'MUM', 'Mumbai', 1, NULL, 'active', NOW(), NOW()),
(4, UUID(), 'CITY', 'PUN', 'Pune', 1, NULL, 'active', NOW(), NOW()),
(5, UUID(), 'CITY', 'BLR', 'Bangalore', 2, NULL, 'active', NOW(), NOW()),
(6, UUID(), 'VEHICLE_TYPE', '2W', 'Two Wheeler', NULL, NULL, 'active', NOW(), NOW()),
(7, UUID(), 'VEHICLE_TYPE', '4W', 'Private Car', NULL, NULL, 'active', NOW(), NOW()),
(8, UUID(), 'BUSINESS_TYPE', 'IND', 'Individual Partner', NULL, NULL, 'active', NOW(), NOW()),
(9, UUID(), 'BUSINESS_TYPE', 'CORP', 'Corporate Aggregator', NULL, NULL, 'active', NOW(), NOW()),
(10, UUID(), 'TRAINING_MODULE', 'MOD1', 'Module 1: Principles of Insurance & POSP Guidelines', NULL, '{"durationHours": 3, "pdfUrl": "/uploads/training/mod1.pdf", "videoUrl": "https://www.w3schools.com/html/mov_bbb.mp4"}', 'active', NOW(), NOW()),
(11, UUID(), 'TRAINING_MODULE', 'MOD2', 'Module 2: Motor Insurance Policies', NULL, '{"durationHours": 4, "pdfUrl": "/uploads/training/mod2.pdf", "videoUrl": "https://www.w3schools.com/html/mov_bbb.mp4"}', 'active', NOW(), NOW()),
(12, UUID(), 'TRAINING_MODULE', 'MOD3', 'Module 3: Health & Personal Accident Insurance', NULL, '{"durationHours": 4, "pdfUrl": "/uploads/training/mod3.pdf", "videoUrl": "https://www.w3schools.com/html/mov_bbb.mp4"}', 'active', NOW(), NOW()),
(13, UUID(), 'TRAINING_MODULE', 'MOD4', 'Module 4: Underwriting & Claims Settlement Regulations', NULL, '{"durationHours": 4, "pdfUrl": "/uploads/training/mod4.pdf", "videoUrl": "https://www.w3schools.com/html/mov_bbb.mp4"}', 'active', NOW(), NOW());

-- Seed MCQ Questions
INSERT INTO `questions` (`uuid`, `questionText`, `optionA`, `optionB`, `optionC`, `optionD`, `correctOption`, `marks`, `negativeMarks`, `status`, `createdAt`, `updatedAt`) VALUES
(UUID(), 'What is the minimum educational qualification required to become a POSP?', '10th Pass', '12th Pass', 'Graduate', 'Post Graduate', 'A', 1, 0.25, 'active', NOW(), NOW()),
(UUID(), 'Which authority regulates the insurance sector in India?', 'SEBI', 'RBI', 'IRDAI', 'AMFI', 'C', 1, 0.25, 'active', NOW(), NOW()),
(UUID(), 'What does POSP stand for in insurance?', 'Point of Sale Person', 'Point of Service Partner', 'Premium Online Sale Portal', 'Product Offer Sale Plan', 'A', 1, 0.25, 'active', NOW(), NOW()),
(UUID(), 'What is the duration of mandatory training for a POSP?', '10 Hours', '15 Hours', '25 Hours', '50 Hours', 'B', 1, 0.25, 'active', NOW(), NOW()),
(UUID(), 'Third-party motor insurance is mandatory by law in India.', 'True', 'False', 'Optional for bikes', 'Only for commercial vehicles', 'A', 1, 0.25, 'active', NOW(), NOW()),
(UUID(), 'Under which principle does the insured receive compensation equivalent to the actual loss?', 'Insurable Interest', 'Indemnity', 'Subrogation', 'Utmost Good Faith', 'B', 1, 0.25, 'active', NOW(), NOW()),
(UUID(), 'What is the grace period usually allowed for monthly premium payments in health insurance?', '7 Days', '15 Days', '30 Days', '45 Days', 'B', 1, 0.25, 'active', NOW(), NOW()),
(UUID(), 'Which document contains the summary details of the insurance policy coverage and terms?', 'Proposal Form', 'Policy Schedule', 'Endorsement Sheet', 'Claim Form', 'B', 1, 0.25, 'active', NOW(), NOW()),
(UUID(), 'The concept of "Uberrimae Fidei" refers to what in insurance?', 'Indemnity', 'Utmost Good Faith', 'Subrogation', 'Contribution', 'B', 1, 0.25, 'active', NOW(), NOW()),
(UUID(), 'What type of insurance covers loss of profits due to business interruption?', 'Marine Insurance', 'Liability Insurance', 'Fire/Consequential Loss Insurance', 'Motor Insurance', 'C', 1, 0.25, 'active', NOW(), NOW());

-- Seed Default Admin User (Password is hashed equivalent of "admin123")
INSERT INTO `users` (`uuid`, `email`, `mobile`, `passwordHash`, `roleId`, `status`, `createdAt`, `updatedAt`) VALUES
(UUID(), 'admin@insuranceportal.com', '9999999999', '$2a$10$T1K7.5l50J3V1pYvLd2sXOnJ9oOa.T.2Wq/4T1mX74o0o3bW56H0K', 2, 'active', NOW(), NOW());
