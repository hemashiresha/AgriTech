import ContactMessage from '../models/ContactMessage.js';

export const submitContactMessage = async (req, res, next) => {
  try {
    const { name, email, phone = '', subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      res.status(400);
      throw new Error('Name, email, subject, and message are required');
    }

    const saved = await ContactMessage.create({
      name,
      email,
      phone,
      subject,
      message,
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for reaching out! Our AgriTech team will contact you shortly.',
      data: saved,
    });
  } catch (error) {
    next(error);
  }
};
