/// <reference path="./types.d.ts" />

export interface Schedule {
  id: string;
  idolName: string;
  groupName?: string;
  date: string; // YYYY-MM-DD
  city: string;
  country: string;
  lat: number;
  lng: number;
  type: 'concert' | 'fanmeeting' | 'event';
  title: string;
  description: string;
}