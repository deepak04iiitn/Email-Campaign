import dotenv from 'dotenv';
import { MongoClient } from 'mongodb';
import nodemailer from 'nodemailer';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

// Database connection configuration
const DB_URI = process.env.DB_URI || 'mongodb://localhost:27017';
const DB_NAME = process.env.DB_NAME || 'route2hire';
const COLLECTION_NAME = process.env.COLLECTION_NAME || 'users';

// Email configuration
const EMAIL_HOST = process.env.EMAIL_HOST || 'smtp.gmail.com';
const EMAIL_PORT = process.env.EMAIL_PORT || 587;
const EMAIL_USER = process.env.EMAIL_USER;
const EMAIL_PASS = process.env.EMAIL_PASS;
const EMAIL_FROM = process.env.EMAIL_FROM || EMAIL_USER;

// Email content
const EMAIL_SUBJECT = process.env.EMAIL_SUBJECT || 'Update from Route2Hire';
const EMAIL_BODY = process.env.EMAIL_BODY || `
  <h2>Hello from Route2Hire!</h2>
  <p>We're excited to share some updates with you.</p>
  <p>Thank you for being part of our community!</p>
  <br>
  <p>Best regards,<br>The Route2Hire Team</p>
`;

// Create nodemailer transporter
const transporter = nodemailer.createTransport({
  host: EMAIL_HOST,
  port: EMAIL_PORT,
  secure: false, // true for 465, false for other ports
  auth: {
    user: EMAIL_USER,
    pass: EMAIL_PASS,
  },
});

// Function to send email to a single user
const sendEmailToUser = async (userEmail) => {
  try {
    const mailOptions = {
      from: EMAIL_FROM,
      to: userEmail,
      subject: EMAIL_SUBJECT,
      html: EMAIL_BODY,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`✓ Email sent successfully to: ${userEmail}`);
    return { success: true, email: userEmail, messageId: info.messageId };
  } catch (error) {
    console.error(`✗ Failed to send email to ${userEmail}:`, error.message);
    return { success: false, email: userEmail, error: error.message };
  }
};

// Main function to run the email campaign
const runEmailCampaign = async () => {
  let client;

  try {
    // Validate required environment variables
    if (!EMAIL_USER || !EMAIL_PASS) {
      throw new Error('EMAIL_USER and EMAIL_PASS must be set in .env file');
    }

    console.log('Connecting to database...');
    // Connect to MongoDB
    client = new MongoClient(DB_URI);
    await client.connect();
    console.log('✓ Connected to database successfully');

    // Access the database and collection
    const db = client.db(DB_NAME);
    const usersCollection = db.collection(COLLECTION_NAME);

    // Fetch all users from the collection
    console.log(`Fetching users from ${COLLECTION_NAME} collection...`);
    const users = await usersCollection.find({}).toArray();
    console.log(`✓ Found ${users.length} users in the collection`);

    // Extract unique email addresses
    const emailAddresses = users
      .map(user => user.email)
      .filter(email => email && typeof email === 'string' && email.includes('@'));

    console.log(`✓ Found ${emailAddresses.length} valid email addresses`);

    if (emailAddresses.length === 0) {
      console.log('No valid email addresses found. Exiting...');
      return;
    }

    // Test email connection
    console.log('Testing email connection...');
    await transporter.verify();
    console.log('✓ Email server is ready');

    // Send emails to all users simultaneously using Promise.all
    console.log(`\nSending emails to ${emailAddresses.length} users...`);
    console.log('This may take a while...\n');

    const startTime = Date.now();
    const results = await Promise.all(
      emailAddresses.map(email => sendEmailToUser(email))
    );
    const endTime = Date.now();

    // Calculate statistics
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    // Display summary
    console.log('\n' + '='.repeat(50));
    console.log('EMAIL CAMPAIGN SUMMARY');
    console.log('='.repeat(50));
    console.log(`Total emails sent: ${successful}`);
    console.log(`Failed emails: ${failed}`);
    console.log(`Total time: ${duration} seconds`);
    console.log('='.repeat(50));

    // Log failed emails if any
    if (failed > 0) {
      console.log('\nFailed email addresses:');
      results
        .filter(r => !r.success)
        .forEach(r => console.log(`  - ${r.email}: ${r.error}`));
    }

  } catch (error) {
    console.error('Error running email campaign:', error);
    process.exit(1);
  } finally {
    // Close database connection
    if (client) {
      await client.close();
      console.log('\n✓ Database connection closed');
    }
  }
};

// Run the email campaign
// Check if this is the main module (ES6 equivalent of require.main === module)
const isMainModule = process.argv[1] && (
  fileURLToPath(import.meta.url) === fileURLToPath(`file:///${process.argv[1]}`) ||
  __filename === process.argv[1]
);

if (isMainModule) {
  runEmailCampaign()
    .then(() => {
      console.log('\n✓ Email campaign completed!');
      process.exit(0);
    })
    .catch(error => {
      console.error('Fatal error:', error);
      process.exit(1);
    });
}

export { runEmailCampaign, sendEmailToUser };

