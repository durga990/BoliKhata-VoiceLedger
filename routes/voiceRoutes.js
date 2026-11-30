const express = require('express');
const router = express.Router();
const multer = require('multer');
const { processVoiceCommand, transcribeAudio } = require('../controllers/voiceController');

// Memory storage for audio stream upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 25 * 1024 * 1024 // 25 MB max audio size
  }
});

router.post('/process', processVoiceCommand);
router.post('/transcribe', upload.single('audio'), transcribeAudio);

module.exports = router;
