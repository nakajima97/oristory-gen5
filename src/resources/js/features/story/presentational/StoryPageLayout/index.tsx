import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { StoryNav, type StoryNavItem } from '../StoryNav';

type Props = {
    backLink: { href: string; label: string };
    navItems: StoryNavItem[];
    /** 作品名が見出しになるページでは渡さない */
    storyTitle?: string;
    /** 横に長い図を置くページだけ true。文章や入力欄の幅は、ページの側で抑える */
    wide?: boolean;
    children: ReactNode;
};

export function StoryPageLayout({
    backLink,
    navItems,
    storyTitle,
    wide = false,
    children,
}: Props) {
    return (
        <div className="flex min-h-svh w-full flex-col gap-6 p-6 md:p-10">
            <Link
                href={backLink.href}
                className="inline-flex items-center gap-1 self-start rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
                <ArrowLeft aria-hidden className="size-4" />
                {backLink.label}
            </Link>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-x-10">
                <div>
                    <StoryNav items={navItems} />
                </div>
                <main
                    className={cn(
                        'flex min-w-0 flex-col gap-2',
                        !wide && 'max-w-3xl',
                    )}
                >
                    {storyTitle !== undefined && (
                        <p className="max-w-3xl text-sm wrap-anywhere text-muted-foreground">
                            {storyTitle}
                        </p>
                    )}
                    <div className="flex min-w-0 flex-col gap-6">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
