export interface MusicProvider {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  getCurrentTrack(): Promise<Track | null>;
  getPlaybackState(): Promise<PlaybackState>;
}

export interface Track {
  id: string;
  title: string;
  artist: string;
  album?: string;
  duration: number;
}

export interface PlaybackState {
  isPlaying: boolean;
  position: number;
}