import React from 'react';
import { JuiceId } from '../utils/salesLogic';

interface IllustrationProps {
  juiceId: JuiceId;
  className?: string;
}

export const JuiceIllustration: React.FC<IllustrationProps> = ({ juiceId, className = 'w-16 h-16' }) => {
  if (juiceId === 'banana') {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <circle cx="60" cy="62" r="46" fill="#FEF3C7" />
        <path d="M72 16L63 44" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
        <path
          d="M36 40H84L78 96C77.5 100.5 73.7 104 69.2 104H50.8C46.3 104 42.5 100.5 42 96L36 40Z"
          fill="#FDE68A"
          stroke="#B45309"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M37 46C44 42 52 50 60 46C68 42 75 49 83 45L78 95C77.6 99 74.2 102 70 102H50C45.8 102 42.4 99 42 95L37 46Z"
          fill="#FBBF24"
        />
        <path
          d="M36 40C36 30 47 24 60 24C73 24 84 30 84 40H36Z"
          fill="#FFFBEB"
          stroke="#B45309"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="46" cy="34" r="10" fill="#FDE047" stroke="#B45309" strokeWidth="2.5" />
        <circle cx="46" cy="34" r="4" fill="#FEF9C3" />
        <path d="M45 54L47 86" stroke="#FFFBEB" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
      </svg>
    );
  }

  if (juiceId === 'orange') {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <circle cx="60" cy="62" r="46" fill="#FFEDD5" />
        <circle cx="82" cy="38" r="14" fill="#FB923C" stroke="#C2410C" strokeWidth="2.5" />
        <circle cx="82" cy="38" r="10" fill="#FED7AA" />
        <path d="M82 28V48M72 38H92" stroke="#EA580C" strokeWidth="1.8" />
        <path d="M52 24C52 17 61 14 66 19C66 25 58 29 52 24Z" fill="#16A34A" stroke="#15803D" strokeWidth="2" />
        <path d="M46 18L55 42" stroke="#EA580C" strokeWidth="5" strokeLinecap="round" />
        <path
          d="M36 40H84L78 96C77.5 100.5 73.7 104 69.2 104H50.8C46.3 104 42.5 100.5 42 96L36 40Z"
          fill="#FFEDD5"
          stroke="#C2410C"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M37.5 48H82.5L77.8 95C77.4 99 74 102 70 102H50C46 102 42.6 99 42.2 95L37.5 48Z"
          fill="#F97316"
        />
        <rect x="48" y="55" width="11" height="11" rx="2.5" transform="rotate(-10 48 55)" fill="#FFEDD5" opacity="0.7" />
        <rect x="62" y="63" width="10" height="10" rx="2.5" transform="rotate(14 62 63)" fill="#FFEDD5" opacity="0.65" />
        <path d="M44 54L46 86" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="60" cy="62" r="46" fill="#FFE4E6" />
      <path d="M74 16L64 42" stroke="#E11D48" strokeWidth="5" strokeLinecap="round" />
      <path
        d="M36 40H84L78 96C77.5 100.5 73.7 104 69.2 104H50.8C46.3 104 42.5 100.5 42 96L36 40Z"
        fill="#FFE4E6"
        stroke="#BE123C"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path
        d="M37.5 47C45 44 53 50 60 47C67 44 75 49 82.5 47L77.8 95C77.4 99 74 102 70 102H50C46 102 42.6 99 42.2 95L37.5 47Z"
        fill="#F43F5E"
      />
      <path
        d="M38 28C43 24 51 28 49 36C47 43 40 45 35 41C31 37 33 31 38 28Z"
        fill="#E11D48"
        stroke="#9F1239"
        strokeWidth="2.2"
      />
      <path d="M34 27C37 22 43 22 46 26" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
      <circle cx="40" cy="34" r="1" fill="#FECDD3" />
      <circle cx="44" cy="36" r="1" fill="#FECDD3" />
      <circle cx="38" cy="38" r="1" fill="#FECDD3" />
      <path d="M45 55L47 86" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
};
