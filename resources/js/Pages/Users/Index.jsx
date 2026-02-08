import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';
import React, { useState } from 'react';
import Swal from 'sweetalert2';

export default function UsersIndex({ auth, users }) {
    // FORM STATE FOR NEW USER
    const { data, setData, post, processing, reset, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: 'staff',
    });

    const [isModalOpen, setIsModalOpen] = useState(false);

    // SUBMIT NEW USER
    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('users.store'), {
            onSuccess: () => {
                setIsModalOpen(false);
                reset();
                Swal.fire('Success', 'User account created successfully!', 'success');
            },
            // 👇 ITO ANG BAGONG DAGDAG: Alert kapag may error
            onError: (errors) => {
                console.error(errors); // Para makita mo sa console
                Swal.fire({
                    icon: 'error',
                    title: 'Check Input',
                    text: 'Please correct the errors in the form.',
                });
            }
        });
    };

    // HANDLE PROMOTE / DEMOTE
    const toggleRole = (user) => {
        const newRole = user.role === 'admin' ? 'staff' : 'admin';
        
        Swal.fire({
            title: `Make ${user.name} an ${newRole}?`,
            text: "This will change their access level.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, update role!'
        }).then((result) => {
            if (result.isConfirmed) {
                // Use Inertia router manually since it's not a form hook
                import('@inertiajs/react').then(({ router }) => {
                    router.put(route('users.update', user.id), { role: newRole });
                });
                Swal.fire('Updated!', `User is now an ${newRole}.`, 'success');
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">User Management</h2>}
        >
            <Head title="Manage Users" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    
                    {/* TOP BAR */}
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-gray-700">👥 System Users</h3>
                        <button 
                            onClick={() => setIsModalOpen(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-blue-700 shadow"
                        >
                            + Add New User
                        </button>
                    </div>

                    {/* USERS TABLE */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <table className="min-w-full text-sm text-left text-gray-500">
                            <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3">Name</th>
                                    <th className="px-6 py-3">Email</th>
                                    <th className="px-6 py-3">Role</th>
                                    <th className="px-6 py-3">Date Added</th>
                                    <th className="px-6 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user) => (
                                    <tr key={user.id} className="bg-white border-b hover:bg-gray-50">
                                        <td className="px-6 py-4 font-bold text-gray-900">{user.name}</td>
                                        <td className="px-6 py-4">{user.email}</td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${
                                                user.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'
                                            }`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">{new Date(user.created_at).toLocaleDateString()}</td>
                                        <td className="px-6 py-4 text-right">
                                            {/* Hwag hayaang i-demote ang sarili */}
                                            {auth.user.id !== user.id && (
                                                <button 
                                                    onClick={() => toggleRole(user)}
                                                    className="text-blue-600 hover:text-blue-900 font-bold text-xs border border-blue-200 px-2 py-1 rounded hover:bg-blue-50"
                                                >
                                                    {user.role === 'admin' ? 'Demote to Staff' : 'Promote to Admin'}
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* CREATE USER MODAL */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
                    <div className="bg-white rounded-lg shadow-xl w-96 p-6">
                        <h2 className="text-lg font-bold mb-4">Create New Account</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            
                            {/* NAME */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Full Name</label>
                                <input type="text" className="w-full border-gray-300 rounded-md shadow-sm text-sm" 
                                    value={data.name} onChange={e => setData('name', e.target.value)} required />
                                {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                            </div>

                            {/* EMAIL */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email Address</label>
                                <input type="email" className="w-full border-gray-300 rounded-md shadow-sm text-sm" 
                                    value={data.email} onChange={e => setData('email', e.target.value)} required />
                                {errors.email && <div className="text-red-500 text-xs mt-1">{errors.email}</div>}
                            </div>

                            {/* PASSWORD */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Password</label>
                                <input type="password" className="w-full border-gray-300 rounded-md shadow-sm text-sm" 
                                    value={data.password} onChange={e => setData('password', e.target.value)} required />
                                {errors.password && <div className="text-red-500 text-xs mt-1">{errors.password}</div>}
                            </div>

                            {/* CONFIRM PASSWORD */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Confirm Password</label>
                                <input type="password" className="w-full border-gray-300 rounded-md shadow-sm text-sm" 
                                    value={data.password_confirmation} onChange={e => setData('password_confirmation', e.target.value)} required />
                                {errors.password_confirmation && <div className="text-red-500 text-xs mt-1">{errors.password_confirmation}</div>}
                            </div>

                            {/* ROLE */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Role</label>
                                <select className="w-full border-gray-300 rounded-md shadow-sm text-sm"
                                    value={data.role} onChange={e => setData('role', e.target.value)}>
                                    <option value="staff">Staff</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-2 mt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded text-sm">Cancel</button>
                                <button type="submit" disabled={processing} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-bold">Create User</button>
                            </div>

                        </form>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}