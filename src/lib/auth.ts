import { betterAuth } from "better-auth";
import { db } from "./db";

export const auth = betterAuth({
    database: {
        db: db,
        type: "sqlite",
    },
    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
            scope: ["https://www.googleapis.com/auth/drive.readonly", "https://www.googleapis.com/auth/drive.file", "email", "profile"],
        },
    },
    user: {
        additionalFields: {
            // We might want to store something, but default is fine
        }
    },
    account: {
        modelName: "account", // standard
    }
});
