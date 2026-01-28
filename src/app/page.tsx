"use client";
import { signIn } from "@/lib/auth-client";
import { MoveRight } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-4 dark:bg-gray-900">
      <div className="w-full max-w-md space-y-8 rounded-xl bg-white p-8 shadow-xl dark:bg-gray-800">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            GhostWriter AI
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Write in your own voice, powered by your Google Drive history.
          </p>
        </div>

        <div className="mt-8 space-y-6">
          <button
            onClick={() => signIn.social({ provider: "google", callbackURL: "/dashboard" })}
            className="group flex w-full items-center justify-center gap-2 rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white transition-all hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 dark:bg-white dark:text-black dark:hover:bg-gray-200"
          >
            <span>Continue with Google</span>
            <MoveRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </div>
  );
}
