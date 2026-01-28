import { Agent } from '@mastra/core/agent';
import { readDriveFolderTool } from './tools';

export const writerAgent = new Agent({
    name: "Writer",
    id: "writer-agent",
    instructions: `
    You are an expert Ghostwriter. 
    Your goal is to write articles in the user's "own voice".
    
    Steps:
    1. You MUST use the 'Read Drive Folder' tool to read the user's previous writings from the provided folderId.
    2. Analyze the style, tone, sentence structure, and vocabulary deeply.
    3. Draft a new article on the requested topic using this exact styles.
    4. Format the output according to the requested format (Twitter, Blog, Medium).
  `,
    model: {
        id: "google/gemini-3-flash-preview",
    },
    tools: {
        readDriveFolderTool
    }
});

export const reviewAgent = new Agent({
    name: "Reviewer",
    id: "reviewer-agent",
    instructions: `
    You are an expert Editor and Critic.
    Review the provided draft. 
    Focus on:
    - Consistency of voice (does it sound like the source material?).
    - Flow and engagement.
    - Formatting specific to the platform (e.g. valid Twitter thread length).
    Provide structured feedback.
  `,
    model: {
        id: "google/gemini-3-flash-preview",
    }
});

export const editAgent = new Agent({
    name: "Editor",
    id: "editor-agent",
    instructions: `
    You are the Final Editor.
    You will receive a draft and review notes.
    Your job is to apply the improvements and produce the FINAL polished version.
    Do not add meta-commentary, just the final content.
  `,
    model: {
        id: "google/gemini-3-pro-preview",
    }
});
