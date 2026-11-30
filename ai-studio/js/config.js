// Fill these in after you set up the server (see ../SETUP.md).
const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);

export const CONFIG = {
  // Your Cloudflare Worker address, for example "https://ai-studio.yourname.workers.dev"
  API_BASE: LOCAL ? 'http://localhost:8787' : 'https://ai-studio.macknmorris.workers.dev',
  // Your Google OAuth client ID (ends in .apps.googleusercontent.com)
  GOOGLE_CLIENT_ID: '',
  // Suggests the school account on the Google button (the server does the real check)
  SCHOOL_DOMAIN: 'blufftonschools.org',
  // Shows a "test sign-in" box. Only works when the server also allows it.
  DEV_LOGIN: LOCAL,
  TEACHER_NAME: 'Dr. Morris',
  TEACHER_EMAIL: 'morrisc@blufftonschools.org',
};
