# Meeting Action Tracker

A full-stack web application that uses AI to automatically extract structured action items and task owners from meeting transcripts. Upload a text file, and the app intelligently identifies who is responsible for what tasks, complete with deadlines and deliverables.

## Features

- **📄 File Upload**: Drag-and-drop or browse to upload meeting transcripts (`.txt` files)
- **🤖 AI-Powered Extraction**: Uses Google Gemini 2.5 Flash to intelligently parse transcripts and identify action items
- **👥 Owner Detection**: Automatically identifies task owners from phrases like "I'll...", "can you...", "[Name] will..."
- **📊 Clear Visualization**: Displays extracted action items in a clean, responsive table with owner and task columns
- **📧 Email Sharing**: Send formatted action items to whitelisted email addresses with one click
- **💾 Data Export**: Download results as JSON or CSV for further processing
- **🔄 Retry Logic**: Automatic retry with exponential backoff for API overload scenarios
- **🎨 Brutalist Design**: Clean, bold UI with hard shadows and strong borders

## Tech Stack

**Frontend:**
- React 19 with TypeScript
- Vite for fast development
- Tailwind CSS for styling
- Brutalist design system

**Backend:**
- Node.js with Express
- Google Gemini 2.5 Flash API for AI extraction
- Nodemailer for email functionality
- Multer for file upload handling

**AI & Processing:**
- Google Gemini API with structured JSON output
- Custom prompt engineering for accurate action item extraction
- Automatic retry logic for API reliability

## How It Works

### 1. Upload & Processing Flow

```
┌─────────────┐
│   User      │
│  Uploads    │
│  .txt File  │
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│  Frontend (React)                                       │
│  • FileUploader validates file type                    │
│  • Sends file to backend via FormData                  │
└──────┬──────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│  Backend API (/api/process)                             │
│  • Multer receives and stores file temporarily         │
│  • Reads file content as UTF-8 text                    │
└──────┬──────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│  Gemini Service (extractActionItems)                    │
│  • Sends transcript to Gemini 2.5 Flash                │
│  • Uses structured prompt with clear instructions      │
│  • Enforces JSON schema for consistent output          │
│  • Retries up to 3 times if API is overloaded          │
└──────┬──────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│  Response Processing                                    │
│  • Parses JSON response                                │
│  • Validates action items array                        │
│  • Returns structured data: [{owner, task}, ...]       │
└──────┬──────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│  Frontend Display                                       │
│  • Renders action items in table                       │
│  • Shows EMAIL, JSON, CSV, and New File buttons        │
└─────────────────────────────────────────────────────────┘
```

### 2. Email Sharing Flow

```
┌─────────────┐
│   User      │
│   Clicks    │
│ EMAIL Button│
└──────┬──────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│  EmailModal Component                                   │
│  • User enters recipient email address                 │
│  • Frontend validates email format                     │
│  • Sends POST to /api/send-email                       │
└──────┬──────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│  Email Route (/api/send-email)                          │
│  • Validates request body                              │
│  • Calls emailService.sendActionItemsEmail()           │
└──────┬──────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│  Email Service                                          │
│  • Checks email against ALLOWED_EMAILS whitelist       │
│  • Formats action items as HTML table                  │
│  • Sends email via Gmail SMTP (Nodemailer)             │
└──────┬──────────────────────────────────────────────────┘
       │
       ▼
┌─────────────────────────────────────────────────────────┐
│  Response & Notification                                │
│  • Success: Shows green notification, closes modal     │
│  • Error: Shows red notification, keeps modal open     │
└─────────────────────────────────────────────────────────┘
```

## System Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                         FRONTEND                             │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  App.tsx (Main Component)                             │  │
│  │  • State management (action items, loading, errors)   │  │
│  │  • File processing orchestration                      │  │
│  │  • Email modal control                                │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │ FileUploader │  │ ActionTable  │  │ EmailModal   │      │
│  │ Component    │  │ Component    │  │ Component    │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│                                                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  apiService.ts                                         │  │
│  │  • processTranscriptFile(file)                        │  │
│  │  • sendActionItemsEmail(email, actions)               │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
                            │
                            │ HTTP Requests
                            ▼
┌──────────────────────────────────────────────────────────────┐
│                         BACKEND                              │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  index.js (Express Server)                            │  │
│  │  • CORS enabled                                       │  │
│  │  • Routes: /api/process, /api/send-email             │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│  ┌──────────────────┐         ┌──────────────────┐          │
│  │  routes/ai.js    │         │ routes/email.js  │          │
│  │  POST /process   │         │ POST /send-email │          │
│  └────────┬─────────┘         └────────┬─────────┘          │
│           │                            │                     │
│           ▼                            ▼                     │
│  ┌──────────────────┐         ┌──────────────────┐          │
│  │ geminiService.js │         │ emailService.js  │          │
│  │ • extractAction  │         │ • isWhitelisted  │          │
│  │   Items()        │         │ • formatHTML()   │          │
│  │ • Retry logic    │         │ • sendEmail()    │          │
│  └────────┬─────────┘         └────────┬─────────┘          │
│           │                            │                     │
└───────────┼────────────────────────────┼─────────────────────┘
            │                            │
            ▼                            ▼
    ┌──────────────┐            ┌──────────────┐
    │ Google Gemini│            │ Gmail SMTP   │
    │ 2.5 Flash API│            │ (Nodemailer) │
    └──────────────┘            └──────────────┘
```

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or newer recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- A Google Gemini API Key. You can get one from [Google AI Studio](https://aistudio.google.com/app/apikey).

## Setup and Installation

Follow these steps to get the application running locally.

### 1. Backend Setup

Navigate to the backend directory and set up the environment.

```bash
cd backend
```

**Install dependencies:**

```bash
npm install
```

**Create the environment file:**

Create a file named `.env` in the `backend` directory. Add the following keys:

```plaintext
GEMINI_API_KEY=your_gemini_api_key_here

# Email Configuration (Gmail SMTP)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_specific_password
ALLOWED_EMAILS=user1@example.com,user2@example.com,user3@example.com
```

**Gmail Setup for Email Feature:**

To enable email functionality:
1. Use a Gmail account
2. Enable 2-factor authentication on your Google account
3. Generate an app-specific password at https://myaccount.google.com/apppasswords
4. Use the app password (not your regular password) in `EMAIL_PASS`
5. Add comma-separated email addresses to `ALLOWED_EMAILS` whitelist

**Start the backend server:**

```bash
node index.js
```

### 2. Frontend Setup

Navigate to the frontend directory and set up the environment.

```bash
cd frontend
```

**Install dependencies:**

```bash
npm install
```

**Start the frontend server:**

```bash
npm run dev
```

Open the app in your browser at `http://localhost:3000`.

## Testing

- Upload a `.txt` file to extract action items.
- Click the EMAIL button to send action items to a whitelisted email address.
- Download the results as JSON or CSV.

**Email Testing:**
- Ensure the recipient email is in the `ALLOWED_EMAILS` whitelist
- Enter the email address in the modal
- Check the recipient's inbox for the formatted action items email
- Non-whitelisted emails will be rejected with an error message

## Future Enhancements

- Add persistent storage for past results.
- Integrate Slack/Teams notifications.
- Add authentication (e.g., Google SSO).
- Enhance AI extraction accuracy with fine-tuned models."# meetingtranscription" 
