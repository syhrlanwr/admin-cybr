import { useState, useEffect } from "react";

const TypingAnimation = ({ text, speed = 100, onComplete }) => {
  const [displayText, setDisplayText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayText((prev) => prev + text[currentIndex]);
        setCurrentIndex((prev) => prev + 1);
      }, speed);

      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [currentIndex, text, speed, onComplete]);

  return (
    <span className="font-mono">
      {displayText}
      {currentIndex < text.length && <span className="cursor-blink"></span>}
    </span>
  );
};

export default TypingAnimation;
