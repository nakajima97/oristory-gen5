import { Link } from '@inertiajs/react';

export type StoryNavItem = {
    label: string;
    href: string;
    current: boolean;
};

type Props = {
    items: StoryNavItem[];
};

export function StoryNav({ items }: Props) {
    if (items.length === 0) {
        return null;
    }

    return (
        <nav aria-label="作品内ナビ" className="border-b md:border-b-0">
            <ul className="flex flex-wrap gap-x-1 md:flex-col md:gap-y-1">
                {items.map((item) => (
                    <li key={item.href}>
                        <Link
                            href={item.href}
                            aria-current={item.current ? 'page' : undefined}
                            className="-mb-px block border-b-2 border-transparent px-3 py-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-inset aria-[current=page]:border-primary aria-[current=page]:font-medium aria-[current=page]:text-foreground md:mb-0 md:rounded-md md:border-b-0 md:hover:bg-accent/50 md:aria-[current=page]:bg-accent"
                        >
                            {item.label}
                        </Link>
                    </li>
                ))}
            </ul>
        </nav>
    );
}
