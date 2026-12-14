import { useEffect, useRef, useState } from 'react';
import { muatRecaptcha, resetRecaptcha } from '../lib/recaptcha';

type Props = {
    siteKey: string;
    onToken: (token: string) => void;
    error?: string;
    resetKey?: number;
};

/** Kotak Google reCAPTCHA v2 yang otomatis menyesuaikan tema terang/gelap dan lebar layar mobile. */
export function RecaptchaBox({ siteKey, onToken, error, resetKey = 0 }: Props) {
    const wadah = useRef<HTMLDivElement>(null);
    const widgetId = useRef<number | null>(null);
    const onTokenRef = useRef(onToken);
    useEffect(() => {
        onTokenRef.current = onToken;
    }, [onToken]);

    const [tema, setTema] = useState<'light' | 'dark'>(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'));
    const [gagalMuat, setGagalMuat] = useState('');

    // Sinkronkan tema reCAPTCHA bila pengguna mengganti mode terang/gelap
    useEffect(() => {
        const obs = new MutationObserver(() => {
            setTema(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
        });
        obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
        return () => obs.disconnect();
    }, []);

    useEffect(() => {
        const el = wadah.current;
        if (!el || !siteKey) return;
        let batal = false;
        widgetId.current = null;
        el.replaceChildren();
        setGagalMuat('');

        muatRecaptcha()
            .then((rc) => {
                if (batal || !wadah.current) return;
                const compact = window.innerWidth < 360 ? 'compact' : 'normal';
                widgetId.current = rc.render(wadah.current, {
                    sitekey: siteKey,
                    theme: tema,
                    size: compact,
                    callback: (token) => onTokenRef.current(token),
                    'expired-callback': () => onTokenRef.current(''),
                    'error-callback': () => onTokenRef.current(''),
                });
            })
            .catch((e: Error) => {
                if (!batal) setGagalMuat(e.message);
            });

        return () => {
            batal = true;
            widgetId.current = null;
            el.replaceChildren();
        };
    }, [siteKey, tema]);

    useEffect(() => {
        if (resetKey > 0) resetRecaptcha(widgetId.current);
    }, [resetKey]);

    const pesan = error || gagalMuat;

    return (
        <div id="recaptcha-box" className="field recaptcha-field" tabIndex={-1}>
            <div ref={wadah} className="recaptcha-wrap" aria-describedby={pesan ? 'error-recaptcha' : undefined} />
            {pesan && (
                <small id="error-recaptcha" className="field-error" aria-live="polite">
                    {pesan}
                </small>
            )}
        </div>
    );
}
