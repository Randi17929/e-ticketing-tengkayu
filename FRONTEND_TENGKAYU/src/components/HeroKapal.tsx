/** Ilustrasi hero speedboat Pelabuhan Tengkayu (SVG inline agar animasi GPU selalu aktif & bebas cache <img>). */
export function HeroKapal() {
    return (
        <svg className="hero-svg" viewBox="0 0 500 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
                <linearGradient id="heroSky" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#bae6fd" />
                    <stop offset="100%" stopColor="#7dd3fc" />
                </linearGradient>
            </defs>
            <rect width="500" height="280" fill="url(#heroSky)" />

            {/* Halo & matahari berdenyut lembut */}
            <g className="hero-sun">
                <circle className="hero-sun-halo" cx="400" cy="68" r="50" fill="#fde68a" opacity="0.32" />
                <circle cx="400" cy="68" r="34" fill="#fde68a" />
            </g>

            {/* Awan tipis melayang pelan */}
            <g className="hero-cloud hero-cloud-1" fill="#ffffff" opacity="0.65">
                <rect x="46" y="46" width="68" height="18" rx="9" />
                <circle cx="68" cy="46" r="12" />
                <circle cx="90" cy="44" r="14" />
            </g>
            <g className="hero-cloud hero-cloud-2" fill="#ffffff" opacity="0.5">
                <rect x="218" y="34" width="54" height="14" rx="7" />
                <circle cx="238" cy="34" r="10" />
                <circle cx="254" cy="36" r="8" />
            </g>

            {/* Ombak belakang */}
            <g className="hero-wave hero-wave-back" fill="none" stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round" opacity="0.85">
                <path d="M-80 172 q15 -7 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" />
            </g>

            {/* Speedboat mengapung mengikuti ombak */}
            <g className="hero-boat">
                <path d="M205 86 H330 Q334 86 336 90 L357 130 H185 L200 90 Q202 86 205 86 Z" fill="#0284c7" />
                <g fill="#e0f2fe">
                    <rect x="209" y="98" width="23" height="19" rx="4" />
                    <rect x="243" y="98" width="23" height="19" rx="4" />
                    <rect x="277" y="98" width="23" height="19" rx="4" />
                    <rect x="311" y="98" width="23" height="19" rx="4" />
                </g>
                <path d="M120 130 H416 L382 160 H102 Z" fill="#ffffff" />
                <path d="M112 141 H380" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
                <path d="M102 160 H382 L374 176 H110 Z" fill="#0369a1" />
                {/* Riak putih di belakang lambung kapal */}
                <path className="hero-wake" d="M62 168 H104" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
                <path className="hero-wake" d="M44 175 H92" stroke="#e0f2fe" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
            </g>

            {/* 3 lapisan ombak depan meluncur bergantian */}
            <g fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" opacity="0.95">
                <path className="hero-wave hero-wave-1" d="M-80 184 q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" />
                <path className="hero-wave hero-wave-2" d="M-80 208 q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" />
                <path className="hero-wave hero-wave-3" d="M-80 234 q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" />
            </g>
        </svg>
    );
}
