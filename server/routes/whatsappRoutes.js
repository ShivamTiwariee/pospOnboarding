const express = require('express');
const router = express.Router();
const { sendText, sendImage, sendDocument } = require('../controllers/whatsappController');

router.post('/send', sendText);
router.post('/send-image', sendImage);
router.post('/send-document', sendDocument);

module.exports = router;
