import { Head, Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { dashboard, login, register } from '@/routes';

const features = [
    {
        icon: '⚡',
        title: 'Instant Transfers',
        desc: 'Internal, external, and wire transfers with real-time validation and immediate confirmation.',
        points: ['Internal: No fee', 'External: 0.5% of amount', 'Wire: $5.00 + 0.2%'],
    },
    {
        icon: '🛡️',
        title: 'Transparent Audit',
        desc: 'Immutable TransactionHistory records every operation. Full traceability on every movement.',
        points: ['Complete history', 'Immutable records', 'Full traceability'],
    },
    {
        icon: '📊',
        title: 'Limit Controls',
        desc: 'Daily and monthly limits per account type. Automatic approval workflow for high-value transfers.',
        points: ['CHECKING: $5,000/day', 'SAVINGS: $2,000/day', 'BUSINESS: $50,000/day'],
    },
    {
        icon: '🔐',
        title: 'Enterprise Security',
        desc: 'JWT-based authentication, role-based access (USER, ADMIN, AUDITOR), ownership validation.',
        points: ['JWT authentication', 'Role-based access', 'Ownership validation'],
    },
    {
        icon: '🔄',
        title: 'Safe Reversals',
        desc: '24-hour reversal window for completed transfers with automatic balance validation.',
        points: ['24-hour window', 'Automatic validation', 'Duplicate prevention'],
    },
    {
        icon: '⏱️',
        title: 'Scheduled Jobs',
        desc: 'Automated workflows for approval expiration, daily summaries, and idempotency key cleanup.',
        points: ['Approval expiration', 'Daily summaries', 'Scheduled cleanup'],
    },
];

export default function Welcome({ canRegister = true }: { canRegister?: boolean }) {
    const { auth } = usePage().props as { auth: { user?: unknown } };

    return (
        <>
            <Head title="NexaBank — Private Banking Platform">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen" style={{ backgroundColor: 'oklch(0.985 0.004 250)', color: 'oklch(0.18 0.05 255)' }}>

                {/* ── Header ── */}
                <header className="sticky top-0 z-50 border-b backdrop-blur-md" style={{ borderColor: 'oklch(0.88 0.015 250)', backgroundColor: 'oklch(1 0 0 / 0.85)' }}>
                    <div className="container mx-auto flex items-center justify-between px-6 py-4 lg:px-8">
                        <div className="flex items-center gap-3">
                            <div className="flex size-9 items-center justify-center rounded-sm" style={{ backgroundColor: 'oklch(0.28 0.09 255)' }}>
                                <AppLogoIcon className="size-5 fill-current text-white" />
                            </div>
                            <div>
                                <div className="text-base font-bold tracking-wide leading-none" style={{ color: 'oklch(0.18 0.05 255)' }}>
                                    NexaBank
                                </div>
                                <div className="text-[9px] font-semibold uppercase tracking-[0.2em] leading-none mt-0.5" style={{ color: 'oklch(0.50 0.04 255)' }}>
                                    Private Banking
                                </div>
                            </div>
                        </div>

                        <nav className="flex items-center gap-3">
                            {auth.user ? (
                                <Link
                                    href={dashboard()}
                                    className="inline-flex h-9 items-center rounded-md px-5 text-sm font-semibold text-white transition-colors hover:opacity-90"
                                    style={{ backgroundColor: 'oklch(0.28 0.09 255)' }}
                                >
                                    Go to Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={login()}
                                        className="inline-flex h-9 items-center rounded-md border px-5 text-sm font-medium transition-colors hover:bg-muted"
                                        style={{ borderColor: 'oklch(0.88 0.015 250)', color: 'oklch(0.28 0.09 255)' }}
                                    >
                                        Sign In
                                    </Link>
                                    {canRegister && (
                                        <Link
                                            href={register()}
                                            className="inline-flex h-9 items-center rounded-md px-5 text-sm font-semibold text-white transition-colors hover:opacity-90"
                                            style={{ backgroundColor: 'oklch(0.28 0.09 255)' }}
                                        >
                                            Open Account
                                        </Link>
                                    )}
                                </>
                            )}
                        </nav>
                    </div>
                </header>

                {/* ── Hero ── */}
                <section className="container mx-auto px-6 py-20 lg:px-8 lg:py-28">
                    <div className="grid items-center gap-14 lg:grid-cols-2">
                        <div>
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold" style={{ borderColor: 'oklch(0.75 0.14 85 / 0.4)', color: 'oklch(0.55 0.10 85)', backgroundColor: 'oklch(0.97 0.02 85)' }}>
                                <span className="size-1.5 rounded-full" style={{ backgroundColor: 'oklch(0.75 0.14 85)' }} />
                                Portfolio Demo — Spring Boot Banking System
                            </div>

                            <h1 className="mb-5 text-4xl font-bold leading-tight lg:text-5xl" style={{ color: 'oklch(0.18 0.05 255)' }}>
                                Banking-grade{' '}
                                <span style={{ color: 'oklch(0.28 0.09 255)' }}>
                                    financial infrastructure
                                </span>{' '}
                                at your fingertips.
                            </h1>
                            <p className="mb-8 text-lg leading-relaxed" style={{ color: 'oklch(0.50 0.04 255)' }}>
                                A full-featured banking transfer system with
                                multi-account support, real-time processing,
                                KYC verification, and enterprise-grade security.
                            </p>
                            <div className="flex flex-wrap gap-3">
                                <Link
                                    href={register()}
                                    className="inline-flex items-center gap-2 rounded-md px-7 py-3 text-sm font-semibold text-white transition-all hover:opacity-90 hover:shadow-lg"
                                    style={{ backgroundColor: 'oklch(0.28 0.09 255)' }}
                                >
                                    Open Account
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                    </svg>
                                </Link>
                                <Link
                                    href={login()}
                                    className="inline-flex items-center gap-2 rounded-md border px-7 py-3 text-sm font-medium transition-colors"
                                    style={{ borderColor: 'oklch(0.88 0.015 250)', color: 'oklch(0.28 0.09 255)' }}
                                >
                                    Sign in to your account
                                </Link>
                            </div>
                        </div>

                        {/* Account mockup */}
                        <div className="relative">
                            <div
                                className="relative overflow-hidden rounded-2xl p-7 text-white shadow-2xl"
                                style={{ background: 'linear-gradient(135deg, oklch(0.22 0.09 255) 0%, oklch(0.32 0.11 248) 100%)' }}
                            >
                                <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/5" />
                                <div className="absolute -bottom-4 -right-4 h-24 w-24 rounded-full bg-white/5" />

                                <div className="relative z-10">
                                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/60">CHECKING ACCOUNT</p>
                                    <p className="mt-0.5 font-mono text-xs text-white/50 tracking-wider">ACC-4829103847</p>

                                    <p className="mt-5 text-3xl font-bold tabular-nums">$12,450.00</p>
                                    <p className="mt-0.5 text-xs text-white/50">Available balance · USD</p>

                                    <div className="mt-6 space-y-2">
                                        {[
                                            { ref: 'TRF-20240403-A7F2', label: 'John D. → You', amount: '+$1,250.00', status: 'COMPLETED', positive: true },
                                            { ref: 'TRF-20240402-C3B1', label: 'You → Acme Corp', amount: '−$3,500.00', status: 'COMPLETED', positive: false },
                                            { ref: 'TRF-20240401-D9E4', label: 'Wire — International', amount: '−$850.00', status: 'PROCESSING', positive: false },
                                        ].map((t) => (
                                            <div key={t.ref} className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2">
                                                <div>
                                                    <p className="text-xs font-medium text-white">{t.label}</p>
                                                    <p className="font-mono text-[10px] text-white/40">{t.ref}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className={`text-sm font-bold tabular-nums ${t.positive ? 'text-emerald-300' : 'text-red-300'}`}>
                                                        {t.amount}
                                                    </p>
                                                    <p className="text-[10px] text-white/40">{t.status}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* ── Stats ── */}
                <section className="border-y py-12" style={{ borderColor: 'oklch(0.88 0.015 250)', backgroundColor: 'oklch(1 0 0)' }}>
                    <div className="container mx-auto px-6 lg:px-8">
                        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
                            {[
                                { value: '99.9%', label: 'System uptime' },
                                { value: '<2s', label: 'Internal transfers' },
                                { value: '3', label: 'Account types' },
                                { value: '24/7', label: 'Monitoring' },
                            ].map((stat) => (
                                <div key={stat.label} className="text-center">
                                    <p className="text-3xl font-bold" style={{ color: 'oklch(0.28 0.09 255)' }}>{stat.value}</p>
                                    <p className="mt-1 text-sm" style={{ color: 'oklch(0.50 0.04 255)' }}>{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── Features ── */}
                <section id="features" className="py-20 lg:py-28" style={{ backgroundColor: 'oklch(0.985 0.004 250)' }}>
                    <div className="container mx-auto px-6 lg:px-8">
                        <div className="mb-12 text-center">
                            <h2 className="mb-3 text-3xl font-bold lg:text-4xl" style={{ color: 'oklch(0.18 0.05 255)' }}>
                                Platform Capabilities
                            </h2>
                            <p className="mx-auto max-w-xl text-base" style={{ color: 'oklch(0.50 0.04 255)' }}>
                                Built on Spring Boot 3.x with enterprise-grade security, event-driven architecture, and full auditability.
                            </p>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                            {features.map((f) => (
                                <div
                                    key={f.title}
                                    className="rounded-xl border bg-white p-6 transition-shadow hover:shadow-md"
                                    style={{ borderColor: 'oklch(0.88 0.015 250)' }}
                                >
                                    <div className="mb-3 text-2xl">{f.icon}</div>
                                    <h3 className="mb-1.5 text-base font-bold" style={{ color: 'oklch(0.18 0.05 255)' }}>
                                        {f.title}
                                    </h3>
                                    <p className="mb-4 text-sm leading-relaxed" style={{ color: 'oklch(0.50 0.04 255)' }}>{f.desc}</p>
                                    <ul className="space-y-1">
                                        {f.points.map((p) => (
                                            <li key={p} className="flex items-center gap-2 text-xs font-medium" style={{ color: 'oklch(0.35 0.08 255)' }}>
                                                <span className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: 'oklch(0.28 0.09 255)' }} />
                                                {p}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* ── CTA ── */}
                <section className="py-20" style={{ background: 'linear-gradient(135deg, oklch(0.20 0.07 258) 0%, oklch(0.28 0.10 250) 100%)' }}>
                    <div className="container mx-auto px-6 text-center lg:px-8">
                        <h2 className="mb-4 text-3xl font-bold text-white lg:text-4xl">
                            Ready to explore the platform?
                        </h2>
                        <p className="mx-auto mb-8 max-w-xl text-base text-white/70">
                            Create an account to see the full banking workflow — accounts, transfers, approvals, and audit trails.
                        </p>
                        <div className="flex flex-wrap justify-center gap-3">
                            <Link
                                href={register()}
                                className="inline-flex items-center gap-2 rounded-md px-8 py-3 text-sm font-semibold transition-colors hover:opacity-90"
                                style={{ backgroundColor: 'oklch(0.75 0.14 85)', color: 'oklch(0.15 0.04 255)' }}
                            >
                                Create Free Account
                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                </svg>
                            </Link>
                            <Link
                                href={login()}
                                className="inline-flex items-center gap-2 rounded-md border-2 border-white/30 px-8 py-3 text-sm font-medium text-white/90 transition-colors hover:border-white/60 hover:text-white"
                            >
                                Sign In
                            </Link>
                        </div>
                    </div>
                </section>

                {/* ── Footer ── */}
                <footer className="border-t py-8" style={{ borderColor: 'oklch(0.88 0.015 250)', backgroundColor: 'oklch(1 0 0)' }}>
                    <div className="container mx-auto px-6 lg:px-8">
                        <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
                            <div className="flex items-center gap-2.5">
                                <div className="flex size-8 items-center justify-center rounded-sm" style={{ backgroundColor: 'oklch(0.28 0.09 255)' }}>
                                    <AppLogoIcon className="size-4 fill-current text-white" />
                                </div>
                                <div>
                                    <span className="text-sm font-bold" style={{ color: 'oklch(0.18 0.05 255)' }}>NexaBank</span>
                                    <span className="ml-2 text-xs" style={{ color: 'oklch(0.50 0.04 255)' }}>Banking Transfer System</span>
                                </div>
                            </div>
                            <p className="text-xs" style={{ color: 'oklch(0.65 0.03 255)' }}>
                                &copy; {new Date().getFullYear()} NexaBank Demo &nbsp;·&nbsp; Portfolio project &nbsp;·&nbsp; Not a real financial institution
                            </p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
