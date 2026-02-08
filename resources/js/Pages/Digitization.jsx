import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

export default function Digitization({ auth }) {
    // --- STATE ---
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
            // Updated validation to specifically allow PDF and Images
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
            await axios.post('/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
            
            Swal.fire({ icon: 'success', title: 'Indexed Successfully!', toast: true, position: 'top-end', showConfirmButton: false, timer: 2000 });
            
            // Reset Form
            setFile(null); setFilePreview(null); setSelectedType(''); setDocDate(''); setNotes(''); setSearchTerm(''); setSelectedEmployee(null);
            if(fileInputRef.current) fileInputRef.current.value = "";

        } catch (error) { 
            console.error(error); 
            Swal.fire({ icon: 'error', title: 'Upload Failed', text: error.response?.data?.message || 'Something went wrong.' });
        }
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
                    <div className="flex h-[calc(100vh-240px)] min-h-[500px] bg-gray-100 border-t border-slate-600">
                        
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
                                // CHECK 1: IF PDF, USE IFRAME (Native Browser Viewer)
                                file.type === 'application/pdf' ? (
                                    <div className="w-full h-full flex flex-col">
                                        {/* Simple Toolbar for PDF context */}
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
                                // CHECK 2: IF IMAGE, USE TRANSFORM WRAPPER (Zoom/Rotate)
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
                                // PLACEHOLDER (No File)
                                <div className="flex flex-col items-center justify-center h-full text-slate-500 opacity-60">
                                    <div className="text-5xl mb-2">📄</div>
                                    <h2 className="text-lg font-bold text-slate-400">No Document Loaded</h2>
                                    <p className="text-xs mt-2">Drag & Drop a PDF or Image here</p>
                                </div>
                            )}
                        </div>

                        {/* === RIGHT PANEL: FORM === */}
                        <div className="w-80 md:w-96 bg-white border-l border-gray-200 flex flex-col z-10 shadow-xl">
                            <div className="p-4 flex-1 overflow-y-auto">
                                <form onSubmit={handleUpload} className="space-y-4">
                                     
                                     {/* DRAG & DROP NOTICE INPUT */}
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
                            
                            {/* FOOTER */}
                            <div className="p-3 bg-gray-50 border-t border-gray-200 flex gap-2">
                                <button type="button" onClick={() => { setFile(null); setFilePreview(null); }} className="flex-1 py-2 border border-gray-300 text-gray-600 text-xs font-bold rounded hover:bg-gray-100">
                                    Clear
                                </button>
                                <button type="button" onClick={handleUpload} className="flex-[2] py-2 bg-blue-600 text-white text-xs font-bold rounded hover:bg-blue-700 shadow-sm">
                                    Save Index
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}