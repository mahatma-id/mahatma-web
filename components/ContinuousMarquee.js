export default function ContinuousMarquee({
  children,
  label,
  duration = '40s',
  direction = 'left',
  pauseOnHover = true,
}) {
  return (
    <div
      className="continuous-marquee overflow-hidden"
      role="region"
      aria-label={label}
      tabIndex={0}
      data-pause-on-hover={pauseOnHover}
      style={{ '--marquee-duration': duration }}
    >
      <div className="continuous-marquee-track flex" data-direction={direction}>
        {[0, 1].map(copyIndex => (
          <div
            key={copyIndex}
            className="continuous-marquee-group flex w-max justify-around gap-4 px-2 md:gap-6"
            aria-hidden={copyIndex === 1}
          >
            {children}
          </div>
        ))}
      </div>

      <style jsx global>{`
        @keyframes continuous-marquee-left {
          to { transform: translateX(-50%); }
        }
        @keyframes continuous-marquee-right {
          from { transform: translateX(-50%); }
          to { transform: translateX(0); }
        }
        .continuous-marquee-track {
          width: max-content;
          min-width: 200%;
          animation: continuous-marquee-left var(--marquee-duration) linear infinite;
        }
        .continuous-marquee-track[data-direction="right"] {
          animation-name: continuous-marquee-right;
        }
        .continuous-marquee-group {
          min-width: 50%;
        }
        .continuous-marquee[data-pause-on-hover="true"]:hover .continuous-marquee-track,
        .continuous-marquee[data-pause-on-hover="true"]:focus-within .continuous-marquee-track {
          animation-play-state: paused;
        }
        @media (prefers-reduced-motion: reduce) {
          .continuous-marquee {
            overflow-x: auto;
          }
          .continuous-marquee-track {
            animation: none;
            transform: none;
          }
          .continuous-marquee-group[aria-hidden="true"] {
            display: none;
          }
        }
      `}</style>
    </div>
  );
}
