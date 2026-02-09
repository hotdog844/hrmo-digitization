import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react'; // Removed useForm
import React, { useState } from 'react';
import Swal from 'sweetalert2';

// --- ICONS ---
const FolderIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16 text-blue-400 mb-3 group-hover:text-blue-500 transition">
        <path d="M19.5 21a3 3 0 0 0 3-3v-4.5a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3V18a3 3 0 0 0 3 3h15ZM1.5 10.146V6a3 3 0 0 1 3-3h5.379a2.25 2.25 0 0 1 1.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 0 1 3 3v1.146A4.483 4.483 0 0 0 19.5 9h-15a4.483 4.483 0 0 0-3 1.146Z" />
    </svg>
);

const FileIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-red-500 mr-3">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </svg>
);

export default function EmployeeProfile({ auth, employee, groupedDocuments }) {
    const [selectedFolder, setSelectedFolder] = useState(null);
    const folderKeys = Object.keys(groupedDocuments || {}); // Safety check

    // --- ACTIONS ---
    const handleViewFile = (doc) => {
        window.open(route('document.view', doc.id), '_blank'); 
    };

    const handleDelete = (doc) => {
        Swal.fire({
            title: 'Delete this file?',
            text: "This action cannot be undone.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('document.delete', doc.id), {
                    onSuccess: () => Swal.fire('Deleted!', 'File removed.', 'success'),
                    onError: () => Swal.fire('Error', 'Failed to delete.', 'error'),
                    preserveScroll: true,
                });
            }
        });
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title={`${employee.last_name} - 201 File`} />

            {/* --- HEADER AREA --- */}
            <div className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        
                        {/* LEFT: INFO */}
                        <div className="flex items-center gap-5">
                            <Link href={route('library')} className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                                </svg>
                            </Link>

                            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-2xl font-bold text-white shadow-md border-2 border-white">
                                {employee.first_name[0]}{employee.last_name[0]}
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 leading-tight">
                                    {employee.last_name}, {employee.first_name}
                                </h1>
                                <div className="text-sm text-gray-500 mt-1 flex items-center gap-2">
                                    <span className="font-medium text-gray-700">{employee.department}</span>
                                    <span className="text-gray-300">•</span>
                                    <span>ID: {employee.employee_id_number}</span>
                                    <span className={`px-2 py-0.5 text-[10px] font-bold uppercase rounded-full border ${employee.status === 'active' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
                                        {employee.status || 'Active'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* RIGHT: ACTIONS (Download Only - UPLOAD REMOVED) */}
                        <div className="flex items-center gap-3">
                            <a 
                                href={route('documents.downloadAll', employee.id)}
                                className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg shadow-sm text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5 text-gray-400">
                                    <path d="M10.75 2.75a.75.75 0 0 0-1.5 0v8.614L6.295 8.235a.75.75 0 1 0-1.09 1.03l4.25 4.5a.75.75 0 0 0 1.09 0l4.25-4.5a.75.75 0 0 0-1.09-1.03l-2.955 3.129V2.75Z" />
                                    <path d="M3.5 12.75a.75.75 0 0 0-1.5 0v2.5A2.75 2.75 0 0 0 4.75 18h10.5A2.75 2.75 0 0 0 18 15.25v-2.5a.75.75 0 0 0-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5Z" />
                                </svg>
                                Download All
                            </a>
                        </div>
                    </div>
                </div>
            </div>

            {/* --- MAIN CONTENT --- */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                
                {/* VIEW 1: CATEGORIES GRID */}
                {!selectedFolder && (
                    <>
                        <h2 className="text-lg font-bold text-gray-700 mb-6 flex items-center gap-2">
                            📂 Document Categories
                        </h2>

                        {folderKeys.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-xl border border-dashed text-gray-400">
                                <p>Empty 201 File. No documents uploaded yet.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                                {folderKeys.map((type) => (
                                    <button 
                                        key={type} 
                                        onClick={() => setSelectedFolder(type)}
                                        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg hover:border-blue-200 hover:-translate-y-1 transition flex flex-col items-center justify-center h-56 group"
                                    >
                                        <FolderIcon />
                                        <h3 className="font-bold text-gray-800 group-hover:text-blue-600 text-center text-sm">{type}</h3>
                                        <span className="text-xs text-gray-400 mt-2 bg-gray-50 px-2 py-1 rounded-full border">
                                            {groupedDocuments[type].length} files
                                        </span>
                                    </button>
                                ))}
                            </div>
                        )}
                    </>
                )}

                {/* VIEW 2: FILES LIST (Inside Folder) */}
                {selectedFolder && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center mb-6 border-b border-gray-100 pb-4">
                            <button onClick={() => setSelectedFolder(null)} className="text-sm font-bold text-gray-500 hover:text-blue-600 flex items-center gap-1 transition">
                                ⬅ Back to Categories
                            </button>
                            <span className="mx-3 text-gray-300">|</span>
                            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                📂 {selectedFolder}
                            </h2>
                        </div>

                        {/* SAFETY & EMPTY CHECK */}
                        {(groupedDocuments?.[selectedFolder] || []).length === 0 ? (
                            <div className="py-16 flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-12 h-12 mb-3 opacity-50">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 9.776c.112-.017.227-.026.344-.026h15.812c.117 0 .232.009.344.026m-16.5 0a2.25 2.25 0 0 0-1.883 2.542l.857 6a2.25 2.25 0 0 0 2.227 1.932H19.05a2.25 2.25 0 0 0 2.227-1.932l.857-6a2.25 2.25 0 0 0-1.883-2.542m-16.5 0V6A2.25 2.25 0 0 1 6 3.75h3.879a1.5 1.5 0 0 1 1.06.44l2.122 2.12a1.5 1.5 0 0 0 1.06.44H18A2.25 2.25 0 0 1 20.25 9v.776" />
                                </svg>
                                <p className="text-sm font-medium">No documents here yet.</p>
                            </div>
                        ) : (
                            <ul className="divide-y divide-gray-100">
                                {(groupedDocuments?.[selectedFolder] || []).map(doc => (
                                    <li key={doc.id} className="py-3 px-3 hover:bg-blue-50 rounded-lg transition flex items-center justify-between group border border-transparent hover:border-blue-100">
                                        <div className="flex items-start gap-3 overflow-hidden">
                                            <div className="flex-shrink-0 mt-1">
                                                <FileIcon />
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-gray-800 group-hover:text-blue-700 transition truncate pr-2">
                                                    {doc.file_path ? doc.file_path.split('/').pop() : 'Unnamed File'}
                                                </p>
                                                <div className="flex flex-col gap-1">
                                                    <p className="text-xs text-gray-400 mt-0.5">
                                                        Uploaded: {new Date(doc.created_at).toLocaleDateString()}
                                                    </p>
                                                    {doc.remarks && (
                                                        <div className="flex items-start gap-1 text-amber-600 bg-amber-50 px-2 py-1 rounded border border-amber-200 w-fit">
                                                            <span className="text-[10px]">📝</span>
                                                            <span className="text-[11px] italic font-medium">{doc.remarks}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 pl-2">
                                            <button onClick={() => handleViewFile(doc)} className="px-3 py-1.5 bg-white border border-gray-200 text-blue-600 text-xs font-bold rounded-md shadow-sm hover:bg-blue-600 hover:text-white hover:border-blue-600 transition flex items-center gap-1">
                                                <span>👁️ View</span>
                                            </button>
                                            {auth.user.role === 'admin' && (
                                                <button onClick={() => handleDelete(doc)} className="p-1.5 bg-white border border-red-200 text-red-500 rounded-md shadow-sm hover:bg-red-600 hover:text-white hover:border-red-600 transition">
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" /></svg>
                                                </button>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                )}
            </div>

        </AuthenticatedLayout>
    );
}