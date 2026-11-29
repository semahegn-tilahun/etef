export type Language = 'en' | 'am';

export type CurrentView = 'home' | 'admin';

export interface BoardMember {
  id: string;
  name: string;
  title: string;
  company: string;
  sector: string;
  phone: string;
  email: string;
  bio: string;
}

export interface TransportSector {
  name: string;
  amharic: string;
}