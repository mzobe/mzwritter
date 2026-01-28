"use server";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { listFolders, createGoogleDoc } from "@/lib/drive-service";
import { writerAgent, reviewAgent, editAgent } from "@/mastra";

export async function getFolders() {
    const session = await auth.api.getSession({
        headers: await headers()
    });
    if (!session?.user) return [];

    try {
        const folders = await listFolders(session.user.id);
        return folders || [];
    } catch (e) {
        console.error("Failed to list folders", e);
        return [];
    }
}

export async function generateDraft(folderId: string, topic: string, format: string) {
    const session = await auth.api.getSession({
        headers: await headers()
    });
    if (!session?.user) throw new Error("Unauthorized");

    const prompt = `
      Current User ID: ${session.user.id}
      Target Folder ID: ${folderId}
      
      Task: Write a ${format} about "${topic}".
      First, use the 'Read Drive Folder' tool with the provided User ID and Folder ID to learn the user's voice.
      Then write the draft.
    `;

    try {
        const response = await writerAgent.generate(prompt);
        return response?.text || "No response generated.";
    } catch (error) {
        console.error(error);
        throw new Error("Failed to generate draft");
    }
}

export async function reviewDraft(draft: string) {
    const session = await auth.api.getSession({
        headers: await headers()
    });
    if (!session?.user) throw new Error("Unauthorized");

    const response = await reviewAgent.generate(`Review this draft:\n\n${draft}`);
    return response?.text;
}

export async function finalizeDraft(draft: string, reviewNotes: string) {
    const session = await auth.api.getSession({
        headers: await headers()
    });
    if (!session?.user) throw new Error("Unauthorized");

    const response = await editAgent.generate(`
        Original Draft:
        ${draft}

        Review Notes:
        ${reviewNotes}

        Please apply the changes.
    `);
    return response?.text;
}

export async function saveDocumentToDrive(folderId: string, title: string, content: string) {
    const session = await auth.api.getSession({
        headers: await headers()
    });
    if (!session?.user) throw new Error("Unauthorized");

    try {
        await createGoogleDoc(session.user.id, folderId, title, content);
        return { success: true };
    } catch (e) {
        console.error("Failed to save to Drive", e);
        return { success: false };
    }
}
