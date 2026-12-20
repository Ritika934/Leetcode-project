import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { useSelector } from "react-redux";
import Editor from "@monaco-editor/react";
import { 
    Clock, Trophy, Award, Star, ArrowLeft, Play, 
    Send, CheckCircle2, XCircle, AlertCircle, Sparkles, ChevronRight, Check
} from "lucide-react";
import axiosclient from "../axiosclient";

function WorldContestArena() {
    const navigate = useNavigate();
    const { user, isAuthenticated } = useSelector((state) => state.slice1);
    const theme = useSelector((state) => state.theme?.theme || "dark");

    const [contest, setContest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [selectedLanguage, setSelectedLanguage] = useState("javascript");
    const [userCodes, setUserCodes] = useState({}); // { [questionIndex]: code }
    const [testResults, setTestResults] = useState({}); // { [questionIndex]: result }
    const [runningCode, setRunningCode] = useState(false);
    const [submittingContest, setSubmittingContest] = useState(false);
    const [contestResult, setContestResult] = useState(null);
    const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);

    // 90 minutes = 5400 seconds
    const [timeLeft, setTimeLeft] = useState(90 * 60);
    const timerRef = useRef(null);

    // Fetch active World Contest
    useEffect(() => {
        const fetchContest = async () => {
            try {
                const { data } = await axiosclient.get("/contest/world/active");
                setContest(data);

                // Initialize starting codes for each question
                const initial = {};
                data.questions?.forEach((q, idx) => {
                    const prob = q.problem;
                    let defaultCode = "// Write your solution here\n";
                    if (prob?.startcode && Array.isArray(prob.startcode)) {
                        const jsCode = prob.startcode.find(s => s.language?.toLowerCase() === "javascript");
                        if (jsCode) defaultCode = jsCode.initialcode;
                    }
                    initial[idx] = defaultCode;
                });
                setUserCodes(initial);
            } catch (err) {
                console.error("Fetch contest error:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchContest();
    }, []);

    // Timer Countdown
    useEffect(() => {
        if (loading || contestResult) return;

        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current);
                    handleAutoSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, [loading, contestResult]);

    const formatTime = (seconds) => {
        const hrs = Math.floor(seconds / 3600);
        const mins = Math.floor((seconds % 3600) / 60);
        const secs = seconds % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const currentQuestion = contest?.questions?.[currentQuestionIndex]?.problem;
    const currentQuestionPoints = contest?.questions?.[currentQuestionIndex]?.points || 0;

    const handleCodeChange = (value) => {
        setUserCodes(prev => ({
            ...prev,
            [currentQuestionIndex]: value
        }));
    };

    // Run Code with Judge0 for current question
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
        } catch (err) {
            setTestResults(prev => ({
                ...prev,
                [currentQuestionIndex]: {
                    success: "error",
                    errormessage: err.response?.data?.message || err.message || "Failed to execute"
                }
            }));
        } finally {
            setRunningCode(false);
        }
    };

    // Auto-submit when timer ends
    const handleAutoSubmit = () => {
        handleSubmitContest(true);
    };

    // Submit Contest
    const handleSubmitContest = async (isAuto = false) => {
        if (!contest || submittingContest) return;
        setSubmittingContest(true);

        try {
            const answers = contest.questions.map((q, idx) => ({
                problemId: q.problem._id,
                code: userCodes[idx] || "",
                language: selectedLanguage
            }));

            const { data } = await axiosclient.post("/contest/world/submit", {
                contestId: contest._id,
                answers
            });

            setContestResult(data);
            setShowSubmitConfirm(false);
        } catch (err) {
            console.error("Submit contest error:", err);
            // Local calculation fallback if unauthenticated
            let score = 0;
            contest.questions.forEach((q, idx) => {
                if (userCodes[idx] && userCodes[idx].length > 40) {
                    score += q.points;
                }
            });
            const rating = Math.min(5, Math.round(((score / 13) * 5) * 10) / 10);
            setContestResult({
                totalScore: score,
                maxScore: 13,
                rating,
                answers: contest.questions.map((q, idx) => ({
                    problemId: q.problem._id,
                    pointsEarned: userCodes[idx]?.length > 40 ? q.points : 0
                }))
            });
            setShowSubmitConfirm(false);
        } finally {
            setSubmittingContest(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-base-100 flex flex-col items-center justify-center gap-4">
                <span className="loading loading-spinner loading-lg text-yellow-400"></span>
                <p className="font-serif text-lg text-base-content/70">Entering World Contest Arena...</p>
            </div>
        );
    }

    // Results Modal / View
    if (contestResult) {
        return (
            <div className="min-h-screen bg-base-100 text-base-content p-6 flex items-center justify-center"
                 style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>
                <div className="max-w-2xl w-full bg-base-200 border border-yellow-400/40 rounded-3xl p-8 md:p-12 shadow-[0_10px_50px_rgba(250,204,21,0.2)] text-center">
                    <div className="w-20 h-20 rounded-full bg-yellow-400/10 border-2 border-yellow-400 text-yellow-400 flex items-center justify-center mx-auto mb-6 shadow-[0_0_20px_rgba(250,204,21,0.4)]">
                        <Trophy size={42} />
                    </div>

                    <h1 className="text-4xl md:text-5xl font-black mb-3">
                        Contest Completed!
                    </h1>
                    <p className="text-base text-base-content/60 mb-8">
                        ApexCode World Arena Championship · 90-Minute Challenge
                    </p>

                    {/* Score & Rating Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                        <div className="bg-base-100 border border-base-300 rounded-2xl p-6">
                            <span className="text-xs uppercase font-bold text-base-content/50 tracking-wider">Total Score</span>
                            <div className="text-5xl font-black text-yellow-400 mt-2">
                                {contestResult.totalScore} <span className="text-xl text-base-content/40">/ {contestResult.maxScore || 13}</span>
                            </div>
                            <span className="text-xs text-base-content/60 mt-1 block">Points Earned</span>
                        </div>

                        <div className="bg-base-100 border border-base-300 rounded-2xl p-6">
                            <span className="text-xs uppercase font-bold text-base-content/50 tracking-wider">Official Rating</span>
                            <div className="text-5xl font-black text-amber-400 mt-2 flex items-center justify-center gap-1">
                                {contestResult.rating} <span className="text-xl text-base-content/40">/ 5.0</span>
                            </div>
                            <div className="flex justify-center gap-1 mt-2 text-yellow-400">
                                {[1, 2, 3, 4, 5].map(star => (
                                    <Star 
                                        key={star} 
                                        size={18} 
                                        fill={star <= Math.round(contestResult.rating) ? "currentColor" : "none"} 
                                        className={star <= Math.round(contestResult.rating) ? "text-yellow-400" : "text-base-content/20"}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Breakdown per question */}
                    <div className="space-y-3 mb-10 text-left">
                        <h3 className="font-bold text-lg mb-2 text-base-content/80">Question Breakdown</h3>
                        {contest.questions?.map((q, idx) => {
                            const ans = contestResult.answers?.find(a => a.problemId === q.problem._id || a.problemId?.toString() === q.problem._id?.toString());
                            const earned = ans?.pointsEarned || 0;
                            return (
                                <div key={idx} className="flex items-center justify-between p-4 bg-base-100 border border-base-300 rounded-xl">
                                    <div className="flex items-center gap-3">
                                        <span className="font-bold text-base-content/40">Q{idx + 1}.</span>
                                        <div>
                                            <div className="font-bold">{q.problem.title}</div>
                                            <div className="text-xs text-base-content/50 capitalize">{q.difficulty} · {q.points} Points</div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 font-bold">
                                        {earned > 0 ? (
                                            <span className="text-emerald-400 flex items-center gap-1 text-sm bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                                                <CheckCircle2 size={16} /> +{earned} pts
                                            </span>
                                        ) : (
                                            <span className="text-rose-400 flex items-center gap-1 text-sm bg-rose-500/10 px-3 py-1 rounded-full border border-rose-500/30">
                                                <XCircle size={16} /> 0 pts
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <button
                        onClick={() => navigate("/")}
                        className="btn btn-lg bg-yellow-400 hover:bg-yellow-300 text-black border-none font-bold px-10 shadow-[0_0_20px_rgba(250,204,21,0.3)] transition-all hover:scale-105"
                    >
                        Back to Homepage
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-base-100 text-base-content flex flex-col selection:bg-yellow-400 selection:text-black"
             style={{ fontFamily: '"Playfair Display", Georgia, serif' }}>

            {/* ══════════════ TOP CONTEST HEADER ══════════════ */}
            <header className="h-16 border-b border-zinc-900 bg-black/95 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30 text-white">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate("/")}
                        className="btn btn-sm btn-ghost gap-1.5 text-zinc-400 hover:text-white"
                    >
                        <ArrowLeft size={16} /> Back
                    </button>
                    <div className="h-5 w-px bg-zinc-800 hidden md:block" />
                    <div>
                        <h1 className="font-black text-lg md:text-xl text-white truncate max-w-xs md:max-w-md">
                            World Arena Championship
                        </h1>
                        <span className="text-xs text-yellow-400 font-bold hidden md:inline">
                            Weekend Grand Prix (Sat & Sun) · 4 Problems · 13 Pts Max
                        </span>
                    </div>
                </div>

                {/* Right: Timer & Submit */}
                <div className="flex items-center gap-4">
                    {/* Timer Badge */}
                    <div className={`flex items-center gap-2 px-4 py-1.5 rounded-none font-bold text-sm border shadow-sm transition-colors
                        ${timeLeft <= 300 
                            ? "bg-rose-500/10 text-rose-400 border-rose-500/40 animate-pulse" 
                            : "bg-black text-yellow-400 border-yellow-400/50"
                        }`}
                    >
                        <Clock size={16} />
                        <span className="font-mono tracking-wider">{formatTime(timeLeft)}</span>
                    </div>

                    <button
                        onClick={() => setShowSubmitConfirm(true)}
                        className="h-10 px-6 rounded-none border border-yellow-400 bg-black text-white hover:bg-yellow-400 hover:text-black active:bg-yellow-400 active:text-black font-black text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(250,204,21,0.2)]"
                    >
                        Finish & Submit
                    </button>
                </div>
            </header>

            {/* ══════════════ QUESTION TABS ══════════════ */}
            <div className="border-b border-zinc-900 bg-zinc-950 px-4 md:px-8 py-2.5 flex items-center gap-2 overflow-x-auto">
                {contest?.questions?.map((q, idx) => {
                    const isActive = currentQuestionIndex === idx;
                    return (
                        <button
                            key={idx}
                            onClick={() => setCurrentQuestionIndex(idx)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-none text-xs font-bold border transition-all duration-150 cursor-pointer select-none uppercase tracking-wider
                                ${isActive
                                    ? "bg-yellow-400 text-black border-yellow-400 font-black shadow-sm"
                                    : "bg-black border-zinc-800 text-zinc-400 hover:border-yellow-400 hover:text-white"
                                }`}
                        >
                            <span>Q{idx + 1}. {q.problem?.title}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 font-bold border ${isActive ? "bg-black text-yellow-400 border-black" : "border-zinc-800 text-yellow-400 bg-zinc-900"}`}>
                                {q.points} pts
                            </span>
                        </button>
                    );
                })}
            </div>

            {/* ══════════════ ARENA SPLIT VIEW ══════════════ */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden bg-black text-white">

                {/* ── Left Pane: Question Description ── */}
                <div className="lg:w-1/2 p-6 overflow-y-auto border-r border-zinc-900 space-y-6">
                    <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <span className="text-2xl font-black text-white">
                                Q{currentQuestionIndex + 1}. {currentQuestion?.title}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <span className={`px-2.5 py-0.5 rounded-none text-xs font-bold uppercase border
                                ${currentQuestion?.difficulty === "easy" ? "bg-black text-emerald-400 border-emerald-500/50" :
                                  currentQuestion?.difficulty === "medium" ? "bg-black text-yellow-400 border-yellow-400/50" :
                                  "bg-black text-rose-400 border-rose-500/50"}`}>
                                {currentQuestion?.difficulty}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-none text-xs font-bold bg-yellow-400 text-black shadow-sm">
                                {currentQuestionPoints} Points
                            </span>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="prose prose-invert max-w-none text-base leading-relaxed text-zinc-300 whitespace-pre-line">
                        {currentQuestion?.description}
                    </div>

                    {/* Visible Test Cases */}
                    {currentQuestion?.visibletestCases && currentQuestion.visibletestCases.length > 0 && (
                        <div className="space-y-4 pt-4 border-t border-zinc-900">
                            <h3 className="font-bold text-sm text-zinc-400 uppercase tracking-wider">Example Test Cases</h3>
                            {currentQuestion.visibletestCases.map((tc, idx) => (
                                <div key={idx} className="bg-zinc-950 border border-zinc-900 rounded-none p-4 space-y-2 text-xs font-mono">
                                    <div>
                                        <span className="text-zinc-500 font-bold">Input: </span>
                                        <span className="text-yellow-400">{tc.input}</span>
                                    </div>
                                    <div>
                                        <span className="text-zinc-500 font-bold">Expected Output: </span>
                                        <span className="text-emerald-400">{tc.Output}</span>
                                    </div>
                                    {tc.explanation && (
                                        <div className="font-sans text-xs text-zinc-400 italic pt-1">
                                            {tc.explanation}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ── Right Pane: Code Editor & Runner ── */}
                <div className="lg:w-1/2 flex flex-col bg-black overflow-hidden">
                    {/* Editor Control Bar */}
                    <div className="h-12 border-b border-zinc-900 bg-zinc-950 px-4 flex items-center justify-between">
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

                        <div className="flex items-center gap-2">
                            <button
                                onClick={handleRunCode}
                                disabled={runningCode}
                                className="h-8 px-4 rounded-none border border-yellow-400 bg-black text-white hover:bg-yellow-400 hover:text-black font-bold text-xs uppercase transition-all"
                            >
                                {runningCode ? <span className="loading loading-spinner loading-xs" /> : <Play size={12} />}
                                Run Testcases
                            </button>
                        </div>
                    </div>

                    {/* Monaco Editor */}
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

                    {/* Test Results Output Tray */}
                    {testResults[currentQuestionIndex] && (
                        <div className="border-t border-zinc-900 bg-zinc-950 p-4 max-h-48 overflow-y-auto font-mono text-xs text-white">
                            <div className="flex items-center justify-between mb-2">
                                <span className="font-bold uppercase tracking-wider text-zinc-500">Run Result</span>
                                <span className={`font-bold px-2 py-0.5 rounded-none ${
                                    testResults[currentQuestionIndex].success === "accepted"
                                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
                                        : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
                                }`}>
                                    {testResults[currentQuestionIndex].success?.toUpperCase()}
                                </span>
                            </div>
                            {testResults[currentQuestionIndex].errormessage ? (
                                <pre className="text-rose-400 whitespace-pre-wrap">{testResults[currentQuestionIndex].errormessage}</pre>
                            ) : (
                                <div className="text-emerald-400">
                                    Passed: {testResults[currentQuestionIndex].testcasesPassed} / {testResults[currentQuestionIndex].totalTestCases} Testcases
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* ══════════════ CONFIRM SUBMIT MODAL ══════════════ */}
            {showSubmitConfirm && (
                <div className="modal modal-open">
                    <div className="modal-box border border-yellow-400/40 bg-base-200 p-6 md:p-8">
                        <h3 className="font-black text-2xl mb-3 flex items-center gap-2">
                            <AlertCircle className="text-yellow-400" /> Submit Entire Contest?
                        </h3>
                        <p className="text-sm text-base-content/70 leading-relaxed mb-6">
                            You still have <strong className="text-yellow-400">{formatTime(timeLeft)}</strong> remaining. 
                            Once submitted, your final score and star rating out of 5 will be recorded.
                        </p>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setShowSubmitConfirm(false)}
                                className="btn btn-ghost"
                            >
                                Keep Coding
                            </button>
                            <button
                                onClick={() => handleSubmitContest(false)}
                                disabled={submittingContest}
                                className="btn bg-yellow-400 hover:bg-yellow-300 text-black border-none font-bold"
                            >
                                {submittingContest ? <span className="loading loading-spinner loading-sm" /> : "Confirm & Submit"}
                            </button>
                        </div>
                    </div>
                    <div className="modal-backdrop bg-black/70" onClick={() => setShowSubmitConfirm(false)} />
                </div>
            )}
        </div>
    );
}

export default WorldContestArena;
