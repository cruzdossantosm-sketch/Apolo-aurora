export type MapPin = {
  id: string;
  lat: number;
  lng: number;
  accuracy: number;
  self?: boolean;
};

export type TrackMapProps = {
  pins: MapPin[];
  trail?: Array<{ lat: number; lng: number }>;
  followId?: string;
};
