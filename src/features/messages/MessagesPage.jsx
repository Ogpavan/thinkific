import { useMemo, useState } from 'react'
import Icon from '../../components/Icon'
import Tabs from '../../components/ui/Tabs'

const initialThreads = [{ id: 'aarav', name: 'Aarav Sharma', initials: 'AS', subject: 'Question about the course', preview: 'Could you clarify the next lesson?', time: '10:42 AM', unread: true, messages: [{ from: 'Aarav Sharma', text: 'Could you clarify the next lesson?', time: '10:42 AM' }] }, { id: 'priya', name: 'Priya Mehta', initials: 'PM', subject: 'Workshop follow-up', preview: 'The updated schedule looks great.', time: 'Yesterday', unread: false, messages: [{ from: 'Priya Mehta', text: 'The updated schedule looks great.', time: 'Yesterday' }] }]

function MessagesPage() {
  const [threads, setThreads] = useState(initialThreads)
  const [activeId, setActiveId] = useState(initialThreads[0]?.id)
  const [messageFilter, setMessageFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [reply, setReply] = useState('')
  const filtered = useMemo(() => threads.filter((thread) => (messageFilter === 'all' || thread.unread) && `${thread.name} ${thread.subject} ${thread.preview}`.toLowerCase().includes(query.toLowerCase())), [threads, messageFilter, query])
  const active = filtered.find((thread) => thread.id === activeId)
  const changeMessageFilter = (nextFilter) => {
    setMessageFilter(nextFilter)
    const nextThreads = threads.filter((thread) => nextFilter === 'all' || thread.unread)
    if (!nextThreads.some((thread) => thread.id === activeId)) setActiveId(nextThreads[0]?.id)
  }
  function sendReply(event) { event.preventDefault(); if (!reply.trim() || !active) return; setThreads((current) => current.map((thread) => thread.id === active.id ? { ...thread, preview: reply, time: 'Now', unread: false, messages: [...thread.messages, { from: 'You', text: reply, time: 'Now' }] } : thread)); setReply('') }
  return <section aria-labelledby="messages-heading" className="messages-page"><header className="app-page-header messages-page-header"><div><h2 id="messages-heading">Messages</h2><p>Stay connected with your learners and teaching team.</p></div><button className="table-button table-button-primary" type="button"><Icon name="plus" size={19} /> New message</button></header><div className="messages-shell"><aside className="messages-inbox"><div className="messages-inbox-heading"><h1>Inbox</h1><span>{threads.filter((thread) => thread.unread).length} unread</span></div><label className="messages-search"><span className="visually-hidden">Search messages</span><Icon name="search" size={19} /><input onChange={(event) => setQuery(event.target.value)} placeholder="Search messages" type="search" value={query} /></label><Tabs ariaLabel="Message filters" className="messages-filter" items={[{ id: 'all', label: 'All' }, { id: 'unread', label: 'Unread' }]} mode="filter" onChange={changeMessageFilter} value={messageFilter} />{filtered.length === 0 ? <p className="messages-empty-small">No conversations found.</p> : <div className="messages-thread-list">{filtered.map((thread) => <button className={`messages-thread ${activeId === thread.id ? 'is-active' : ''}`} key={thread.id} onClick={() => setActiveId(thread.id)} type="button"><span className="messages-avatar">{thread.initials}</span><span><strong>{thread.name}</strong><small>{thread.subject}</small><em>{thread.preview}</em></span><time>{thread.time}</time>{thread.unread && <i aria-label="Unread" />}</button>)}</div>}</aside><section className="messages-conversation" aria-live="polite">{active ? <><header className="messages-conversation-header"><span className="messages-avatar">{active.initials}</span><div><h1>{active.name}</h1><span>{active.subject}</span></div></header><div className="messages-history">{active.messages.map((message, index) => <div className={`message-bubble ${message.from === 'You' ? 'is-you' : ''}`} key={`${message.time}-${index}`}><p>{message.text}</p><time>{message.from} · {message.time}</time></div>)}</div><form className="messages-reply" onSubmit={sendReply}><label className="visually-hidden" htmlFor="message-reply">Reply</label><textarea id="message-reply" onChange={(event) => setReply(event.target.value)} placeholder="Write a reply..." value={reply} /><button className="table-button table-button-primary" type="submit">Send</button></form></> : <div className="messages-empty"><Icon name="messages" size={36} /><h1>Select a conversation</h1><p>Choose a message from your inbox to read and reply.</p></div>}</section></div></section>
}
export default MessagesPage
