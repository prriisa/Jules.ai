export function Logo() {
  return (
    <svg
      aria-label="Ember"
      className="lg-logo"
      role="img"
      viewBox="0 25 610 150"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="lg-flame" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#9E2A47" />
          <stop offset="1" stopColor="#D47A8E" />
        </linearGradient>
      </defs>
      <g transform="translate(20 25) scale(.29297)">
        <rect width="512" height="512" rx="112" fill="#170E11" stroke="rgba(247,236,238,.14)" strokeWidth="6" />
        <g transform="translate(106 90) scale(1.5)">
          <path
            d="M104 14C118 52 156 84 156 126C156 156 132 180 100 180C68 180 44 156 44 124C44 98 58 80 72 64C76 80 84 90 92 92C100 70 98 40 104 14ZM100 112C108 126 122 134 122 150C122 160 112 167 100 167C88 167 78 160 78 150C78 134 92 126 100 112Z"
            fill="url(#lg-flame)"
            fillRule="evenodd"
          />
        </g>
      </g>
      <g transform="translate(204 2.5) scale(.85)" fill="none" stroke="#F7ECEE" strokeWidth="9.5">
        <path d="M4.5 115H66.5A31 31 0 1 0 59.2 134.9" />
        <path d="M92.5 80V150M92.5 108A24 24 0 0 1 140.5 108V150M140.5 108A24 24 0 0 1 188.5 108V150" />
        <path d="M213.5 28V150" />
        <circle cx="244.5" cy="115" r="31" />
        <path d="M300.5 115H362.5A31 31 0 1 0 355.2 134.9" />
        <path d="M387.5 80V150M387.5 112A28 28 0 0 1 415.5 84H424" />
      </g>
    </svg>
  )
}

export function GoogleIcon() {
  return (
    <svg aria-hidden="true" height="18" viewBox="0 0 18 18" width="18">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4" />
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853" />
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05" />
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335" />
    </svg>
  )
}
