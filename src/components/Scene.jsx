// Church at sunrise. It fills its box and always keeps the church standing on the ground.
const tree = (x, y, s) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
        <rect x="-2" y="0" width="4" height="12" fill="#0A4A3A" />
        <path d="M0-34L14 2H-14z" fill="#1B6A4E" />
        <path d="M0-44L10-16H-10z" fill="#1B6A4E" />
    </g>
)

function Scene({ viewBox = '0 0 390 340', align = 'xMidYMax' }) {
    return (
        <svg
            aria-hidden="true"
            viewBox={viewBox}
            preserveAspectRatio={`${align} slice`}
            style={{ display: 'block', width: '100%', height: '100%' }}
        >
            <rect x="-1500" y="-400" width="3000" height="800" fill="#004B3C" />
            <circle cx="195" cy="196" r="230" fill="#07523F" />
            <circle cx="195" cy="196" r="172" fill="#115F49" />
            <circle cx="195" cy="196" r="118" fill="#237356" />
            <circle cx="195" cy="196" r="70" fill="#F9A825" />
            <path d="M-1500 262C-200 210-60 218 40 238S250 196 390 226 640 250 1500 220V700H-1500z" fill="#2F8462" />
            {tree(52, 232, 1.1)}
            {tree(82, 240, 0.8)}
            {tree(318, 216, 1.2)}
            {tree(350, 226, 0.85)}
            <path d="M-1500 290C-160 246 60 268 195 248S480 276 1500 250V700H-1500z" fill="#69AE7F" />
            <path d="M195 92v26M186 101h18" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
            <path d="M195 116l22 38h-44z" fill="#fff" />
            <rect x="175" y="152" width="40" height="104" fill="#fff" />
            <path d="M215 182l52 32v42h-52zM175 182l-52 32v42h52z" fill="#E9F3EE" />
            <path d="M215 172l60 38-5 8-55-34zM175 172l-60 38 5 8 55-34z" fill="#C9DED5" />
            <path d="M184 256v-26a11 11 0 0 1 22 0v26z" fill="#8A5200" />
            <circle cx="195" cy="178" r="9" fill="#F9A825" />
            <path d="M233 250v-16a6 6 0 0 1 12 0v16zM145 250v-16a6 6 0 0 1 12 0v16z" fill="#F9A825" />
            <path d="M-1500 320C-150 262 90 286 195 270S500 300 1500 276V700H-1500z" fill="#A9D3AE" />
        </svg>
    )
}

export default Scene
