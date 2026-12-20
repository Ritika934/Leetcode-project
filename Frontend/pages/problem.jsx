import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from 'react-router';
import Editor from "@monaco-editor/react";
import axiosclient from "../axiosclient";
import SubmissionHistory from "../components.js/submission";
import ChatAI from "../components.js/chatai";
import Editorial from "../components.js/editorial";
import AuthModal from "../components.js/AuthModal";
import {
    Check, Loader, Clock, Flame, Bookmark,
    AlignLeft, Maximize2, Minimize2, ChevronDown, User, Play, X, RotateCcw
} from 'lucide-react';
import { useSelector } from 'react-redux';

/* ── Universal Indentation Code Beautifier ── */
function formatCodeString(sourceCode, language = "javascript") {
    if (!sourceCode) return sourceCode;
    const lines = sourceCode.split('\n');
    let indentLevel = 0;
    const indentStr = "    "; // 4 spaces
    const formattedLines = [];

    for (let rawLine of lines) {
        const trimmed = rawLine.trim();
        if (!trimmed) {
            formattedLines.push("");
            continue;
        }

        let leadingClosers = 0;
        let temp = trimmed;
        while (temp.startsWith('}') || temp.startsWith(']') || temp.startsWith(')')) {
            leadingClosers++;
            temp = temp.slice(1).trim();
        }

        const effectiveIndent = Math.max(0, indentLevel - leadingClosers);
        formattedLines.push(indentStr.repeat(effectiveIndent) + trimmed);

        let openCount = 0;
        let closeCount = 0;
        let inSingleQuote = false;
        let inDoubleQuote = false;
        let inBacktick = false;

        for (let i = 0; i < trimmed.length; i++) {
            const char = trimmed[i];
            const prevChar = i > 0 ? trimmed[i - 1] : '';

            if (char === "'" && prevChar !== '\\' && !inDoubleQuote && !inBacktick) inSingleQuote = !inSingleQuote;
            else if (char === '"' && prevChar !== '\\' && !inSingleQuote && !inBacktick) inDoubleQuote = !inDoubleQuote;
            else if (char === '`' && prevChar !== '\\' && !inSingleQuote && !inDoubleQuote) inBacktick = !inBacktick;

            if (!inSingleQuote && !inDoubleQuote && !inBacktick) {
                if (char === '{' || char === '[' || (char === '(' && language !== "python")) openCount++;
                else if (char === '}' || char === ']' || (char === ')' && language !== "python")) closeCount++;
            }
        }

        indentLevel = Math.max(0, indentLevel + openCount - closeCount);
    }

    return formattedLines.join('\n');
}

const ProblemPage = () => {
    const navigate = useNavigate();
    let { problemId } = useParams();

    const { user, isAuthenticated } = useSelector((state) => state.slice1 || {});
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [pendingAction, setPendingAction] = useState(null);

    const [problem, setProblem] = useState(null);
    const [allProblems, setAllProblems] = useState([]);
    const [selectedLanguage, setSelectedLanguage] = useState("javascript");
    const [code, setCode] = useState("");
    const [initialCode, setInitialCode] = useState({});

    /* ── Split Dragging ── */
    const [splitPercent, setSplitPercent] = useState(50);
    const isDraggingRef = useRef(false);

    /* ── Execution States ── */
    const [runLoading, setRunLoading] = useState(false);
    const [submitLoading, setsubmitLoading] = useState(false);
    const [runResult, setRunResult] = useState(null);
    const [submitResult, setSubmitResult] = useState(null);

    /* ── Bottom Console (Testcases / Result) ── */
    const [isConsoleOpen, setIsConsoleOpen] = useState(false);
    const [consoleTab, setConsoleTab] = useState("testcases"); // "testcases" | "result"
    const [consoleHeight, setConsoleHeight] = useState(260);
    const isDraggingConsoleRef = useRef(false);

    /* ── Left Navigation Tabs ── */
    const [activeLeftTab, setActiveLeftTab] = useState("description");

    /* ── Stopwatch State: Clicking toggles start/stop, Red Cross resets ── */
    const [timerSeconds, setTimerSeconds] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(false);

    useEffect(() => {
        let interval = null;
        if (isTimerRunning) {
            interval = setInterval(() => {
                setTimerSeconds(s => s + 1);
            }, 1000);
        }
        return () => {
            if (interval) clearInterval(interval);
        };
    }, [isTimerRunning]);

    const formatStopwatch = (totalSec) => {
        const hrs = Math.floor(totalSec / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;
        return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const toggleTimer = () => setIsTimerRunning(r => !r);

    const handleRestartTimer = (e) => {
        e.stopPropagation();
        setTimerSeconds(0);
        setIsTimerRunning(true);
    };

    /* ── Fullscreen Listener ── */
    const [isFullscreen, setIsFullscreen] = useState(false);
    useEffect(() => {
        const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
        document.addEventListener("fullscreenchange", onFsChange);
        return () => document.removeEventListener("fullscreenchange", onFsChange);
    }, []);

    const toggleFullscreen = () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(() => {});
        } else {
            if (document.exitFullscreen) document.exitFullscreen().catch(() => {});
        }
    };

    /* ── Bookmark Init & Toggle ── */
    const [isBookmarked, setIsBookmarked] = useState(false);
    useEffect(() => {
        if (!problemId) return;
        try {
            const saved = JSON.parse(localStorage.getItem("bookmarked_problems") || "[]");
            setIsBookmarked(saved.some(p => p._id === problemId));
        } catch (e) {
            setIsBookmarked(false);
        }
    }, [problemId]);

    const toggleBookmark = () => {
        try {
            const saved = JSON.parse(localStorage.getItem("bookmarked_problems") || "[]");
            let updated;
            if (isBookmarked) {
                updated = saved.filter(p => p._id !== problemId);
                setIsBookmarked(false);
            } else {
                updated = [...saved, {
                    _id: problemId,
                    title: problem?.title || "Problem",
                    difficulty: problem?.difficulty || "Medium",
                    bookmarkedAt: new Date().toISOString()
                }];
                setIsBookmarked(true);
            }
            localStorage.setItem("bookmarked_problems", JSON.stringify(updated));
        } catch (e) {
            console.error(e);
        }
    };

    /* ── Language Selector Dropdown State ── */
    const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);
    const langDropdownRef = useRef(null);
    const editorRef = useRef(null);

    /* ── Format Code Action (Document format + indentation fallback) ── */
    const [formatFeedback, setFormatFeedback] = useState(false);
    const handleFormatCode = async () => {
        if (!editorRef.current) return;
        try {
            const formatAction = editorRef.current.getAction('editor.action.formatDocument');
            if (formatAction) {
                await formatAction.run();
            }
        } catch (e) {}

        const currentVal = editorRef.current.getValue() || code;
        const formatted = formatCodeString(currentVal, selectedLanguage);
        if (formatted) {
            editorRef.current.setValue(formatted);
            setCode(formatted);
        }
        setFormatFeedback(true);
        setTimeout(() => setFormatFeedback(false), 1200);
    };

    /* ── Close language dropdown when clicked outside ── */
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (langDropdownRef.current && !langDropdownRef.current.contains(e.target)) {
                setIsLangDropdownOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    /* ── Dynamic resize event listeners ── */
    useEffect(() => {
        const handleMouseMove = (e) => {
            if (isDraggingRef.current) {
                const totalWidth = window.innerWidth;
                const newPercent = (e.clientX / totalWidth) * 100;
                if (newPercent >= 20 && newPercent <= 80) {
                    setSplitPercent(newPercent);
                }
            }
            if (isDraggingConsoleRef.current) {
                const maxH = Math.max(220, window.innerHeight - 160);
                const newHeight = window.innerHeight - e.clientY - 65;
                if (newHeight >= 130 && newHeight <= maxH) {
                    setConsoleHeight(newHeight);
                }
            }
        };

        const handleMouseUp = () => {
            if (isDraggingRef.current || isDraggingConsoleRef.current) {
                isDraggingRef.current = false;
                isDraggingConsoleRef.current = false;
                document.body.style.cursor = 'default';
                document.body.style.userSelect = 'auto';
            }
        };

        window.addEventListener("mousemove", handleMouseMove);
        window.addEventListener("mouseup", handleMouseUp);
        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, []);

    const handleDragStart = (e) => {
        e.preventDefault();
        isDraggingRef.current = true;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    };

    const handleConsoleDragStart = (e) => {
        e.preventDefault();
        isDraggingConsoleRef.current = true;
        document.body.style.cursor = 'row-resize';
        document.body.style.userSelect = 'none';
    };

    /* ── Fetch Problem & Problem List ── */
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        setLoading(true);
        const fetchProblem = async () => {
            try {
                // Call /problem/getproblem/:id (the correct backend route)
                const response = await axiosclient.get(`/problem/getproblem/${problemId}`);
                const data = response.data;
                setProblem(data);

                const codeMap = {};
                if (data.startcode && Array.isArray(data.startcode)) {
                    data.startcode.forEach(item => {
                        codeMap[item.language.toLowerCase()] = item.initialcode;
                    });
                }
                setInitialCode(codeMap);

                const defaultLang = "javascript";
                const initialLang = codeMap[defaultLang] ? defaultLang : Object.keys(codeMap)[0] || "javascript";
                setSelectedLanguage(initialLang);
                setCode(codeMap[initialLang] || "");
            } catch (error) {
                console.error("Error fetching problem:", error);
            } finally {
                setLoading(false);
            }
        };

        const fetchAll = async () => {
            try {
                const res = await axiosclient.get("/problem/getallproblems");
                if (Array.isArray(res.data)) setAllProblems(res.data);
            } catch (e) {}
        };

        fetchProblem();
        fetchAll();
    }, [problemId]);

    const handleLanguageChange = (lang) => {
        setSelectedLanguage(lang);
        const nextCode = initialCode[lang] || '';
        setCode(nextCode);
        if (editorRef.current) {
            editorRef.current.setValue(nextCode);
        }
    };

    const handleRun = async () => {
        if (!isAuthenticated) {
            setPendingAction("run");
            setShowAuthModal(true);
            return;
        }
        setRunLoading(true);
        setRunResult(null);
        setConsoleTab("testcases");
        setIsConsoleOpen(true);
        try {
            const currentCode = editorRef.current ? editorRef.current.getValue() : code;
            const response = await axiosclient.post(`/submit/run/${problemId}`, {
                code: currentCode,
                language: selectedLanguage,
            });
            setRunResult(response.data);
        } catch (error) {
            console.error("Run Error:", error);
            if (error.response?.status === 401) {
                setPendingAction("run");
                setShowAuthModal(true);
            } else {
                setRunResult({ success: 'error', error: error.response?.data?.Error || "An error occurred while running your code." });
            }
        } finally {
            setRunLoading(false);
        }
    };

    const submitRun = async () => {
        if (!isAuthenticated) {
            setPendingAction("submit");
            setShowAuthModal(true);
            return;
        }
        setsubmitLoading(true);
        setSubmitResult(null);
        setConsoleTab("result");
        setIsConsoleOpen(true);
        try {
            const currentCode = editorRef.current ? editorRef.current.getValue() : code;
            const response = await axiosclient.post(`/submit/submit/${problemId}`, {
                code: currentCode,
                language: selectedLanguage,
            });
            setSubmitResult(response.data);
        } catch (error) {
            console.error("Submit Error:", error);
            if (error.response?.status === 401) {
                setPendingAction("submit");
                setShowAuthModal(true);
            } else {
                setSubmitResult({ success: 'error', error: error.response?.data?.Error || "An error occurred during submission." });
            }
        } finally {
            setsubmitLoading(false);
        }
    };

    const getLanguageForMonaco = (lang) => {
        const langMap = { "javascript": "javascript", "java": "java", "c++": "cpp", "python": "python" };
        return langMap[lang] || "javascript";
    };

    const definePureBlackTheme = (monaco) => {
        try {
            monaco.editor.defineTheme('pure-black', {
                base: 'vs-dark',
                inherit: true,
                rules: [],
                colors: {
                    'editor.background': '#000000',
                    'editorGutter.background': '#000000',
                    'editorLineNumber.foreground': '#52525b',
                    'editorLineNumber.activeForeground': '#facc15',
                }
            });
            monaco.editor.setTheme('pure-black');
        } catch (e) {
            console.error("Theme define error:", e);
        }
    };

    const handleEditorMount = (editor, monaco) => {
        editorRef.current = editor;
        definePureBlackTheme(monaco);
    };

    if (loading && !problem) {
        return (
            <div style={{ backgroundColor: '#000000' }} className="flex items-center justify-center min-h-screen bg-black">
                <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-400"></div>
            </div>
        );
    }

    const leftTabs = [
        { id: "description", label: "Description" },
        { id: "editorial", label: "Editorial" },
        { id: "submissions", label: "Submissions" },
        { id: "chatai", label: "ChatAI" },
    ];

    return (
        <div style={{ backgroundColor: '#000000' }} className="flex h-screen bg-black text-zinc-100 overflow-hidden">

            {/* ══════════════ LEFT PANEL ══════════════ */}
            <div
                style={{ width: `${splitPercent}%`, backgroundColor: '#000000' }}
                className="flex flex-col h-full bg-black border-r border-yellow-400/20 overflow-hidden"
            >
                {/* ── Tab Header Strip: Curved yellow pills, no icons ── */}
                <div className="flex-shrink-0 p-3 border-b border-yellow-400/20 bg-black">
                    <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar">
                        {leftTabs.map((tab) => {
                            const isActive = activeLeftTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        setActiveLeftTab(tab.id);
                                    }}
                                    className={`px-4 py-2 rounded-xl text-sm font-bold transition-all duration-150 cursor-pointer whitespace-nowrap
                                        ${isActive
                                            ? "bg-yellow-400 text-black border border-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.3)]"
                                            : "bg-black text-white border border-yellow-400/50 hover:bg-yellow-400 hover:text-black hover:border-yellow-400 active:scale-95"
                                        }`}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ── Left Content Body (Pure Black, No Topic Name or Difficulty Badge) ── */}
                <div className="flex-1 overflow-y-auto p-6 bg-black custom-scrollbar">
                    {problem && (
                        <>
                            {/* DESCRIPTION TAB */}
                            {activeLeftTab === "description" && (
                                <div className="space-y-6">
                                    <div className="mb-4">
                                        <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
                                            {problem.title}
                                        </h1>
                                    </div>

                                    <div className="prose prose-invert max-w-none text-zinc-200 text-sm md:text-base leading-relaxed whitespace-pre-line">
                                        {problem.description}
                                    </div>

                                    {problem.visibletestCases && problem.visibletestCases.length > 0 && (
                                        <div className="mt-8">
                                            <h3 className="text-lg font-bold text-white mb-4">Examples</h3>
                                            <div className="space-y-4">
                                                {problem.visibletestCases.map((example, index) => (
                                                    <div key={index} className="bg-zinc-950 p-4 rounded-xl">
                                                        <h4 className="font-bold text-yellow-400 mb-2">Example {index + 1}</h4>
                                                        <div className="space-y-2 text-sm font-mono text-zinc-200">
                                                            <div><strong className="text-zinc-400">Input: </strong>{example.input}</div>
                                                            <div><strong className="text-zinc-400">Output: </strong>{example.Output}</div>
                                                            {example.explanation && <div><strong className="text-zinc-400">Explanation: </strong>{example.explanation}</div>}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    <div className="mt-8 pt-4 border-t border-zinc-900">
                                        <h3 className="text-lg font-bold text-white mb-3">Constraints</h3>
                                        <ul className="list-disc list-inside space-y-2 text-sm text-zinc-300 font-mono">
                                            {problem.constraints && Array.isArray(problem.constraints) && problem.constraints.length > 0 ? (
                                                problem.constraints.map((c, i) => (
                                                    <li key={i}><code className="bg-zinc-900 px-2 py-0.5 rounded text-yellow-300">{c}</code></li>
                                                ))
                                            ) : (
                                                <>
                                                    <li><code className="bg-zinc-900 px-2 py-0.5 rounded text-yellow-300">1 &le; nums.length &le; 10<sup>5</sup></code></li>
                                                    <li><code className="bg-zinc-900 px-2 py-0.5 rounded text-yellow-300">-10<sup>9</sup> &le; nums[i] &le; 10<sup>9</sup></code></li>
                                                    <li><code className="bg-zinc-900 px-2 py-0.5 rounded text-yellow-300">Expected Time Complexity: O(N) or O(N log N)</code></li>
                                                    <li><code className="bg-zinc-900 px-2 py-0.5 rounded text-yellow-300">Expected Auxiliary Space: O(1) or O(N)</code></li>
                                                </>
                                            )}
                                        </ul>
                                    </div>
                                </div>
                            )}

                            {/* EDITORIAL TAB */}
                            {activeLeftTab === "editorial" && (
                                problem.secureUrl ? (
                                    <Editorial secureUrl={problem.secureUrl} duration={problem.duration} />
                                ) : (
                                    <div style={{ backgroundColor: '#000000' }} className="p-8 bg-black text-center font-mono">
                                        <p className="text-zinc-400 text-sm">No Editorial exists for this problem.</p>
                                    </div>
                                )
                            )}

                            {/* SUBMISSIONS TAB: Only non-error submissions displayed */}
                            {activeLeftTab === "submissions" && (
                                <SubmissionHistory problemId={problemId} />
                            )}

                            {/* CHATAI TAB */}
                            {activeLeftTab === "chatai" && (
                                <ChatAI problem={problem} />
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* ══════════════ DYNAMIC RESIZE DIVIDER ══════════════ */}
            <div
                onMouseDown={handleDragStart}
                className="w-1.5 bg-zinc-900 hover:bg-yellow-400 active:bg-yellow-400 cursor-col-resize flex items-center justify-center select-none transition-colors z-20 group shrink-0"
                title="Drag to resize editor width"
            >
                <div className="w-0.5 h-8 bg-zinc-700 group-hover:bg-black rounded-full transition-colors" />
            </div>

            {/* ══════════════ RIGHT PANEL (CODE EDITOR & RUNNER) ══════════════ */}
            <div
                style={{ width: `${100 - splitPercent}%`, backgroundColor: '#000000' }}
                className="flex flex-col h-full bg-black overflow-hidden"
            >
                {/* ── Top Bar: Code Button, Language Selector, Stopwatch, Streak, Format, Bookmark, Fullscreen, Profile ── */}
                <div className="flex-shrink-0 p-3 border-b border-yellow-400/20 bg-black flex items-center justify-between gap-3">
                    {/* Left: Code Button & Language Dropdown */}
                    <div className="flex items-center gap-2.5">
                        <button
                            type="button"
                            className="px-4 py-2 rounded-xl text-sm font-bold bg-yellow-400 text-black border border-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.3)] select-none cursor-default"
                        >
                            Code
                        </button>

                        {/* Custom Language Dropdown: Square/rounded with yellow outline */}
                        <div className="relative" ref={langDropdownRef}>
                            <button
                                type="button"
                                onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                                className="px-3.5 py-2 rounded-xl border border-yellow-400/60 bg-black text-white hover:border-yellow-400 text-xs font-mono font-bold flex items-center gap-2 cursor-pointer transition-all shadow-[0_0_10px_rgba(250,204,21,0.12)]"
                            >
                                <span>{selectedLanguage.charAt(0).toUpperCase() + selectedLanguage.slice(1)}</span>
                                <ChevronDown size={14} className={`text-yellow-400 transition-transform ${isLangDropdownOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isLangDropdownOpen && (
                                <div className="absolute left-0 top-full mt-2 w-40 bg-black border border-yellow-400/70 rounded-xl shadow-[0_4px_24px_rgba(0,0,0,0.9)] p-1.5 z-50 font-mono text-xs">
                                    {Object.keys(initialCode).map(lang => {
                                        const isSelected = selectedLanguage.toLowerCase() === lang.toLowerCase();
                                        return (
                                            <div
                                                key={lang}
                                                onClick={() => {
                                                    handleLanguageChange(lang);
                                                    setIsLangDropdownOpen(false);
                                                }}
                                                className={`px-3 py-2 rounded-lg cursor-pointer transition-colors select-none ${
                                                    isSelected
                                                        ? "text-yellow-400 font-bold bg-yellow-400/10"
                                                        : "text-zinc-300 hover:text-yellow-400 hover:bg-zinc-900"
                                                }`}
                                            >
                                                {lang.charAt(0).toUpperCase() + lang.slice(1)}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right: Stopwatch, Streak, Format, Bookmark, Fullscreen, Profile */}
                    <div className="flex items-center gap-2">
                        {/* Stopwatch Timer: Clicking toggles start/stop, Restart button resets & starts fresh */}
                        <div className="flex items-center gap-1.5 bg-black border border-yellow-400/50 hover:border-yellow-400 rounded-xl px-2.5 py-1.5 text-xs font-mono font-bold select-none transition-colors">
                            <button
                                type="button"
                                onClick={toggleTimer}
                                className="flex items-center gap-1.5 text-yellow-400 hover:text-yellow-300 transition-colors cursor-pointer"
                                title={isTimerRunning ? "Click to Stop / Pause Stopwatch" : "Click to Start Stopwatch"}
                            >
                                <Clock size={15} className={`text-yellow-400 ${isTimerRunning ? 'animate-spin [animation-duration:4s]' : ''}`} />
                                <span>{formatStopwatch(timerSeconds)}</span>
                            </button>
                            <button
                                type="button"
                                onClick={handleRestartTimer}
                                className="text-yellow-400/80 hover:text-yellow-400 hover:bg-yellow-400/10 p-1 rounded-lg ml-0.5 cursor-pointer transition-all hover:rotate-[-90deg] active:scale-95"
                                title="Restart Stopwatch (00:00:00)"
                            >
                                <RotateCcw size={13} />
                            </button>
                        </div>

                        {/* Streak Fire Icon (next to Timer) */}
                        <button
                            type="button"
                            onClick={() => {
                                if (allProblems.length > 0) {
                                    const today = new Date();
                                    const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
                                    const daily = allProblems[seed % allProblems.length];
                                    if (daily && daily._id !== problemId) {
                                        navigate(`/problem/${daily._id}`);
                                    }
                                }
                            }}
                            className="p-2 rounded-xl border border-amber-400/40 bg-black text-amber-400 hover:border-amber-400 hover:bg-amber-400/10 transition-all cursor-pointer shadow-[0_0_8px_rgba(245,158,11,0.15)]"
                            title="Daily Challenge Streak — Click to Jump to Daily Problem"
                        >
                            <Flame size={16} className="text-amber-400 fill-amber-400/30 animate-pulse" />
                        </button>

                        {/* Format Code Button */}
                        <button
                            type="button"
                            onClick={handleFormatCode}
                            className={`p-2 rounded-xl border transition-all cursor-pointer ${
                                formatFeedback
                                    ? "border-yellow-400 bg-yellow-400 text-black shadow-[0_0_10px_rgba(250,204,21,0.4)]"
                                    : "border-zinc-800 bg-black text-zinc-300 hover:border-yellow-400 hover:text-yellow-400"
                            }`}
                            title="Format Code (Clean Spacing & Indentation)"
                        >
                            <AlignLeft size={16} />
                        </button>

                        {/* Bookmark Button */}
                        <button
                            type="button"
                            onClick={toggleBookmark}
                            className={`p-2 rounded-xl border transition-all cursor-pointer ${
                                isBookmarked
                                    ? "bg-yellow-400 text-black border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.3)]"
                                    : "bg-black text-zinc-400 border-zinc-800 hover:border-yellow-400 hover:text-yellow-400"
                            }`}
                            title={isBookmarked ? "Bookmarked — Click to Remove" : "Bookmark this Question"}
                        >
                            <Bookmark size={16} className={isBookmarked ? "fill-black" : ""} />
                        </button>

                        {/* Fullscreen / Expand Button */}
                        <button
                            type="button"
                            onClick={toggleFullscreen}
                            className="p-2 rounded-xl border border-zinc-800 bg-black text-zinc-300 hover:border-yellow-400 hover:text-yellow-400 transition-all cursor-pointer"
                            title={isFullscreen ? "Exit Fullscreen" : "Full Screen Mode"}
                        >
                            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                        </button>

                        {/* Profile Icon: Navigates to Profile or opens Login if not signed in */}
                        <button
                            type="button"
                            onClick={() => {
                                if (user?.id) navigate(`/Profile/${user.id}`);
                                else setShowAuthModal(true);
                            }}
                            className="w-8 h-8 rounded-full border-2 border-yellow-400/80 hover:border-yellow-400 overflow-hidden flex items-center justify-center bg-black text-yellow-400 hover:scale-105 transition-all cursor-pointer shrink-0 ml-0.5 shadow-[0_0_8px_rgba(250,204,21,0.2)]"
                            title={user?.id ? "Go to User Profile" : "Log In"}
                        >
                            {user?.photoURL || user?.profilePicture ? (
                                <img
                                    src={user.photoURL || user.profilePicture}
                                    alt="Profile"
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span className="font-bold text-xs">
                                    {user?.FirstName ? user.FirstName.charAt(0).toUpperCase() : <User size={14} />}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {/* ── Monaco Editor Workspace: Completely Black with Light Yellow Outline ── */}
                <div className="flex flex-col flex-1 min-h-0 bg-black relative">
                    <div className="flex-1 min-h-0 bg-black border border-yellow-400/30 rounded-xl overflow-hidden m-2 shadow-[0_0_15px_rgba(250,204,21,0.06)]">
                        <Editor
                            key={selectedLanguage}
                            height="100%"
                            language={getLanguageForMonaco(selectedLanguage)}
                            value={code}
                            onChange={(val) => setCode(val || '')}
                            beforeMount={definePureBlackTheme}
                            onMount={handleEditorMount}
                            theme="pure-black"
                            options={{
                                fontSize: 15,
                                minimap: { enabled: false },
                                scrollBeyondLastLine: false,
                                automaticLayout: true,
                                wordWrap: "on",
                            }}
                        />
                    </div>

                    {/* ── Downward Sliding & Stretchable Console Drawer ── */}
                    {isConsoleOpen && (
                        <div
                            style={{ height: `${consoleHeight}px` }}
                            className="bg-black flex flex-col font-mono text-zinc-100 z-10 shadow-2xl shrink-0"
                        >
                            {/* Vertical Drag Resize Handle */}
                            <div
                                onMouseDown={handleConsoleDragStart}
                                className="h-2 bg-zinc-950 border-t border-yellow-400/30 hover:bg-yellow-400 active:bg-yellow-400 cursor-row-resize flex items-center justify-center shrink-0 transition-colors group select-none"
                                title="Drag up or down to resize result panel"
                            >
                                <div className="w-12 h-0.5 bg-zinc-700 group-hover:bg-black rounded-full transition-colors" />
                            </div>
                            {/* Console Header */}
                            <div className="px-4 py-2 border-b border-zinc-900 bg-zinc-950 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setConsoleTab("testcases")}
                                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                            consoleTab === "testcases"
                                                ? "bg-yellow-400 text-black"
                                                : "text-zinc-400 hover:text-white"
                                        }`}
                                    >
                                        Testcases
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setConsoleTab("result")}
                                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                            consoleTab === "result"
                                                ? "bg-yellow-400 text-black"
                                                : "text-zinc-400 hover:text-white"
                                        }`}
                                    >
                                        Submission Result
                                    </button>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsConsoleOpen(false)}
                                    className="text-zinc-400 hover:text-rose-400 font-bold text-sm px-2 py-0.5 rounded transition-colors cursor-pointer"
                                    title="Close Console"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Console Content */}
                            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                                {consoleTab === "testcases" && (
                                    runLoading ? (
                                        <div className="flex items-center justify-center h-full gap-2 text-yellow-400 text-xs">
                                            <Loader className="animate-spin" size={18} />
                                            <span>Running…</span>
                                        </div>
                                    ) : runResult ? (
                                        (runResult.success === 'accepted' || (runResult.totalTestCases > 0 && runResult.testcasesPassed === runResult.totalTestCases)) ? (
                                            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center">
                                                <div className="inline-flex items-center justify-center rounded-full p-2 mb-2 bg-emerald-500/20 text-emerald-400">
                                                    <Check size={20} />
                                                </div>
                                                <h4 className="font-bold text-lg text-emerald-400">Accepted</h4>
                                            </div>
                                        ) : runResult.success === 'wrong' ? (
                                            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30">
                                                <h4 className="font-bold text-base text-rose-400 mb-3">Wrong Answer</h4>
                                                <div className="space-y-2">
                                                    {runResult.testcases?.map((tc, index) => (
                                                        tc.status_id !== 3 && (
                                                            <div key={index} className="p-2.5 bg-zinc-950 rounded-lg border border-zinc-900 text-xs">
                                                                <div className="text-rose-400 font-bold mb-1">Failed Case</div>
                                                                <div>Input: <code className="text-yellow-300">{tc.stdin || "None"}</code></div>
                                                                <div>Expected: <code className="text-emerald-300">{tc.expected_output}</code></div>
                                                                <div>Output: <code className="text-rose-300">{tc.stdout || "None"}</code></div>
                                                            </div>
                                                        )
                                                    ))}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-2">
                                                <h4 className="font-bold text-base text-rose-400">
                                                    {runResult.statusDescription || "Execution Error"}
                                                </h4>
                                                <div className="text-rose-200 text-xs whitespace-pre-wrap leading-relaxed">
                                                    {runResult.errormessage || runResult.Error || runResult.error}
                                                </div>
                                                {Array.isArray(runResult.testcases) && runResult.testcases[0] && (
                                                    <div className="p-2.5 bg-zinc-950 rounded-lg border border-zinc-900 text-xs space-y-1 mt-2">
                                                        <div>Input: <code className="text-yellow-300">{runResult.testcases[0].stdin || "None"}</code></div>
                                                        <div>Expected: <code className="text-emerald-300">{runResult.testcases[0].expected_output}</code></div>
                                                        <div>Stdout: <code className="text-rose-300">{runResult.testcases[0].stdout || "None"}</code></div>
                                                    </div>
                                                )}
                                            </div>
                                        )
                                    ) : (
                                        <div className="text-zinc-500 text-xs text-center pt-8">Click the yellow arrow button to test your code.</div>
                                    )
                                )}

                                {consoleTab === "result" && (
                                    submitLoading ? (
                                        <div className="flex items-center justify-center h-full gap-2 text-yellow-400 text-xs">
                                            <Loader className="animate-spin" size={18} />
                                            <span>Submitting…</span>
                                        </div>
                                    ) : submitResult ? (
                                        (submitResult.success === 'accepted' || (submitResult.totalTestCases > 0 && submitResult.passedTestCases === submitResult.totalTestCases)) ? (
                                            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-center">
                                                <div className="inline-flex items-center justify-center rounded-full p-2 mb-2 bg-emerald-500/20 text-emerald-400">
                                                    <Check size={20} />
                                                </div>
                                                <h4 className="font-bold text-lg text-emerald-400">Accepted</h4>
                                                <div className="flex justify-center gap-6 text-zinc-300 text-xs mt-2">
                                                    <span>Runtime: {submitResult.runtime ?? '0.00'}s</span>
                                                    <span>Memory: {submitResult.memory ?? 'N/A'} KB</span>
                                                </div>
                                            </div>
                                        ) : submitResult.success === 'wrong' ? (
                                            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-center">
                                                <h4 className="font-bold text-base text-rose-400 mb-1">Wrong Answer</h4>
                                                {submitResult.errormessage && submitResult.errormessage !== "Wrong Answer" && (
                                                    <div className="text-zinc-400 text-xs mt-2 font-mono">{submitResult.errormessage}</div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 space-y-2">
                                                <h4 className="font-bold text-base text-rose-400">
                                                    {submitResult.statusDescription || "Execution Error"}
                                                </h4>
                                                <div className="text-rose-200 text-xs whitespace-pre-wrap leading-relaxed">
                                                    {submitResult.errormessage || submitResult.Error || submitResult.error}
                                                </div>
                                            </div>
                                        )
                                    ) : (
                                        <div className="text-zinc-500 text-xs text-center pt-8">Click "Submit" to evaluate your solution.</div>
                                    )
                                )}
                            </div>
                        </div>
                    )}

                    {/* ── Bottom Action Bar: Yellow Arrow (Run) & Submit (No Hide Console) ── */}
                    <div className="p-3 flex items-center justify-end gap-3 bg-black border-t border-yellow-400/20">
                        {/* Run Button: Replaced with Yellow Arrow pointing right */}
                        <button
                            id="run-code-btn"
                            type="button"
                            className="h-10 px-4 rounded-xl bg-black border border-yellow-400 text-yellow-400 hover:bg-yellow-400 hover:text-black transition-all cursor-pointer shadow-[0_0_12px_rgba(250,204,21,0.25)] flex items-center justify-center gap-1.5 active:scale-95 disabled:opacity-50 group"
                            onClick={handleRun}
                            disabled={submitLoading || runLoading}
                            title="Run Code"
                        >
                            {runLoading ? (
                                <Loader size={16} className="animate-spin text-yellow-400" />
                            ) : (
                                <Play size={16} className="fill-yellow-400 text-yellow-400 group-hover:fill-black group-hover:text-black transition-colors ml-0.5" />
                            )}
                        </button>

                        {/* Submit Button */}
                        <button
                            id="submit-code-btn"
                            type="button"
                            className="px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider bg-yellow-400 text-black hover:bg-yellow-300 transition-all cursor-pointer shadow-[0_0_12px_rgba(250,204,21,0.3)] active:scale-95 disabled:opacity-50 flex items-center gap-1.5"
                            onClick={submitRun}
                            disabled={submitLoading || runLoading}
                            title="Submit Code"
                        >
                            {submitLoading ? <Loader size={14} className="animate-spin inline mr-1" /> : null}
                            <span>Submit</span>
                        </button>
                    </div>
                </div>
            </div>

            <AuthModal
                isOpen={showAuthModal}
                initialMode="login"
                subtitle="Sign in to run and submit your solution"
                onClose={() => {
                    setShowAuthModal(false);
                    setPendingAction(null);
                }}
                onSuccess={() => {
                    const action = pendingAction;
                    setPendingAction(null);
                    if (action === "run") {
                        setTimeout(() => document.getElementById("run-code-btn")?.click(), 200);
                    } else if (action === "submit") {
                        setTimeout(() => document.getElementById("submit-code-btn")?.click(), 200);
                    }
                }}
            />
        </div>
    );
};

export default ProblemPage;
