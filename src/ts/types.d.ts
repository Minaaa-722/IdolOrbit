/// <reference path="./types.d.ts" />

interface Activity {
  id: string;
  idolName: string;
  groupName?: string;
  date: string; // YYYY-MM-DD
  title: string;
  description: string;
}

export type Schedule = Activity & (
  | {
    type: 'concert' | 'fanmeeting' | 'event';
    city: string;
    country: string;
    lat: number;
    lng: number;
  }
  | {
    type: 'livestream';
    platform: string;
  }
);
