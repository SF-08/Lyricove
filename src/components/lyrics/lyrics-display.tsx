import react from "react";
import { useState } from "react";

export default function LyricsDisplay({ lyrics }: { lyrics: string }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="lyrics-container">
      <pre className={`lyrics ${isExpanded ? "expanded" : "collapsed"}`}>
        {lyrics}
      </pre>
      <button onClick={toggleExpand} className="toggle-button">
        {isExpanded ? "Show Less" : "Show More"}
      </button>
    </div>
  );
}