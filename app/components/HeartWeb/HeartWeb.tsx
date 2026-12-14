import "./heartweb.css";

/**
 * Ikon hati dikelilingi jaring laba-laba. Dipakai tombol like proyek (Slide 4)
 * dan sertifikat (Slide 5). Monokrom: status "liked" dibedakan lewat fill/opacity,
 * diatur oleh kelas .is-liked di elemen induk (lihat heartweb.css).
 */
function WebIcon({ className }: { className?: string }) {
    return (
        <svg className={className} viewBox="0 0 44 44" aria-hidden="true">
            <g fill="none" stroke="currentColor" strokeWidth="0.6" strokeLinecap="round">
                <line x1="22" y1="22" x2="22" y2="2" />
                <line x1="22" y1="22" x2="36.5" y2="7.5" />
                <line x1="22" y1="22" x2="42" y2="22" />
                <line x1="22" y1="22" x2="36.5" y2="36.5" />
                <line x1="22" y1="22" x2="22" y2="42" />
                <line x1="22" y1="22" x2="7.5" y2="36.5" />
                <line x1="22" y1="22" x2="2" y2="22" />
                <line x1="22" y1="22" x2="7.5" y2="7.5" />
                <path d="M22 8.5 L32.5 11.5 L35.5 22 L32.5 32.5 L22 35.5 L11.5 32.5 L8.5 22 L11.5 11.5 Z" />
                <path d="M22 15 L27.5 16.8 L29 22 L27.5 27.2 L22 29 L16.5 27.2 L15 22 L16.5 16.8 Z" />
            </g>
        </svg>
    );
}

export default function HeartWeb() {
    return (
        <span className="hw" aria-hidden="true">
            <WebIcon className="hw-web" />
            <svg className="hw-icon" viewBox="0 0 24 24">
                <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
            </svg>
        </span>
    );
}

type LikeButtonProps = {
    liked: boolean;
    count: number;
    onToggle: () => void;
    label: string; // mis. "project" / "certificate" -> "Like this project"
};

/** Tombol like berbentuk pil (dipakai di panel detail Slide 4 & Slide 5). */
export function LikeButton({ liked, count, onToggle, label }: LikeButtonProps) {
    return (
        <button
            type="button"
            className={`hw-like ${liked ? "is-liked" : ""}`}
            onClick={onToggle}
            aria-pressed={liked}
            aria-label={liked ? `Unlike this ${label}` : `Like this ${label}`}
        >
            <HeartWeb />
            <span>{count}</span>
        </button>
    );
}
