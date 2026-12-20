import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import Editor from "@monaco-editor/react";
import { 
    Clock, Swords, Copy, Check, User, ArrowLeft, Play, 
    Trophy, AlertCircle, Share2, Sparkles, CheckCircle2, XCircle,
    Flame, Zap, HelpCircle, HeartHandshake, Eye, EyeOff
} from "lucide-react";
import axiosclient from "../axiosclient";

function DuelContestArena() {
    const { roomId } = useParams();
    const navigate = useNavigate();
    const { user } = useSelector((state) => state.slice1);

    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedLanguage, setSelectedLanguage] = useState("javascript");
    const [userCodes, setUserCodes] = useState({});
    const [testResults, setTestResults] = useState({});
    const [runningCode, setRunningCode] = useState(false);
    const [submittingDuel, setSubmittingDuel] = useState(false);
    const [copied, setCopied] = useState(false);
    const [duelCompleted, setDuelCompleted] = useState(false);
    const [finalResults, setFinalResults] = useState(null);

    // Active reaction toast
    const [latestReaction, setLatestReaction] = useState(null);
    const [revealedCodeUser, setRevealedCodeUser] = useState(null);

    // 30 minutes = 1800 seconds
    const [timeLeft, setTimeLeft] = useState(30 * 60);
    const timerRef = useRef(null);

    // Fetch Room Data
    const fetchRoom = async () => {
        try {
            const { data } = await axiosclient.get(`/contest/1v1/${roomId}`);
            setRoom(data);

            // Initialize default code if empty
            if (Object.keys(userCodes).length === 0 && data.questions) {
                const initial = {};
                data.questions.forEach((q, idx) => {
                    initial[idx] = "// Write your solution here\n";
                });
                setUserCodes(initial);
            }

            // Sync timer only when room is ACTIVE
            if (data.status === "active" && data.startedAt) {
                const elapsedSeconds = Math.floor((Date.now() - new Date(data.startedAt).getTime()) / 1000);
                const remaining = Math.max(0, 30 * 60 - elapsedSeconds);
                setTimeLeft(remaining);
            }

            // Check if latest reaction arrived
            if (data.reactions && data.reactions.length > 0) {
                const last = data.reactions[data.reactions.length - 1];
                setLatestReaction(last);
            }

            if (data.status === "completed" || data.results?.length >= 2) {
                setDuelCompleted(true);
                setFinalResults(data.results);
            }
        } catch (err) {
            console.error("Fetch room error:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRoom();
        // Polling room status every 3 seconds to detect opponent join / reactions
        const poll = setInterval(fetchRoom, 3000);
        return () => clearInterval(poll);
    }, [roomId]);

    // Timer Countdown ONLY when room is active (both players joined)
    useEffect(() => {
        if (loading || duelCompleted || room?.status !== "active") return;

        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    handleSubmitDuel();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, [loading, duelCompleted, room?.status]);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const handleCopyCode = () => {
        navigator.clipboard.writeText(roomId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const currentQuestion = room?.questions?.[currentQuestionIndex];

    const handleCodeChange = (val) => {
        setUserCodes(prev => ({
            ...prev,
            [currentQuestionIndex]: val
        }));
    };

    // Send Quick In-Game Reaction
    const handleSendReaction = async (emoji, text) => {
        try {
            await axiosclient.post(`/contest/1v1/${roomId}/reaction`, { emoji, text });
            setLatestReaction({
                senderName: user?.FirstName || "You",
                emoji,
                text
            });
        } catch (err) {
            console.error("Send reaction error:", err);
        }
    };

    // Run Code via Judge0
    const handleRunCode = async () => {
        if (!currentQuestion) return;
        setRunningCode(true);
        try {
            const { data } = await axiosclient.post(`/submit/run/${currentQuestion._id}`, {
                code: userCodes[currentQuestionIndex],
                language: selectedLanguage
            });
            setTestResults(prev => ({
                ...prev,
                [currentQuestionIndex]: data
            }));

            if (data.success === "accepted") {
                handleSendReaction("⚡", `Passed testcases for Q${currentQuestionIndex + 1}!`);
            }
        } catch (err) {
            setTestResults(prev => ({
                ...prev,
                [currentQuestionIndex]: {
                    success: "error",
                    errormessage: err.message
                }
            }));
        } finally {
            setRunningCode(false);
        }
    };

    // Submit Duel
    const handleSubmitDuel = async () => {
        if (submittingDuel) return;
        setSubmittingDuel(true);

        try {
            const answers = room.questions.map((q, idx) => ({
                problemId: q._id,
                code: userCodes[idx] || "",
                language: selectedLanguage,
                status: testResults[idx]?.success === "accepted" ? "accepted" : "wrong",
                passedTestCases: testResults[idx]?.testcasesPassed || 0
            }));

            const { data } = await axiosclient.post(`/contest/1v1/${roomId}/submit`, {
                answers
            });

            handleSendReaction("🎯", "Finished & submitted battle solutions!");
            setDuelCompleted(true);
            setFinalResults(data.results);
            fetchRoom();
        } catch (err) {
            console.error("Submit duel error:", err);
            setDuelCompleted(true);
            setFinalResults([
                { userId: user?._id || "you", score: 5 }
            ]);
        } finally {
            setSubmittingDuel(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center gap-4">
                <span className="loading loading-spinner loading-lg text-yellow-400"></span>
                <p className="font-serif text-lg text-zinc-400">Connecting to 1v1 Battle Arena...</p>
            </div>
        );
    }

    // ─────────────────────────────────────────────────────────────
    // 1. LOBBY SCREEN (Waiting for Player 2 to join)
    // ─────────────────────────────────────────────────────────────
    const isWaitingForGuest = room?.status === "waiting" || !room?.guestUser;

    if (isWaitingForGuest) {
        return (
            <div className="min-h-screen bg-black text-white p-6 flex flex-col items-center justify-center selection:bg-yellow-400 selection:text-black"
                 style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                <div className="max-w-2xl w-full bg-zinc-950 border border-zinc-900 p-8 md:p-12 text-center shadow-2xl relative">
                    <button
                        onClick={() => navigate("/")}
                        className="absolute top-6 left-6 text-zinc-500 hover:text-white flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                    >
                        <ArrowLeft size={16} /> Exit Lobby
                    </button>

                    <div className="w-16 h-16 rounded-none border border-yellow-400 bg-black text-yellow-400 flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(250,204,21,0.2)]">
                        <Swords size={32} />
                    </div>

                    <h1 className="text-3xl md:text-4xl font-black mb-2">
                        1-on-1 Battle Room Created
                    </h1>
                    <p className="text-sm text-zinc-400 mb-8 max-w-md mx-auto leading-relaxed">
                        Share this Room Code with your opponent. The <strong className="text-yellow-400">30-minute competition will start automatically</strong> once both players enter the arena.
                    </p>

                    {/* Room Code Card */}
                    <div className="p-6 bg-black border border-zinc-900 mb-8 max-w-md mx-auto">
                        <span className="text-xs uppercase font-bold text-zinc-500 tracking-widest block mb-2">Room Code</span>
                        <div className="text-4xl font-black tracking-widest font-mono text-yellow-400 select-all">
                            {roomId}
                        </div>
                        <div className="flex items-center justify-center gap-3 mt-4">
                            <button
                                onClick={handleCopyCode}
                                className="h-10 px-5 rounded-none border border-yellow-400 bg-black text-white hover:bg-yellow-400 hover:text-black font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5"
                            >
                                {copied ? <Check size={14} /> : <Copy size={14} />}
                                <span>{copied ? "Code Copied!" : "Copy Room Code"}</span>
                            </button>
                            <button
                                onClick={handleCopyLink}
                                className="h-10 px-5 rounded-none border border-zinc-800 bg-black text-zinc-300 hover:border-yellow-400 hover:text-yellow-400 font-bold text-xs uppercase tracking-wider transition-all flex items-center gap-1.5"
                            >
                                <Share2 size={14} />
                                <span>Copy Link</span>
                            </button>
                        </div>
                    </div>

                    {/* Both Players Status Slot */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg mx-auto text-left mb-6">
                        {/* Host Player (Player 1) */}
                        <div className="p-4 bg-black border border-yellow-400/40">
                            <span className="text-[10px] text-yellow-400 font-bold uppercase tracking-wider block">Host (Player 1)</span>
                            <div className="font-black text-base text-white mt-1 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                                <span>{room?.hostUser?.FirstName || user?.FirstName || "Host"}</span>
                            </div>
                            <span className="text-xs text-zinc-500 mt-1 block">In Lobby · Ready</span>
                        </div>

                        {/* Guest Slot (Awaiting) */}
                        <div className="p-4 bg-black border border-zinc-800 border-dashed animate-pulse">
                            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Opponent (Player 2)</span>
                            <div className="font-bold text-sm text-zinc-400 mt-1 flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-zinc-600 inline-block" />
                                <span>Waiting for opponent...</span>
                            </div>
                            <span className="text-xs text-zinc-600 mt-1 block">Enter code above to join</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-center gap-2 text-xs text-zinc-500">
                        <Clock size={14} className="text-yellow-400" />
                        <span>Timer is paused at 30:00 until opponent joins.</span>
                    </div>
                </div>
            </div>
        );
    }

    // ─────────────────────────────────────────────────────────────
    // 2. RESULTS SCREEN (After 30 Mins or Both Submit)
    // ─────────────────────────────────────────────────────────────
    if (duelCompleted) {
        const hostScore = finalResults?.find(r => r.userId?.toString() === room?.hostUser?._id?.toString())?.score || 0;
        const guestScore = finalResults?.find(r => r.userId?.toString() === room?.guestUser?._id?.toString())?.score || 0;

        const isUserHost = user?._id?.toString() === room?.hostUser?._id?.toString();
        const userScore = isUserHost ? hostScore : guestScore;
        const oppScore = isUserHost ? guestScore : hostScore;
        const opponentName = isUserHost ? (room?.guestUser?.FirstName || "Challenger") : (room?.hostUser?.FirstName || "Host");

        return (
            <div className="min-h-screen bg-black text-white p-6 flex items-center justify-center selection:bg-yellow-400 selection:text-black"
                 style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                <div className="max-w-2xl w-full bg-zinc-950 border border-zinc-900 p-8 md:p-12 shadow-2xl text-center">
                    <div className="w-20 h-20 rounded-none border border-yellow-400 bg-black text-yellow-400 flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(250,204,21,0.3)]">
                        <Trophy size={38} />
                    </div>

                    <h1 className="text-4xl md:text-5xl font-black mb-2">
                        {userScore > oppScore ? "🏆 Victory!" : userScore < oppScore ? "Defeat" : "🤝 Draw Match"}
                    </h1>
                    <p className="text-sm text-zinc-400 mb-8">
                        1-on-1 Duel Clash · Room: <strong className="text-yellow-400 font-mono">{roomId}</strong>
                    </p>

                    {/* Both Players Comparison */}
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div className="bg-black border border-yellow-400 p-5 text-left">
                            <span className="text-[10px] text-yellow-400 font-bold uppercase tracking-wider block">You ({user?.FirstName || "Player"})</span>
                            <div className="text-4xl font-black text-white mt-1">{userScore} <span className="text-sm text-zinc-500 font-normal">/ 10 pts</span></div>
                            <span className="text-xs text-zinc-400 mt-1 block">Submissions Evaluated</span>
                        </div>

                        <div className="bg-black border border-zinc-800 p-5 text-left">
                            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Opponent ({opponentName})</span>
                            <div className="text-4xl font-black text-white mt-1">{oppScore} <span className="text-sm text-zinc-500 font-normal">/ 10 pts</span></div>
                            <span className="text-xs text-zinc-400 mt-1 block">Submissions Evaluated</span>
                        </div>
                    </div>

                    {/* Post-Match Code Reveal */}
                    <div className="border border-zinc-900 bg-black p-5 text-left mb-8">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="font-bold text-sm uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                                <Eye size={16} className="text-yellow-400" />
                                <span>Post-Match Code Reveal</span>
                            </h3>
                            <button
                                onClick={() => setRevealedCodeUser(prev => prev ? null : "opponent")}
                                className="text-xs text-yellow-400 hover:underline font-bold"
                            >
                                {revealedCodeUser ? "Hide Opponent Code" : "Inspect Opponent Code"}
                            </button>
                        </div>

                        {revealedCodeUser ? (
                            <div className="space-y-4">
                                {room?.questions?.map((q, qIdx) => {
                                    const oppSubmission = room?.submissions?.find(s => 
                                        s.userId?.toString() !== user?._id?.toString() && 
                                        s.problemId?.toString() === q._id?.toString()
                                    );
                                    return (
                                        <div key={qIdx} className="bg-zinc-950 p-4 border border-zinc-900 text-xs font-mono">
                                            <div className="font-bold text-yellow-400 mb-2">Q{qIdx + 1}: {q.title} (Opponent's Solution)</div>
                                            {oppSubmission?.code ? (
                                                <pre className="text-zinc-300 overflow-x-auto whitespace-pre">{oppSubmission.code}</pre>
                                            ) : (
                                                <div className="text-zinc-600 italic">No code submitted by opponent for this question.</div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="text-xs text-zinc-500">
                                Click "Inspect Opponent Code" to review how {opponentName} approached and solved these questions.
                            </p>
                        )}
                    </div>

                    <button
                        onClick={() => navigate("/")}
                        className="h-12 px-8 rounded-none border border-yellow-400 bg-black text-white hover:bg-yellow-400 hover:text-black font-black text-xs uppercase tracking-wider transition-all"
                    >
                        Return to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    // ─────────────────────────────────────────────────────────────
    // 3. ACTIVE ARENA (Both Players in Room)
    // ─────────────────────────────────────────────────────────────
    return (
        <div className="min-h-screen bg-black text-white flex flex-col selection:bg-yellow-400 selection:text-black"
             style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>

            {/* Top Bar */}
            <header className="h-16 border-b border-zinc-900 bg-black px-4 md:px-8 flex items-center justify-between sticky top-0 z-30">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate("/")} className="text-zinc-500 hover:text-white flex items-center gap-1 text-xs font-bold uppercase tracking-wider">
                        <ArrowLeft size={16} /> Exit
                    </button>
                    <div className="h-5 w-px bg-zinc-800 hidden md:block" />
                    <div className="flex items-center gap-2">
                        <Swords className="text-yellow-400" size={18} />
                        <span className="font-black text-base text-white">1v1 Duel Arena</span>
                    </div>

                    <button 
                        onClick={handleCopyCode}
                        className="px-3 py-1 rounded-none border border-yellow-400/50 bg-black text-yellow-400 font-mono tracking-wider text-xs gap-1 hover:bg-yellow-400 hover:text-black transition-all flex items-center"
                        title="Click to copy room code"
                    >
                        {copied ? <Check size={12} /> : <Copy size={12} />}
                        ROOM: {roomId}
                    </button>
                </div>

                {/* Center: Both Players' Real Profile Names */}
                <div className="hidden lg:flex items-center gap-3 bg-zinc-950 border border-zinc-900 px-4 py-1.5 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-white">
                        <span className="w-2 h-2 rounded-full bg-yellow-400" />
                        <span>{room?.hostUser?.FirstName || "Host"}</span>
                    </div>
                    <span className="text-yellow-400 font-black italic">VS</span>
                    <div className="flex items-center gap-1.5 font-bold text-emerald-400">
                        <span className="w-2 h-2 rounded-full bg-emerald-400" />
                        <span>{room?.guestUser?.FirstName || "Challenger"}</span>
                    </div>
                </div>

                {/* Right: Live Timer & Finish */}
                <div className="flex items-center gap-4">
                    <div className={`flex items-center gap-1.5 px-3 py-1 font-mono font-bold text-sm border
                        ${timeLeft <= 180 ? "bg-rose-500/10 text-rose-400 border-rose-500/40 animate-pulse" : "bg-black text-yellow-400 border-yellow-400/40"}`}>
                        <Clock size={15} />
                        <span>{formatTime(timeLeft)}</span>
                    </div>

                    <button
                        onClick={handleSubmitDuel}
                        disabled={submittingDuel}
                        className="h-9 px-4 rounded-none border border-yellow-400 bg-black text-white hover:bg-yellow-400 hover:text-black font-black text-xs uppercase tracking-wider transition-all"
                    >
                        {submittingDuel ? <span className="loading loading-spinner loading-xs" /> : "Finish Battle"}
                    </button>
                </div>
            </header>

            {/* Reaction Toast Notification */}
            {latestReaction && (
                <div className="bg-yellow-400 text-black py-1 px-4 text-xs font-bold text-center flex items-center justify-center gap-2">
                    <span>{latestReaction.emoji}</span>
                    <span><strong>{latestReaction.senderName}:</strong> {latestReaction.text}</span>
                </div>
            )}

            {/* Question Selector Tabs */}
            <div className="border-b border-zinc-900 bg-zinc-950 px-4 md:px-8 py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {room?.questions?.map((q, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentQuestionIndex(idx)}
                            className={`px-4 py-1.5 rounded-none text-xs font-bold border transition-all cursor-pointer select-none uppercase tracking-wider
                                ${currentQuestionIndex === idx
                                    ? "bg-yellow-400 text-black border-yellow-400 font-black"
                                    : "bg-black border-zinc-800 text-zinc-400 hover:border-yellow-400 hover:text-white"}`}
                        >
                            Battle Q{idx + 1}: {q.title}
                        </button>
                    ))}
                </div>

                {/* Quick In-Game Reactions Tray */}
                <div className="hidden sm:flex items-center gap-1.5">
                    <span className="text-[10px] text-zinc-500 uppercase font-bold mr-1">React:</span>
                    {[
                        { emoji: "⚡", text: "Running tests!" },
                        { emoji: "🔥", text: "Solved Q1!" },
                        { emoji: "🤯", text: "Tricky edge case!" },
                        { emoji: "🤝", text: "Good luck!" }
                    ].map((r, i) => (
                        <button
                            key={i}
                            onClick={() => handleSendReaction(r.emoji, r.text)}
                            className="px-2 py-0.5 border border-zinc-800 hover:border-yellow-400 text-xs bg-black text-zinc-300 hover:text-yellow-400 transition-colors"
                            title={r.text}
                        >
                            {r.emoji}
                        </button>
                    ))}
                </div>
            </div>

            {/* Split Arena: Independent Workspace */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-black text-white">
                {/* Left: Problem Details */}
                <div className="lg:w-1/2 p-6 overflow-y-auto border-r border-zinc-900 space-y-4">
                    <div className="flex items-center justify-between">
                        <h2 className="text-2xl font-black text-white">
                            {currentQuestionIndex + 1}. {currentQuestion?.title}
                        </h2>
                        <span className="px-2.5 py-0.5 rounded-none text-xs font-bold uppercase border bg-black text-yellow-400 border-yellow-400">
                            {currentQuestion?.difficulty} · 5 Points
                        </span>
                    </div>

                    <div className="prose prose-invert text-base leading-relaxed text-zinc-300 whitespace-pre-line">
                        {currentQuestion?.description}
                    </div>

                    {currentQuestion?.visibletestCases && (
                        <div className="space-y-3 pt-4 border-t border-zinc-900">
                            <h4 className="font-bold text-sm text-zinc-400 uppercase tracking-wider">Example Test Cases</h4>
                            {currentQuestion.visibletestCases.map((tc, idx) => (
                                <div key={idx} className="bg-zinc-950 border border-zinc-900 rounded-none p-3 font-mono text-xs space-y-1">
                                    <div><span className="text-zinc-500 font-bold">Input: </span><span className="text-yellow-400">{tc.input}</span></div>
                                    <div><span className="text-zinc-500 font-bold">Output: </span><span className="text-emerald-400">{tc.Output}</span></div>
                                    {tc.explanation && <div className="text-zinc-500 italic pt-1">{tc.explanation}</div>}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Right: Private Independent Monaco Editor */}
                <div className="lg:w-1/2 flex flex-col bg-black">
                    <div className="h-11 border-b border-zinc-900 bg-zinc-950 px-4 flex items-center justify-between">
                        <select
                            value={selectedLanguage}
                            onChange={(e) => setSelectedLanguage(e.target.value)}
                            className="select select-bordered select-xs font-mono bg-black border-zinc-800 text-white text-xs rounded-none"
                        >
                            <option value="javascript">JavaScript</option>
                            <option value="c++">C++</option>
                            <option value="java">Java</option>
                            <option value="python">Python</option>
                        </select>

                        <button
                            onClick={handleRunCode}
                            disabled={runningCode}
                            className="h-7 px-3 rounded-none border border-yellow-400 bg-black text-white hover:bg-yellow-400 hover:text-black font-bold text-xs uppercase transition-all"
                        >
                            {runningCode ? <span className="loading loading-spinner loading-xs" /> : <Play size={12} />}
                            Run Tests
                        </button>
                    </div>

                    <div className="flex-1 min-h-[350px]">
                        <Editor
                            height="100%"
                            language={selectedLanguage === "c++" ? "cpp" : selectedLanguage}
                            theme="vs-dark"
                            value={userCodes[currentQuestionIndex] || ""}
                            onChange={handleCodeChange}
                            options={{
                                fontSize: 14,
                                minimap: { enabled: false },
                                scrollBeyondLastLine: false,
                                automaticLayout: true,
                                tabSize: 4
                            }}
                        />
                    </div>

                    {testResults[currentQuestionIndex] && (
                        <div className="border-t border-zinc-900 bg-zinc-950 p-3 font-mono text-xs text-white">
                            <span className="font-bold text-yellow-400">Result: </span>
                            <span>{testResults[currentQuestionIndex].success?.toUpperCase()}</span>
                            {testResults[currentQuestionIndex].errormessage && (
                                <pre className="text-rose-400 mt-1">{testResults[currentQuestionIndex].errormessage}</pre>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default DuelContestArena;
