"use client";
import { useState, useEffect } from "react";
import { getFolders, generateDraft, reviewDraft, finalizeDraft, saveDocumentToDrive } from "@/app/actions";
import { Loader2, PenTool, CheckCircle, FileText, ArrowRight, Sparkles, Save } from "lucide-react";
import clsx from "clsx";

export default function Dashboard() {
    const [folders, setFolders] = useState<any[]>([]);
    const [selectedFolder, setSelectedFolder] = useState("");
    const [topic, setTopic] = useState("");
    const [format, setFormat] = useState("Twitter Thread");

    const [stage, setStage] = useState<"IDLE" | "GENERATING" | "DRAFT" | "REVIEWING" | "REVIEWED" | "FINALIZING" | "COMPLETED">("IDLE");
    const [draft, setDraft] = useState("");
    const [review, setReview] = useState("");
    const [final, setFinal] = useState("");

    useEffect(() => {
        getFolders().then((f) => {
            if (f) setFolders(f);
        });
    }, []);

    const handleGenerate = async () => {
        if (!selectedFolder || !topic) return;
        setStage("GENERATING");
        try {
            const res = await generateDraft(selectedFolder, topic, format);
            setDraft(res as string);
            setStage("DRAFT");
        } catch (e) {
            console.error(e);
            alert("Error generating draft. Make sure you are logged in and have synced Drive.");
            setStage("IDLE");
        }
    };

    const handleReview = async () => {
        setStage("REVIEWING");
        try {
            const res = await reviewDraft(draft);
            setReview(res as string);
            setStage("REVIEWED");
        } catch (e) {
            console.error(e);
            setStage("DRAFT");
        }
    };

    const handleFinalize = async () => {
        setStage("FINALIZING");
        try {
            const res = await finalizeDraft(draft, review);
            setFinal(res as string);
            setStage("COMPLETED");
        } catch (e) {
            console.error(e);
            setStage("REVIEWED");
        }
    };

    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        if (!final || !selectedFolder) return;
        setIsSaving(true);
        try {
            const res = await saveDocumentToDrive(selectedFolder, `${topic} - Final Draft`, final);
            if (res.success) {
                alert("Saved to Drive!");
            } else {
                alert("Failed to save.");
            }
        } catch (e) {
            console.error(e);
            alert("Error saving file.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 p-6 md:p-12 dark:bg-gray-950">
            <header className="mb-12 flex items-center justify-between">
                <h1 className="text-2xl font-bold dark:text-white">Workspace</h1>
                <div className="text-sm text-gray-500">Connected to Drive</div>
            </header>

            <main className="mx-auto max-w-5xl space-y-8">
                {/* Configuration Section */}
                <div className="rounded-2xl border bg-white p-8 shadow-sm dark:bg-gray-900 dark:border-gray-800">
                    <h2 className="mb-6 text-xl font-semibold dark:text-white">Drafting Configuration</h2>
                    <div className="grid gap-6 md:grid-cols-3">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Context Source (Drive)</label>
                            <select
                                value={selectedFolder}
                                onChange={(e) => setSelectedFolder(e.target.value)}
                                className="w-full rounded-md border p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                            >
                                <option value="">Select a folder...</option>
                                {folders.map((f) => (
                                    <option key={f.id} value={f.id}>
                                        {f.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Target Format</label>
                            <select
                                value={format}
                                onChange={(e) => setFormat(e.target.value)}
                                className="w-full rounded-md border p-2 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                            >
                                <option>Twitter Thread</option>
                                <option>Blog Post</option>
                                <option>Medium Article</option>
                                <option>LinkedIn Post</option>
                            </select>
                        </div>

                        <div className="space-y-2 md:col-span-3">
                            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Topic / Idea</label>
                            <textarea
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                placeholder="What do you want to write about?"
                                className="w-full rounded-md border p-3 text-sm dark:bg-gray-800 dark:border-gray-700 dark:text-white"
                                rows={3}
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end">
                        <button
                            onClick={handleGenerate}
                            disabled={!selectedFolder || !topic || stage !== "IDLE"}
                            className={clsx(
                                "flex items-center gap-2 rounded-lg px-6 py-2.5 font-medium text-white transition-all",
                                stage === "IDLE"
                                    ? "bg-blue-600 hover:bg-blue-700"
                                    : "bg-gray-400 cursor-not-allowed"
                            )}
                        >
                            {stage === "GENERATING" ? <Loader2 className="animate-spin h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                            Generate First Draft
                        </button>
                    </div>
                </div>

                {/* Pipeline Results */}
                {stage !== "IDLE" && stage !== "GENERATING" && (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {/* Draft Column */}
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-sm font-semibold text-blue-600">
                                <PenTool className="h-4 w-4" /> Step 1: Writer Agent
                            </div>
                            <div className="min-h-[300px] whitespace-pre-wrap rounded-xl border bg-white p-6 text-sm leading-relaxed shadow-sm dark:bg-gray-900 dark:border-gray-800 dark:text-gray-300">
                                {draft}
                            </div>
                        </div>

                        {/* Review Column */}
                        {(stage === "DRAFT" || stage === "REVIEWING" || stage === "REVIEWED" || stage === "FINALIZING" || stage === "COMPLETED") && (
                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2 text-sm font-semibold text-purple-600">
                                        <CheckCircle className="h-4 w-4" /> Step 2: Reviewer Agent
                                    </div>
                                    {stage === "DRAFT" && (
                                        <button onClick={handleReview} className="text-xs underline">Start Review</button>
                                    )}
                                </div>
                                <div className="min-h-[300px] whitespace-pre-wrap rounded-xl border bg-white p-6 text-sm leading-relaxed shadow-sm dark:bg-gray-900 dark:border-gray-800 dark:text-gray-300">
                                    {stage === "REVIEWING" ? (
                                        <div className="flex h-full items-center justify-center text-gray-400">
                                            <Loader2 className="animate-spin h-6 w-6" />
                                        </div>
                                    ) : review}
                                    {stage === "DRAFT" && !review && (
                                        <button onClick={handleReview} className="w-full rounded border border-purple-200 bg-purple-50 py-2 text-sm font-medium text-purple-700 hover:bg-purple-100">
                                            Analyze Draft
                                        </button>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Final Column */}
                        {(stage === "FINALIZING" || stage === "COMPLETED") && (
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-sm font-semibold text-green-600">
                                    <FileText className="h-4 w-4" /> Step 3: Editor Agent
                                </div>
                                <div className="min-h-[300px] whitespace-pre-wrap rounded-xl border bg-white p-6 text-sm leading-relaxed shadow-sm dark:bg-gray-900 dark:border-gray-800 dark:text-gray-300">
                                    {stage === "FINALIZING" ? (
                                        <div className="flex h-full items-center justify-center text-gray-400">
                                            <Loader2 className="animate-spin h-6 w-6" />
                                        </div>
                                    ) : final}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Action Bar for Pipeline */}
                {stage === "REVIEWED" && (
                    <div className="flex justify-center pt-8">
                        <button
                            onClick={handleFinalize}
                            className="flex items-center gap-2 rounded-full bg-green-600 px-8 py-3 font-semibold text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
                        >
                            Apply Edits & Finalize <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                )}

                {stage === "COMPLETED" && (
                    <div className="flex justify-center gap-4 pt-8">
                        <div className="rounded-full bg-green-100 px-6 py-2 text-sm font-medium text-green-800">
                            Process Complete!
                        </div>
                        <button
                            onClick={handleSave}
                            disabled={isSaving}
                            className="flex items-center gap-2 rounded-full bg-blue-600 px-6 py-2 text-sm font-medium text-white shadow-lg transition-transform hover:bg-blue-700 disabled:opacity-50"
                        >
                            {isSaving ? <Loader2 className="animate-spin h-4 w-4" /> : <Save className="h-4 w-4" />}
                            Save to Drive
                        </button>
                    </div>
                )}

            </main>
        </div>
    );
}
