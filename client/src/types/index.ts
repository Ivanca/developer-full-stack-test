export interface Character {
  id: string;
  externalId: number;
  name: string;
  status: 'Alive' | 'Dead' | 'unknown';
  species: string;
  type?: string;
  gender: string;
  origin: string;
  location: string;
  image: string;
  url?: string;
  isDeleted: boolean;
  isFavorite?: boolean;
  comments?: Comment[];
}

export interface Comment {
  id: string;
  characterId: number;
  author: string;
  content: string;
  createdAt?: string;
}

export interface CharacterPage {
  characters: Character[];
  total: number;
  page: number;
  pages: number;
}

export interface CharacterFilter {
  name?: string;
  status?: string;
  species?: string;
  gender?: string;
  origin?: string;
}

export type SortOrder = 'ASC' | 'DESC';
