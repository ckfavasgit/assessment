import { useMemo, useState } from 'react'
import { useTasks } from './hooks/useTasks.ts'
import { useLogin } from './hooks/useLogin.ts'
import { useCreateTask } from './hooks/useCreateTask.ts'

type StatusFilter = '' | 'todo' | 'in_progress' | 'done'

export default function App() {
  const [status, setStatus] = useState<StatusFilter>('')
  const [page, setPage] = useState(1)
  const [perPage, setPerPage] = useState(10)

  const filters = useMemo(() => ({ status, page, per_page: perPage }), [status, page, perPage])

  const { token, user, login, logout } = useLogin()
  const { mutateAsync: loginMutate, isPending: isLoggingIn, error: loginError } = login

  const tasksQuery = useTasks(filters, token)
  const createTask = useCreateTask(token)

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22 }}>Task Management</h1>
          <div style={{ color: '#666', fontSize: 13 }}>Projects · Tasks · Status</div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {token ? (
            <>
              <span style={{ fontSize: 12, color: '#666' }}>{user?.name}</span>
              <button onClick={logout} style={btnSecondary}>
                Log out
              </button>
            </>
          ) : (
            <LoginInline isLoggingIn={isLoggingIn} error={loginError?.message} onLogin={loginMutate} />
          )}
        </div>
      </header>

      <section style={card}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'end', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'end', flexWrap: 'wrap' }}>
            <label style={label}>
              Status
              <select
                value={status}
                onChange={(e) => {
                  setPage(1)
                  setStatus(e.target.value as StatusFilter)
                }}
                style={input}
                disabled={!token}
              >
                <option value="">All</option>
                <option value="todo">To do</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>
            <label style={label}>
              Per page
              <select
                value={perPage}
                onChange={(e) => {
                  setPage(1)
                  setPerPage(Number(e.target.value))
                }}
                style={input}
                disabled={!token}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={15}>15</option>
              </select>
            </label>
          </div>

          <CreateTaskInline
            disabled={!token}
            onCreate={async (payload) => {
              await createTask.mutateAsync(payload)
              await tasksQuery.refetch()
            }}
            isCreating={createTask.isPending}
            error={createTask.error?.message}
          />
        </div>

        <div style={{ marginTop: 16 }}>
          {!token ? (
            <div style={{ color: '#666' }}>Log in to fetch tasks.</div>
          ) : tasksQuery.isLoading ? (
            <div>Loading…</div>
          ) : tasksQuery.error ? (
            <div style={{ color: '#b00' }}>{tasksQuery.error.message}</div>
          ) : (
            <>
              <TaskTable rows={tasksQuery.data?.data ?? []} />
              <Pagination
                currentPage={tasksQuery.data?.meta.current_page ?? page}
                lastPage={tasksQuery.data?.meta.last_page ?? page}
                onPrev={() => setPage((p) => Math.max(1, p - 1))}
                onNext={() => setPage((p) => p + 1)}
                canPrev={(tasksQuery.data?.meta.current_page ?? 1) > 1}
                canNext={(tasksQuery.data?.meta.current_page ?? 1) < (tasksQuery.data?.meta.last_page ?? 1)}
              />
            </>
          )}
        </div>
      </section>
    </div>
  )
}

function TaskTable({
  rows,
}: {
  rows: Array<{
    id: number
    title: string
    status: string
    priority: string | null
    project: { id: number; key: string; name: string } | null
    assignee: { id: number; name: string; email: string } | null
  }>
}) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr>
          <Th>ID</Th>
          <Th>Title</Th>
          <Th>Project</Th>
          <Th>Status</Th>
          <Th>Priority</Th>
          <Th>Assignee</Th>
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr>
            <td colSpan={6} style={{ padding: 12, color: '#666' }}>
              No tasks found.
            </td>
          </tr>
        ) : (
          rows.map((t) => (
            <tr key={t.id}>
              <Td>{t.id}</Td>
              <Td>{t.title}</Td>
              <Td>{t.project ? `${t.project.key} · ${t.project.name}` : '—'}</Td>
              <Td>{t.status}</Td>
              <Td>{t.priority ?? '—'}</Td>
              <Td>{t.assignee ? t.assignee.name : 'Unassigned'}</Td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  )
}

function Pagination({
  currentPage,
  lastPage,
  onPrev,
  onNext,
  canPrev,
  canNext,
}: {
  currentPage: number
  lastPage: number
  onPrev: () => void
  onNext: () => void
  canPrev: boolean
  canNext: boolean
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12 }}>
      <div style={{ color: '#666', fontSize: 13 }}>
        Page {currentPage} of {lastPage}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button onClick={onPrev} disabled={!canPrev} style={btnSecondary}>
          Prev
        </button>
        <button onClick={onNext} disabled={!canNext} style={btnPrimary}>
          Next
        </button>
      </div>
    </div>
  )
}

function LoginInline({
  onLogin,
  isLoggingIn,
  error,
}: {
  onLogin: (vars: { email: string; password: string }) => Promise<unknown>
  isLoggingIn: boolean
  error?: string
}) {
  const [email, setEmail] = useState('manager@example.com')
  const [password, setPassword] = useState('password')

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        await onLogin({ email, password })
      }}
      style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}
    >
      <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email" style={input} />
      <input
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="password"
        type="password"
        style={input}
      />
      <button type="submit" disabled={isLoggingIn} style={btnPrimary}>
        {isLoggingIn ? 'Logging in…' : 'Log in'}
      </button>
      {error ? <div style={{ color: '#b00', fontSize: 12 }}>{error}</div> : null}
    </form>
  )
}

function CreateTaskInline({
  disabled,
  onCreate,
  isCreating,
  error,
}: {
  disabled: boolean
  onCreate: (payload: { project_id: number; title: string; status?: string }) => Promise<void>
  isCreating: boolean
  error?: string
}) {
  const [projectId, setProjectId] = useState(1)
  const [title, setTitle] = useState('')
  const [status, setStatus] = useState('todo')

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault()
        if (!title.trim()) return
        await onCreate({ project_id: projectId, title: title.trim(), status })
        setTitle('')
      }}
      style={{ display: 'flex', gap: 8, alignItems: 'end', flexWrap: 'wrap', justifyContent: 'flex-end' }}
    >
      <label style={label}>
        Project ID
        <input
          value={projectId}
          onChange={(e) => setProjectId(Number(e.target.value))}
          type="number"
          min={1}
          style={input}
          disabled={disabled}
        />
      </label>
      <label style={label}>
        Title
        <input value={title} onChange={(e) => setTitle(e.target.value)} style={{ ...input, width: 260 }} disabled={disabled} />
      </label>
      <label style={label}>
        Status
        <select value={status} onChange={(e) => setStatus(e.target.value)} style={input} disabled={disabled}>
          <option value="todo">todo</option>
          <option value="in_progress">in_progress</option>
          <option value="done">done</option>
        </select>
      </label>
      <button type="submit" disabled={disabled || isCreating} style={btnPrimary}>
        {isCreating ? 'Creating…' : 'Create'}
      </button>
      {error ? <div style={{ color: '#b00', fontSize: 12 }}>{error}</div> : null}
    </form>
  )
}

function Th({ children }: { children: React.ReactNode }) {
  return (
    <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #e5e5e5', fontSize: 13, color: '#333' }}>
      {children}
    </th>
  )
}

function Td({ children }: { children: React.ReactNode }) {
  return <td style={{ padding: '10px 8px', borderBottom: '1px solid #f0f0f0', fontSize: 14 }}>{children}</td>
}

const card: React.CSSProperties = {
  border: '1px solid #e8e8e8',
  borderRadius: 12,
  padding: 16,
  background: '#fff',
}

const label: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
  fontSize: 12,
  color: '#555',
}

const input: React.CSSProperties = {
  border: '1px solid #ddd',
  borderRadius: 8,
  padding: '8px 10px',
  fontSize: 14,
}

const btnPrimary: React.CSSProperties = {
  border: '1px solid #111',
  background: '#111',
  color: '#fff',
  borderRadius: 10,
  padding: '9px 12px',
  fontSize: 14,
  cursor: 'pointer',
}

const btnSecondary: React.CSSProperties = {
  border: '1px solid #ddd',
  background: '#fff',
  color: '#111',
  borderRadius: 10,
  padding: '9px 12px',
  fontSize: 14,
  cursor: 'pointer',
}
