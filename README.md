# Email Campaign System for Route2Hire

This email campaign system connects to your MongoDB database, fetches all users from the users collection, and sends emails to all users simultaneously using nodemailer and Promise.all.

## Features

- ✅ Connects to MongoDB database
- ✅ Fetches users from the users collection
- ✅ Sends emails simultaneously using Promise.all
- ✅ Validates email addresses
- ✅ Provides detailed statistics and error reporting
- ✅ Environment variable configuration

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   - Copy `.env.example` to `.env`
   - Fill in your database connection details
   - Configure your email service credentials

   ```bash
   cp .env.example .env
   ```

3. **Edit `.env` file with your configuration:**
   - `DB_URI`: MongoDB connection string
   - `DB_NAME`: Your database name (default: route2hire)
   - `COLLECTION_NAME`: Your users collection name (default: users)
   - `EMAIL_USER`: Your email address
   - `EMAIL_PASS`: Your email password or app password
   - `EMAIL_SUBJECT`: Email subject line
   - `EMAIL_BODY`: HTML email body

## Gmail Setup

If you're using Gmail:
1. Enable 2-Step Verification on your Google Account
2. Generate an App Password at: https://myaccount.google.com/apppasswords
3. Use the app password in `EMAIL_PASS` instead of your regular password

## Usage

Run the email campaign:
```bash
npm start
```

Or directly:
```bash
node emailCampaign.js
```

## How It Works

1. Connects to MongoDB using the provided connection string
2. Fetches all documents from the users collection
3. Extracts and validates email addresses from the `email` field
4. Tests the email server connection
5. Sends emails to all users simultaneously using `Promise.all`
6. Displays a summary with success/failure statistics

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_URI` | MongoDB connection string | `mongodb://localhost:27017` |
| `DB_NAME` | Database name | `route2hire` |
| `COLLECTION_NAME` | Collection name | `users` |
| `EMAIL_HOST` | SMTP host | `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port | `587` |
| `EMAIL_USER` | Email username | Required |
| `EMAIL_PASS` | Email password | Required |
| `EMAIL_FROM` | From email address | Same as EMAIL_USER |
| `EMAIL_SUBJECT` | Email subject | `Update from Route2Hire` |
| `EMAIL_BODY` | HTML email body | Default message |

## Notes

- The script validates that emails contain '@' symbol
- All emails are sent concurrently for maximum speed
- Failed emails are logged with error messages
- The script handles database connection cleanup automatically

## Troubleshooting

- **Connection errors**: Check your DB_URI connection string
- **Email sending fails**: Verify your email credentials and SMTP settings
- **No users found**: Ensure your collection name matches and users have valid email fields

