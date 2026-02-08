import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';

export default function Dashboard({ auth, stats, recentUploads }) {
    
    // Modern Gradient Logic for Storage
    const getBarColor = (percent) => {
        if (percent < 70) return 'bg-gradient-to-r from-emerald-400 to-emerald-600';
        if (percent < 90) return 'bg-gradient-to-r from-amber-400 to-amber-600';
        return 'bg-gradient-to-r from-rose-500 to-red-600';
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-slate-800 leading-tight">System Overview</h2>}
        >
            <Head title="Dashboard" />

            <div className="py-10 bg-slate-50 min-h-screen">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-8">
                    
                    {/* 1. WELCOME BANNER (Modern Gradient) */}
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-700 text-white shadow-lg">
                        <div className="relative z-10 p-8 flex flex-col md:flex-row justify-between items-center gap-4">
                            <div>
                                <h1 className="text-3xl font-bold">Welcome back, {auth.user.name}! 👋</h1>
                                <p className="text-blue-100 mt-2">Here's what's happening in your HRMO Digitization System today.</p>
                            </div>
                            
                            {/* System Status Pill */}
                            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2 rounded-full">
                                <span className="relative flex h-3 w-3">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-3 w-3 bg-green-400"></span>
                                </span>
                                <span className="text-xs font-bold tracking-widest uppercase">System Online</span>
                            </div>
                        </div>
                        {/* Decorative Circles */}
                        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-64 h-64 rounded-full bg-white/10 blur-3xl"></div>
                        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-64 h-64 rounded-full bg-blue-500/20 blur-3xl"></div>
                    </div>

                    {/* 2. STATS CARDS (Clean & Floating) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Employees */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Employees</p>
                                    <h3 className="text-4xl font-extrabold text-slate-800 mt-2">{stats.employees}</h3>
                                </div>
                                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
                                        <path d="M4.5 6.375a4.125 4.125 0 1 1 8.25 0 4.125 4.125 0 0 1-8.25 0ZM14.25 8.625a3.375 3.375 0 1 1 6.75 0 3.375 3.375 0 0 1-6.75 0ZM1.5 19.125a7.125 7.125 0 0 1 14.25 0v.003l-.001.119a.75.75 0 0 1-.363.63 13.067 13.067 0 0 1-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 0 1-.364-.63l-.001-.122ZM17.25 19.128l-.001.144a2.25 2.25 0 0 1-.233.96 10.088 10.088 0 0 0 5.06-4.42 6.753 6.753 0 0 1-4.825 3.316Z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Documents */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300 hover:-translate-y-1">
                            <div className="flex justify-between items-start">
                                <div>
                                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Files</p>
                                    <h3 className="text-4xl font-extrabold text-slate-800 mt-2">{stats.documents}</h3>
                                </div>
                                <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
                                        <path d="M19.5 21a3 3 0 0 0 3-3v-4.5a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3V18a3 3 0 0 0 3 3h15ZM1.5 10.146V6a3 3 0 0 1 3-3h5.379a2.25 2.25 0 0 1 1.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 0 1 3 3v1.146A4.483 4.483 0 0 0 19.5 9h-15a4.483 4.483 0 0 0-3 1.146Z" />
                                    </svg>
                                </div>
                            </div>
                        </div>

                        {/* Storage Monitor (Sleek) */}
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300">
                            <div className="flex justify-between items-center mb-4">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Storage Usage</p>
                                <span className={`text-xs font-bold px-2 py-1 rounded-full ${stats.storage.percent > 90 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                                    {stats.storage.percent}%
                                </span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-3 mb-3 overflow-hidden">
                                <div className={`h-3 rounded-full shadow-lg ${getBarColor(stats.storage.percent)}`} style={{ width: `${stats.storage.percent}%` }}></div>
                            </div>
                            <div className="flex justify-between text-xs text-slate-500 font-medium">
                                <span>{stats.storage.used} GB Used</span>
                                <span>{stats.storage.total} GB Total</span>
                            </div>
                        </div>
                    </div>

                    {/* 3. RECENT ACTIVITY (Modern Table) */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-slate-800">Recent Uploads</h3>
                            <button className="text-sm text-blue-600 font-bold hover:underline">View All &rarr;</button>
                        </div>
                        
                        <div className="overflow-x-auto">
                            <table className="min-w-full text-sm text-left">
                                <thead className="text-xs text-slate-400 uppercase bg-slate-50/50">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Document</th>
                                        <th className="px-6 py-4 font-semibold">Owner</th>
                                        <th className="px-6 py-4 font-semibold">Type</th>
                                        <th className="px-6 py-4 font-semibold">Date</th>
                                        <th className="px-6 py-4 font-semibold">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {recentUploads.map((doc) => (
                                        <tr key={doc.id} className="hover:bg-slate-50/80 transition-colors">
                                            <td className="px-6 py-4 font-medium text-slate-700 flex items-center gap-3">
                                                <div className="bg-red-50 p-2 rounded text-red-500">
                                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 2H7a2 2 0 00-2 2v15a2 2 0 002 2z"></path></svg>
                                                </div>
                                                <span className="truncate max-w-[180px]">{doc.file_path.split('/').pop()}</span>
                                            </td>
                                            <td className="px-6 py-4 text-slate-600">
                                                {doc.employee ? (
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                                                            {doc.employee.first_name[0]}{doc.employee.last_name[0]}
                                                        </div>
                                                        {doc.employee.last_name}
                                                    </div>
                                                ) : 'Unknown'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="bg-slate-100 text-slate-600 border border-slate-200 text-xs font-bold px-2.5 py-0.5 rounded-full">
                                                    {doc.document_type?.name}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-slate-400 text-xs">
                                                {new Date(doc.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="flex items-center gap-1.5 text-emerald-600 font-bold text-xs bg-emerald-50 px-2 py-1 rounded-full w-fit">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                    Indexed
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}