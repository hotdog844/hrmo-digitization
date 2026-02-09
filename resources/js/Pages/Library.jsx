import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';

export default function Library({ auth, employees, departments, filters }) {
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [selectedDept, setSelectedDept] = useState(filters.department || '');
    const [activeTab, setActiveTab] = useState('active'); 

    // Automatic Search / Filter Trigger
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            router.get(
                route('library'),
                { 
                    search: searchTerm, 
                    department: selectedDept 
                },
                { 
                    preserveState: true, 
                    preserveScroll: true,
                    replace: true,
                    only: ['employees'] 
                }
            );
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [searchTerm, selectedDept]);

    const displayedEmployees = employees.filter(emp => {
        const status = emp.status || 'active'; 
        return activeTab === 'active' ? status === 'active' : status !== 'active';
    });

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">📂 201 Files Library</h2>}
        >
            <Head title="Library" />

            <div className="py-8 max-w-7xl mx-auto sm:px-6 lg:px-8">
                
                <div className="flex flex-col md:flex-row gap-6">

                    {/* --- LEFT SIDEBAR: DEPARTMENTS --- */}
                    <div className="w-full md:w-64 flex-shrink-0">
                        <div className="bg-white shadow-sm rounded-lg p-4 border border-gray-200">
                            <h3 className="font-bold text-gray-700 mb-4 uppercase text-xs tracking-wider">
                                Departments
                            </h3>
                            
                            <ul className="space-y-1">
                                {/* "ALL DEPARTMENTS" BUTTON */}
                                <li>
                                    <button
                                        onClick={() => setSelectedDept('')}
                                        className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition ${
                                            selectedDept === '' 
                                            ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' 
                                            : 'text-gray-600 hover:bg-gray-50'
                                        }`}
                                    >
                                        All Departments
                                    </button>
                                </li>

                                {/* DEPARTMENT LIST */}
                                {departments.map((dept) => (
                                    <li key={dept.id}>
                                        <button
                                            onClick={() => setSelectedDept(dept.name)}
                                            className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium transition ${
                                                selectedDept === dept.name 
                                                ? 'bg-blue-50 text-blue-700 border-l-4 border-blue-600' 
                                                : 'text-gray-600 hover:bg-gray-50'
                                            }`}
                                        >
                                            {dept.name}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* --- RIGHT SIDE: MAIN CONTENT --- */}
                    <div className="flex-1">
                        
                        {/* CONTROLS (Tabs & Search) */}
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                            
                            {/* TABS */}
                            <div className="bg-gray-100 p-1 rounded-md flex">
                                <button
                                    onClick={() => setActiveTab('active')}
                                    className={`px-4 py-1.5 rounded text-sm font-bold transition ${
                                        activeTab === 'active' 
                                        ? 'bg-white text-blue-600 shadow-sm' 
                                        : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    Active
                                </button>
                                <button
                                    onClick={() => setActiveTab('archived')}
                                    className={`px-4 py-1.5 rounded text-sm font-bold transition ${
                                        activeTab === 'archived' 
                                        ? 'bg-white text-red-500 shadow-sm' 
                                        : 'text-gray-500 hover:text-gray-700'
                                    }`}
                                >
                                    Archived
                                </button>
                            </div>

                            {/* SEARCH BAR */}
                            <div className="relative w-full sm:w-72">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg className="h-4 w-4 text-gray-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                                    </svg>
                                </div>
                                <input
                                    type="text"
                                    placeholder="Search Employee..."
                                    className="pl-10 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>

                        {/* EMPLOYEES GRID */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                            {displayedEmployees.length > 0 ? (
                                displayedEmployees.map((employee) => (
                                    <Link
                                        key={employee.id}
                                        href={route('employee.profile', employee.id)}
                                        className={`group relative bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-all duration-200 overflow-hidden flex flex-col`}
                                    >
                                        <div className={`h-2 w-full ${activeTab === 'active' ? 'bg-blue-500' : 'bg-gray-400'}`}></div>
                                        <div className="p-5 flex-1">
                                            <div className="flex justify-between items-start mb-3">
                                                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                                                    {employee.employee_id_number}
                                                </span>
                                                <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-2 py-1 rounded-full">
                                                    {employee.documents_count || 0} Files
                                                </span>
                                            </div>
                                            
                                            <h3 className="text-lg font-bold text-gray-900 mb-1 group-hover:text-blue-600 transition">
                                                {employee.last_name}, {employee.first_name}
                                            </h3>
                                            <p className="text-sm text-gray-500 line-clamp-1">{employee.department}</p>
                                        </div>
                                        
                                        <div className="bg-gray-50 px-5 py-3 border-t border-gray-100 flex items-center justify-between">
                                            <span className={`text-xs font-semibold ${activeTab === 'active' ? 'text-blue-600' : 'text-gray-500'}`}>
                                                Open Folder
                                            </span>
                                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4 text-gray-400 group-hover:translate-x-1 transition-transform">
                                                <path fillRule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clipRule="evenodd" />
                                            </svg>
                                        </div>
                                    </Link>
                                ))
                            ) : (
                                <div className="col-span-full flex flex-col items-center justify-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300 text-gray-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 mb-3 text-gray-300">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                                    </svg>
                                    <p className="text-lg font-medium">No records found</p>
                                    <p className="text-sm">Try selecting a different department</p>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}