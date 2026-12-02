export default function AppLoader({ label = "Preparing your space" }) {
  return (
    <main className="al-page" role="status" aria-live="polite">
      <div className="al-mark" aria-hidden="true">
        <span className="al-glow" />
        <svg className="al-flame" viewBox="40 10 120 174" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="al-flame-grad" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0" stopColor="#9E2A47" />
              <stop offset="1" stopColor="#D47A8E" />
            </linearGradient>
          </defs>
          <path
            d="M104 14C118 52 156 84 156 126C156 156 132 180 100 180C68 180 44 156 44 124C44 98 58 80 72 64C76 80 84 90 92 92C100 70 98 40 104 14ZM100 112C108 126 122 134 122 150C122 160 112 167 100 167C88 167 78 160 78 150C78 134 92 126 100 112Z"
            fill="url(#al-flame-grad)"
            fillRule="evenodd"
          />
        </svg>
        <i className="al-spark al-spark--1" />
        <i className="al-spark al-spark--2" />
        <i className="al-spark al-spark--3" />
      </div>
      <p className="al-label">{label}</p>
    </main>
  )
}
