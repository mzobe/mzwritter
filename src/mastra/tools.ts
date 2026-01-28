import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import { getFolderFiles, getFileContent } from '@/lib/drive-service';

export const readDriveFolderTool = createTool({
    id: "read-drive-folder",
    description: "Read all text content from a Google Drive folder to understand user's voice",
    inputSchema: z.object({
        userId: z.string().describe("The ID of the user"),
        folderId: z.string().describe("The ID of the folder to read"),
    }),
    execute: async (args: any) => {
        // args contains the input matching the schema
        const { userId, folderId } = args;

        try {
            const files = await getFolderFiles(userId, folderId);
            let allContent = "";
            for (const file of files) {
                if (!file.id) continue;
                try {
                    // Determine if parsable
                    if (file.mimeType === 'application/vnd.google-apps.folder') continue;

                    const text = await getFileContent(userId, file.id, file.mimeType || '');
                    allContent += `\n--- SOURCE FILE: ${file.name} ---\n${text}\n`;
                } catch (e) {
                    console.warn(`Skipping file ${file.name}`, e);
                }
            }
            return { content: allContent };
        } catch (error: any) {
            return { error: error.message };
        }
    },
});
