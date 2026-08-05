const { Role, MasterData, Question, User, MISPProfile, POSPProfile, TrainingVideo } = require('../models');
const { roles, masters, questions } = require('./seedData');
const { hashPassword } = require('../helpers/authHelper');

const seedDatabase = async () => {
  try {
    // 1. Seed Roles
    const roleCount = await Role.count();
    if (roleCount === 0) {
      await Role.bulkCreate(roles);
      console.log('Seeded Roles successfully.');
    }

    // 2. Seed MasterData
    const masterCount = await MasterData.count();
    if (masterCount === 0) {
      await MasterData.bulkCreate(masters);
      console.log('Seeded Master Data successfully.');
    } else {
      // Outdated seeded video check: Auto update existing table rows to play working stream
      try {
        const existingModules = await MasterData.findAll({ where: { type: 'TRAINING_MODULE' } });
        for (const mod of existingModules) {
          const meta = mod.metadata || {};
          if (meta.videoUrl && meta.videoUrl.includes('w3schools')) {
            meta.videoUrl = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
            mod.metadata = meta;
            mod.changed('metadata', true);
            await mod.save();
            console.log(`Updated video URL for module ${mod.code}`);
          }
          if (meta.videoUrl && meta.videoUrl.startsWith('/uploads/training/')) {
            meta.videoUrl = meta.videoUrl.replace('/uploads/training/', '/api/training/video/');
            mod.metadata = meta;
            mod.changed('metadata', true);
            await mod.save();
            console.log(`Updated uploaded video URL format for module ${mod.code}`);
          }
        }
      } catch (dbErr) {
        console.error('Failed to update outdated seeded video URLs:', dbErr);
      }
    }

    // 3. Seed Questions
    const questionCount = await Question.count();
    if (questionCount < 30) {
      await Question.destroy({ truncate: { cascade: true } });
      await Question.bulkCreate(questions);
      console.log('Seeded 30 Questions successfully.');
    }

    const { Op } = require('sequelize');
    const { encrypt } = require('../helpers/encryptionHelper');

    // Clean up older default seeded accounts to prevent unique constraint conflicts on email/mobile
    const emailsToClean = [
      'admin@insuranceportal.com', 'dp@insuranceportal.com', 
      'misp@insuranceportal.com', 'posp@insuranceportal.com',
      'admin@gmail.com', 'dp@gmail.com', 'candidate@gmail.com'
    ];
    const mobilesToClean = ['9999999999', '8888888888', '7777777777', '6666666666', '9545734990'];

    for (const email of emailsToClean) {
      const user = await User.findOne({ 
        where: { [Op.or]: [{ email }, { email: encrypt(email) }] } 
      });
      if (user) {
        await user.destroy({ force: true });
        console.log(`Cleaned up conflicting seed email: ${email}`);
      }
    }
    for (const mobile of mobilesToClean) {
      const user = await User.findOne({ 
        where: { [Op.or]: [{ mobile }, { mobile: encrypt(mobile) }] } 
      });
      if (user) {
        await user.destroy({ force: true });
        console.log(`Cleaned up conflicting seed mobile: ${mobile}`);
      }
    }

    // 4. Seed Default Admin User
    const adminUser = await User.findOne({ 
      where: { [Op.or]: [{ email: 'admin@gmail.com' }, { email: encrypt('admin@gmail.com') }] } 
    });
    if (!adminUser) {
      const adminRole = await Role.findOne({ where: { name: 'Admin' } });
      await User.create({
        email: 'admin@gmail.com', mobile: '9999999999',
        passwordHash: await hashPassword('123456'), roleId: adminRole.id, status: 'active'
      });
      console.log('Seeded Default Admin User (admin@gmail.com / 123456).');
    }

    // 5. Seed Default DP User
    const dpUser = await User.findOne({ 
      where: { [Op.or]: [{ email: 'dp@gmail.com' }, { email: encrypt('dp@gmail.com') }] } 
    });
    if (!dpUser) {
      const dpRole = await Role.findOne({ where: { name: 'DP User' } });
      await User.create({
        email: 'dp@gmail.com', mobile: '9545734990',
        passwordHash: await hashPassword('123456'), roleId: dpRole.id, status: 'active'
      });
      console.log('Seeded Default DP User (dp@gmail.com / 123456 with mobile 9545734990).');
    }

    // 6. Seed Default MISP User
    const mispUser = await User.findOne({ 
      where: { [Op.or]: [{ email: 'misp@insuranceportal.com' }, { email: encrypt('misp@insuranceportal.com') }] } 
    });
    if (!mispUser) {
      const mispRole = await Role.findOne({ where: { name: 'MISP User' } });
      const newUser = await User.create({
        email: 'misp@insuranceportal.com', mobile: '7777777777',
        passwordHash: await hashPassword('123456'), roleId: mispRole.id, status: 'active'
      });
      await MISPProfile.create({
        userId: newUser.id, businessName: 'Speedy Auto Motors', businessType: 'Partnership',
        vehicleType: 'Multi Segment', gstNumber: '27AAAAA1111A1Z1', panNumber: 'AAAAA1111A',
        status: 'approved', agreementSigned: true
      });
      console.log('Seeded Default MISP User (misp@insuranceportal.com / 123456).');
    }

    // 7. Seed Default POSP User
    const pospUser = await User.findOne({ 
      where: { [Op.or]: [{ email: 'candidate@gmail.com' }, { email: encrypt('candidate@gmail.com') }] } 
    });
    if (!pospUser) {
      const pospRole = await Role.findOne({ where: { name: 'POSP User' } });
      const newUser = await User.create({
        email: 'candidate@gmail.com', mobile: '6666666666',
        passwordHash: await hashPassword('123456'), roleId: pospRole.id, status: 'active'
      });
      await POSPProfile.create({
        userId: newUser.id, fullName: 'John Doe Agent', fatherName: 'Robert Doe',
        motherName: 'Mary Doe', dob: '1995-05-15', gender: 'Male', state: 'Maharashtra',
        city: 'Mumbai', status: 'approved', digitalConsent: true
      });
      console.log('Seeded Default POSP User (candidate@gmail.com / 123456).');
    }

    // 8. Seed Custom User shivam@gmail.com
    const shivamUser = await User.findOne({ 
      where: { [Op.or]: [{ email: 'shivam@gmail.com' }, { email: encrypt('shivam@gmail.com') }] } 
    });
    if (!shivamUser) {
      const mispRole = await Role.findOne({ where: { name: 'MISP User' } });
      const newUser = await User.create({
        email: 'shivam@gmail.com', mobile: '9335330423',
        passwordHash: await hashPassword('123456'), roleId: mispRole.id, status: 'active'
      });
      await MISPProfile.create({
        userId: newUser.id, businessName: 'shivam', businessType: 'COMPANY',
        vehicleType: '2 WHEELER', gstNumber: 'ASDFG1234R', panNumber: 'ASDFG1234R',
        status: 'draft', agreementSigned: false
      });
      console.log('Seeded Custom MISP User (shivam@gmail.com / 123456).');
    }

    // 9. Seed Default Training Videos in dedicated table
    const videoCount = await TrainingVideo.count();
    if (videoCount === 0) {
      const defaultVideos = [
        { subject: 'Module 1: Principles of Insurance & POSP Guidelines', videoPath: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', status: 'active' },
        { subject: 'Module 2: Motor Insurance Policies', videoPath: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', status: 'active' },
        { subject: 'Module 3: Health & Personal Accident Insurance', videoPath: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', status: 'active' },
        { subject: 'Module 4: Underwriting & Claims Settlement Regulations', videoPath: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4', status: 'active' }
      ];
      await TrainingVideo.bulkCreate(defaultVideos);
      console.log('Seeded default training videos successfully.');
    }
  } catch (error) {
    console.error('Error during database seeding:', error);
  }
};

module.exports = seedDatabase;
