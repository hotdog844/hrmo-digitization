import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

export default function DocumentUploader() {
    // --- STATE ---
    const [types, setTypes] = useState([]);
    const [documents, setDocuments] = useState([]);
    
    // Search States
    const [searchTerm, setSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [selectedEmployee, setSelectedEmployee] = useState(null);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    
    // Upload States
    const [selectedType, setSelectedType] = useState('');
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState('');
    
    // REFS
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

    useEffect(() => {
        if (selectedEmployee) {
            fetchDocuments(selectedEmployee.id);
        } else {
            setDocuments([]); 
        }
    }, [selectedEmployee]);

    // --- API CALLS ---
    const fetchTypes = () => axios.get('http://127.0.0.1:8000/api/document-types').then(res => setTypes(res.data));

    const fetchDocuments = (empId) => {
        axios.get(`http://127.0.0.1:8000/api/employee/${empId}/documents`)
            .then(res => setDocuments(res.data))
            .catch(err => console.error(err));
    };

    // --- SEARCH LOGIC ---
    const handleSearch = async (e) => {
        const query = e.target.value;
        setSearchTerm(query);
        setIsDropdownOpen(true);

        if (query.length === 0) {
            setSearchResults([]);
            setSelectedEmployee(null);
            return;
        }

        if (query.length > 1) {
            try {
                const res = await axios.get(`http://127.0.0.1:8000/api/employees/search?q=${query}`);
                if (query.length > 0) setSearchResults(res.data);
            } catch (error) {
                console.error("Search error:", error);
            }
        } else {
            setSearchResults([]);
        }
    };

    const selectEmployee = (emp) => {
        setSelectedEmployee(emp);
        setSearchTerm(`${emp.last_name}, ${emp.first_name}`); 
        setIsDropdownOpen(false);
    };

    // --- UPLOAD HANDLER ---
    const handleUpload = async (e) => {
        e.preventDefault();
        
        if(!file || !selectedType || !selectedEmployee) {
            setMessage("❌ Please select an Employee, Document Type, and File.");
            return;
        }

        const formData = new FormData();
        formData.append('employee_id', selectedEmployee.id);
        formData.append('document_type_id', selectedType);
        formData.append('file', file);

        try {
            setMessage("⏳ Uploading...");
            await axios.post('http://127.0.0.1:8000/api/upload', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });

            setMessage("✅ Upload Successful!");
            
            // CLEANUP
            setFile(null);
            setSelectedType(''); 
            if(fileInputRef.current) fileInputRef.current.value = "";
            fetchDocuments(selectedEmployee.id); 
            
            setTimeout(() => setMessage(''), 3000);

        } catch (error) {
            console.error(error);
            setMessage("❌ Upload Failed.");
        }
    };

    const handleView = (id) => {
        window.open(`http://127.0.0.1:8000/api/document/${id}/view`, '_blank');
    };

    // --- DELETE HANDLER (NEW!) ---
    const handleDelete = async (id) => {
        if(!window.confirm("⚠️ Are you sure you want to delete this document? This cannot be undone.")) {
            return;
        }

        try {
            await axios.delete(`http://127.0.0.1:8000/api/document/${id}`);
            // Remove from list visually immediately (mas mabilis kaysa mag-fetch ulit)
            setDocuments(documents.filter(doc => doc.id !== id));
            setMessage("🗑️ Document Deleted.");
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error(error);
            setMessage("❌ Delete Failed.");
        }
    };

    return (
        <div className="max-w-5xl mx-auto mt-10 p-6 grid grid-cols-1 md:grid-cols-2 gap-8 font-sans">
            
            {/* LEFT PANEL: ACTION ZONE */}
            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                    📤 Upload Center
                </h2>
                
                {message && (
                    <div className={`p-3 mb-4 rounded-lg text-sm font-medium ${message.includes('❌') ? 'bg-red-100 text-red-700' : (message.includes('🗑️') ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-700')}`}>
                        {message}
                    </div>
                )}

                <form onSubmit={handleUpload} className="space-y-6">
                    
                    {/* SEARCH BAR */}
                    <div className="relative" ref={searchWrapperRef}> 
                        <label className="block text-sm font-bold text-gray-700 mb-1">Find Employee</label>
                        <input 
                            type="text" 
                            placeholder="Type Name or ID (e.g. Maria, EMP-002)..."
                            value={searchTerm}
                            onChange={handleSearch}
                            onFocus={() => setIsDropdownOpen(true)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                        
                        {/* RESULTS */}
                        {isDropdownOpen && searchResults.length > 0 && (
                            <ul className="absolute z-10 w-full bg-white border border-gray-200 rounded-lg shadow-xl mt-1 max-h-48 overflow-y-auto">
                                {searchResults.map(emp => (
                                    <li 
                                        key={emp.id} 
                                        onClick={() => selectEmployee(emp)}
                                        className="p-3 hover:bg-blue-50 cursor-pointer border-b last:border-b-0 transition"
                                    >
                                        <div className="font-bold text-gray-800">{emp.last_name}, {emp.first_name}</div>
                                        <div className="text-xs text-gray-500">{emp.employee_id_number} • {emp.department}</div>
                                    </li>
                                ))}
                            </ul>
                        )}
                        
                        {selectedEmployee && (
                            <div className="mt-1 text-xs text-green-600 font-semibold flex justify-between">
                                <span>✓ Selected: {selectedEmployee.first_name} {selectedEmployee.last_name}</span>
                                <button 
                                    type="button" 
                                    onClick={() => { setSelectedEmployee(null); setSearchTerm(''); setSearchResults([]); }}
                                    className="text-red-500 underline hover:text-red-700"
                                >
                                    Clear
                                </button>
                            </div>
                        )}
                    </div>

                    {/* DOCUMENT TYPE */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Document Type</label>
                        <select 
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                            value={selectedType}
                            onChange={(e) => setSelectedType(e.target.value)}
                        >
                            <option value="">-- Select Document Type --</option>
                            {types.map(type => (
                                <option key={type.id} value={type.id}>{type.name}</option>
                            ))}
                        </select>
                    </div>

                    {/* FILE INPUT */}
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-1">Attach File</label>
                        <input 
                            type="file" 
                            ref={fileInputRef}
                            onChange={(e) => setFile(e.target.files[0])}
                            className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition"
                        />
                    </div>

                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition duration-200 shadow-md transform active:scale-95">
                        Start Upload 🚀
                    </button>
                </form>
            </div>

            {/* RIGHT PANEL: RECORDS */}
            <div className="bg-gray-50 p-6 rounded-xl shadow-inner border border-gray-200">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-gray-800">📂 201 File Records</h2>
                    {selectedEmployee && (
                        <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                            {selectedEmployee.employee_id_number}
                        </span>
                    )}
                </div>
                
                <div className="overflow-y-auto h-[500px] pr-2 custom-scrollbar">
                    {!selectedEmployee ? (
                        <div className="flex flex-col items-center justify-center h-full text-gray-400">
                            <span className="text-4xl mb-2">🔍</span>
                            <p>Search & Select an employee to view files.</p>
                        </div>
                    ) : documents.length === 0 ? (
                        <div className="text-center py-10 text-gray-500 bg-white rounded-lg border border-dashed border-gray-300">
                            <p>No documents found for this employee yet.</p>
                            <p className="text-xs mt-1">Upload one now!</p>
                        </div>
                    ) : (
                        <ul className="space-y-3">
                            {documents.map(doc => (
                                <li key={doc.id} className="bg-white p-4 rounded-lg shadow-sm border border-gray-100 hover:shadow-md transition flex justify-between items-center group">
                                    <div>
                                        <p className="font-bold text-gray-800 text-sm">
                                            {doc.document_type ? doc.document_type.name : 'Unknown Doc'}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-1">
                                            📅 {new Date(doc.created_at).toLocaleDateString()} 
                                            <span className="mx-1">•</span> 
                                            {new Date(doc.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => handleView(doc.id)}
                                            className="bg-white text-gray-600 border border-gray-200 px-3 py-1.5 rounded text-xs font-medium hover:bg-blue-50 hover:text-blue-600 hover:border-blue-200 transition flex items-center gap-1 shadow-sm"
                                        >
                                            👁️ View
                                        </button>
                                        
                                        {/* DELETE BUTTON */}
                                        <button 
                                            onClick={() => handleDelete(doc.id)}
                                            className="bg-white text-red-500 border border-red-200 px-3 py-1.5 rounded text-xs font-medium hover:bg-red-50 hover:text-red-700 hover:border-red-300 transition flex items-center gap-1 shadow-sm"
                                            title="Delete Document"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>

        </div>
    );
}