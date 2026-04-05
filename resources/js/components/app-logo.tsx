import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-sm bg-sidebar-primary text-sidebar-primary-foreground">
                <AppLogoIcon className="size-5 fill-current" />
            </div>
            <div className="ml-1 grid flex-1 text-left text-sm leading-none">
                <span className="truncate font-bold tracking-wide">NexaBank</span>
                <span className="truncate text-[10px] font-medium opacity-60 tracking-widest uppercase">
                    Private Banking
                </span>
            </div>
        </>
    );
}
