import React, { useEffect, useMemo, useRef, useState } from 'react';

const senderStyles = {
    client: 'border-l-orange-500 bg-orange-50 text-orange-950',
    staff: 'border-l-emerald-500 bg-emerald-50 text-emerald-950',
    ai: 'border-l-amber-500 bg-amber-50 text-amber-950',
    system: 'border-l-slate-500 bg-slate-50 text-slate-900',
};

const statusPillStyles = {
    pending: 'bg-amber-100 text-amber-900',
    confirmed: 'bg-emerald-100 text-emerald-900',
    completed: 'bg-blue-100 text-blue-900',
    cancelled: 'bg-rose-100 text-rose-900',
    no_show: 'bg-slate-200 text-slate-900',
    open: 'bg-emerald-100 text-emerald-900',
    closed: 'bg-slate-200 text-slate-900',
    archived: 'bg-slate-300 text-slate-900',
    queued: 'bg-amber-100 text-amber-900',
    reviewing: 'bg-blue-100 text-blue-900',
    approved: 'bg-emerald-100 text-emerald-900',
    resolved: 'bg-slate-200 text-slate-900',
};

function toArray(payload) {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.data)) return payload.data;
    return [];
}

function formatTime(value) {
    if (!value) return 'N/A';

    const time = new Date(`2000-01-01T${value}`);
    return time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatDateTime(value) {
    if (!value) return 'N/A';
    const date = new Date(value);
    return date.toLocaleString([], {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: 'numeric',
        minute: '2-digit',
    });
}

function dayName(dayOfWeek) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[Number(dayOfWeek)] ?? 'N/A';
}

function initialBookingForm() {
    return {
        client_name: '',
        client_email: '',
        client_phone: '',
        clinic_service_id: '',
        doctor_id: '',
        appointment_at: '',
        notes: '',
    };
}

export function LandingPage() {
    const [clinic, setClinic] = useState(null);
    const [services, setServices] = useState([]);
    const [doctors, setDoctors] = useState([]);
    const [bookings, setBookings] = useState([]);
    const [conversations, setConversations] = useState([]);
    const [conversation, setConversation] = useState(null);
    const [messages, setMessages] = useState([]);
    const [aiLogs, setAiLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [bookingForm, setBookingForm] = useState(initialBookingForm);
    const [chatMessage, setChatMessage] = useState('');
    const [feedback, setFeedback] = useState({ booking: '', chat: '' });

    const chatFeedRef = useRef(null);
    const shouldPollMessages = Boolean(conversation?.id);

    async function fetchBaseData() {
        const [clinicsRes, bookingsRes, conversationsRes, aiRes] = await Promise.all([
            fetch('/api/clinics', { headers: { Accept: 'application/json' } }),
            fetch('/api/bookings', { headers: { Accept: 'application/json' } }),
            fetch('/api/conversations', { headers: { Accept: 'application/json' } }),
            fetch('/api/ai-inquiries', { headers: { Accept: 'application/json' } }),
        ]);

        const clinicsPayload = await clinicsRes.json();
        const bookingsPayload = await bookingsRes.json();
        const conversationsPayload = await conversationsRes.json();
        const aiPayload = await aiRes.json();

        const clinics = toArray(clinicsPayload);
        const selectedClinic = clinics[0] ?? null;
        const conversationList = toArray(conversationsPayload);

        setClinic(selectedClinic);
        setBookings(toArray(bookingsPayload));
        setConversations(conversationList);
        setConversation(conversationList[0] ?? null);
        setAiLogs(toArray(aiPayload));

        if (selectedClinic) {
            const clinicRes = await fetch(`/api/clinics/${selectedClinic.id}`, {
                headers: { Accept: 'application/json' },
            });
            const clinicDetails = await clinicRes.json();
            setServices(toArray(clinicDetails?.services));
            setDoctors(toArray(clinicDetails?.doctors));
        } else {
            setServices([]);
            setDoctors([]);
        }
    }

    async function fetchConversationMessages() {
        if (!conversation?.id) {
            setMessages([]);
            return;
        }

        const response = await fetch(`/api/conversations/${conversation.id}/messages`, {
            headers: { Accept: 'application/json' },
        });

        if (!response.ok) {
            throw new Error('Unable to load messages.');
        }

        const payload = await response.json();
        setMessages(toArray(payload));
    }

    async function refreshAll() {
        setLoading(true);
        try {
            await fetchBaseData();
            setFeedback((prev) => ({ ...prev, booking: '' }));
        } catch (error) {
            setFeedback((prev) => ({ ...prev, booking: error.message || 'Failed to refresh data.' }));
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        refreshAll();
    }, []);

    useEffect(() => {
        let cancelled = false;

        async function loadMessages() {
            try {
                await fetchConversationMessages();
            } catch {
                if (!cancelled) {
                    setMessages([]);
                }
            }
        }

        loadMessages();

        return () => {
            cancelled = true;
        };
    }, [conversation?.id]);

    useEffect(() => {
        if (!shouldPollMessages) return undefined;

        const timer = setInterval(() => {
            fetchConversationMessages().catch(() => {});
        }, 8000);

        return () => clearInterval(timer);
    }, [shouldPollMessages, conversation?.id]);

    useEffect(() => {
        if (!chatFeedRef.current) return;
        chatFeedRef.current.scrollTop = chatFeedRef.current.scrollHeight;
    }, [messages]);

    const activeConversationStatus = useMemo(() => {
        if (!conversation?.status) return 'N/A';
        return String(conversation.status).toUpperCase();
    }, [conversation?.status]);

    function handleBookingInputChange(event) {
        const { name, value } = event.target;
        setBookingForm((prev) => ({ ...prev, [name]: value }));
    }

    async function submitBooking(event) {
        event.preventDefault();
        if (!clinic?.id) return;

        const payload = {
            clinic_id: clinic.id,
            ...bookingForm,
        };

        if (!payload.clinic_service_id) delete payload.clinic_service_id;
        if (!payload.doctor_id) delete payload.doctor_id;
        if (!payload.client_email) delete payload.client_email;
        if (!payload.client_phone) delete payload.client_phone;
        if (!payload.notes) delete payload.notes;

        try {
            const response = await fetch('/api/bookings', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(payload),
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.message || 'Booking request failed.');
            }

            setFeedback((prev) => ({ ...prev, booking: `Booking saved. Ref: ${data.reference_code}` }));
            setBookingForm(initialBookingForm());
            await refreshAll();
        } catch (error) {
            setFeedback((prev) => ({ ...prev, booking: error.message || 'Booking request failed.' }));
        }
    }

    async function submitChat(event) {
        event.preventDefault();
        if (!conversation?.id || !chatMessage.trim()) return;

        try {
            const response = await fetch(`/api/conversations/${conversation.id}/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify({
                    sender_type: 'client',
                    sender_name: 'Website Client',
                    message: chatMessage.trim(),
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.message || 'Message send failed.');
            }

            setChatMessage('');
            setFeedback((prev) => ({ ...prev, chat: 'Message sent.' }));
            await fetchConversationMessages();
        } catch (error) {
            setFeedback((prev) => ({ ...prev, chat: error.message || 'Message send failed.' }));
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-teal-50 text-slate-900">
            <div className="mx-auto w-full max-w-7xl px-4 py-8 md:px-8">
                <section className="rounded-3xl border border-orange-200 bg-white/70 p-6 shadow-xl backdrop-blur md:p-8">
                    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
                        <div>
                            <p className="inline-flex rounded-full border border-orange-300 bg-orange-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-orange-900">
                                Clinic booking + chat + AI queue
                            </p>
                            <h1 className="mt-4 text-4xl font-black tracking-tight text-orange-950 md:text-6xl">
                                {clinic?.name ?? 'ClinicFlow Portal'}
                            </h1>
                            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-700 md:text-base">
                                Single landing page for client booking, real-time clinic messaging, and human-reviewed AI inquiry workflow.
                            </p>
                            <div className="mt-5 flex flex-wrap gap-2 text-sm">
                                <span className="rounded-full border border-slate-300 bg-white px-3 py-1">
                                    {clinic?.address ?? 'No clinic address set'}
                                </span>
                                <span className="rounded-full border border-slate-300 bg-white px-3 py-1">
                                    {formatTime(clinic?.opens_at)} - {formatTime(clinic?.closes_at)}
                                </span>
                                <span className="rounded-full border border-slate-300 bg-white px-3 py-1">
                                    Chat {clinic?.chat_enabled ? 'Enabled' : 'Disabled'}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-3 gap-3 lg:grid-cols-1">
                            <div className="rounded-2xl border border-orange-200 bg-white p-4 text-center">
                                <p className="text-xs uppercase tracking-wide text-slate-500">Services</p>
                                <p className="mt-1 text-3xl font-black text-orange-950">{services.length}</p>
                            </div>
                            <div className="rounded-2xl border border-orange-200 bg-white p-4 text-center">
                                <p className="text-xs uppercase tracking-wide text-slate-500">Doctors</p>
                                <p className="mt-1 text-3xl font-black text-orange-950">{doctors.length}</p>
                            </div>
                            <div className="rounded-2xl border border-orange-200 bg-white p-4 text-center">
                                <p className="text-xs uppercase tracking-wide text-slate-500">AI Queue</p>
                                <p className="mt-1 text-3xl font-black text-orange-950">{aiLogs.length}</p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="mt-6 grid gap-6 md:grid-cols-2">
                    <article className="rounded-3xl border border-orange-200 bg-white/80 p-6 shadow-lg">
                        <h2 className="text-xl font-extrabold text-orange-950">Services</h2>
                        <p className="mt-1 text-sm text-slate-600">Available clinic services</p>
                        <div className="mt-4 space-y-3">
                            {services.length === 0 && <p className="text-sm text-slate-500">No services available yet.</p>}
                            {services.map((service) => (
                                <div key={service.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                                    <p className="font-semibold text-slate-900">{service.name}</p>
                                    <p className="mt-1 text-sm text-slate-600">{service.description || 'No description'}</p>
                                    <p className="mt-2 text-xs text-slate-600">
                                        {service.duration_minutes} mins • PHP {Number(service.price || 0).toFixed(2)}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </article>

                    <article className="rounded-3xl border border-orange-200 bg-white/80 p-6 shadow-lg">
                        <h2 className="text-xl font-extrabold text-orange-950">Doctors & Schedule</h2>
                        <p className="mt-1 text-sm text-slate-600">Assigned practitioners and slots</p>
                        <div className="mt-4 space-y-3">
                            {doctors.length === 0 && <p className="text-sm text-slate-500">No doctors available yet.</p>}
                            {doctors.map((doctor) => (
                                <div key={doctor.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                                    <p className="font-semibold text-slate-900">{doctor.name}</p>
                                    <p className="mt-1 text-sm text-slate-600">{doctor.specialization || 'General practice'}</p>
                                    <div className="mt-2 flex flex-wrap gap-2">
                                        {toArray(doctor.schedules).map((schedule) => (
                                            <span
                                                key={`${doctor.id}-${schedule.id}`}
                                                className="rounded-full bg-orange-100 px-3 py-1 text-xs text-orange-900"
                                            >
                                                {dayName(schedule.day_of_week)} {formatTime(schedule.start_time)}-{formatTime(schedule.end_time)}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </article>
                </section>

                <section className="mt-6 grid gap-6 md:grid-cols-2">
                    <article className="rounded-3xl border border-orange-200 bg-white/85 p-6 shadow-lg">
                        <h2 className="text-xl font-extrabold text-orange-950">Book Appointment</h2>
                        <p className="mt-1 text-sm text-slate-600">Create a booking through API</p>

                        <form className="mt-4 space-y-3" onSubmit={submitBooking}>
                            <input
                                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                                name="client_name"
                                placeholder="Client name"
                                value={bookingForm.client_name}
                                onChange={handleBookingInputChange}
                                required
                            />
                            <div className="grid gap-3 md:grid-cols-2">
                                <input
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                                    name="client_email"
                                    type="email"
                                    placeholder="Email"
                                    value={bookingForm.client_email}
                                    onChange={handleBookingInputChange}
                                />
                                <input
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                                    name="client_phone"
                                    placeholder="Phone"
                                    value={bookingForm.client_phone}
                                    onChange={handleBookingInputChange}
                                />
                            </div>
                            <div className="grid gap-3 md:grid-cols-2">
                                <select
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                                    name="clinic_service_id"
                                    value={bookingForm.clinic_service_id}
                                    onChange={handleBookingInputChange}
                                >
                                    <option value="">Select service</option>
                                    {services.map((service) => (
                                        <option key={service.id} value={service.id}>
                                            {service.name}
                                        </option>
                                    ))}
                                </select>
                                <select
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                                    name="doctor_id"
                                    value={bookingForm.doctor_id}
                                    onChange={handleBookingInputChange}
                                >
                                    <option value="">Select doctor</option>
                                    {doctors.map((doctor) => (
                                        <option key={doctor.id} value={doctor.id}>
                                            {doctor.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <input
                                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                                name="appointment_at"
                                type="datetime-local"
                                value={bookingForm.appointment_at}
                                onChange={handleBookingInputChange}
                                required
                            />
                            <textarea
                                className="min-h-24 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                                name="notes"
                                placeholder="Notes"
                                value={bookingForm.notes}
                                onChange={handleBookingInputChange}
                            />
                            <button
                                type="submit"
                                className="w-full rounded-xl bg-orange-900 px-4 py-2.5 font-semibold text-white transition hover:bg-orange-950"
                                disabled={!clinic?.id}
                            >
                                Submit booking
                            </button>
                            {feedback.booking ? (
                                <p className="rounded-xl bg-orange-100 px-3 py-2 text-sm text-orange-950">{feedback.booking}</p>
                            ) : null}
                        </form>
                    </article>

                    <article className="rounded-3xl border border-orange-200 bg-white/85 p-6 shadow-lg">
                        <h2 className="text-xl font-extrabold text-orange-950">Real-Time Chat</h2>
                        <p className="mt-1 text-sm text-slate-600">Conversation thread with polling</p>

                        <div ref={chatFeedRef} className="mt-4 max-h-72 space-y-3 overflow-y-auto pr-1">
                            {messages.length === 0 && <p className="text-sm text-slate-500">No messages yet.</p>}
                            {messages.map((message) => (
                                <div
                                    key={message.id}
                                    className={`rounded-2xl border-l-4 p-3 text-sm ${senderStyles[message.sender_type] || senderStyles.system}`}
                                >
                                    <p className="text-xs font-semibold uppercase tracking-wide opacity-80">
                                        {message.sender_type} • {message.sender_name || 'System'}
                                    </p>
                                    <p className="mt-1">{message.message}</p>
                                </div>
                            ))}
                        </div>

                        {conversation?.id ? (
                            <form className="mt-4 space-y-3" onSubmit={submitChat}>
                                <input
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                                    placeholder="Type a message..."
                                    value={chatMessage}
                                    onChange={(event) => setChatMessage(event.target.value)}
                                />
                                <button
                                    type="submit"
                                    className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 font-semibold text-white transition hover:bg-emerald-800"
                                >
                                    Send message
                                </button>
                                {feedback.chat ? (
                                    <p className="rounded-xl bg-emerald-100 px-3 py-2 text-sm text-emerald-950">{feedback.chat}</p>
                                ) : null}
                            </form>
                        ) : (
                            <p className="mt-4 rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">
                                No conversation found yet.
                            </p>
                        )}
                    </article>
                </section>

                <section className="mt-6 rounded-3xl border border-orange-200 bg-white/85 p-6 shadow-lg">
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <h2 className="text-xl font-extrabold text-orange-950">Operations Snapshot</h2>
                            <p className="mt-1 text-sm text-slate-600">
                                Latest bookings, AI inquiry queue, and active conversation status
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={refreshAll}
                            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-50"
                        >
                            {loading ? 'Refreshing...' : 'Refresh'}
                        </button>
                    </div>

                    <div className="mt-4 grid gap-6 md:grid-cols-2">
                        <div>
                            <h3 className="font-semibold text-slate-900">Recent Bookings</h3>
                            <div className="mt-3 space-y-3">
                                {bookings.length === 0 && <p className="text-sm text-slate-500">No bookings yet.</p>}
                                {bookings.map((booking) => (
                                    <article key={booking.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="font-mono text-xs text-slate-600">{booking.reference_code}</p>
                                            <span
                                                className={`rounded-full px-2 py-1 text-xs font-semibold ${
                                                    statusPillStyles[booking.status] || 'bg-slate-100 text-slate-900'
                                                }`}
                                            >
                                                {String(booking.status || 'pending').toUpperCase()}
                                            </span>
                                        </div>
                                        <p className="mt-2 font-semibold text-slate-900">{booking.client_name}</p>
                                        <p className="mt-1 text-xs text-slate-600">{formatDateTime(booking.appointment_at)}</p>
                                    </article>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="font-semibold text-slate-900">AI Inquiry Queue</h3>
                            <div className="mt-3 space-y-3">
                                {aiLogs.length === 0 && <p className="text-sm text-slate-500">No AI inquiries yet.</p>}
                                {aiLogs.map((item) => (
                                    <article key={item.id} className="rounded-2xl border border-slate-200 bg-white p-4">
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={`rounded-full px-2 py-1 text-xs font-semibold ${
                                                    statusPillStyles[item.status] || 'bg-slate-100 text-slate-900'
                                                }`}
                                            >
                                                {String(item.status || 'queued').toUpperCase()}
                                            </span>
                                            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">
                                                {item.intent || 'general_inquiry'}
                                            </span>
                                        </div>
                                        <p className="mt-2 text-sm text-slate-900">{item.inquiry_text}</p>
                                        <p className="mt-1 text-xs text-slate-600">{item.response_draft || 'No draft response yet.'}</p>
                                    </article>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 text-sm">
                        <p className="font-semibold text-slate-900">Conversation status: {activeConversationStatus}</p>
                        <p className="mt-1 text-slate-600">Total conversations loaded: {conversations.length}</p>
                    </div>
                </section>
            </div>
        </div>
    );
}
