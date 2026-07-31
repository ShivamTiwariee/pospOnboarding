const roles = [
  { name: 'Super Admin', permissions: ['manage_users', 'manage_masters', 'view_reports', 'manage_training', 'manage_assessment'] },
  { name: 'Admin', permissions: ['verify_applications', 'manage_posp', 'manage_misp', 'manage_dp', 'view_reports'] },
  { name: 'POSP User', permissions: ['view_training', 'take_assessment', 'download_certificate'] },
  { name: 'MISP User', permissions: ['view_misp_dashboard', 'upload_misp_docs'] },
  { name: 'DP User', permissions: ['verify_assigned_applications'] }
];

const masters = [
  // States & Cities
  { type: 'STATE', code: 'MH', name: 'Maharashtra' },
  { type: 'STATE', code: 'KA', name: 'Karnataka' },
  { type: 'CITY', code: 'MUM', name: 'Mumbai', parentId: 1 },
  { type: 'CITY', code: 'PUN', name: 'Pune', parentId: 1 },
  { type: 'CITY', code: 'BLR', name: 'Bangalore', parentId: 2 },
  // Vehicle Types
  { type: 'VEHICLE_TYPE', code: '2W', name: 'Two Wheeler' },
  { type: 'VEHICLE_TYPE', code: '4W', name: 'Private Car' },
  // Business Types
  { type: 'BUSINESS_TYPE', code: 'IND', name: 'Individual Partner' },
  { type: 'BUSINESS_TYPE', code: 'CORP', name: 'Corporate Aggregator' },
  // Training Modules (15 Hours total)
  { type: 'TRAINING_MODULE', code: 'MOD1', name: 'Module 1: Principles of Insurance & POSP Guidelines', metadata: { durationHours: 3, pdfUrl: '/uploads/training/mod1.pdf', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' } },
  { type: 'TRAINING_MODULE', code: 'MOD2', name: 'Module 2: Motor Insurance Policies', metadata: { durationHours: 4, pdfUrl: '/uploads/training/mod2.pdf', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' } },
  { type: 'TRAINING_MODULE', code: 'MOD3', name: 'Module 3: Health & Personal Accident Insurance', metadata: { durationHours: 4, pdfUrl: '/uploads/training/mod3.pdf', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' } },
  { type: 'TRAINING_MODULE', code: 'MOD4', name: 'Module 4: Underwriting & Claims Settlement Regulations', metadata: { durationHours: 4, pdfUrl: '/uploads/training/mod4.pdf', videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' } }
];

const questions = [
  { questionText: 'What is the minimum educational qualification required to become a POSP?', optionA: '10th Pass', optionB: '12th Pass', optionC: 'Graduate', optionD: 'Post Graduate', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Which authority regulates the insurance sector in India?', optionA: 'SEBI', optionB: 'RBI', optionC: 'IRDAI', optionD: 'AMFI', correctOption: 'C', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What does POSP stand for in insurance?', optionA: 'Point of Sale Person', optionB: 'Point of Service Partner', optionC: 'Premium Online Sale Portal', optionD: 'Product Offer Sale Plan', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What is the duration of mandatory training for a POSP?', optionA: '10 Hours', optionB: '15 Hours', optionC: '25 Hours', optionD: '50 Hours', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Third-party motor insurance is mandatory by law in India.', optionA: 'True', optionB: 'False', optionC: 'Optional for bikes', optionD: 'Only for commercial vehicles', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Under which principle does the insured receive compensation equivalent to the actual loss?', optionA: 'Insurable Interest', optionB: 'Indemnity', optionC: 'Subrogation', optionD: 'Utmost Good Faith', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What is the grace period usually allowed for monthly premium payments in health insurance?', optionA: '7 Days', optionB: '15 Days', optionC: '30 Days', optionD: '45 Days', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Which document contains the summary details of the insurance policy coverage and terms?', optionA: 'Proposal Form', optionB: 'Policy Schedule', optionC: 'Endorsement Sheet', optionD: 'Claim Form', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'The concept of "Uberrimae Fidei" refers to what in insurance?', optionA: 'Indemnity', optionB: 'Utmost Good Faith', optionC: 'Subrogation', optionD: 'Contribution', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What type of insurance covers loss of profits due to business interruption?', optionA: 'Marine Insurance', optionB: 'Liability Insurance', optionC: 'Fire/Consequential Loss Insurance', optionD: 'Motor Insurance', correctOption: 'C', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What is the full form of OD in motor insurance?', optionA: 'Own Damage', optionB: 'Over Draft', optionC: 'Optional Deductible', optionD: 'Outstanding Debt', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What is the validity period of a pollution under control (PUC) certificate for a new car?', optionA: '6 Months', optionB: '1 Year', optionC: '2 Years', optionD: '3 Years', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Which of the following is not covered under third-party motor insurance?', optionA: 'Damage to third-party vehicle', optionB: 'Injury to third-party pedestrian', optionC: 'Damage to own vehicle', optionD: 'Damage to public property', correctOption: 'C', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What is NCB in motor insurance?', optionA: 'No Claim Bonus', optionB: 'Net Claim Balance', optionC: 'National Coverage Benefit', optionD: 'Non-Claimable Block', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'If a policyholder transfers their car, what happens to the NCB?', optionA: 'Transferred to the new owner', optionB: 'Retained by the original owner', optionC: 'Reduced to zero', optionD: 'Split between both parties', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What is the maximum sum insured under Arogya Sanjeevani health policy?', optionA: '1 Lakh', optionB: '5 Lakhs', optionC: '10 Lakhs', optionD: '20 Lakhs', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Which age group is eligible to buy a standard POSP product?', optionA: 'Above 18 years', optionB: 'Above 21 years', optionC: '15 to 60 years', optionD: 'Any age group', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Who can act as a POSP under IRDAI guidelines?', optionA: 'Only individuals', optionB: 'Only partnership firms', optionC: 'Only corporate entities', optionD: 'Any of the above', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What is the cancellation notice period required for a motor insurance policy?', optionA: '7 Days', optionB: '14 Days', optionC: '30 Days', optionD: '45 Days', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'In insurance, what is a "Deductible"?', optionA: 'The premium amount', optionB: 'The amount paid by the insured before insurer pays', optionC: 'The commission paid to POSP', optionD: 'The maximum claim limit', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Which document serves as proof of insurance coverage before the actual policy is issued?', optionA: 'Proposal Form', optionB: 'Cover Note', optionC: 'Endorsement', optionD: 'Claim Form', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Which of the following is covered under marine cargo insurance?', optionA: 'Loss of cargo during transit', optionB: 'Factory workers health', optionC: 'Third-party road liability', optionD: 'Company board of directors liability', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What is the full form of GIIB?', optionA: 'Global India Insurance Brokers', optionB: 'General India Insurance Board', optionC: 'Government Insurance Investment Bank', optionD: 'Global Insurer Identification Bureau', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Under motor insurance, "Zero Depreciation" cover is also known as:', optionA: 'Bumper-to-Bumper cover', optionB: 'Third-party only', optionC: 'Comprehensive liability', optionD: 'No claim package', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What is the term used for the termination of a policy due to non-payment of premiums?', optionA: 'Cancellation', optionB: 'Lapse', optionC: 'Surrender', optionD: 'Endorsement', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Which of the following is a non-life insurance product?', optionA: 'Term Life Insurance', optionB: 'Endowment Plan', optionC: 'Motor Insurance', optionD: 'Whole Life Plan', correctOption: 'C', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What does "Insurable Interest" mean?', optionA: 'Financial interest in the preservation of the subject matter', optionB: 'The interest rate on policy loans', optionC: 'The commission paid to POSP', optionD: 'The premium rate multiplier', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'What is the passing percentage required to pass the POSP assessment?', optionA: '33%', optionB: '50%', optionC: '60%', optionD: '75%', correctOption: 'B', marks: 1, negativeMarks: 0.25 },
  { questionText: 'How many hours of mandatory training is required under POSP regulations?', optionA: '15 Hours', optionB: '20 Hours', optionC: '30 Hours', optionD: '50 Hours', correctOption: 'A', marks: 1, negativeMarks: 0.25 },
  { questionText: 'Who issues the POSP certificate of appointment?', optionA: 'IRDAI directly', optionB: 'The Insurance Broker or Insurer', optionC: 'The state government', optionD: 'The local municipal council', correctOption: 'B', marks: 1, negativeMarks: 0.25 }
];

module.exports = { roles, masters, questions };
