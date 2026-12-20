import { Trash2, Plus, Edit, Video, ShieldCheck } from 'lucide-react';
import { NavLink } from "react-router";

function Admin() {
    const adminoptions = [
        {
            id: "create",
            title: "Create new problem",
            description: "Add new coding problem to your platform with test cases and starter templates",
            icon: Plus,
            route: "/Admincreate"
        },
        {
            id: "update",
            title: "Update problem",
            description: "Edit title, test cases, code templates or solutions for existing problems",
            icon: Edit,
            route: "/Adminupdate"
        },
        {
            id: "delete",
            title: "Delete problem",
            description: "Permanently remove existing coding problems from the database",
            icon: Trash2,
            route: "/Admindelete"
        },
        {
            id: "video",
            title: "Video Solutions",
            description: "Upload and delete video tutorials and walkthroughs for problems",
            icon: Video,
            route: "/admin/video"
        }
    ];

    return (
        <div style={{ backgroundColor: '#000000' }} className="min-h-screen bg-black text-white font-sans selection:bg-yellow-400 selection:text-black">
            {/* Top Bar - No extra back button, browser navigation only */}
            <div className="border-b border-yellow-400/20 bg-black px-6 py-4">
                <div className="container mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span className="font-black text-2xl tracking-tight text-white hover:text-yellow-400 transition-colors">
                            APEX<span className="text-yellow-400 italic">CODE</span>
                        </span>
                        <span className="text-xs px-2.5 py-1 rounded-full border border-yellow-400/40 bg-yellow-400/10 text-yellow-400 font-mono font-bold ml-2">
                            ADMIN
                        </span>
                    </div>
                    <div className="flex items-center gap-2 text-yellow-400 text-xs font-mono font-bold">
                        <ShieldCheck size={16} />
                        <span>ADMINISTRATOR PANEL</span>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-14 max-w-5xl">
                <div className="text-center mb-14">
                    <h1 className="text-4xl md:text-5xl font-black mb-3 tracking-tight text-white hover:text-yellow-400 transition-colors cursor-default">
                        Admin <span className="text-yellow-400">Control Center</span>
                    </h1>
                    <p className="text-base text-zinc-400 max-w-lg mx-auto hover:text-yellow-200/80 transition-colors">
                        Manage problems, test cases, and video solutions on your coding platform.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {adminoptions.map((option) => {
                        const Iconcomponent = option.icon;
                        return (
                            <NavLink
                                key={option.id}
                                to={option.route}
                                className="group relative rounded-2xl border border-yellow-400/30 bg-black p-8 hover:border-yellow-400 hover:shadow-[0_0_30px_rgba(250,204,21,0.22)] transition-all duration-200 flex flex-col justify-between cursor-pointer"
                            >
                                <div>
                                    <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-yellow-400/30 text-white group-hover:text-yellow-400 group-hover:border-yellow-400 flex items-center justify-center mb-6 group-hover:scale-105 transition-all">
                                        <Iconcomponent size={26} />
                                    </div>
                                    <h2 className="text-2xl font-bold text-white group-hover:text-yellow-400 transition-colors mb-3">
                                        {option.title}
                                    </h2>
                                    <p className="text-sm text-zinc-300 group-hover:text-yellow-100/90 transition-colors mb-8 leading-relaxed">
                                        {option.description}
                                    </p>
                                </div>
                                <div className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-center transition-all duration-150 bg-black border border-yellow-400/50 text-white group-hover:bg-yellow-400 group-hover:text-black group-hover:border-yellow-400 shadow-md">
                                    {option.title}
                                </div>
                            </NavLink>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default Admin;
