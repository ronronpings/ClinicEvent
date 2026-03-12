import React, { useState } from 'react';

export const LoginPage= ({loading, onLogin}) => {
    const [form, setForm] = useState({
        email: '',
        password: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    function handleChange(event) {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError('');
        setSubmitting(true);

        try {
            await onLogin(form.email, form.password);
            window.location.replace('/v1/cms/dashboard');
        } catch (e) {
            setError(e.message || 'Login failed.');
        } finally {
            setSubmitting(false);
        }
    }

    const busy = loading || submitting;

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-teal-50 flex items-center justify-center px-4">
            <div className="w-full max-w-md rounded-3xl border border-orange-200 bg-white/90 p-6 shadow-xl">
                <p className="inline-flex rounded-full border border-orange-300 bg-orange-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-orange-900">
                    CMS Access
                </p>

                <h1 className="mt-4 text-3xl font-black text-orange-950">Clinic Dashboard Login</h1>
                <p className="mt-2 text-sm text-slate-600">
                    Sign in to manage bookings, conversations, and AI inquiry queue.
                </p>

                <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Email</label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500"
                            placeholder="you@example.com"
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500"
                            placeholder="••••••••"
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    {error ? (
                        <div className="rounded-xl bg-rose-100 px-3 py-2 text-sm text-rose-900">
                            {error}
                        </div>
                    ) : null}

                    <button
                        type="submit"
                        disabled={busy}
                        className="w-full rounded-xl bg-orange-900 px-4 py-2.5 font-semibold text-white transition hover:bg-orange-950 disabled:opacity-60"
                    >
                        {busy ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>
            </div>
        </div>
    );
}
