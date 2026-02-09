import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react'; // Added 'router'
import { useState } from 'react';
import Swal from 'sweetalert2';
import Modal from '@/components/Modal';
import InputLabel from '@/components/InputLabel';
import TextInput from '@/components/TextInput';
import InputError from '@/components/InputError';
import PrimaryButton from '@/components/PrimaryButton';
import SecondaryButton from '@/components/SecondaryButton';

export default function Employees({ auth, employees, departments }) {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    
    // --- NEW: TAB STATE (Active vs Archived) ---
    const [activeTab, setActiveTab] = useState('active'); 

    const { data, setData, post, put, processing, errors, reset } = useForm({
        employee_id_number: '',
        first_name: '',
        last_name: '',
        department: '',
        status: 'active', // Default status
    });

    // --- FILTER LOGIC ---
    const filteredEmployees = employees.filter(emp => {
        // 1. Search Filter
        const matchesSearch = 
            emp.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            emp.employee_id_number.toLowerCase().includes(searchTerm.toLowerCase());
        
        // 2. Tab Filter (Status)
        const matchesTab = activeTab === 'active' 
            ? emp.status === 'active' 
            : emp.status !== 'active'; // Archived, Resigned, etc.

        return matchesSearch && matchesTab;
    });

    const openModal = (employee = null) => {
        if (employee) {
            setIsEditing(true);
            setEditId(employee.id);
            setData({
                employee_id_number: employee.employee_id_number,
                first_name: employee.first_name,
                last_name: employee.last_name,
                department: employee.department,
                status: employee.status || 'active',
            });
        } else {
            setIsEditing(false);
            setEditId(null);
            reset();
            setData('status', 'active');
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (isEditing) {
            put(route('employees.update', editId), {
                onSuccess: () => {
                    closeModal();
                    Swal.fire('Updated!', 'Employee details updated.', 'success');
                },
            });
        } else {
            post(route('employees.store'), {
                onSuccess: () => {
                    closeModal();
                    Swal.fire('Added!', 'New employee added successfully.', 'success');
                },
            });
        }
    };

    // --- NEW: ARCHIVE / RESTORE FUNCTION ---
    const toggleStatus = (employee) => {
        const newStatus = employee.status === 'active' ? 'archived' : 'active';
        const actionText = newStatus === 'archived' ? 'Archive' : 'Restore';
        const confirmColor = newStatus === 'archived' ? '#d33' : '#3085d6';

        Swal.fire({
            title: `Are you sure?`,
            text: `Do you want to ${actionText} ${employee.first_name}?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: confirmColor,
            confirmButtonText: `Yes, ${actionText} it!`
        }).then((result) => {
            if (result.isConfirmed) {
                // Send update request
                router.put(route('employees.update', employee.id), {
                    ...employee, // Keep other details
                    status: newStatus
                }, {
                    onSuccess: () => Swal.fire('Success!', `Employee is now ${newStatus}.`, 'success')
                });
            }
        });
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Employees Management</h2>}
        >
            <Head title="Employees" />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    
                    {/* --- CONTROLS HEADER --- */}
                    <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                        
                        {/* TABS */}
                        <div className="bg-white p-1 rounded-lg shadow-sm border border-gray-200">
                            <button
                                onClick={() => setActiveTab('active')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                                    activeTab === 'active' 
                                    ? 'bg-blue-600 text-white shadow' 
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                🟢 Active Employees
                            </button>
                            <button
                                onClick={() => setActiveTab('archived')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition ${
                                    activeTab === 'archived' 
                                    ? 'bg-red-600 text-white shadow' 
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                🔴 Archived / Resigned
                            </button>
                        </div>

                        {/* SEARCH & ADD */}
                        <div className="flex gap-2 w-full md:w-auto">
                            <input
                                type="text"
                                placeholder="Search name or ID..."
                                className="border border-gray-300 rounded-md p-2 w-full md:w-64"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            {/* Staff & Admin can Add */}
                            <button
                                onClick={() => openModal()}
                                className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded shadow"
                            >
                                + Add New
                            </button>
                        </div>
                    </div>

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900 overflow-x-auto">
                            
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID Number</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredEmployees.length > 0 ? (
                                        filteredEmployees.map((employee) => (
                                            <tr key={employee.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                    {employee.employee_id_number}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                                                    {employee.last_name}, {employee.first_name}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                                                        {employee.department}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    {employee.status === 'active' ? (
                                                        <span className="text-green-600 font-bold">Active</span>
                                                    ) : (
                                                        <span className="text-red-500 font-bold">Archived</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                    <button
                                                        onClick={() => openModal(employee)}
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        Edit
                                                    </button>

                                                    {/* ARCHIVE / RESTORE BUTTON (Admin Only) */}
                                                    {auth.user.role === 'admin' && (
                                                        <button
                                                            onClick={() => toggleStatus(employee)}
                                                            className={employee.status === 'active' ? "text-orange-500 hover:text-orange-700" : "text-green-600 hover:text-green-800"}
                                                        >
                                                            {employee.status === 'active' ? 'Archive' : 'Restore'}
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                                                No employees found in {activeTab} list.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>

                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL FORM (Same as before) */}
            <Modal show={isModalOpen} onClose={closeModal}>
                <div className="p-6">
                    <h2 className="text-lg font-medium text-gray-900 mb-4">
                        {isEditing ? 'Edit Employee' : 'Add New Employee'}
                    </h2>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <InputLabel htmlFor="id_number" value="ID Number" />
                            <TextInput
                                id="id_number"
                                type="text"
                                className="mt-1 block w-full"
                                value={data.employee_id_number}
                                onChange={(e) => setData('employee_id_number', e.target.value)}
                                placeholder="e.g. EMP-2023-001"
                                required
                            />
                            <InputError message={errors.employee_id_number} className="mt-2" />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <InputLabel htmlFor="first_name" value="First Name" />
                                <TextInput
                                    id="first_name"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={data.first_name}
                                    onChange={(e) => setData('first_name', e.target.value)}
                                    required
                                />
                                <InputError message={errors.first_name} className="mt-2" />
                            </div>
                            <div>
                                <InputLabel htmlFor="last_name" value="Last Name" />
                                <TextInput
                                    id="last_name"
                                    type="text"
                                    className="mt-1 block w-full"
                                    value={data.last_name}
                                    onChange={(e) => setData('last_name', e.target.value)}
                                    required
                                />
                                <InputError message={errors.last_name} className="mt-2" />
                            </div>
                        </div>

                        <div>
                            <InputLabel htmlFor="department" value="Department" />
                            <select
                                id="department"
                                className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                                value={data.department}
                                onChange={(e) => setData('department', e.target.value)}
                                required
                            >
                                <option value="">Select Department</option>
                                {departments.map((dept) => (
                                    <option key={dept.id} value={dept.name}>
                                        {dept.name}
                                    </option>
                                ))}
                            </select>
                            <InputError message={errors.department} className="mt-2" />
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <SecondaryButton onClick={closeModal}>Cancel</SecondaryButton>
                            <PrimaryButton disabled={processing}>
                                {isEditing ? 'Save Changes' : 'Add Employee'}
                            </PrimaryButton>
                        </div>
                    </form>
                </div>
            </Modal>
        </AuthenticatedLayout>
    );
}