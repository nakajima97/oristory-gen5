import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { logout } from '@/routes';

export default function Home() {
    return (
        <>
            <Head title="Home" />
            <Form {...logout.form()}>
                <Button type="submit" variant="outline">
                    Log out
                </Button>
            </Form>
        </>
    );
}
