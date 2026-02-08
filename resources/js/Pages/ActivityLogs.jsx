import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function ActivityLogs({ auth }) {
    const [logs, setLogs] = useState([]);

    useEffect(() => {
        axios.get('http://127.0.0.1:8000/api/logs').then(res => setLogs(res.data));

        // Auto-refresh every 5 seconds (Para live cctv feel!)
        const interval = setInterval(() => {
            axios.get('http://127.0.0.1:8000/api/logs').then(res => setLogs(res.data));
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">System Audit Trail</h2>}
        >
            <Head title="Activity Logs" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6">
                        <h3 className="text-lg font-bold mb-4">👁️ Recent Activities (Last 50)</h3>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-800 text-white">
                                    <tr>
                                        <th className="p-3">User</th>
                                        <th className="p-3">Action</th>
                                        <th className="p-3">Details</th>
                                        <th className="p-3">Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {logs.map(log => (
                                        <tr key={log.id} className="border-b hover:bg-gray-50">
                                            <td className="p-3 font-bold text-gray-700">
                                                {log.user ? log.user.name : 'Unknown'} 
                                                <span className="text-xs text-gray-400 block">{log.user?.role?.toUpperCase()}</span>
                                            </td>
                                            <td className="p-3">
                                                <span className={`px-2 py-1 rounded text-xs font-bold text-white
                                                    ${log.action === 'DELETE' ? 'bg-red-500' : 
                                                      log.action === 'UPLOAD' ? 'bg-green-500' : 
                                                      log.action.includes('EMPLOYEE') ? 'bg-blue-500' : 'bg-gray-500'}`}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="p-3 text-gray-600 font-mono text-xs">{log.details}</td>
                                            <td className="p-3 text-gray-500">{new Date(log.created_at).toLocaleString()}</td>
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