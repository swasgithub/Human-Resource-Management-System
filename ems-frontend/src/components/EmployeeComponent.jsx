import React, { useState, useEffect } from 'react'
import { MdArrowBack, MdBadge, MdSave } from 'react-icons/md';
import { assignReportingManager, createEmployee, getEligibleManagers, getEmployee, updateEmployee } from '../services/EmployeeService'
import { useNavigate, useParams } from 'react-router-dom';
import { getAllDepartments } from '../services/DepartmentService';

const EmployeeComponent = () => {

    const [firstName, setFirstName] = useState('')
    const [lastName, setLastName] = useState('')
    const [email, setEmail] = useState('')
    const [departmentId, setDepartmentId] = useState('')
    const [departments, setDepartments] = useState([])
    const [activationUrl, setActivationUrl] = useState('')
    const [managers, setManagers] = useState([])
    const [managerId, setManagerId] = useState('')

    useEffect(() => {
        getAllDepartments().then((response) => {
            setDepartments(response.data);
        }).catch(error => {
            console.error(error);
        })
    }, [])

    useEffect(() => {
        getEligibleManagers().then((response) => setManagers(response.data)).catch(console.error)
    }, [])

    const {id} = useParams();
    const [errors, setErrors] = useState({
        firstName: '',
        lastName: '',
        email: '',
        department: ''
    })

    const navigator = useNavigate();

    useEffect(() => {

        if(id){
            getEmployee(id).then((response) => {
                setFirstName(response.data.firstName);
                setLastName(response.data.lastName);
                setEmail(response.data.email);
                setDepartmentId(response.data.departmentId)
                setManagerId(response.data.managerId || '')
            }).catch(error => {
                console.error(error);
            })
        }

    }, [id])

    function saveOrUpdateEmployee(e){
        e.preventDefault();

        if(validateForm()){

            const employee = {firstName, lastName, email, departmentId}
            console.log(employee)

            if(id){
                updateEmployee(id, employee).then(async (response) => {
                    if (String(managerId) !== String(response.data.managerId || '')) {
                        await assignReportingManager(id, managerId ? Number(managerId) : null)
                    }
                    console.log(response.data);
                    navigator('/employees');
                }).catch(error => {
                    console.error(error);
                })
            } else {
                createEmployee(employee).then(async (response) => {
                    if (managerId) await assignReportingManager(response.data.id, Number(managerId))
                    setActivationUrl(response.data.activationUrl || '')
                    if (!response.data.activationUrl) navigator('/employees')
                }).catch(error => {
                    console.error(error);
                })
            }
        }
    }

    function validateForm(){
        let valid = true;

        const errorsCopy = {... errors}

        if(firstName.trim()){
            errorsCopy.firstName = '';
        } else {
            errorsCopy.firstName = 'First name is required';
            valid = false;
        }

        if(lastName.trim()){
            errorsCopy.lastName = '';
        } else {
            errorsCopy.lastName = 'Last name is required';
            valid = false;
        }

        if(email.trim()){
            errorsCopy.email = '';
        } else {
            errorsCopy.email = 'Email is required';
            valid = false;
        }

        if(departmentId){
            errorsCopy.department = ''
        }else {
            errorsCopy.department = 'Select Department'
            valid = false
        }

        setErrors(errorsCopy);
        
        return valid;

    }

    function pageTitle(){
        if(id){
            return <h2 className='text-center'>Update Employee</h2>
        }else{
            return <h2 className='text-center'>Add Employee</h2>
        }
    }

  return (
    <main style={{ minHeight: '100vh', background: '#080d1a', padding: '2rem' }}>
    <div style={{ maxWidth: 720, margin: '0 auto' }}>
        <button type='button' onClick={() => navigator('/employees')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, border: 0, background: 'none', color: '#94a3b8', cursor: 'pointer', padding: 0, marginBottom: 20 }}><MdArrowBack /> Back to employees</button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}><div style={{ width: 44, height: 44, display: 'grid', placeItems: 'center', borderRadius: 12, background: 'linear-gradient(135deg,#7c3aed,#4f46e5)', color: 'white' }}><MdBadge size={23} /></div><div><h1 style={{ color: 'white', fontSize: 22, margin: 0 }}>{id ? 'Edit employee' : 'Add employee'}</h1><p style={{ color: '#64748b', fontSize: 13, margin: '4px 0 0' }}>{id ? 'Update employee details and reporting structure.' : 'Create an employee account and assign their department.'}</p></div></div>
    <div className='container' style={{ maxWidth: 'none', padding: 0 }}>
        <br /> <br />
        <div className='row'>
            <div className='card col-md-6 offset-md-3 offset-md-3' style={{ background: '#111827', border: '1px solid #1e2d45', borderRadius: 16, color: '#cbd5e1', boxShadow: 'none' }}>
               {
                    pageTitle()
               }
                <div className='card-body'>
                    {activationUrl ? <div className='alert' style={{ color: '#bbf7d0', background: 'rgba(34,197,94,.1)', border: '1px solid rgba(34,197,94,.25)' }}>Employee created. Copy this one-time activation link and send it securely: <input readOnly value={activationUrl} className='form-control mt-2' onFocus={(e) => e.target.select()} /><button type='button' className='btn btn-link mt-2' onClick={() => navigator('/employees')}>Done</button></div> : <form>
                        <div className='form-group mb-2'>
                            <label className='form-label'>First Name:</label>
                            <input
                                type='text'
                                placeholder='Enter Employee First Name'
                                name='firstName'
                                value={firstName}
                                className={`form-control ${ errors.firstName ? 'is-invalid': '' }`}
                                onChange={(e) => setFirstName(e.target.value)}
                            >
                            </input>
                            { errors.firstName && <div className='invalid-feedback'> { errors.firstName} </div> }
                        </div>

                        <div className='form-group mb-2'>
                            <label className='form-label'>Last Name:</label>
                            <input
                                type='text'
                                placeholder='Enter Employee Last Name'
                                name='lastName'
                                value={lastName}
                                className={`form-control ${ errors.lastName ? 'is-invalid': '' }`}
                                onChange={(e) => setLastName(e.target.value)}
                            >
                            </input>
                            { errors.lastName && <div className='invalid-feedback'> { errors.lastName} </div> }
                        </div>

                        <div className='form-group mb-2'>
                            <label className='form-label'>Email:</label>
                            <input
                                type='text'
                                placeholder='Enter Employee Email'
                                name='email'
                                value={email}
                                className={`form-control ${ errors.email ? 'is-invalid': '' }`}
                                onChange={(e) => setEmail(e.target.value)}
                            >
                            </input>
                            { errors.email && <div className='invalid-feedback'> { errors.email} </div> }
                        </div>

                        <div className='form-group mb-2'>
                            <label className='form-label'>Select Department:</label>
                            <select
                               className={`form-control ${ errors.department ? 'is-invalid': '' }`}
                               value={departmentId}
                                onChange={(e) => setDepartmentId(e.target.value)}
                            >
                               <option value="Select Department">Select Department</option>
                                {
                                    departments.map( department => 
                                        <option key={department.id} value={department.id} > {department.departmentName}</option>
                                        )
                                }
                            </select>
                            { errors.department && <div className='invalid-feedback'> { errors.department} </div> }
                        </div>
                        <div className='form-group mb-2'>
                            <label className='form-label'>Reporting Manager (optional):</label>
                            <select className='form-control' value={managerId} onChange={(e) => setManagerId(e.target.value)}>
                                <option value=''>No manager assigned</option>
                                {managers.filter((manager) => String(manager.id) !== String(id)).map((manager) =>
                                    <option key={manager.id} value={manager.id}>{manager.firstName} {manager.lastName} ({manager.email})</option>
                                )}
                            </select>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, borderTop: '1px solid #1e2d45', paddingTop: 18, marginTop: 20 }}><button type='button' className='btn' onClick={() => navigator('/employees')} style={{ border: '1px solid #334155', color: '#cbd5e1' }}>Cancel</button><button className='btn' onClick={saveOrUpdateEmployee} style={{ display: 'inline-flex', alignItems: 'center', gap: 7, border: 0, background: '#7c3aed', color: 'white' }}><MdSave />{id ? 'Save changes' : 'Create employee'}</button></div>
                    </form>}

                </div>
            </div>

        </div>

    </div>
    </div>
    <style>{`.card .form-control { background: #0b1120; color: #f8fafc; border-color: #263551; } .card .form-control:focus { background: #0b1120; color: #f8fafc; border-color: #8b5cf6; box-shadow: 0 0 0 .2rem rgba(124,58,237,.15); } .card .form-label { color: #cbd5e1; font-size: 13px; font-weight: 600; } .card h2 { color: white; font-size: 19px; margin: 20px 0 8px; }`}</style>
    </main>
  )
}

export default EmployeeComponent
