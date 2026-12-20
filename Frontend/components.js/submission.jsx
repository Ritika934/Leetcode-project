import { useState, useEffect } from "react";
import axiosclient from "../axiosclient";
import { CheckCircle, XCircle, ChevronDown, ChevronUp } from 'lucide-react';

const SubmissionHistory = ({ problemId }) => {
    const [submissions, setSubmissions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [expandedRow, setExpandedRow] = useState(null);

    useEffect(() => {
        const fetchSubmissions = async () => {
            setLoading(true);
            try {
                const response = await axiosclient.get(`problem/submittedanswer/${problemId}`);
                // Only submissions that executed without error
                const raw = response.data?.finalanswer || [];
                const validOnly = raw.filter(sub => sub.status === "accepted" || sub.status === "wrong");
                setSubmissions(validOnly);
                setError(null);
            } catch (err) {
                if (err.response?.status === 401) {
                    setSubmissions([]);
                    setError(null);
                } else {
                    setError("Failed to fetch submission history.");
                    console.error(err);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchSubmissions();
    }, [problemId]);

    const getStatusInfo = (status, testcasesPassed, testcasestotal) => {
        if (status === "accepted") {
            return {
                icon: <CheckCircle size={18} className="text-emerald-400" />,
                color: "text-emerald-400",
                label: "Accepted"
            };
        }
        return {
            icon: <XCircle size={18} className="text-rose-400" />,
            color: "text-rose-400",
            label: "Wrong Answer"
        };
    };

    const formatMemory = (memory) => {
        if (!memory) return 'N/A';
        if (memory < 1024) return `${memory} KB`;
        return `${(memory / 1024).toFixed(2)} MB`;
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString();
    };

    const toggleRow = (id) => {
        setExpandedRow(expandedRow === id ? null : id);
    };

    if (loading) {
        return (
            <div style={{ backgroundColor: '#000000' }} className="flex justify-center items-center h-64 bg-black">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-yellow-400"></div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{ backgroundColor: '#000000' }} className="p-6 bg-black text-rose-400 text-center font-mono text-sm">
                {error}
            </div>
        );
    }

    return (
        <div style={{ backgroundColor: '#000000' }} className="w-full p-4 font-mono bg-black text-zinc-100 min-h-[400px]">
            <h2 className="text-xl font-bold mb-6 text-white text-center">Submission History</h2>

            {submissions.length === 0 ? (
                <div style={{ backgroundColor: '#000000' }} className="p-8 bg-black text-center">
                    <p className="text-zinc-400 text-sm">No valid submissions found for this problem yet.</p>
                </div>
            ) : (
                <div style={{ backgroundColor: '#000000' }} className="bg-black rounded-xl border border-yellow-400/20 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="table-auto w-full text-left">
                            <thead className="bg-zinc-950 text-xs text-zinc-400 uppercase tracking-wider border-b border-zinc-800">
                                <tr>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Language</th>
                                    <th className="p-4">Runtime</th>
                                    <th className="p-4">Memory</th>
                                    <th className="p-4">Submitted</th>
                                    <th className="p-4 text-center">Details</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-900">
                                {submissions.map((sub) => {
                                    const { icon, color, label } = getStatusInfo(
                                        sub.status,
                                        sub.testcasesPassed,
                                        sub.testcasestotal
                                    );
                                    const isExpanded = expandedRow === sub._id;

                                    return (
                                        <tr key={sub._id} className="hover:bg-zinc-950/70 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-2">
                                                    {icon}
                                                    <span className={`font-semibold capitalize ${color}`}>
                                                        {label}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-4 capitalize text-zinc-300">
                                                {sub.language}
                                            </td>
                                            <td className="p-4 text-zinc-300">
                                                {sub.runtime !== undefined ? `${sub.runtime}s` : 'N/A'}
                                            </td>
                                            <td className="p-4 text-zinc-300">
                                                {formatMemory(sub.memory)}
                                            </td>
                                            <td className="p-4 text-zinc-400 text-xs">
                                                {formatDate(sub.createdAt)}
                                            </td>
                                            <td className="p-4 text-center">
                                                <button
                                                    onClick={() => toggleRow(sub._id)}
                                                    className="p-1 rounded hover:bg-zinc-800 text-yellow-400 transition-colors"
                                                    title={isExpanded ? "Collapse code" : "View code"}
                                                >
                                                    {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SubmissionHistory;
