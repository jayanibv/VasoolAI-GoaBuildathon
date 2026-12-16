"use client";
import { motion } from "framer-motion";
const float = { y: [0, -7, 0] };
const loop = { duration: 5, repeat: Infinity, ease: "easeInOut" as const };
export function SovereignGuardianArt() {
  return (
    <svg
      className="city"
      aria-label="Cyber auditor watching an industrial city at sunset"
      role="img"
      viewBox="0 0 820 370"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="night" x2="0" y2="1">
          <stop stopColor="#071120" />
          <stop offset=".4" stopColor="#14435c" />
          <stop offset=".68" stopColor="#cb6952" />
          <stop offset="1" stopColor="#0a1728" />
        </linearGradient>
        <radialGradient id="sun">
          <stop stopColor="#fffbb2" />
          <stop offset=".28" stopColor="#ffae44" />
          <stop offset="1" stopColor="#fb561c" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="coat">
          <stop stopColor="#ffae44" />
          <stop offset=".025" stopColor="#833c30" />
          <stop offset=".21" stopColor="#211829" />
          <stop offset=".65" stopColor="#09111d" />
          <stop offset="1" stopColor="#155575" />
        </linearGradient>
        <pattern
          id="windows"
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <path stroke="#73ecff" strokeWidth="1.6" d="M1 3h4m3 0h1M2 8h2" />
          <path stroke="#ffa235" d="M7 9h4" />
        </pattern>
        <filter id="bloom">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>
      <path fill="url(#night)" d="M0 0H820V370H0Z" />
      <circle cx="404" cy="207" r="228" fill="url(#sun)" />
      <circle cx="404" cy="207" r="53" fill="#ffe997" />
      {[0, 1, 2].map((i) => (
        <circle
          key={i}
          cx="404"
          cy="207"
          r={71 + i * 27}
          fill="none"
          stroke="#ffd788"
          opacity=".6"
          strokeDasharray={i === 2 ? "1 7" : "120 9 20 3"}
        />
      ))}
      <g fill="#ffc277" opacity=".63">
        <path d="M110 167l145-16 51 4 79-4-65 10-73-1zM383 187l80-12 54 3 132-5-173 10zM155 114l118-18 14 6 75-4-93 12zM421 100l134-27-21 11z" />
      </g>
      <path
        d="M0 244L210 208 307 221 381 201 416 211 473 193 662 215 820 183V370H0"
        fill="#472b40"
        opacity=".55"
      />
      {[0, 1, 2].map((j) => (
        <g key={j}>
          {Array.from({ length: 34 }, (_, i) => {
            const x = i * 26 + j * 9,
              y =
                220 +
                j * 42 -
                ((i * 37 + j * 11) % 63) -
                (i % 8 === 2 ? 56 : 0);
            return (
              <g transform={"translate(" + x + " " + y + ")"} key={i}>
                <path
                  d="M0 190V0H6V-7H16V-2H23V190"
                  fill={["#563849", "#19293f", "#071322"][j]}
                />
                <path
                  d="M10 0v-22M0 0v90"
                  stroke={j === 0 ? "#fd9755" : "#217894"}
                />
                <path
                  d="M2 4H20V160H2Z"
                  fill="url(#windows)"
                  opacity={0.17 + j * 0.22}
                />
                <circle cy="-22" cx="10" r="1.4" fill="#ff6747" />
              </g>
            );
          })}
        </g>
      ))}
      <g stroke="#1b1d2d" strokeWidth="3" fill="none">
        <path d="M314 257V144l7-15 5 131M262 160l60-28 91 25-147 1 55-13 83 11M368 157v28M733 256V90l9 165M693 117l44-28 86 29z" />
        <path strokeWidth="8" d="M0 343Q200 258 431 320T820 281" />
      </g>
      <path
        d="M0 340Q200 255 431 317T820 278"
        stroke="#ffae42"
        strokeWidth="2"
        fill="none"
      />
      <motion.g animate={float} transition={loop} stroke="#5eeeff" fill="none">
        <path
          d="M223 76l54-14 49 17v44q-2 41-49 65-51-25-54-65Z"
          fill="#087c982a"
        />
        <path
          d="M233 84l44-12 39 13v38q0 30-39 54-44-22-44-54Z"
          strokeDasharray="40 6"
        />
        <text x="257" y="144" fontSize="66" fill="#98faff">
          ₹
        </text>
      </motion.g>
      <motion.path
        animate={{ strokeDashoffset: [0, -200] }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        d="M58 233h118l24-35 12 22 16-52 14 49 12-13h64l29-28 14 34 15-56 12 54 17-14h52l19-17 22 43 33-28h94"
        strokeDasharray="160 4 32 4"
        stroke="#8bffff"
        fill="none"
      />
      <g stroke="#ef9756" strokeLinejoin="round">
        <path
          d="M532 102q-6 16-5 27l-10 17 10 4 3 12 8 10 24-2 6 38 66-25-22-36 5-65-71-6Z"
          fill="#6f3835"
        />
        <path d="M530 130l13-2-11 5m-5 17 12 1-10 2" fill="#ffc475" />
        <path
          d="M522 117l7-24-19 15 17-30-19 3 31-20-10-5 36-8-9-9 31 6 18-10-3 12q43 5 52 38l10-6-7 20 14 17-19-8 11 36-14-17-2 27-10-10-6 24-18 4-27-22-13-33-8 24-8-36-14 16 5-23Z"
          fill="#090d19"
        />
        <path
          d="M567 52q66-13 81 39l-24-21 11 22-39-29 7 11zM644 107l9 21-15-12 1 21-15-19z"
          fill="#12415a"
          stroke="none"
        />
        <path
          d="M528 121l51-9 15 8-47 11-19-4z"
          fill="#091928"
          stroke="#70faff"
        />
        <path d="M529 125l24-5" stroke="#ffbd52" strokeWidth="3" />
        <circle cx="592" cy="125" r="18" fill="#142431" stroke="#36e5ff" />
        <circle
          cx="592"
          cy="125"
          r="12"
          fill="#0b1526"
          stroke="#eea135"
          strokeWidth="4"
          strokeDasharray="49 6"
        />
        <path d="M593 144l6 25 42 34" stroke="#59eeff" fill="none" />
        <path
          d="M444 383l28-112 62-53-14-35 143-26-8 53 78 47 54 129Z"
          fill="url(#coat)"
        />
        <path
          d="M526 198l122-26-11 20-97 26z"
          fill="#090f1d"
          stroke="#386578"
        />
        <path
          d="M526 201l57-13-9 10-41 10ZM469 296l38-31 15 4-58 51Z"
          fill="#ffb334"
        />
        <path
          d="M652 210l-89 46-36 120M664 224l-84 44-9 45 25 46M689 249l-19 63 22 63M732 259l49 119"
          stroke="#41cbec"
          strokeWidth="2"
          fill="none"
        />
        <path d="M600 270l16-5 21 26 26-49 16-5-41 84Z" fill="#efa339" />
        <path d="M472 274l34-12-9 98-53 19z" fill="url(#coat)" />
      </g>
      <g fill="#64edff" fontSize="10" fontFamily="monospace">
        <text x="685" y="57">
          § 16 / IN
        </text>
        <path d="M683 63h65v2h-65zM675 44h4v21h-4z" />
      </g>
      {Array.from({ length: 37 }, (_, i) => (
        <motion.circle
          key={i}
          cx={(i * 83) % 820}
          cy={(i * 53) % 360}
          r={i % 3 === 1 ? 1.8 : 0.9}
          fill={i % 2 ? "#ffcb65" : "#95ffff"}
          animate={{ y: [8, -28], opacity: [0, 1, 0] }}
          transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: i % 5 }}
        />
      ))}
    </svg>
  );
}
export function DocumentScannerArt() {
  return (
    <svg className="art" viewBox="0 0 250 160">
      <g stroke="#1ad4f5" fill="#093446">
        <path d="M18 125l107-27 107 27v9l-107 25-107-25Z" />
        <path d="M18 125l107 25 107-25M48 118l108 25m-76-33 108 25m-18-25-108 25m138-18L94 143" />
      </g>
      <motion.g animate={float} transition={loop}>
        <rect
          x="80"
          y="14"
          width="90"
          height="108"
          rx="7"
          stroke="#8bfbff"
          fill="#0a2132"
        />
        <text x="93" y="47" fill="#ffb329" fontSize="26">
          ₹
        </text>
        <path
          d="M119 33h38m-38 9h24M93 61h64M93 72h64M93 83h42M93 101h26"
          stroke="#7ccddc"
          strokeWidth="3"
        />
        <circle cx="162" cy="100" r="22" fill="#381f12" stroke="orange" />
        <text x="145" y="103" fill="orange" fontSize="9">
          UDYAM
        </text>
      </motion.g>
      <motion.path
        d="M56 14H196"
        stroke="#65fffe"
        strokeWidth="3"
        animate={{ y: [0, 102, 0] }}
        transition={{ ...loop, duration: 3 }}
      />
    </svg>
  );
}
export function TaxShieldArt() {
  return (
    <svg className="art" viewBox="0 0 220 160">
      <motion.g animate={float} transition={loop}>
        <path
          d="M110 12l65 20v44q-8 45-65 75-57-30-65-75V32Z"
          fill="#064537"
          stroke="#16e8a8"
          strokeWidth="3"
        />
        <path
          d="M110 22l55 17v37q-8 39-55 64-47-25-55-64V39Z"
          stroke="#ffbb47"
          fill="#0b2130"
        />
        <text x="94" y="92" fill="#ffc258" fontSize="52">
          ₹
        </text>
        <text x="87" y="114" fontSize="11" fill="#6fffd6">
          §43B(h)
        </text>
      </motion.g>
      <motion.path
        d="M0 100L45 70 13 17M220 92l-45-32 42-39"
        stroke="#ffae42"
        strokeWidth="3"
        fill="none"
        strokeDasharray="25 90"
        animate={{ strokeDashoffset: [0, -115] }}
        transition={{ ...loop, duration: 1.6 }}
      />
    </svg>
  );
}
