import { google } from 'googleapis';
import { sqlite } from './db';

export async function getGoogleDriveClient(userId: string) {
    // Fetch token from DB. Using raw sqlite, columns are snake_case by default.
    const account = sqlite.prepare(`
    SELECT * FROM account 
    WHERE userId = ? AND providerId = ?
  `).get(userId, 'google') as any;

    if (!account || !account.accessToken) {
        throw new Error("No Google account linked");
    }

    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET
    );

    oauth2Client.setCredentials({
        access_token: account.accessToken,
        refresh_token: account.refreshToken,
    });

    return google.drive({ version: 'v3', auth: oauth2Client });
}

export async function listFolders(userId: string) {
    const drive = await getGoogleDriveClient(userId);
    const res = await drive.files.list({
        // Folder mimeType
        q: "mimeType = 'application/vnd.google-apps.folder' and trashed = false",
        fields: 'files(id, name)',
    });
    return res.data.files || [];
}

export async function getFolderFiles(userId: string, folderId: string) {
    const drive = await getGoogleDriveClient(userId);
    const res = await drive.files.list({
        q: `'${folderId}' in parents and mimeType != 'application/vnd.google-apps.folder' and trashed = false`,
        fields: 'files(id, name, mimeType)',
    });
    return res.data.files || [];
}

export async function getFileContent(userId: string, fileId: string, mimeType: string) {
    const drive = await getGoogleDriveClient(userId);

    if (mimeType === 'application/vnd.google-apps.document') {
        const res = await drive.files.export({
            fileId,
            mimeType: 'text/plain',
        });
        return res.data;
    } else {
        const res = await drive.files.get({
            fileId,
            alt: 'media',
        }, { responseType: 'stream' });

        return new Promise((resolve, reject) => {
            let data = '';
            res.data
                .on('data', (chunk: any) => data += chunk)
                .on('end', () => resolve(data))
                .on('error', (err: any) => reject(err));
        });
    }
}

export async function createGoogleDoc(userId: string, folderId: string, title: string, content: string) {
    const drive = await getGoogleDriveClient(userId);

    const res = await drive.files.create({
        requestBody: {
            name: title,
            mimeType: 'application/vnd.google-apps.document',
            parents: [folderId],
        },
        media: {
            mimeType: 'text/plain',
            body: content,
        },
    });

    return res.data;
}
