import react from "react";
import { useState } from "react";

export default function AlbumArt({ albumArtUrl }: { albumArtUrl: string }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  return (
    <div className="album-art-container">
      <img
        src={albumArtUrl}
        alt="Album Art"
        className={`album-art ${isExpanded ? "expanded" : "collapsed"}`}
      />
      <button onClick={toggleExpand} className="toggle-button">
        {isExpanded ? "Show Less" : "Show More"}
      </button>
    </div>
  );
}