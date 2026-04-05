import { Link, usePage } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

const trustPoints = [
    { icon: '🔒', text: 'Bank-grade 256-bit encryption' },
    { icon: '🛡️', text: 'Two-factor authentication support' },
    { icon: '📋', text: 'Fully audited transaction history' },
    { icon: '⚡', text: 'Real-time transfer processing' },
];

export default function AuthSplitLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props as { name?: string };

    return (
        <div className="relative grid h-dvh flex-col items-center justify-center px-8 sm:px-0 lg:max-w-none lg:grid-cols-2 lg:px-0">
            {/* ── Left panel — banking brand ── */}
            <div className="relative hidden h-full flex-col p-12 text-white lg:flex"
                style={{ background: 'linear-gradient(160deg, oklch(0.18 0.07 258) 0%, oklch(0.22 0.09 250) 60%, oklch(0.26 0.10 245) 100%)' }}
            >
                {/* Subtle pattern overlay */}
                <div
                    className="absolute inset-0 opacity-5"
                    style={{
                        backgroundImage: `repeating-linear-gradient(
                            45deg,
                            transparent,
                            transparent 40px,
                            oklch(1 0 0 / 0.3) 40px,
                            oklch(1 0 0 / 0.3) 41px
                        )`,
                    }}
                />

                {/* Logo */}
                <Link
                    href={home()}
                    className="relative z-20 flex items-center gap-3 text-white"
                >
                    <div className="flex size-10 items-center justify-center rounded-sm bg-white/15 ring-1 ring-white/20">
                        <AppLogoIcon className="size-6 fill-current text-white" />
                    </div>
                    <div>
                        <div className="text-lg font-bold tracking-wide leading-none">NexaBank</div>
                        <div className="text-[10px] font-medium tracking-[0.2em] uppercase opacity-60 leading-none mt-0.5">
                            Private Banking
                        </div>
                    </div>
                </Link>

                {/* Center content */}
                <div className="relative z-20 my-auto">
                    <blockquote className="space-y-6">
                        <p className="text-3xl font-light leading-snug tracking-tight text-white/90">
                            "Your finances,{' '}
                            <span className="font-semibold text-white">
                                secured and simplified.
                            </span>
                            "
                        </p>
                        <div className="mt-10 space-y-3">
                            {trustPoints.map((point) => (
                                <div key={point.text} className="flex items-center gap-3">
                                    <span className="text-base">{point.icon}</span>
                                    <span className="text-sm font-medium text-white/75">
                                        {point.text}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </blockquote>
                </div>

                {/* Footer disclaimer */}
                <div className="relative z-20 text-xs text-white/35 leading-relaxed">
                    NexaBank is a portfolio demonstration project. Not a real financial institution.
                    All transactions are simulated.
                </div>
            </div>

            {/* ── Right panel — form ── */}
            <div className="w-full bg-background lg:p-8">
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[380px]">
                    {/* Mobile logo */}
                    <Link
                        href={home()}
                        className="relative z-20 flex items-center justify-center gap-2 lg:hidden"
                    >
                        <div className="flex size-9 items-center justify-center rounded-sm bg-primary">
                            <AppLogoIcon className="size-5 fill-current text-primary-foreground" />
                        </div>
                        <span className="text-lg font-bold tracking-wide text-foreground">
                            NexaBank
                        </span>
                    </Link>

                    {/* Title block */}
                    <div className="flex flex-col items-start gap-1.5 text-left sm:items-center sm:text-center">
                        <h1 className="text-xl font-semibold tracking-tight text-foreground">
                            {title}
                        </h1>
                        <p className="text-sm text-muted-foreground">{description}</p>
                    </div>

                    {children}

                    <p className="px-4 text-center text-[11px] text-muted-foreground/60 leading-relaxed">
                        By continuing, you agree to our{' '}
                        <span className="underline underline-offset-2 cursor-pointer">Terms of Service</span>
                        {' '}and{' '}
                        <span className="underline underline-offset-2 cursor-pointer">Privacy Policy</span>.
                    </p>
                </div>
            </div>
        </div>
    );
}
