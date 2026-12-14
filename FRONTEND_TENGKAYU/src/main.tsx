import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import App from './App';
import { InfoProvider } from './konteks/Info';
import { SesiProvider } from './konteks/Sesi';
import { ToastProvider } from './konteks/Toast';
import './styles/global.css';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <BrowserRouter>
            <InfoProvider>
                <SesiProvider>
                    <ToastProvider>
                        <App />
                    </ToastProvider>
                </SesiProvider>
            </InfoProvider>
        </BrowserRouter>
    </StrictMode>,
);
