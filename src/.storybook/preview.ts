import type { Preview } from '@storybook/react-vite';
import '../resources/css/app.css';

const preview: Preview = {
    parameters: {
        a11y: { test: 'error' },
    },
};

export default preview;
