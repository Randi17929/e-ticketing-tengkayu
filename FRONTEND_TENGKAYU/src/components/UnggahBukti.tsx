import { useRef, useState, type DragEvent } from 'react';
import { ukuranFile } from '../lib/format';
import { Ikon } from './Ikon';

const TIPE_IZIN = ['image/jpeg', 'image/png', 'application/pdf'];
const MAKS = 2 * 1024 * 1024;

/** Area unggah bukti (klik atau tarik file), validasi format & ukuran di browser. */
export function UnggahBukti({
    file,
    onPilih,
    error,
    setError,
    judul = 'Klik atau tarik file bukti transfer ke sini',
}: {
    file: File | null;
    onPilih: (f: File | null) => void;
    error: string;
    setError: (s: string) => void;
    judul?: string;
}) {
    const input = useRef<HTMLInputElement>(null);
    const [seret, setSeret] = useState(false);

    const pilih = (f: File | undefined | null) => {
        setError('');
        onPilih(null);
        if (!f) return;
        if (!TIPE_IZIN.includes(f.type)) return setError('Format file harus JPG, PNG, atau PDF.');
        if (f.size > MAKS) return setError(`Ukuran file ${ukuranFile(f.size)}, maksimal 2 MB.`);
        onPilih(f);
    };
    const jatuh = (e: DragEvent) => {
        e.preventDefault();
        setSeret(false);
        pilih(e.dataTransfer.files[0]);
    };

    return (
        <>
            <label
                className={`dropzone${seret ? ' dragover' : ''}`}
                htmlFor="bukti"
                onDragEnter={(e) => {
                    e.preventDefault();
                    setSeret(true);
                }}
                onDragOver={(e) => {
                    e.preventDefault();
                    setSeret(true);
                }}
                onDragLeave={() => setSeret(false)}
                onDrop={jatuh}
            >
                <input
                    ref={input}
                    type="file"
                    id="bukti"
                    className="sr-only"
                    accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                    aria-describedby="error-bukti"
                    onChange={(e) => pilih(e.target.files?.[0])}
                />
                <Ikon nama="upload" />
                <strong>{judul}</strong>
                <small>Format JPG / PNG / PDF, maks. 2 MB</small>
            </label>
            {file && (
                <div className="file-chip">
                    <Ikon nama="file-text" />
                    <span>
                        {file.name} · {ukuranFile(file.size)}
                    </span>
                    <Ikon nama="circle-check" />
                    <button
                        type="button"
                        aria-label="Hapus file"
                        onClick={() => {
                            if (input.current) input.current.value = '';
                            pilih(null);
                        }}
                    >
                        <Ikon nama="x" kelas="ic-sm" />
                    </button>
                </div>
            )}
            <small id="error-bukti" className="field-error" aria-live="polite">
                {error}
            </small>
        </>
    );
}
