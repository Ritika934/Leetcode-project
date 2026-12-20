import { z } from "zod";
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useFieldArray } from 'react-hook-form';
import { motion } from "framer-motion";
import axiosclient from "../axiosclient";
import { useState } from "react";
import { FileText, ListChecks, Code2, PlusCircle, Trash2, Save, AlertCircle, CheckCircle } from 'lucide-react';

const problemSchema = z.object({
    title: z.string().min(1, "Title is required"),
    description: z.string().min(1, "Description is required"),
    difficulty: z.enum(['easy', 'medium', 'hard']),
    tags: z.enum(['array', 'linked list', 'DP', 'graph']),
    visibletestCases: z.array(
        z.object({
            input: z.string().min(1, "Input is required"),
            Output: z.string().min(1, "Output is required"),
            explanation: z.string().optional().default("")
        })
    ).min(1, "At least one visible test case is required"),
    hiddentestCases: z.array(
        z.object({
            input: z.string().min(1, "Input is required"),
            Output: z.string().min(1, "Output is required"),
            explanation: z.string().optional().default("")
        })
    ).optional().default([]),
    startcode: z.array(
        z.object({
            language: z.enum(["c++", "java", "javascript"]),
            initialcode: z.string().min(1, "Initial code is required")
        })
    ).length(3, "All language starter codes are required"),
    referencesolution: z.array(
        z.object({
            language: z.enum(["c++", "java", "javascript"]),
            completeCode: z.string().min(1, "Reference solution is required")
        })
    ).length(3, "All language reference solutions are required")
});

// Reusable FormSection with curved edges, pure black background, and big titles
const FormSection = ({ title, icon, children }) => (
    <div className="group bg-black p-6 md:p-8 rounded-2xl border border-yellow-400/30 hover:border-yellow-400/70 transition-all duration-200 shadow-[0_4px_24px_rgba(0,0,0,0.8)] mb-10">
        <h2 className="text-2xl md:text-3xl font-black text-white group-hover:text-yellow-400 transition-colors mb-8 flex items-center gap-3">
            <span className="text-yellow-400">{icon}</span>
            <span>{title}</span>
        </h2>
        <div className="space-y-8">{children}</div>
    </div>
);

function Adminpanel() {
    const [activeTab, setActiveTab] = useState(0);
    const [showHiddenSection, setShowHiddenSection] = useState(false);
    const [formStatus, setFormStatus] = useState({ message: '', type: '' });

    const { register, handleSubmit, formState: { errors, isSubmitting }, control, reset } = useForm({
        resolver: zodResolver(problemSchema),
        defaultValues: {
            difficulty: 'easy',
            tags: 'array',
            visibletestCases: [{ input: '', Output: '', explanation: '' }],
            hiddentestCases: [],
            startcode: [
                { language: "c++", initialcode: '' },
                { language: "java", initialcode: '' },
                { language: "javascript", initialcode: '' }
            ],
            referencesolution: [
                { language: "c++", completeCode: '' },
                { language: "java", completeCode: '' },
                { language: "javascript", completeCode: '' }
            ]
        }
    });

    const { fields: visibleFields, append: appendVisible, remove: removeVisible } = useFieldArray({ control, name: "visibletestCases" });
    const { fields: hiddenFields, append: appendHidden, remove: removeHidden } = useFieldArray({ control, name: "hiddentestCases" });

    const handleAddHiddenCase = () => {
        setShowHiddenSection(true);
        appendHidden({ input: '', Output: '', explanation: '' });
    };

    const onSubmit = async (data) => {
        setFormStatus({ message: '', type: '' });
        try {
            // If no hidden test cases were explicitly added, duplicate visible ones so backend requirement is satisfied
            const payload = {
                ...data,
                hiddentestCases: (data.hiddentestCases && data.hiddentestCases.length > 0)
                    ? data.hiddentestCases
                    : data.visibletestCases
            };
            await axiosclient.post('/problem/create', payload);
            setFormStatus({ message: 'Problem created successfully!', type: 'success' });
            reset();
        } catch (error) {
            console.error("ERROR: ", error);
            setFormStatus({ message: error.response?.data?.message || error.response?.data || 'An error occurred while creating problem.', type: 'error' });
        }
    };

    const containerVariants = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.12 } } };
    const itemVariants = { hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } } };

    return (
        <div style={{ backgroundColor: '#000000' }} className="min-h-screen bg-black text-white font-sans selection:bg-yellow-400 selection:text-black py-10 px-4 sm:px-6 md:px-8">
            <div className="max-w-5xl mx-auto">

                {/* Page Title - White by default, turns yellow on hover */}
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="mb-12 text-center">
                    <h1 className="text-4xl md:text-5xl font-black mb-3 tracking-tight text-white hover:text-yellow-400 transition-colors cursor-default">
                        Create a <span className="text-yellow-400">New Problem</span>
                    </h1>
                    <p className="text-zinc-400 text-base md:text-lg hover:text-yellow-200/80 transition-colors">
                        Build and deploy the next coding challenge with test cases and starter templates.
                    </p>
                </motion.div>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <motion.div className="space-y-12" variants={containerVariants} initial="hidden" animate="visible">

                        {/* ─── BASIC INFORMATION ─── */}
                        <motion.div variants={itemVariants}>
                            <FormSection title="Basic Information" icon={<FileText size={28} />}>
                                <div className="space-y-3">
                                    <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                        Problem Title
                                    </label>
                                    <input
                                        className={`w-full bg-black text-white border ${errors.title ? 'border-rose-500' : 'border-yellow-400/40'} hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl px-4 py-3.5 text-base transition-all placeholder:text-zinc-600`}
                                        placeholder="e.g. Two Sum, Reverse Linked List..."
                                        {...register('title')}
                                    />
                                    {errors.title && <span className="text-rose-400 text-sm mt-1 block font-medium">{errors.title.message}</span>}
                                </div>

                                <div className="space-y-3">
                                    <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                        Problem Description
                                    </label>
                                    <textarea
                                        rows={6}
                                        className={`w-full bg-black text-white border ${errors.description ? 'border-rose-500' : 'border-yellow-400/40'} hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl p-4 text-base leading-relaxed transition-all placeholder:text-zinc-600`}
                                        placeholder="Describe the problem, input format, output format, constraints, and examples..."
                                        {...register('description')}
                                    />
                                    {errors.description && <span className="text-rose-400 text-sm mt-1 block font-medium">{errors.description.message}</span>}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-2">
                                    <div className="space-y-3">
                                        <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                            Difficulty Level
                                        </label>
                                        <select
                                            className="w-full bg-black text-white border border-yellow-400/40 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl px-4 py-3.5 text-base cursor-pointer transition-all"
                                            {...register("difficulty")}
                                        >
                                            <option value="easy" className="bg-black text-white">Easy</option>
                                            <option value="medium" className="bg-black text-white">Medium</option>
                                            <option value="hard" className="bg-black text-white">Hard</option>
                                        </select>
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                            Topic / Tag
                                        </label>
                                        <select
                                            className="w-full bg-black text-white border border-yellow-400/40 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl px-4 py-3.5 text-base cursor-pointer transition-all"
                                            {...register("tags")}
                                        >
                                            <option value="array" className="bg-black text-white">Array</option>
                                            <option value="linked list" className="bg-black text-white">Linked List</option>
                                            <option value="DP" className="bg-black text-white">Dynamic Programming (DP)</option>
                                            <option value="graph" className="bg-black text-white">Graph</option>
                                        </select>
                                    </div>
                                </div>
                            </FormSection>
                        </motion.div>

                        {/* ─── TEST CASES ─── */}
                        <motion.div variants={itemVariants}>
                            <FormSection title="Test Cases" icon={<ListChecks size={28} />}>
                                {/* Visible Test Cases - Always shown by default */}
                                <div className="space-y-6">
                                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-2 border-b border-yellow-400/20">
                                        <div>
                                            <h3 className="text-xl md:text-2xl font-bold text-white hover:text-yellow-400 transition-colors">
                                                Visible Test Cases
                                            </h3>
                                            <p className="text-xs text-zinc-400 mt-0.5">Visible to users when running their solution against examples.</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => appendVisible({ input: '', Output: '', explanation: '' })}
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-yellow-400/60 bg-black text-white hover:bg-yellow-400 hover:text-black hover:border-yellow-400 font-bold text-sm transition-all shadow-[0_0_10px_rgba(250,204,21,0.15)] cursor-pointer self-start sm:self-auto"
                                        >
                                            <PlusCircle size={16} />
                                            <span>Add Visible Test Case</span>
                                        </button>
                                    </div>

                                    {visibleFields.map((field, index) => (
                                        <div
                                            key={field.id}
                                            className="p-6 border border-yellow-400/40 hover:border-yellow-400 rounded-2xl bg-black relative group shadow-md transition-all space-y-4"
                                        >
                                            <div className="flex justify-between items-center">
                                                <h4 className="text-lg font-black text-white group-hover:text-yellow-400 transition-colors">
                                                    Visible Case #{index + 1}
                                                </h4>
                                                {visibleFields.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeVisible(index)}
                                                        className="p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                                        title="Delete Case"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Input</label>
                                                    <textarea
                                                        rows={2}
                                                        {...register(`visibletestCases.${index}.input`)}
                                                        className="w-full bg-black text-white border border-yellow-400/30 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl p-3 text-sm font-mono transition-all placeholder:text-zinc-600"
                                                        placeholder="e.g. [2,7,11,15]\n9"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Expected Output</label>
                                                    <textarea
                                                        rows={2}
                                                        {...register(`visibletestCases.${index}.Output`)}
                                                        className="w-full bg-black text-white border border-yellow-400/30 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl p-3 text-sm font-mono transition-all placeholder:text-zinc-600"
                                                        placeholder="e.g. [0,1]"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Explanation (Optional)</label>
                                                <textarea
                                                    rows={1}
                                                    {...register(`visibletestCases.${index}.explanation`)}
                                                    className="w-full bg-black text-white border border-yellow-400/30 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl p-3 text-sm transition-all placeholder:text-zinc-600"
                                                    placeholder="Explanation for this test case..."
                                                />
                                            </div>
                                        </div>
                                    ))}
                                    {errors.visibletestCases && (
                                        <span className="text-rose-400 text-sm mt-1 block font-medium">
                                            {errors.visibletestCases.message || errors.visibletestCases.root?.message}
                                        </span>
                                    )}
                                </div>

                                {/* Hidden Test Cases - Only shown when user clicks to add them */}
                                <div className="pt-6 border-t border-yellow-400/20 space-y-6">
                                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                                        <div>
                                            <h3 className="text-xl md:text-2xl font-bold text-white hover:text-yellow-400 transition-colors">
                                                Hidden Test Cases
                                            </h3>
                                            <p className="text-xs text-zinc-400 mt-0.5">
                                                {showHiddenSection && hiddenFields.length > 0
                                                    ? "Run against submissions to verify edge cases and prevent hardcoding."
                                                    : "Optional. If not added, visible test cases will be used automatically for submissions."}
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={handleAddHiddenCase}
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-yellow-400/60 bg-black text-white hover:bg-yellow-400 hover:text-black hover:border-yellow-400 font-bold text-sm transition-all shadow-[0_0_10px_rgba(250,204,21,0.15)] cursor-pointer self-start sm:self-auto"
                                        >
                                            <PlusCircle size={16} />
                                            <span>Add Hidden Test Case</span>
                                        </button>
                                    </div>

                                    {showHiddenSection && hiddenFields.map((field, index) => (
                                        <div
                                            key={field.id}
                                            className="p-6 border border-yellow-400/40 hover:border-yellow-400 rounded-2xl bg-black relative group shadow-md transition-all space-y-4"
                                        >
                                            <div className="flex justify-between items-center">
                                                <h4 className="text-lg font-black text-white group-hover:text-yellow-400 transition-colors">
                                                    Hidden Case #{index + 1}
                                                </h4>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        removeHidden(index);
                                                        if (hiddenFields.length <= 1) setShowHiddenSection(false);
                                                    }}
                                                    className="p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                                    title="Delete Hidden Case"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Input</label>
                                                    <textarea
                                                        rows={2}
                                                        {...register(`hiddentestCases.${index}.input`)}
                                                        className="w-full bg-black text-white border border-yellow-400/30 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl p-3 text-sm font-mono transition-all placeholder:text-zinc-600"
                                                        placeholder="Hidden Input"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Expected Output</label>
                                                    <textarea
                                                        rows={2}
                                                        {...register(`hiddentestCases.${index}.Output`)}
                                                        className="w-full bg-black text-white border border-yellow-400/30 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl p-3 text-sm font-mono transition-all placeholder:text-zinc-600"
                                                        placeholder="Hidden Output"
                                                    />
                                                </div>
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Explanation (Optional)</label>
                                                <textarea
                                                    rows={1}
                                                    {...register(`hiddentestCases.${index}.explanation`)}
                                                    className="w-full bg-black text-white border border-yellow-400/30 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl p-3 text-sm transition-all placeholder:text-zinc-600"
                                                    placeholder="Explanation for hidden case..."
                                                />
                                            </div>
                                        </div>
                                    ))}
                                    {errors.hiddentestCases && (
                                        <span className="text-rose-400 text-sm mt-1 block font-medium">
                                            {errors.hiddentestCases.message || errors.hiddentestCases.root?.message}
                                        </span>
                                    )}
                                </div>
                            </FormSection>
                        </motion.div>

                        {/* ─── CODE & SOLUTIONS ─── */}
                        <motion.div variants={itemVariants}>
                            <FormSection title="Code & Solutions" icon={<Code2 size={28} />}>
                                {/* Language Switcher Tabs */}
                                <div className="flex flex-wrap gap-3 mb-6">
                                    {['C++', 'Java', 'JavaScript'].map((lang, index) => {
                                        const isActive = activeTab === index;
                                        return (
                                            <button
                                                key={lang}
                                                type="button"
                                                onClick={() => setActiveTab(index)}
                                                className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-150 cursor-pointer ${
                                                    isActive
                                                        ? 'bg-yellow-400 text-black border border-yellow-400 shadow-[0_0_12px_rgba(250,204,21,0.35)]'
                                                        : 'bg-black text-white border border-yellow-400/40 hover:border-yellow-400 hover:text-yellow-400'
                                                }`}
                                            >
                                                {lang}
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="p-6 rounded-2xl border border-yellow-400/40 bg-black">
                                    {['C++', 'Java', 'JavaScript'].map((lang, index) => (
                                        <div key={lang} className={activeTab === index ? 'block' : 'hidden'}>
                                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                                <div className="space-y-3">
                                                    <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                                        {lang} Starter Code
                                                    </label>
                                                    <textarea
                                                        rows={12}
                                                        {...register(`startcode.${index}.initialcode`)}
                                                        className="w-full bg-black text-zinc-100 font-mono text-sm border border-yellow-400/30 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl p-4 leading-relaxed transition-all placeholder:text-zinc-600"
                                                        placeholder={`// Write starter code template for ${lang}...`}
                                                    />
                                                    {errors.startcode?.[index]?.initialcode && (
                                                        <span className="text-rose-400 text-sm mt-1 block font-medium">
                                                            {errors.startcode[index].initialcode.message}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="space-y-3">
                                                    <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                                        {lang} Reference Solution
                                                    </label>
                                                    <textarea
                                                        rows={12}
                                                        {...register(`referencesolution.${index}.completeCode`)}
                                                        className="w-full bg-black text-zinc-100 font-mono text-sm border border-yellow-400/30 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl p-4 leading-relaxed transition-all placeholder:text-zinc-600"
                                                        placeholder={`// Write working reference solution for ${lang}...`}
                                                    />
                                                    {errors.referencesolution?.[index]?.completeCode && (
                                                        <span className="text-rose-400 text-sm mt-1 block font-medium">
                                                            {errors.referencesolution[index].completeCode.message}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </FormSection>
                        </motion.div>

                        {/* Status Message & Submit Button */}
                        <motion.div variants={itemVariants} className="pt-4 space-y-6">
                            {formStatus.message && (
                                <div
                                    className={`p-4 rounded-xl border flex items-center gap-3 text-sm font-bold ${
                                        formStatus.type === 'success'
                                            ? 'bg-emerald-950/80 border-emerald-500 text-emerald-300'
                                            : 'bg-rose-950/80 border-rose-500 text-rose-300'
                                    }`}
                                >
                                    {formStatus.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                                    <span>{formStatus.message}</span>
                                </div>
                            )}

                            <div className="flex justify-end pb-12">
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-yellow-400 hover:bg-yellow-300 text-black font-black text-lg transition-all duration-150 shadow-[0_0_24px_rgba(250,204,21,0.35)] hover:scale-[1.02] active:scale-95 cursor-pointer disabled:opacity-50"
                                >
                                    {isSubmitting ? (
                                        <span className="loading loading-spinner loading-md"></span>
                                    ) : (
                                        <>
                                            <Save size={22} />
                                            <span>Create Problem</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                </form>
            </div>
        </div>
    );
}

export default Adminpanel;
