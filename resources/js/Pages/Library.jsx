import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import React, { useState, useEffect } from 'react';

const SearchIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-gray-400">
        <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
);

export default function Library({ auth, employees = [], departments = [], filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [selectedDept, setSelectedDept] = useState(filters.department || '');

    useEffect(() => {
        const timer = setTimeout(() => {
            router.get(
                route('library'),
                { search: search, department: selectedDept },
                { preserveState: true, replace: true, preserveScroll: true }
            );
        }, 300);
        return () => clearTimeout(timer);
    }, [search, selectedDept]);

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Digital Filing Cabinet" />

            <div className="flex h-[calc(100vh-65px)] bg-gray-100 overflow-hidden">
                {/* SIDEBAR */}
                <aside className="w-64 bg-white border-r border-gray-200 hidden md:flex flex-col overflow-y-auto">
                    <div className="p-6">
                        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">🏢 Departments</h2>
                        <div className="space-y-1">
                            <button onClick={() => setSelectedDept('')} className={`w-full text-left px-4 py-3 rounded-lg text-sm font-bold transition ${selectedDept === '' ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
                                📂 All Offices
                            </button>
                            
                            {/* --- FIX: HANDLE OBJECTS CORRECTLY --- */}
                            {departments.map((dept) => (
                                <button
                                    key={dept.id} 
                                    onClick={() => setSelectedDept(dept.name)}
                                    className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition ${selectedDept === dept.name ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}
                                >
                                    📁 {dept.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </aside>

                {/* MAIN */}
                <main className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                            <div>
                                <h1 className="text-2xl font-extrabold text-gray-800">201 File Library</h1>
                                <p className="text-sm text-gray-500">Browsing <span className="font-bold text-blue-600">{selectedDept || 'All Offices'}</span> • {employees.length} Records</p>
                            </div>
                            <div className="relative w-full md:w-96">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"><SearchIcon /></div>
                                <input type="text" placeholder="Search..." className="pl-10 block w-full rounded-full border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm py-2.5" value={search} onChange={(e) => setSearch(e.target.value)} />
                            </div>
                        </div>

                        {employees.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-xl border border-dashed text-gray-500">No employees found.</div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {employees.map((emp) => (
                                    <Link key={emp.id} href={route('employee.profile', emp.id)} className="block group">
                                        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-lg hover:border-blue-400 transition transform hover:-translate-y-1 relative overflow-hidden h-full">
                                            <div className="flex items-center space-x-4">
                                                <div className="h-14 w-14 rounded-full bg-blue-50 flex items-center justify-center text-xl font-bold text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition">
                                                    {emp.first_name[0]}{emp.last_name[0]}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-bold text-gray-900 truncate">{emp.last_name}, {emp.first_name}</p>
                                                    <p className="text-xs text-gray-500 mb-1">{emp.employee_id_number}</p>
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-gray-100 text-gray-600">{emp.department}</span>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </AuthenticatedLayout>
    );
}