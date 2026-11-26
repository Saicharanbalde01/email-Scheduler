const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const cron = require('node-cron');

const app = express();
// Gmail transporter
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

app.use(cors());
app.use(express.json());

// Connect to MongoDB

// Email schema
const emailSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true
    },
    subject: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    date: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        default: 'scheduled'
    }
});

// Email model
const Email = mongoose.model('Email', emailSchema);

// Automatic email scheduler
cron.schedule('* * * * *', async () => {
    console.log('Checking for scheduled emails...');

    try {
        const dueEmails = await Email.find({
            status: 'scheduled',
            date: { $lte: new Date() }
        });

        for (const email of dueEmails) {
            // Claim this email to prevent duplicate sending
            const claimedEmail = await Email.findOneAndUpdate(
                { _id: email._id, status: 'scheduled' },
                { status: 'processing' },
                { new: true }
            );

            if (!claimedEmail) continue;

            try {
                await transporter.sendMail({
                    from: process.env.EMAIL_USER,
                    to: claimedEmail.email,
                    subject: claimedEmail.subject,
                    text: claimedEmail.message
                });

                await Email.findByIdAndUpdate(claimedEmail._id, {
                    status: 'sent'
                });

                console.log('Scheduled email sent:', claimedEmail.email);

            } catch (error) {
                await Email.findByIdAndUpdate(claimedEmail._id, {
                    status: 'failed'
                });

                console.log('Scheduled email failed:', error.message);
            }
        }

    } catch (error) {
        console.log('Scheduler error:', error.message);
    }
});


// Home route
app.get('/', (req, res) => {
    res.send('Email Scheduler Backend is Running!');
});


 // Get all scheduled emails
app.get('/api/emails', async (req, res) => {
    try {
        const emails = await Email.find().sort({ date: 1 });

        res.json({
            success: true,
            emails: emails
        });

    } catch (error) {
        console.error('Error fetching emails:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to fetch emails'
        });
    }
});

// Cancel a scheduled email
app.delete('/api/emails/:id', async (req, res) => {
    try {
        const cancelledEmail = await Email.findOneAndUpdate(
            {
                _id: req.params.id,
                status: 'scheduled'
            },
            {
                status: 'cancelled'
            },
            {
                new: true
            }
        );

        if (!cancelledEmail) {
            return res.status(404).json({
                success: false,
                message: 'Email not found or already processed'
            });
        }

        res.json({
            success: true,
            message: 'Scheduled email cancelled successfully!'
        });

    } catch (error) {
        console.error('Cancel error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to cancel email'
        });
    }
});


// Edit a scheduled email
app.put('/api/emails/:id', async (req, res) => {
    try {
        const { email, subject, message, date } = req.body;

        // Check that all fields are provided
        if (!email || !subject || !message || !date) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all email details'
            });
        }

        // Check that the date is in the future
        if (new Date(date) <= new Date()) {
            return res.status(400).json({
                success: false,
                message: 'Please select a future date and time'
            });
        }

        // Update only emails with scheduled status
        const updatedEmail = await Email.findOneAndUpdate(
            {
                _id: req.params.id,
                status: 'scheduled'
            },
            {
                email,
                subject,
                message,
                date
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedEmail) {
            return res.status(404).json({
                success: false,
                message: 'Email not found or cannot be edited'
            });
        }

        res.json({
            success: true,
            message: 'Email updated successfully!',
            email: updatedEmail
        });

    } catch (error) {
        console.error('Edit email error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to update email'
        });
    }
});

 // Test email API
app.post('/api/test-email', async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a receiver email'
            });
        }

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: email,
            subject: 'Email Scheduler Test',
            text: 'Congratulations! Your Email Scheduler can send emails successfully.'
        };

        await transporter.sendMail(mailOptions);

        console.log('Test email sent successfully!');

        res.json({
            success: true,
            message: 'Test email sent successfully!'
        });

    } catch (error) {
        console.error('Email sending error:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to send test email'
        });
    }
});

// Schedule email API
app.post('/api/schedule', async (req, res) => {
    try {
        const { email, subject, message, date } = req.body;

        // Save email details to MongoDB
        const newEmail = new Email({
            email,
            subject,
            message,
            date
        });

        await newEmail.save();

        console.log('Email saved to MongoDB!');

        res.status(201).json({
            success: true,
            message: 'Email scheduled and saved successfully!',
            email: newEmail
        });

    } catch (error) {
        console.error('Error saving email:', error.message);

        res.status(500).json({
            success: false,
            message: 'Failed to save email'
        });
    }
});

// Start server

// Connect to MongoDB and start server
async function startServer() {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log('MongoDB connected successfully!');

        app.listen(5000, () => {
            console.log('Server running on port 5000');
        });

    } catch (error) {
        console.log('MongoDB connection error:', error.message);
    }
}

startServer();
