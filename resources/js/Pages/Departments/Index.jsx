import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import React from 'react';
import Swal from 'sweetalert2';

export default function DepartmentsIndex({ auth, departments }) {
    const { data, setData, post, processing, reset, errors } = useForm({
        name: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('departments.store'), {
            onSuccess: () => {
                reset();
                Swal.fire('Success', 'Department added successfully!', 'success');
            },
            onError: () => Swal.fire('Error', 'Department already exists or invalid.', 'error')
        });
    };

    const handleDelete = (id) => {
        Swal.fire({
            title: 'Are you sure?',
            text: "Delete this department?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                // GAMITIN ANG ROUTER DELETE NA MAY OPTIONS
                router.delete(route('departments.destroy', id), {
                    onSuccess: () => {
                        // Kapag successful ang delete sa Database
                        Swal.fire('Deleted!', 'Department removed.', 'success');
                    },
                    onError: (errors) => {
                        // Kapag hinarang ng Controller (Step 1)
                        // Kukunin natin yung error message galing sa server
                        const msg = errors.error || 'Cannot delete department.';
                        Swal.fire('Error!', msg, 'error');
                    }
                });
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-slate-800 leading-tight">Department Settings</h2>}
        >
            <Head title="Departments" />

            <div className="py-12">
                <div className="max-w-4xl mx-auto sm:px-6 lg:px-8">
                    
                    {/* ADD FORM CARD */}
                    <div className="bg-white p-6 shadow-md rounded-xl mb-6 flex flex-col md:flex-row gap-4 items-end border border-gray-100">
                        <div className="flex-1 w-full">
                            <label className="block text-sm font-bold text-gray-700 mb-1">Add New Department</label>
                            <input 
                                type="text" 
                                placeholder="e.g. HUMAN RESOURCES"
                                className="w-full border-gray-300 rounded-lg shadow-sm focus:border-blue-500 focus:ring-blue-500"
                                value={data.name}
                                onChange={e => setData('name', e.target.value)}
                            />
                            {errors.name && <div className="text-red-500 text-xs mt-1">{errors.name}</div>}
                        </div>
                        <button 
                            onClick={handleSubmit} 
                            disabled={processing}
                            className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-bold hover:bg-blue-700 shadow transition w-full md:w-auto"
                        >
                            + Add Department
                        </button>
                    </div>

                    {/* LIST CARD */}
                    <div className="bg-white shadow-md rounded-xl overflow-hidden border border-gray-100">
                        <div className="p-4 bg-gray-50 border-b font-bold text-gray-700 flex justify-between items-center">
                            <span>Existing Departments</span>
                            <span className="text-xs bg-gray-200 text-gray-600 px-2 py-1 rounded-full">{departments.length} Total</span>
                        </div>
                        <ul className="divide-y divide-gray-100">
                            {departments.length === 0 ? (
                                <li className="p-8 text-center text-gray-400 italic">No departments found. Add one above.</li>
                            ) : (
                                departments.map(dept => (
                                    <li key={dept.id} className="p-4 flex justify-between items-center hover:bg-blue-50 transition group">
                                        <span className="font-bold text-gray-800 group-hover:text-blue-700">{dept.name}</span>
                                        <button 
                                            onClick={() => handleDelete(dept.id)}
                                            className="text-red-500 hover:text-white border border-red-200 hover:bg-red-500 hover:border-red-500 px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm"
                                        >
                                            Delete
                                        </button>
                                    </li>
                                ))
                            )}
                        </ul>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}