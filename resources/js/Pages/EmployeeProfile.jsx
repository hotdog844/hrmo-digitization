import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import React, { useState } from 'react';
import Swal from 'sweetalert2';

// 1. FOLDER ICON
const FolderIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-16 h-16 text-blue-400 mb-3 group-hover:text-blue-500 transition">
        <path d="M19.5 21a3 3 0 0 0 3-3v-4.5a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3V18a3 3 0 0 0 3 3h15ZM1.5 10.146V6a3 3 0 0 1 3-3h5.379a2.25 2.25 0 0 1 1.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 0 1 3 3v1.146A4.483 4.483 0 0 0 19.5 9h-15a4.483 4.483 0 0 0-3 1.146Z" />
    </svg>
);

// 2. FILE ICON
const FileIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-red-500 mr-3">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
    </svg>
);

export default function EmployeeProfile({ auth, employee, groupedDocuments }) {
    const [selectedFolder, setSelectedFolder] = useState(null);
    const folderKeys = Object.keys(groupedDocuments);

    const handleViewFile = (doc) => {
        window.open(`http://127.0.0.1:8000/api/document/${doc.id}/view`, '_blank');
    };

    // --- DELETE FUNCTION (NEW) ---
    const handleDelete = (doc) => {
        Swal.fire({
            title: 'Delete this file?',
            text: "This action cannot be undone. The file will be permanently removed.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('document.delete', doc.id), {
                    onSuccess: () => Swal.fire('Deleted!', 'The file has been removed.', 'success'),
                    onError: () => Swal.fire('Error', 'Something went wrong.', 'error'),
                    preserveScroll: true, // Para hindi tumalon sa taas ang page
                });
            }
        });
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title={`${employee.last_name} - 201 File`} />

            {/* HEADER AREA */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <div className="flex items-center gap-6">
                        {/* BACK BUTTON (To Library) */}
                        <Link href={route('library')} className="p-2 rounded-full hover:bg-gray-100 transition" title="Back to Library">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6 text-gray-500">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
                            </svg>
                        </Link>

                        {/* AVATAR & INFO */}
                        <div className="h-20 w-20 rounded-full bg-blue-600 flex items-center justify-center text-3xl font-bold text-white shadow-lg">
                            {employee.first_name[0]}{employee.last_name[0]}
                        </div>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">{employee.first_name} {employee.last_name}</h1>
                            <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                                <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded font-bold">{employee.department}</span>
                                <span>ID: {employee.employee_id_number}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* MAIN CONTENT AREA */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                
                {/* VIEW 1: FOLDER GRID (DIGITAL CABINET) */}
                {!selectedFolder && (
                    <>
                        <h2 className="text-lg font-bold text-gray-700 mb-6 flex items-center gap-2">
                            📂 Document Categories
                        </h2>

                        {folderKeys.length === 0 ? (
                            <div className="text-center py-20 bg-white rounded-xl border border-dashed text-gray-400">
                                Empty 201 File. No documents uploaded yet.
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

                {/* VIEW 2: INSIDE THE FOLDER (FILES LIST) */}
                {selectedFolder && (
                    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                        
                        {/* BACK TO FOLDERS HEADER */}
                        <div className="flex items-center mb-6 border-b border-gray-100 pb-4">
                            <button onClick={() => setSelectedFolder(null)} className="text-sm font-bold text-gray-500 hover:text-blue-600 flex items-center gap-1 transition">
                                ⬅ Back to Categories
                            </button>
                            <span className="mx-3 text-gray-300">|</span>
                            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                                📂 {selectedFolder}
                            </h2>
                        </div>

                        <ul className="divide-y divide-gray-100">
                            {groupedDocuments[selectedFolder].map(doc => (
                                <li key={doc.id} className="py-4 px-2 hover:bg-slate-50 rounded-lg transition flex items-center justify-between group">
                                    <div className="flex items-center">
                                        <FileIcon />
                                        <div>
                                            <p className="text-sm font-semibold text-gray-800 group-hover:text-blue-600 transition">
                                                {doc.file_path.split('/').pop()}
                                            </p>
                                            <div className="flex flex-col gap-1">
                                                <p className="text-xs text-gray-400 mt-0.5">
                                                    Uploaded: {new Date(doc.created_at).toLocaleDateString()}
                                                </p>
                                                
                                                {/* REMARKS DISPLAY */}
                                                {doc.remarks && (
                                                    <p className="text-xs text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200 italic inline-block w-fit mt-1">
                                                        📝 Note: {doc.remarks}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* BUTTON ACTIONS GROUP */}
                                    <div className="flex items-center gap-2">
                                        
                                        {/* VIEW BUTTON (Everyone) */}
                                        <button 
                                            onClick={() => handleViewFile(doc)}
                                            className="px-3 py-2 bg-white border border-gray-200 text-blue-600 text-xs font-bold rounded-lg shadow-sm hover:bg-blue-50 transition flex items-center gap-1"
                                            title="View File"
                                        >
                                            <span>👁️ View</span>
                                        </button>

                                        {/* DELETE BUTTON (Admin Only) */}
                                        {auth.user.role === 'admin' && (
                                            <button 
                                                onClick={() => handleDelete(doc)}
                                                className="px-3 py-2 bg-white border border-red-200 text-red-500 text-xs font-bold rounded-lg shadow-sm hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition flex items-center gap-1"
                                                title="Delete File"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-4 h-4">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                </svg>
                                            </button>
                                        )}
                                    </div>

                                </li>
                            ))}
                        </ul>
                    </div>
                )}

            </div>
        </AuthenticatedLayout>
    );
}