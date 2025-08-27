import { useState, useEffect } from "react";

// Simulating uuid generation since we don't have access to the actual uuid package
const generateUUID = () => {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
};

function Agent() {
    const [file, setFile] = useState(null);
    const [question, setQuestion] = useState("");
    const [sessionId, setSessionId] = useState(generateUUID());
    const [chatHistory, setChatHistory] = useState([]);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    // Reset session and clear chat history
    const handleNewSession = () => {
        setSessionId(generateUUID());
        setChatHistory([]);
        setFile(null);
        setQuestion("");
        setError("");
    };

    const handleSubmit = async () => {
        if (!file || !question) {
            setError("Please upload a file and enter a question");
            return;
        }

        setIsLoading(true);
        setError("");

        const formData = new FormData();
        formData.append("file", file);
        formData.append("question", question);
        formData.append("session_id", sessionId);

        try {
            const res = await fetch("http://127.0.0.1:8000/qa", {
                method: "POST",
                body: formData,
            });

            if (res.ok) {
                const data = await res.json();
                setChatHistory([
                    ...chatHistory,
                    { type: "question", content: question },
                    {
                        type: "answer",
                        content: data.answer,
                        transcript: data.transcript || "",
                        caption: data.caption || "",
                    },
                ]);
                setQuestion("");
            } else {
                const errorData = await res.json();
                setError(errorData.detail || "Error fetching answer");
            }
        } catch (err) {
            setError("Failed to connect to the server");
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit();
        }
    };

    const formatSessionId = (id) => {
        return id.substring(0, 8) + "...";
    };

    const getFileIcon = () => {
        if (!file) return "📁";
        const type = file.type;
        if (type.startsWith("image/")) return "🖼️";
        if (type.startsWith("audio/")) return "🎵";
        if (type.startsWith("video/")) return "🎬";
        return "📄";
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
            <div className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full mb-4">
                        <span className="text-2xl">🤖</span>
                    </div>
                    <h1 className="text-4xl font-bold text-white mb-2">Sight and Sound Agent</h1>
                    <p className="text-slate-300">Ask questions about your audio, image, or video files, you can summarize video context as well.</p>
                </div>

                {/* Session Controls */}
                <div className="flex items-center justify-between mb-8 p-4 bg-slate-800/50 backdrop-blur-sm rounded-xl border border-slate-700">
                    <div className="flex items-center space-x-3">
                        <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                        <span className="text-slate-300 text-sm">
                            Session: <span className="font-mono text-blue-400">{formatSessionId(sessionId)}</span>
                        </span>
                    </div>
                    <button
                        onClick={handleNewSession}
                        className="flex items-center space-x-2 bg-gradient-to-r from-red-500 to-pink-600 text-white px-4 py-2 rounded-lg hover:from-red-600 hover:to-pink-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
                    >
                        <span>🔄</span>
                        <span>New Session</span>
                    </button>
                </div>

                <div className="grid lg:grid-cols-2 gap-8">
                    {/* Left Column - Input */}
                    <div className="space-y-6">
                        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700 shadow-xl">
                            <h2 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
                                <span>📝</span>
                                <span>Ask Your Question</span>
                            </h2>

                            <div className="space-y-6">
                                {/* File Upload */}
                                <div className="space-y-3">
                                    <label className="block text-sm font-medium text-slate-300">
                                        Upload File
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="file"
                                            accept="audio/*,image/jpeg,image/png,video/mp4"
                                            onChange={(e) => setFile(e.target.files[0])}
                                            className="hidden"
                                            id="file-upload"
                                        />
                                        <label
                                            htmlFor="file-upload"
                                            className="flex items-center justify-center w-full p-6 border-2 border-dashed border-slate-600 rounded-xl cursor-pointer hover:border-blue-500 hover:bg-slate-700/30 transition-all duration-200"
                                        >
                                            <div className="text-center">
                                                <div className="text-4xl mb-2">{getFileIcon()}</div>
                                                {file ? (
                                                    <div>
                                                        <p className="text-sm text-blue-400 font-medium">{file.name}</p>
                                                        <p className="text-xs text-slate-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                                    </div>
                                                ) : (
                                                    <div>
                                                        <p className="text-slate-300 font-medium">Choose a file</p>
                                                        <p className="text-xs text-slate-400">Audio, Image, or Video</p>
                                                    </div>
                                                )}
                                            </div>
                                        </label>
                                    </div>
                                </div>

                                {/* Question Input */}
                                <div className="space-y-3">
                                    <label className="block text-sm font-medium text-slate-300">
                                        Your Question
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="text"
                                            value={question}
                                            onChange={(e) => setQuestion(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            placeholder="What would you like to know about this file?"
                                            className="w-full px-4 py-3 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                                        />
                                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400">

                                        </div>
                                    </div>
                                    <p className="text-xs text-slate-400">Press Enter to submit</p>
                                </div>

                                {/* Submit Button */}
                                <button
                                    onClick={handleSubmit}
                                    disabled={isLoading}
                                    className={`w-full py-3 rounded-xl text-white font-medium transition-all duration-200 transform ${
                                        isLoading
                                            ? "bg-slate-600 cursor-not-allowed"
                                            : "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 hover:scale-[1.02] shadow-lg hover:shadow-blue-500/25"
                                    }`}
                                >
                                    {isLoading ? (
                                        <div className="flex items-center justify-center space-x-2">
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            <span>Processing...</span>
                                        </div>
                                    ) : (
                                        <div className="flex items-center justify-center space-x-2">
                                            <span></span>
                                            <span>Ask Question</span>
                                        </div>
                                    )}
                                </button>
                            </div>

                            {/* Error Display */}
                            {error && (
                                <div className="mt-6 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                                    <div className="flex items-center space-x-2 text-red-400">
                                        <span>⚠️</span>
                                        <span className="font-medium">Error</span>
                                    </div>
                                    <p className="text-red-300 text-sm mt-1">{error}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Column - Chat History */}
                    <div className="space-y-6">
                        {chatHistory.length > 0 ? (
                            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 border border-slate-700 shadow-xl">
                                <h2 className="text-xl font-semibold text-white mb-6 flex items-center space-x-2">
                                    <span>💬</span>
                                    <span>Conversation</span>
                                </h2>

                                <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                                    {chatHistory.map((item, index) => (
                                        <div key={index} className="space-y-3">
                                            {item.type === "question" ? (
                                                <div className="flex justify-end">
                                                    <div className="max-w-xs lg:max-w-sm xl:max-w-md">
                                                        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl px-4 py-3 text-white">
                                                            <p className="text-sm font-medium mb-1">You asked:</p>
                                                            <p>{item.content}</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex justify-start">
                                                    <div className="max-w-xs lg:max-w-sm xl:max-w-md">
                                                        <div className="bg-slate-700/50 rounded-xl px-4 py-3 border border-slate-600">
                                                            <div className="flex items-center space-x-2 mb-2">
                                                                <span className="text-sm">🤖</span>
                                                                <p className="text-sm font-medium text-blue-400">AI Response:</p>
                                                            </div>
                                                            <p className="text-slate-200 text-sm leading-relaxed">{item.content}</p>

                                                            {item.transcript && (
                                                                <div className="mt-3 p-3 bg-slate-600/30 rounded-lg">
                                                                    <p className="text-xs font-medium text-slate-300 mb-1">📝 Transcript:</p>
                                                                    <p className="text-xs text-slate-400">{item.transcript}</p>
                                                                </div>
                                                            )}

                                                            {item.caption && (
                                                                <div className="mt-3 p-3 bg-slate-600/30 rounded-lg">
                                                                    <p className="text-xs font-medium text-slate-300 mb-1">🏷️ Caption:</p>
                                                                    <p className="text-xs text-slate-400">{item.caption}</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="bg-slate-800/30 backdrop-blur-sm rounded-xl p-8 border border-slate-700/50 text-center">
                                <div className="text-6xl mb-4 opacity-50">💭</div>
                                <h3 className="text-lg font-medium text-slate-300 mb-2">No conversations yet</h3>
                                <p className="text-slate-400 text-sm">Upload a file and ask a question to get started</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Agent;