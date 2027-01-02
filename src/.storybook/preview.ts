import type { Preview } from '@storybook/react-vite';
import { MINIMAL_VIEWPORTS } from 'storybook/viewport';
import '../resources/css/app.css';

const preview: Preview = {
    parameters: {
        a11y: { test: 'error' },
        viewport: {
            options: {
                ...MINIMAL_VIEWPORTS,
                wide: {
                    name: 'Wide desktop',
                    styles: { width: '1920px', height: '1080px' },
                    type: 'desktop',
                },
            },
        },
    },
};

export default preview;
