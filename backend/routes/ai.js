import express from 'express';
import multer from 'multer';
import { promises as fs } from 'fs';
import { extractActionItems } from '../services/geminiService.js';

const router = express.Router();
const upload = multer({ dest: 'uploads/' });

router.post('/process', upload.single('transcript'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded.' });
  }

  const filePath = req.file.path;
  const mimeType = req.file.mimetype;
  let transcript = '';

  try {
    // Check file type to decide processing flow
    if (mimeType === 'text/plain') {
      // It's a text file, read it directly
      transcript = await fs.readFile(filePath, 'utf8');
    } else {
      throw new Error(`Unsupported file type: ${mimeType}. Please upload a .txt file.`);
    }

    if (!transcript.trim()) {
      return res.status(400).json({ error: 'The file is empty or could not be transcribed.' });
    }
    
    // Now extract action items from the transcript (whether read or transcribed)
    const items = await extractActionItems(transcript);
    
    if (items.length === 0) {
        return res.status(200).json({ actions: [], message: "Gemini couldn't find any action items in the provided content." });
    }

    res.status(200).json({ actions: items });

  } catch (error) {
    console.error('Processing error:', error);
    res.status(500).json({ error: `Failed to process the file. ${error.message}` });
  } finally {
    // Clean up the uploaded file
    try {
      await fs.unlink(filePath);
    } catch (cleanupError) {
      console.error('Error cleaning up file:', cleanupError);
    }
  }
});

export default router;