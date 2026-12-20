import React, { useState, useEffect } from 'react';
import axiosclient from '../axiosclient';
import { useParams, useNavigate } from 'react-router';
import { motion } from 'framer-motion';
import {
    User, Cake, Users, Briefcase, Sparkles, School,
    Trash2, PlusCircle, Upload, FileText, AlertCircle, CheckCircle, Save
} from 'lucide-react';

// Clean black FormSection matching Adminpanel styling
const FormSection = ({ title, icon, children }) => (
    <div className="group bg-black p-6 md:p-8 rounded-2xl border border-yellow-400/30 hover:border-yellow-400/70 transition-all duration-200 shadow-[0_4px_24px_rgba(0,0,0,0.8)] mb-10">
        <h2 className="text-2xl md:text-3xl font-black text-white group-hover:text-yellow-400 transition-colors mb-8 flex items-center gap-3">
            {icon && <span className="text-yellow-400">{icon}</span>}
            <span>{title}</span>
        </h2>
        <div className="space-y-8">{children}</div>
    </div>
);

const EditProfile = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [userData, setUserData] = useState({
        FirstName: '',
        age: '',
        Gender: 'Other',
        Summary: '',
        Experience: '',
        Skills: '',
        Education: [],
        Work: '',
    });

    const [loading, setLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [hasResume, setHasResume] = useState(false);
    const [resumeMessage, setResumeMessage] = useState('');

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.12 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
    };

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                setLoading(true);
                setError('');

                const userResponse = await axiosclient.get("/user/check");
                const fetchedUser = userResponse.data.user;

                setUserData({
                    FirstName: fetchedUser.FirstName || '',
                    age: fetchedUser.age || '',
                    Gender: fetchedUser.Gender || 'Other',
                    Summary: fetchedUser.Summary || '',
                    Experience: fetchedUser.Experience || '',
                    Skills: fetchedUser.Skills || '',
                    Education: fetchedUser.Education?.length > 0 ? fetchedUser.Education : [],
                    Work: fetchedUser.Work || '',
                });

                try {
                    const resumeResponse = await axiosclient.get("/resume/check");
                    if (resumeResponse.data.resume) {
                        setHasResume(true);
                    }
                } catch {}
            } catch (err) {
                console.error("Failed to load user data:", err);
                setError('Failed to load user data. Please try again.');
            } finally {
                setLoading(false);
            }
        };
        fetchUserData();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setUserData(prev => ({ ...prev, [name]: value }));
    };

    const handleEducationChange = (index, e) => {
        const { name, value } = e.target;
        const updatedEducation = [...userData.Education];
        updatedEducation[index] = { ...updatedEducation[index], [name]: value };
        setUserData(prev => ({ ...prev, Education: updatedEducation }));
    };

    const addEducationField = () => {
        setUserData(prev => ({
            ...prev,
            Education: [...prev.Education, { Institute: '', Degree: '' }],
        }));
    };

    const removeEducationField = (index) => {
        setUserData(prev => ({
            ...prev,
            Education: prev.Education.filter((_, i) => i !== index),
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError('');
        setSuccess('');

        try {
            await axiosclient.put(`/user/update/${id}`, userData);
            setSuccess("Profile updated successfully! Redirecting...");
            setTimeout(() => navigate(`/Profile/${id}`), 1500);
        } catch (err) {
            console.error("Error updating user:", err);
            setError(err.response?.data?.message || "An unexpected error occurred.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleResume = async () => {
        setResumeMessage('');
        if (hasResume) {
            try {
                const response = await axiosclient.delete(`/resume/delete/${id}`);
                setResumeMessage(response.data.message);
                setHasResume(false);
            } catch {
                setResumeMessage('Failed to delete resume.');
            }
        } else {
            navigate(`/upload/resume/${id}`);
        }
    };

    if (loading) {
        return (
            <div style={{ backgroundColor: '#000000' }} className="flex justify-center items-center min-h-screen bg-black">
                <span className="loading loading-spinner loading-lg text-yellow-400"></span>
            </div>
        );
    }

    return (
        <div style={{ backgroundColor: '#000000' }} className="min-h-screen bg-black text-white font-sans selection:bg-yellow-400 selection:text-black py-10 px-4 sm:px-6 md:px-8">
            <div className="max-w-5xl mx-auto">

                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4 }}
                    className="mb-12 text-center"
                >
                    <h1 className="text-4xl md:text-5xl font-black mb-3 tracking-tight text-white hover:text-yellow-400 transition-colors cursor-default">
                        Update Your <span className="text-yellow-400">Profile</span>
                    </h1>
                    <p className="text-zinc-400 text-base md:text-lg hover:text-yellow-200/80 transition-colors">
                        Keep your developer identity sharp, clean, and up to date.
                    </p>
                </motion.div>

                <form onSubmit={handleSubmit}>
                    <motion.div className="space-y-12" variants={containerVariants} initial="hidden" animate="visible">

                        {/* ─── PERSONAL INFORMATION ─── */}
                        <motion.div variants={itemVariants}>
                            <FormSection title="Personal Information" icon={<User size={28} />}>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                            First Name
                                        </label>
                                        <div className="relative">
                                            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                            <input
                                                type="text"
                                                name="FirstName"
                                                value={userData.FirstName}
                                                onChange={handleChange}
                                                placeholder="Your name"
                                                className="w-full bg-black text-white border border-yellow-400/40 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl pl-11 pr-4 py-3.5 text-base transition-all placeholder:text-zinc-600"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                            Age
                                        </label>
                                        <div className="relative">
                                            <Cake className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                            <input
                                                type="number"
                                                name="age"
                                                value={userData.age}
                                                onChange={handleChange}
                                                placeholder="Your age"
                                                className="w-full bg-black text-white border border-yellow-400/40 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl pl-11 pr-4 py-3.5 text-base transition-all placeholder:text-zinc-600"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-3 md:col-span-2">
                                        <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                            Gender
                                        </label>
                                        <div className="relative">
                                            <Users className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                            <select
                                                name="Gender"
                                                value={userData.Gender}
                                                onChange={handleChange}
                                                className="w-full bg-black text-white border border-yellow-400/40 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl pl-11 pr-4 py-3.5 text-base cursor-pointer transition-all"
                                            >
                                                <option value="Male" className="bg-black text-white">Male</option>
                                                <option value="Female" className="bg-black text-white">Female</option>
                                                <option value="Other" className="bg-black text-white">Other</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </FormSection>
                        </motion.div>

                        {/* ─── PROFESSIONAL DETAILS ─── */}
                        <motion.div variants={itemVariants}>
                            <FormSection title="Professional Details" icon={<Briefcase size={28} />}>
                                <div className="space-y-3">
                                    <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                        One-Line Summary
                                    </label>
                                    <textarea
                                        name="Summary"
                                        rows={4}
                                        value={userData.Summary}
                                        onChange={handleChange}
                                        className="w-full bg-black text-white border border-yellow-400/40 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl p-4 text-base leading-relaxed transition-all placeholder:text-zinc-600"
                                        placeholder="e.g., Passionate Full-Stack Developer with a love for algorithms and clean code."
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-3">
                                        <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                            Current Position
                                        </label>
                                        <div className="relative">
                                            <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                            <input
                                                type="text"
                                                name="Work"
                                                value={userData.Work}
                                                onChange={handleChange}
                                                placeholder="Software Engineer @ ApexCode"
                                                className="w-full bg-black text-white border border-yellow-400/40 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl pl-11 pr-4 py-3.5 text-base transition-all placeholder:text-zinc-600"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <label className="text-lg md:text-xl font-bold text-white hover:text-yellow-400 transition-colors block">
                                            Skills
                                        </label>
                                        <div className="relative">
                                            <Sparkles className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                            <input
                                                type="text"
                                                name="Skills"
                                                value={userData.Skills}
                                                onChange={handleChange}
                                                placeholder="React, Node.js, C++, Python"
                                                className="w-full bg-black text-white border border-yellow-400/40 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl pl-11 pr-4 py-3.5 text-base transition-all placeholder:text-zinc-600"
                                            />
                                        </div>
                                        <p className="text-xs text-zinc-500">Provide comma-separated values.</p>
                                    </div>
                                </div>
                            </FormSection>
                        </motion.div>

                        {/* ─── RESUME ─── */}
                        <motion.div variants={itemVariants}>
                            <FormSection title="Resume" icon={<FileText size={28} />}>
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-yellow-400/30 bg-black">
                                    <div>
                                        <p className="text-base font-bold text-white">
                                            {hasResume ? "Resume Uploaded" : "No Resume on File"}
                                        </p>
                                        <p className="text-xs text-zinc-400 mt-1">
                                            {hasResume
                                                ? "Your resume is saved and ready. Click to remove or replace it."
                                                : "Upload your resume PDF to showcase your background."}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleResume}
                                        className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer shrink-0 ${
                                            hasResume
                                                ? "bg-black border border-rose-500/60 text-rose-400 hover:bg-rose-500 hover:text-white"
                                                : "bg-black border border-yellow-400/60 text-white hover:bg-yellow-400 hover:text-black"
                                        }`}
                                    >
                                        {hasResume ? <><Trash2 size={16} /> Delete Resume</> : <><Upload size={16} /> Upload Resume</>}
                                    </button>
                                </div>
                                {resumeMessage && <p className="text-sm text-yellow-400 font-medium">{resumeMessage}</p>}
                            </FormSection>
                        </motion.div>

                        {/* ─── EDUCATION ─── */}
                        <motion.div variants={itemVariants}>
                            <FormSection title="Education" icon={<School size={28} />}>
                                <div className="space-y-6">
                                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 pb-2 border-b border-yellow-400/20">
                                        <p className="text-sm text-zinc-400">Add your universities, bootcamps, or academic degrees.</p>
                                        <button
                                            type="button"
                                            onClick={addEducationField}
                                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-yellow-400/60 bg-black text-white hover:bg-yellow-400 hover:text-black hover:border-yellow-400 font-bold text-sm transition-all cursor-pointer self-start sm:self-auto"
                                        >
                                            <PlusCircle size={16} />
                                            <span>Add Institution</span>
                                        </button>
                                    </div>

                                    {userData.Education.map((edu, index) => (
                                        <div
                                            key={index}
                                            className="p-6 border border-yellow-400/40 hover:border-yellow-400 rounded-2xl bg-black relative group shadow-md transition-all space-y-4"
                                        >
                                            <div className="flex justify-between items-center">
                                                <h4 className="text-lg font-black text-white group-hover:text-yellow-400 transition-colors">
                                                    Institution #{index + 1}
                                                </h4>
                                                <button
                                                    type="button"
                                                    onClick={() => removeEducationField(index)}
                                                    className="p-2 rounded-xl text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                                                    title="Remove"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Institute</label>
                                                    <div className="relative">
                                                        <School className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
                                                        <input
                                                            type="text"
                                                            name="Institute"
                                                            value={edu.Institute}
                                                            onChange={(e) => handleEducationChange(index, e)}
                                                            placeholder="University Name"
                                                            className="w-full bg-black text-white border border-yellow-400/30 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl pl-11 pr-4 py-3 text-sm transition-all placeholder:text-zinc-600"
                                                        />
                                                    </div>
                                                </div>
                                                <div className="space-y-2">
                                                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-400">Degree</label>
                                                    <input
                                                        type="text"
                                                        name="Degree"
                                                        value={edu.Degree}
                                                        onChange={(e) => handleEducationChange(index, e)}
                                                        placeholder="B.Tech in Computer Science"
                                                        className="w-full bg-black text-white border border-yellow-400/30 hover:border-yellow-400 focus:border-yellow-400 focus:outline-none focus:ring-1 focus:ring-yellow-400 rounded-xl px-4 py-3 text-sm transition-all placeholder:text-zinc-600"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </FormSection>
                        </motion.div>

                        {/* ─── STATUS & SAVE ─── */}
                        <motion.div variants={itemVariants} className="pt-2 space-y-6">
                            {error && (
                                <div className="p-4 rounded-xl border border-rose-500 bg-rose-950/80 text-rose-300 flex items-center gap-3 text-sm font-bold">
                                    <AlertCircle size={20} />
                                    <span>{error}</span>
                                </div>
                            )}
                            {success && (
                                <div className="p-4 rounded-xl border border-emerald-500 bg-emerald-950/80 text-emerald-300 flex items-center gap-3 text-sm font-bold">
                                    <CheckCircle size={20} />
                                    <span>{success}</span>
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
                                            <span>Save Changes</span>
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
};

export default EditProfile;
