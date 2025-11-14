import express from 'express';
import { sendActionItemsEmail } from '../services/emailService.js';

const router = express.Router();

router.post('/send-email', async (req, res) => {
  const { email, actions } = req.body;

  // Validate request body
  if (!email || !actions) {
    return res.status(400).json({
      success: false,
      error: 'Email and actions are required'
    });
  }

  if (!Array.isArray(actions)) {
    return res.status(400).json({
      success: false,
      error: 'Actions must be an array'
    });
  }

  try {
    // Send email
    await sendActionItemsEmail(email, actions);
    
    console.log(`Email sent successfully to ${email}`);
    
    return res.status(200).json({
      success: true,
      message: `Email sent successfully to ${email}`
    });
  } catch (error) {
    console.error('Error in email route:', error);
    
    // Check if it's a whitelist error
    if (error.message.includes('not authorized')) {
      return res.status(403).json({
        success: false,
        error: error.message
      });
    }
    
    // Other errors (SMTP, network, etc.)
    return res.status(500).json({
      success: false,
      error: `Failed to send email: ${error.message}`
    });
  }
});

export default router;
