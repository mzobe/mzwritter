# How to Create Google Client ID & Secret for Drive Integration

To enable this application to log in with Google and read your Drive folders, you need to set up a Google Cloud Project.

## Step 1: Create a Project
1. Go to the [Google Cloud Console](https://console.cloud.google.com/).
2. Click the project dropdown (top left) and select **"New Project"**.
3. Name it (e.g., "GhostWriter App") and click **Create**.

## Step 2: Enable APIs
1. In the sidebar, go to **APIs & Services** > **Library**.
2. Search for **"Google Drive API"**.
3. Click on it and press **Enable**.

## Step 3: Configure OAuth Consent Screen
1. Go to **APIs & Services** > **OAuth consent screen**.
2. Select **External** (unless you have a Google Workspace organization, then Internal is fine).
3. Fill in the required fields:
   - **App Name**: GhostWriter
   - **User Support Email**: Your email
   - **Developer Contact Information**: Your email
4. Click **Save and Continue**.
5. **Scopes**: Click **Add or Remove Scopes**.
   - Search for `drive.readonly` and select it.
   - Also select `userinfo.email` and `userinfo.profile`.
   - Click **Update** and then **Save and Continue**.
6. **Test Users**: Add your own Google email address so you can test the app while it's in "Testing" mode.

## Step 4: Create Credentials
1. Go to **APIs & Services** > **Credentials**.
2. Click **Create Credentials** > **OAuth client ID**.
3. Application type: **Web application**.
4. Name: "Next.js App".
5. **Authorized JavaScript origins**:
   - Add: `http://localhost:3000`
6. **Authorized redirect URIs**:
   - Add: `http://localhost:3000/api/auth/callback/google`
7. Click **Create**.

## Step 5: Copy Keys
1. You will see a popup with **Client ID** and **Client Secret**.
2. Copy these values into your `.env.local` file:
   ```bash
   GOOGLE_CLIENT_ID=your_client_id_here
   GOOGLE_CLIENT_SECRET=your_client_secret_here
   ```

## Gemini API Key
To use the Gemini AI models:
1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Click **Get API key**.
3. Copy the key to `.env.local`:
   ```bash
   GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_key
   ```
