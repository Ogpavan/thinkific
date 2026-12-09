import { useState } from 'react'
import DataTable from '../../components/table/DataTable'
import Icon from '../../components/Icon'
import Card from '../../components/ui/Card'

const modules = ['Courses', 'Students', 'Instructors', 'Analytics', 'Reports', 'Payments', 'Certificates', 'Messages', 'Live Sessions', 'Settings']
const actions = ['View', 'Create', 'Edit', 'Delete', 'Publish', 'Export', 'Manage']
const initialRoles = [
  { id: 'owner', name: 'Owner', description: 'Full workspace access', scope: 'Entire workspace', members: 1, permissions: ['*'] },
  { id: 'instructor', name: 'Instructor', description: 'Creates and manages assigned learning content', scope: 'Selected courses', members: 1, permissions: ['Courses:View', 'Courses:Create', 'Courses:Edit', 'Students:View', 'Live Sessions:View', 'Live Sessions:Create'] },
]

const roleColumns = [
  {
    key: 'name',
    header: 'Role',
    width: 260,
    sticky: true,
    render: (role) => <span className="role-name-cell"><strong>{role.name}</strong><small>{role.description}</small></span>,
  },
  { key: 'scope', header: 'Scope', width: 190 },
  { key: 'permissions', header: 'Permissions', width: 180, render: (role) => role.permissions[0] === '*' ? 'All actions' : `${role.permissions.length} actions` },
  { key: 'members', header: 'Members', width: 120 },
  { key: 'manage', header: 'Action', width: 130, render: () => <button className="table-button" type="button">Manage</button> },
]

function TeamRolesPage() {
  const [roles, setRoles] = useState(initialRoles)
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [scope, setScope] = useState('Entire workspace')
  const [permissions, setPermissions] = useState(['Courses:View'])
  const togglePermission = (permission) => setPermissions((current) => current.includes(permission) ? current.filter((item) => item !== permission) : [...current, permission])
  const permissionColumns = [
    { key: 'module', header: 'Module', width: 180, sticky: true },
    ...actions.map((action) => ({
      key: action.toLowerCase(),
      header: action,
      width: 100,
      render: (row) => <input aria-label={`${row.module} ${action}`} checked={permissions.includes(`${row.module}:${action}`)} onChange={() => togglePermission(`${row.module}:${action}`)} type="checkbox" />,
    })),
  ]
  const permissionRows = modules.map((module) => ({ id: module, module }))
  const createRole = (event) => {
    event.preventDefault()
    if (!name.trim()) return
    setRoles((current) => [...current, { id: `role-${Date.now()}`, name, description: 'Custom workspace role', scope, members: 0, permissions }])
    setName('')
    setShowForm(false)
  }

  return (
    <section aria-labelledby="team-roles-heading" className="team-roles-page">
      <header className="app-page-header team-roles-header">
        <div><h2 id="team-roles-heading">Team &amp; Roles</h2></div>
        <button className="table-button table-button-primary" onClick={() => setShowForm((current) => !current)} type="button">
          {showForm ? 'Cancel' : <><Icon name="plus" size={20} />Create role</>}
        </button>
      </header>
      {showForm && (
        <form className="role-form" onSubmit={createRole}>
          <h1>Create a role</h1>
          <label>Role name<input onChange={(event) => setName(event.target.value)} placeholder="For example, Course manager" value={name} /></label>
          <label>Scope<select onChange={(event) => setScope(event.target.value)} value={scope}><option>Entire workspace</option><option>Selected courses</option><option>Selected categories</option><option>Selected learners</option></select></label>
          <fieldset>
            <legend>Actions and permissions</legend>
            <DataTable className="data-table-frame-contained permission-data-table" columns={permissionColumns} getRowId={(row) => row.id} rows={permissionRows} selectable={false} showColumnOptions={false} showPagination={false} />
          </fieldset>
          <button className="table-button table-button-primary" type="submit">Save role</button>
        </form>
      )}
      <Card as="div" className="team-roles-panel">
        <div className="team-roles-panel-heading"><div><h1>Roles</h1><span>Control actions and scope for every team member.</span></div><span>{roles.length} roles</span></div>
        <DataTable className="data-table-frame-contained" columns={roleColumns} getRowId={(role) => role.id} rows={roles} selectable={false} />
      </Card>
    </section>
  )
}

export default TeamRolesPage
