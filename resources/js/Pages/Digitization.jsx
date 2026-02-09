import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react'; // Ensure router is imported
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

export default function Digitization({ auth, documentTypes, recentUploads }) {
    
    // --- STATE ---
    const [pdfUrl, setPdfUrl] = useState(null);
    const [types, setTypes] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [selectedType, setSelectedType] = useState('');
    const [file, setFile] = useState(null);
    const [filePreview, setFilePreview] = useState(null);
    
    // Drag & Drop State
    const [isDragging, setIsDragging] = useState(false);
    
    // --- UI STATES ---
    const [rotation, setRotation] = useState(0);
    const [docDate, setDocDate] = useState('');
    const [notes, setNotes] = useState('');
    
    // --- REFS ---
    const fileInputRef = useRef(null);
    const searchWrapperRef = useRef(null);

    // --- INITIAL LOAD ---
    useEffect(() => {
        fetchTypes();
        function handleClickOutside(event) {
            if (searchWrapperRef.current && !searchWrapperRef.current.contains(event.target)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const fetchTypes = () => axios.get('http://127.0.0.1:8000/api/document-types').then(res => setTypes(res.data));

    const handleSearch = async (e) => {
        const query = e.target.value;
        setSearchTerm(query);
        setIsDropdownOpen(true);
        if (query.length === 0) { setSearchResults([]); setSelectedEmployee(null); return; }
        if (query.length > 1) {
            try {
                const res = await axios.get(`http://127.0.0.1:8000/api/employees/search?q=${query}`);
                if (query.length > 0) setSearchResults(res.data);
            } catch (error) { console.error(error); }
        } else { setSearchResults([]); }
    };

    const selectEmployee = (emp) => { 
        setSelectedEmployee(emp); 
        setSearchTerm(`${emp.last_name}, ${emp.first_name}`); 
        setIsDropdownOpen(false); 
    };

    // --- SMART FILE HANDLER ---
    const processFile = (selectedFile) => {
        if (selectedFile) {
            if (selectedFile.type !== 'application/pdf' && !selectedFile.type.match('image.*')) {
                Swal.fire('Invalid File', 'Please upload a PDF or Image (JPG, PNG).', 'warning');
                return;
            }

            setFile(selectedFile);
            const previewUrl = URL.createObjectURL(selectedFile);
            setFilePreview(previewUrl);
            setRotation(0);
        }
    };

    const handleFileChange = (e) => {
        processFile(e.target.files[0]);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const droppedFile = e.dataTransfer.files[0];
        processFile(droppedFile);
    };

    const rotateImage = () => {
        setRotation(prev => prev + 90);
    };

    // --- ACTIONS ---

    // 1. UPLOAD
    const handleUpload = async (e) => {
        e.preventDefault();
        if(!file || !selectedType || !selectedEmployee) { 
            Swal.fire({ icon: 'error', title: 'Incomplete Details', text: 'Please select an Employee, Document Type, and File.' });
            return; 
        }

        const formData = new FormData();
        formData.append('employee_id', selectedEmployee.id);
        formData.append('document_type_id', selectedType);
        formData.append('file', file);
        if(docDate) formData.append('date_issued', docDate);
        if(notes) formData.append('remarks', notes);

        try {
            Swal.fire({ title: 'Indexing...', didOpen: () => Swal.showLoading() });
            
            // Using router.post instead of axios to automatically refresh props (recentUploads)
            router.post('/documents', formData, {
                forceFormData: true,
                onSuccess: () => {
                    Swal.fire({ icon: 'success', title: 'Indexed Successfully!', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
                    // Reset Form
                    setFile(null); setFilePreview(null); setSelectedType(''); setDocDate(''); setNotes(''); setSearchTerm(''); setSelectedEmployee(null);
                    if(fileInputRef.current) fileInputRef.current.value = "";
                },
                onError: (errors) => {
                    Swal.fire({ icon: 'error', title: 'Upload Failed', text: 'Something went wrong.' });
                }
            });

        } catch (error) { 
            console.error(error); 
        }
    };

    // 2. VIEW (NEW FUNCTION)
    const handleView = (id) => {
        window.open(route('document.view', id), '_blank');
    };

    // 3. UNDO / DELETE
    const handleUndo = (id) => {
        Swal.fire({
            title: 'Undo upload?',
            text: "This file will be permanently deleted.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('document.delete', id), {
                    onSuccess: () => {
                        Swal.fire({ icon: 'success', title: 'Upload undone', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
                    },
                    preserveScroll: true
                });
            }
        });
    };

    return (
        <AuthenticatedLayout 
            user={auth.user} 
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Digitization Workstation</h2>}
        > 
            <Head title="HR Document Indexer" />

            <div className="py-6 max-w-7xl mx-auto sm:px-6 lg:px-8">
                <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                    
                    {/* --- HEADER --- */}
                    <div className="bg-slate-800 text-white px-4 py-3 flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <h1 className="text-sm font-bold tracking-wide uppercase text-slate-300">Indexing Status</h1>
                            <span className="flex items-center text-xs text-green-400 font-bold bg-slate-900 px-2 py-0.5 rounded border border-green-900">
                                <span className="w-2 h-2 bg-green-500 rounded-full mr-1.5 animate-pulse"></span>
                                ONLINE
                            </span>
                        </div>
                        <div className="text-xs text-slate-400">Ready to Index</div>
                    </div>

                    {/* --- MAIN CONTENT --- */}
                    <div className="flex h-[calc(100vh-240px)] min-h-[600px] bg-gray-100 border-t border-slate-600">
                        
                        {/* === LEFT PANEL: VIEWER (With Drag & Drop Support) === */}
                        <div 
                            className={`flex-1 flex flex-col relative overflow-hidden border-r border-slate-600 transition-colors duration-300 ${isDragging ? 'bg-blue-100 border-4 border-blue-500 border-dashed' : 'bg-slate-700'}`}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                        >
                            {/* OVERLAY MESSAGE KAPAG NAG-DRAG */}
                            {isDragging && (
                                <div className="absolute inset-0 z-50 flex items-center justify-center bg-blue-500/20 backdrop-blur-sm pointer-events-none">
                                    <div className="text-blue-600 font-bold text-2xl animate-bounce">
                                        ⬇️ DROP FILE HERE TO PREVIEW
                                    </div>
                                </div>
                            )}

                            {/* --- THE SMART VIEWER LOGIC --- */}
                            {filePreview ? (
                                file.type === 'application/pdf' ? (
                                    <div className="w-full h-full flex flex-col">
                                        <div className="bg-slate-800 text-slate-400 text-xs px-3 py-1 flex justify-between">
                                            <span>PDF Preview Mode</span>
                                            <span>Use built-in controls to scroll/zoom</span>
                                        </div>
                                        <iframe 
                                            src={filePreview} 
                                            className="w-full h-full border-none" 
                                            title="PDF Preview"
                                        />
                                    </div>
                                ) : (
                                    <TransformWrapper initialScale={1} minScale={0.5} maxScale={4} centerOnInit>
                                        {({ zoomIn, zoomOut, resetTransform }) => (
                                            <>
                                                <div className="absolute top-3 left-3 z-10 flex space-x-2">
                                                    <div className="flex bg-slate-900/80 backdrop-blur rounded-md shadow p-1">
                                                        <button onClick={() => zoomIn()} className="p-1.5 text-slate-300 hover:text-white rounded" title="Zoom In">➕</button>
                                                        <button onClick={() => zoomOut()} className="p-1.5 text-slate-300 hover:text-white rounded" title="Zoom Out">➖</button>
                                                        <button onClick={() => resetTransform()} className="p-1.5 text-slate-300 hover:text-white rounded" title="Reset">↺</button>
                                                    </div>
                                                    <button onClick={rotateImage} className="px-3 py-1.5 bg-slate-900/80 backdrop-blur text-slate-300 hover:text-white rounded-md text-xs font-bold">
                                                        Rotate ⟳
                                                    </button>
                                                </div>
                                                <div className="flex items-center justify-center h-full w-full p-4 cursor-grab active:cursor-grabbing">
                                                    <TransformComponent wrapperStyle={{ width: "100%", height: "100%" }}>
                                                        <img src={filePreview} alt="Preview" style={{ transform: `rotate(${rotation}deg)`, transition: 'transform 0.3s ease' }} className="max-w-full max-h-full object-contain shadow-lg" />
                                                    </TransformComponent>
                                                </div>
                                            </>
                                        )}
                                    </TransformWrapper>
                                )
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-slate-500 opacity-60">
                                    <div className="text-5xl mb-2">📄</div>
                                    <h2 className="text-lg font-bold text-slate-400">No Document Loaded</h2>
                                    <p className="text-xs mt-2">Drag & Drop a PDF or Image here</p>
                                </div>
                            )}
                        </div>

                        {/* === RIGHT PANEL: FORM & RECENT UPLOADS === */}
                        <div className="w-80 md:w-96 bg-white border-l border-gray-200 flex flex-col z-10 shadow-xl">
                            
                            {/* 1. FORM CONTAINER (FIXED HEIGHT / SCROLLABLE) */}
                            <div className="p-4 overflow-y-auto border-b-4 border-gray-100" style={{ maxHeight: '60%' }}>
                                <form onSubmit={handleUpload} className="space-y-4">
                                     
                                     {/* FILE INPUT */}
                                     <div 
                                        onClick={() => fileInputRef.current.click()}
                                        className="bg-slate-50 p-4 rounded border-2 border-dashed border-slate-300 text-center hover:border-blue-400 hover:bg-blue-50 transition cursor-pointer"
                                     >
                                        <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wide cursor-pointer">
                                            📂 Select or Drop File
                                        </label>
                                        <p className="text-[10px] text-slate-400">Supports PDF, JPG, PNG</p>
                                        <input 
                                            type="file" 
                                            ref={fileInputRef} 
                                            onChange={handleFileChange} 
                                            accept="image/*,application/pdf" 
                                            className="hidden" 
                                        />
                                    </div>

                                    {/* SEARCH */}
                                    <div className="relative" ref={searchWrapperRef}> 
                                        <label className="block text-xs font-bold text-gray-600 mb-1">Employee</label>
                                        <input type="text" placeholder="Search Last Name..." value={searchTerm} onChange={handleSearch} onFocus={() => setIsDropdownOpen(true)} className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-1 focus:ring-blue-500" />
                                        {isDropdownOpen && searchResults.length > 0 && (
                                            <ul className="absolute z-50 w-full bg-white border border-gray-200 rounded shadow-lg mt-1 max-h-40 overflow-y-auto">
                                                {searchResults.map(emp => (
                                                    <li key={emp.id} onClick={() => selectEmployee(emp)} className="p-2 hover:bg-blue-50 cursor-pointer border-b text-sm">
                                                        <div className="font-bold">{emp.last_name}, {emp.first_name}</div>
                                                        <div className="text-xs text-gray-500">{emp.department}</div>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    {/* DROPDOWN */}
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">Document Type</label>
                                        <select className="w-full p-2 text-sm border border-gray-300 rounded bg-white" value={selectedType} onChange={(e) => setSelectedType(e.target.value)}>
                                            <option value="">Select Category...</option>
                                            {types.map(type => <option key={type.id} value={type.id}>{type.name}</option>)}
                                        </select>
                                    </div>

                                    {/* DATE */}
                                    <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">Date Issued</label>
                                        <input type="date" className="w-full p-2 text-sm border border-gray-300 rounded" value={docDate} onChange={(e) => setDocDate(e.target.value)} />
                                    </div>

                                     {/* NOTES */}
                                     <div>
                                        <label className="block text-xs font-bold text-gray-600 mb-1">Remarks</label>
                                        <textarea rows="2" placeholder="Notes..." className="w-full p-2 text-sm border border-gray-300 rounded resize-none" value={notes} onChange={(e) => setNotes(e.target.value)}></textarea>
                                    </div>
                                </form>
                            </div>
                            
                            {/* BUTTONS (Fixed) */}
                            <div className="p-3 bg-white border-b border-gray-200 flex gap-2 shadow-sm z-10">
                                <button type="button" onClick={() => { setFile(null); setFilePreview(null); }} className="flex-1 py-2 border border-gray-300 text-gray-600 text-xs font-bold rounded hover:bg-gray-100">
                                    Clear
                                </button>
                                <button type="button" onClick={handleUpload} className="flex-[2] py-2 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-700 shadow-sm">
                                    Save Index
                                </button>
                            </div>

                            {/* 2. RECENT UPLOADS LIST (Fills Remaining Space) */}
                            <div className="flex-1 bg-slate-50 overflow-y-auto">
                                <div className="p-2 bg-slate-100 border-b border-gray-200 sticky top-0 z-10 flex justify-between items-center">
                                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                        🕒 Recent Uploads
                                    </h3>
                                    <span className="bg-white text-slate-500 text-[10px] px-1.5 rounded border">
                                        {recentUploads ? recentUploads.length : 0}
                                    </span>
                                </div>

                                {!recentUploads || recentUploads.length === 0 ? (
                                    <div className="p-8 text-center opacity-40">
                                        <div className="text-2xl mb-1">📂</div>
                                        <p className="text-xs italic">Empty</p>
                                    </div>
                                ) : (
                                    <div className="p-2 space-y-2">
                                        {recentUploads.map((doc) => (
                                            <div key={doc.id} className="bg-white p-2 rounded border border-gray-200 shadow-sm flex items-start gap-2 hover:border-blue-300 transition group">
                                                
                                                {/* Left Accent */}
                                                <div className="w-1 self-stretch bg-blue-500 rounded-full"></div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="text-xs font-bold text-gray-800 truncate">
                                                        {doc.employee ? `${doc.employee.last_name}, ${doc.employee.first_name}` : 'Unknown'}
                                                    </p>
                                                    <p className="text-[10px] font-semibold text-blue-600 truncate">
                                                        {doc.document_type ? doc.document_type.name : 'Unknown Doc'}
                                                    </p>
                                                    <p className="text-[9px] text-gray-400 mt-0.5">
                                                        {new Date(doc.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                                    </p>
                                                </div>

                                                {/* Action Buttons (Right) */}
                                                <div className="flex flex-col gap-1">
                                                    {/* View Button */}
                                                    <button 
                                                        onClick={() => handleView(doc.id)}
                                                        className="p-1 text-blue-400 hover:text-blue-600 hover:bg-blue-50 rounded"
                                                        title="View File"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                                            <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
                                                            <path fillRule="evenodd" d="M.664 10.59a1.651 1.651 0 0 1 0-1.186A10.004 10.004 0 0 1 10 3c4.257 0 7.893 2.66 9.336 6.41.147.381.146.804 0 1.186A10.004 10.004 0 0 1 10 17c-4.257 0-7.893-2.66-9.336-6.41ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clipRule="evenodd" />
                                                        </svg>
                                                    </button>

                                                    {/* Undo/Delete Button */}
                                                    <button 
                                                        onClick={() => handleUndo(doc.id)}
                                                        className="p-1 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded"
                                                        title="Undo Upload"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                                                            <path fillRule="evenodd" d="M8.75 1A2.75 2.75 0 0 0 6 3.75v.443c-.795.077-1.584.176-2.365.298a.75.75 0 1 0 .23 1.482l.149-.022.841 10.518A2.75 2.75 0 0 0 7.596 19h4.807a2.75 2.75 0 0 0 2.742-2.53l.841-10.52.149.023a.75.75 0 0 0 .23-1.482A41.03 41.03 0 0 0 14 4.193V3.75A2.75 2.75 0 0 0 11.25 1h-2.5ZM10 4c.84 0 1.673.025 2.5.075V3.75c0-.69-.56-1.25-1.25-1.25h-2.5c-.69 0-1.25.56-1.25 1.25v.325C8.327 4.025 9.16 4 10 4ZM8.58 7.72a.75.75 0 0 0-1.5.06l.3 7.5a.75.75 0 1 0 1.5-.06l-.3-7.5Zm4.34.06a.75.75 0 1 0-1.5-.06l-.3 7.5a.75.75 0 1 0 1.5.06l.3-7.5Z" clipRule="evenodd" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}