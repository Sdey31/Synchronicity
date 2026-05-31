import React, { useState, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, MapPin, Plus, Search, Trash2, CheckCircle, XCircle, Building, Filter, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { AuthContext } from '../context/AuthContext';

const EVENT_TYPES = ['Hackathon', 'Tech Fest', 'Digital Event', 'Workshop', 'Other'];

const EventSkeletonCard = () => (
  <div 
    className="custom-glass-panel animate-pulse" 
    style={{
      padding: '24px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      height: '380px',
    }}
  >
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ width: '80px', height: '22px', background: 'rgba(255,255,255,0.06)', borderRadius: '8px' }} />
        <div style={{ width: '70px', height: '20px', background: 'rgba(255,255,255,0.06)', borderRadius: '6px' }} />
      </div>
      <div style={{ width: '75%', height: '26px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', marginBottom: '10px' }} />
      <div style={{ width: '45%', height: '14px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', marginBottom: '20px' }} />
      <div style={{ width: '100%', height: '60px', background: 'rgba(255,255,255,0.04)', borderRadius: '6px' }} />
    </div>
    <div>
      <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.08)', marginBottom: '16px' }} />
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '15px' }}>
        <div style={{ width: '150px', height: '14px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
        <div style={{ width: '120px', height: '14px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }} />
      </div>
    </div>
  </div>
);

const EventHub = () => {
  const { currentUser } = useContext(AuthContext);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSuggestForm, setShowSuggestForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All'); // For admins: All, Pending, Approved, Rejected

  // Form State
  const [newEvent, setNewEvent] = useState({
    title: '',
    type: 'Hackathon',
    date: '',
    time: '',
    location: '',
    description: '',
    organizer: ''
  });

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/events?userId=${currentUser.id}&role=${currentUser.role}`);
      if (!res.ok) throw new Error('Network response was not ok');
      const data = await res.json();
      setEvents(data);
    } catch (e) {
      toast.error('Failed to synchronize events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchEvents();
    }
  }, [currentUser]);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    const { title, type, date, time, location, description, organizer } = newEvent;
    if (!title || !type || !date || !time || !location || !description || !organizer) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...newEvent,
          submitted_by: currentUser.id,
          submitted_by_name: currentUser.name,
          role: currentUser.role
        })
      });

      if (res.ok) {
        toast.success(
          currentUser.role === 'admin' 
            ? 'Event created and published!' 
            : 'Event submitted for review!'
        );
        setNewEvent({
          title: '',
          type: 'Hackathon',
          date: '',
          time: '',
          location: '',
          description: '',
          organizer: ''
        });
        setShowSuggestForm(false);
        fetchEvents();
      } else {
        toast.error('Failed to submit event');
      }
    } catch (err) {
      toast.error('Error submitting event');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await fetch(`/api/events/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });

      if (res.ok) {
        toast.success(`Event marked as ${newStatus}`);
        fetchEvents();
      } else {
        toast.error('Failed to update event status');
      }
    } catch (err) {
      toast.error('Error updating event status');
    }
  };

  const handleDeleteEvent = async (id) => {
    if (!window.confirm('Are you sure you want to delete this event listing?')) return;
    try {
      const res = await fetch(`/api/events/${id}`, {
        method: 'DELETE'
      });

      if (res.status === 204 || res.ok) {
        toast.success('Event listing deleted');
        fetchEvents();
      } else {
        toast.error('Failed to delete event');
      }
    } catch (err) {
      toast.error('Error deleting event');
    }
  };

  // Filtering Logic
  const filteredEvents = events.filter(evt => {
    const matchesSearch = 
      evt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = typeFilter === 'All' || evt.type === typeFilter;
    
    // Status filter is admin-only, students see all their results in the main view
    const matchesStatus = currentUser.role !== 'admin' || statusFilter === 'All' || evt.status === statusFilter;

    return matchesSearch && matchesType && matchesStatus;
  });

  // Event Type Color Badges
  const getTypeBadgeStyles = (type) => {
    const colors = {
      Hackathon: { bg: 'rgba(139, 92, 246, 0.15)', border: 'rgba(139, 92, 246, 0.3)', text: '#A78BFA' },
      'Tech Fest': { bg: 'rgba(6, 182, 212, 0.15)', border: 'rgba(6, 182, 212, 0.3)', text: '#67E8F9' },
      'Digital Event': { bg: 'rgba(236, 72, 153, 0.15)', border: 'rgba(236, 72, 153, 0.3)', text: '#F472B6' },
      Workshop: { bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.3)', text: '#FBBF24' },
      Other: { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.3)', text: '#34D399' }
    };
    return colors[type] || colors['Other'];
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="page-wrapper container"
    >
      {/* Title Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '35px', flexWrap: 'wrap', gap: '20px' }}>
        <div>
          <h1 style={{ fontSize: '3rem', marginBottom: '8px' }}>Tech <span className="gradient-text">Event Hub</span></h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Discover and share details about upcoming hackathons, fests, and digital events.</p>
        </div>
        <div>
          <button 
            className="btn-primary animate-pulse" 
            onClick={() => setShowSuggestForm(!showSuggestForm)}
            style={{ gap: '8px' }}
          >
            <Plus size={18} /> Share Event
          </button>
        </div>
      </div>

      {/* Suggest/Create Form */}
      <AnimatePresence>
        {showSuggestForm && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: -40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: -40 }}
            transition={{ type: 'spring', stiffness: 200, damping: 13 }}
            style={{ marginBottom: '30px' }}
          >
            <form 
              className="custom-glass-panel" 
              style={{ padding: '30px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}
              onSubmit={handleCreateEvent}
            >
              <h2 style={{ gridColumn: 'span 2', fontSize: '1.5rem', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Sparkles size={20} color="var(--accent-primary)" />
                {currentUser.role === 'admin' ? 'Publish a Tech Event' : 'Suggest an Upcoming Event'}
              </h2>
              
              <div className="form-group">
                <label className="form-label">Event Title</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={newEvent.title} 
                  onChange={e => setNewEvent({...newEvent, title: e.target.value})} 
                  placeholder="e.g. Hackfest 2026" 
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Organizer / Club</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={newEvent.organizer} 
                  onChange={e => setNewEvent({...newEvent, organizer: e.target.value})} 
                  placeholder="e.g. Computer Science Department" 
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Event Type</label>
                <select 
                  className="form-control" 
                  value={newEvent.type} 
                  onChange={e => setNewEvent({...newEvent, type: e.target.value})}
                >
                  {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div>
                  <label className="form-label">Date</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={newEvent.date} 
                    onChange={e => setNewEvent({...newEvent, date: e.target.value})} 
                    required 
                  />
                </div>
                <div>
                  <label className="form-label">Time</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    value={newEvent.time} 
                    onChange={e => setNewEvent({...newEvent, time: e.target.value})} 
                    placeholder="e.g. 10:00 AM" 
                    required 
                  />
                </div>
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Location / Platform Link</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={newEvent.location} 
                  onChange={e => setNewEvent({...newEvent, location: e.target.value})} 
                  placeholder="e.g. Seminar Hall A, Block C / Zoom Webinar" 
                  required 
                />
              </div>

              <div className="form-group" style={{ gridColumn: 'span 2' }}>
                <label className="form-label">Brief Description</label>
                <textarea 
                  className="form-control" 
                  value={newEvent.description} 
                  onChange={e => setNewEvent({...newEvent, description: e.target.value})} 
                  placeholder="Describe the event, prizes, entry rules, etc." 
                  rows="4" 
                  required 
                />
              </div>

              <div style={{ gridColumn: 'span 2', display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '10px' }}>
                <button type="button" className="btn-outline" onClick={() => setShowSuggestForm(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {currentUser.role === 'admin' ? 'Publish Event' : 'Submit Event'}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Admin Review Tab selector */}
      {currentUser.role === 'admin' && (
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', border: '1px solid var(--panel-border)', borderRadius: '15px', padding: '6px', width: 'fit-content', marginBottom: '30px' }}>
          {[
            { id: 'All', label: 'All Listings' },
            { id: 'Approved', label: 'Published' },
            { id: 'Pending', label: 'Review Queue' },
            { id: 'Rejected', label: 'Rejected' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={statusFilter === tab.id ? 'btn-primary' : 'btn-outline'}
              style={{ border: 'none', padding: '8px 18px', fontSize: '0.85rem' }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Filter and Search Controls */}
      <div className="custom-glass-panel" style={{ padding: '16px 24px', display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '35px', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: '250px' }}>
          <Search size={18} color="var(--text-muted)" />
          <input 
            type="text" 
            className="form-control" 
            style={{ border: 'none', background: 'transparent', padding: '8px 0', fontSize: '0.95rem' }} 
            placeholder="Search events by title, organizer, location..." 
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Filter size={16} color="var(--text-muted)" />
          <select 
            className="form-control" 
            style={{ width: '160px', padding: '8px 12px', fontSize: '0.9rem' }}
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value)}
          >
            <option value="All">All Types</option>
            {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Event Cards Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '25px', marginBottom: '40px' }}>
          <EventSkeletonCard />
          <EventSkeletonCard />
          <EventSkeletonCard />
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="custom-glass-panel" style={{ padding: '80px 40px', textAlign: 'center' }}>
          <Building size={48} color="var(--text-muted)" style={{ margin: '0 auto 16px', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>No events found</h3>
          <p style={{ color: 'var(--text-muted)' }}>Try adjusting your filters, searching for something else, or share a new event.</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '25px', marginBottom: '40px' }}>
          {filteredEvents.map(evt => {
            const badge = getTypeBadgeStyles(evt.type);
            const isOwner = evt.submitted_by === currentUser.id;
            
            return (
              <motion.div 
                key={evt.id} 
                layout
                initial={{ opacity: 0, rotateY: 35, scale: 0.9, y: 15 }}
                animate={{ opacity: 1, rotateY: 0, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 15 }}
                transition={{ type: 'spring', stiffness: 120, damping: 14 }}
                className="custom-glass-panel hover-card" 
                style={{ 
                  padding: '24px', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'space-between',
                  border: isOwner && evt.status === 'Pending' ? '1px dashed rgba(139, 92, 246, 0.4)' : '1px solid var(--panel-border)'
                }}
              >
                <div>
                  {/* Top Badge & Status */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                    <span style={{ 
                      fontSize: '0.75rem', 
                      padding: '4px 10px', 
                      borderRadius: '8px', 
                      background: badge.bg, 
                      border: `1px solid ${badge.border}`, 
                      color: badge.text,
                      fontWeight: '600'
                    }}>
                      {evt.type}
                    </span>
                    
                    {/* Status Display */}
                    {(currentUser.role === 'admin' || isOwner) && (
                      <span style={{ 
                        fontSize: '0.75rem', 
                        padding: '3px 8px', 
                        borderRadius: '6px',
                        background: 
                          evt.status === 'Approved' ? 'rgba(16, 185, 129, 0.12)' : 
                          evt.status === 'Rejected' ? 'rgba(239, 68, 68, 0.12)' : 
                          'rgba(245, 158, 11, 0.12)',
                        color: 
                          evt.status === 'Approved' ? '#6EE7B7' : 
                          evt.status === 'Rejected' ? '#FCA5A5' : 
                          '#FCD34D',
                        border: `1px solid ${
                          evt.status === 'Approved' ? 'rgba(16, 185, 129, 0.2)' : 
                          evt.status === 'Rejected' ? 'rgba(239, 68, 68, 0.2)' : 
                          'rgba(245, 158, 11, 0.2)'
                        }`,
                        fontWeight: '600'
                      }}>
                        {evt.status === 'Approved' ? 'Published' : evt.status}
                      </span>
                    )}
                  </div>

                  {/* Title & Organizer */}
                  <h3 style={{ fontSize: '1.3rem', marginBottom: '6px', color: 'var(--text-main)' }}>{evt.title}</h3>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Building size={14} /> Organized by {evt.organizer}
                  </div>

                  {/* Description */}
                  <p style={{ fontSize: '0.92rem', lineHeight: '1.5', color: 'var(--text-main)', opacity: 0.9, marginBottom: '20px' }}>
                    {evt.description}
                  </p>
                </div>

                <div>
                  <hr style={{ border: 'none', borderTop: '1px solid var(--panel-border)', marginBottom: '16px' }} />

                  {/* Date, Time, Location details */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Calendar size={14} color="var(--accent-primary)" />
                      <span>{new Date(evt.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Clock size={14} color="var(--accent-primary)" />
                      <span>{evt.time}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <MapPin size={14} color="var(--accent-secondary)" />
                      <span style={{ color: 'var(--text-main)' }}>{evt.location}</span>
                    </div>
                  </div>

                  {/* Footer metadata & buttons */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {evt.submitted_by_name && `Submitted by: ${evt.submitted_by_name}`}
                    </div>

                    {/* Moderation / Delete Controls */}
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {currentUser.role === 'admin' && (
                        <>
                          {evt.status !== 'Approved' && (
                            <button 
                              className="btn-outline" 
                              onClick={() => handleUpdateStatus(evt.id, 'Approved')}
                              style={{ padding: '6px 10px', fontSize: '0.78rem', color: '#6EE7B7', borderColor: 'rgba(110, 231, 183, 0.2)', display: 'flex', alignItems: 'center', gap: '4px' }}
                              title="Publish listing"
                            >
                              <CheckCircle size={14} /> Approve
                            </button>
                          )}
                          {evt.status !== 'Rejected' && (
                            <button 
                              className="btn-outline" 
                              onClick={() => handleUpdateStatus(evt.id, 'Rejected')}
                              style={{ padding: '6px 10px', fontSize: '0.78rem', color: '#FCA5A5', borderColor: 'rgba(239, 68, 68, 0.2)', display: 'flex', alignItems: 'center', gap: '4px' }}
                              title="Reject listing"
                            >
                              <XCircle size={14} /> Reject
                            </button>
                          )}
                        </>
                      )}

                      {/* Admin can delete any; Owner can delete their own */}
                      {(currentUser.role === 'admin' || isOwner) && (
                        <button 
                          className="btn-outline" 
                          onClick={() => handleDeleteEvent(evt.id)}
                          style={{ padding: '6px', color: '#FB7185', borderColor: 'rgba(251, 113, 133, 0.2)' }}
                          title="Delete listing"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};

export default EventHub;
