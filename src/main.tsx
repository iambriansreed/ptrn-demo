// The fonts are imported here so the bundler ships the font files; StylesProvider (in App) loads the tokens and themes.
// The Latin-only set: the app is in English, and the full set emits a file for every script and weight.
import '@ptrn/styles/fonts.latin.css';
import './app.css';

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
