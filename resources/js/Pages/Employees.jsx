import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import React, { useState } from 'react';
import Swal from 'sweetalert2';

export default function Employees({ auth, employees = [], departments = [] }) {
    
    // STATES
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);

    // FORM
    const { data, setData, post, put, processing, errors, reset } = useForm({
        employee_id_number: '',
        first_name: '',
        last_name: '',
        department: '',
    });

    // OPEN ADD
    const openAddModal = () => {
        setIsEditing(false);
        setEditId(null);
        reset();
        setIsModalOpen(true);
    };

    // OPEN EDIT
    const openEditModal = (emp) => {
        setIsEditing(true);
        setEditId(emp.id);
        setData({
            employee_id_number: emp.employee_id_number,
            first_name: emp.first_name,
            last_name: emp.last_name,
            department: emp.department
        });
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    // SUBMIT (ADD / UPDATE)
    const handleSubmit = (e) => {
        e.preventDefault();

        if (isEditing) {
            // UPDATE: Calls employees.update route
            put(route('employees.update', editId), {
                onSuccess: () => {
                    Swal.fire('Updated!', 'Employee details updated.', 'success');
                    closeModal();
                },
                onError: () => Swal.fire('Error', 'Please check inputs.', 'error')
            });
        } else {
            // ADD: Calls employees.store route
            post(route('employees.store'), {
                onSuccess: () => {
                    Swal.fire('Added!', 'Employee added successfully.', 'success');
                    closeModal();
                },
                onError: () => Swal.fire('Error', 'Please check inputs.', 'error')
            });
        }
    };

    // DELETE
    const handleDelete = (id) => {
        Swal.fire({
            title: 'Are you sure?',
            text: "This cannot be undone!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('employees.destroy', id), {
                    onSuccess: () => Swal.fire('Deleted!', 'Employee removed.', 'success')
                });
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-slate-800 leading-tight">Employee Management</h2>}
        >
            <Head title="Employees" />

            <div className="py-12 bg-slate-50 min-h-screen">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    
                    {/* TOP BAR */}
                    <div className="flex justify-between items-center mb-6">
                        <span className="text-gray-600 font-bold">Total: {employees.length}</span>
                        <button 
                            onClick={openAddModal}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg shadow-md transition flex items-center gap-2"
                        >
                            + Add New Employee
                        </button>
                    </div>

                    {/* TABLE */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg border border-gray-200">
                        <table className="w-full text-left text-sm text-gray-500">
                            <thead className="bg-gray-50 text-xs uppercase text-gray-700">
                                <tr>
                                    <th className="px-6 py-4">ID Number</th>
                                    <th className="px-6 py-4">Name</th>
                                    <th className="px-6 py-4">Department</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {employees.length === 0 ? (
                                    <tr><td colSpan="4" className="px-6 py-10 text-center text-gray-400">No employees found.</td></tr>
                                ) : (
                                    employees.map((emp) => (
                                        <tr key={emp.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4 font-mono text-blue-600">{emp.employee_id_number}</td>
                                            <td className="px-6 py-4 font-bold text-gray-900">{emp.last_name}, {emp.first_name}</td>
                                            <td className="px-6 py-4"><span className="bg-slate-100 px-2 py-1 rounded text-xs font-bold">{emp.department}</span></td>
                                            <td className="px-6 py-4 text-right space-x-2">
                                                <button onClick={() => openEditModal(emp)} className="text-amber-600 font-bold text-xs bg-amber-50 px-3 py-1 rounded border border-amber-200">Edit</button>
                                                {auth.user.role === 'admin' && (
                                                    <button onClick={() => handleDelete(emp.id)} className="text-red-600 font-bold text-xs bg-red-50 px-3 py-1 rounded border border-red-200">Delete</button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
                        <div className="bg-gray-50 px-6 py-4 border-b flex justify-between">
                            <h3 className="text-lg font-bold">{isEditing ? 'Edit Employee' : 'Add Employee'}</h3>
                            <button onClick={closeModal}>✕</button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium">ID Number</label>
                                <input 
    type="text" 
    required
    placeholder="e.g. EMP-2026-001"
    className="w-full p-2 border border-gray-300 rounded-md shadow-sm text-sm" // Simpleng class na lang
    value={data.employee_id_number}
    onChange={e => setData('employee_id_number', e.target.value)}
/>
                                {errors.employee_id_number && <p className="text-red-500 text-xs">{errors.employee_id_number}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium">First Name</label>
                                    <input type="text" required className="w-full rounded-lg border-gray-300" value={data.first_name} onChange={e => setData('first_name', e.target.value)} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium">Last Name</label>
                                    <input type="text" required className="w-full rounded-lg border-gray-300" value={data.last_name} onChange={e => setData('last_name', e.target.value)} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Department</label>
                                <select className="w-full rounded-lg border-gray-300 bg-white" value={data.department} onChange={e => setData('department', e.target.value)} required>
                                    <option value="" disabled>Select Department</option>
                                    {departments.map(dept => <option key={dept.id} value={dept.name}>{dept.name}</option>)}
                                </select>
                                {departments.length === 0 && <p className="text-xs text-blue-600 mt-1"><a href={route('departments.index')}>+ Add Departments in Settings</a></p>}
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={closeModal} className="px-4 py-2 border rounded-lg">Cancel</button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-blue-600 text-white rounded-lg font-bold">{processing ? 'Saving...' : 'Save'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}