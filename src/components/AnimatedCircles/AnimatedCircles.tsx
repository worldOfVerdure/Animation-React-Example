'use client';

import { animated, SpringValue, useSpring } from '@react-spring/web';
import { useEffect, useRef, useState } from 'react';
import { useInterval } from '@/hooks/useInterval.ts';

function generateCircles(): number[] {
  // returns list of visible indexes (no randomness on server because we only call this after mount)
  const circleVisibility: number[] = [];
  for (let i = 0; i < 6; ++i) {
    // use Math.random here only when called on the client
    const show = Math.random() < 0.5;
    if (show) circleVisibility.push(i);
  }
  return circleVisibility;
}

type AnimatedCircleProps = {
  index: number;
  isShowing: boolean;
};

export default function AnimatedCircles() {
  const [visibleCircles, setVisibleCircles] = useState<number[]>([]);

  // generate initial visible set after mount to avoid SSR/client mismatch
  useEffect(() => {
    setVisibleCircles(generateCircles());
  }, []);

  // update periodically on client
  useInterval(() => {
    setVisibleCircles(generateCircles());
  }, 2000);

  const allCircles = [0, 1, 2, 3, 4, 5];

  return (
    // increased viewBox height so r = 6 is visible
    <svg viewBox="0 0 200 80" width="200" height="80" role="img" aria-label="animated dots">
      {allCircles.map((d) => (
        <AnimatedCircle key={d} index={d} isShowing={visibleCircles.includes(d)} />
      ))}
    </svg>
  );
}

function AnimatedCircle({ index, isShowing }: AnimatedCircleProps) {
  const wasShowing = useRef(false);

  useEffect(() => {
    wasShowing.current = isShowing;
  }, [isShowing]);

  // Tell useSpring the shape of the spring values to get proper typings
  const springs = useSpring<{ r: number; opacity: number }>({
    r: isShowing ? 9 : 0,
    opacity: isShowing ? 1 : 0,
    config: { duration: 800 },
  });

  // Narrow the types for clarity (optional but explicit)
  const r: SpringValue<number> = springs.r as SpringValue<number>;
  const opacity: SpringValue<number> = springs.opacity as SpringValue<number>;

  const fill = !isShowing ? 'tomato' : !wasShowing.current ? 'cornflowerblue' : 'lightgrey';

  return (
    <animated.circle
      cx={index * 25 + 10}
      cy={40}
      fill={fill}
      r={r}
      opacity={opacity}
    />
  );
}
