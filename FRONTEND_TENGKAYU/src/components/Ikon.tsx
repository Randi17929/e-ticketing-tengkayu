/** Ikon dari sprite /icons.svg (dekoratif, disembunyikan dari pembaca layar). */
export function Ikon({ nama, kelas = '' }: { nama: string; kelas?: string }) {
    return (
        <svg className={`ic ${kelas}`.trim()} aria-hidden="true">
            <use href={`/icons.svg#${nama}`} />
        </svg>
    );
}
