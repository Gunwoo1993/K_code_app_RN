export interface Announcement {
  title: string;
  date: string;
  content: string;
}

export interface Department {
  name: string;
  number: string;
}

export interface Institution {
  id: string;
  name: string;
  emoji: string;
  category: string;
  departments: Department[];
}

export interface Contact {
  id: string;
  name: string;
  number: string;
  type: 'family' | 'institution';
  alias?: string;
  emoji: string;
}

export interface UserAccount {
  id: string;
  username: string;
  full_name: string | null;
  phone: string | null;
  family_passphrase?: string | null;
  institution_passphrase?: string | null;
}
