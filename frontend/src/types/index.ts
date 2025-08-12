// Types communs pour l'application

export interface Estivage {
  id?: number;
  nom: string;
  created_at?: string;
  updated_at?: string;
}

export interface Place {
  id?: number;
  estivage_id: number;
  nom: string;
  prix: number;
  nb_appartements: number;
  nom_appartement: string;
  created_at?: string;
  updated_at?: string;
  estivage?: Estivage;
  appartements?: Array<any>;
}

export interface Periode {
  id?: number;
  libelle: string;
  date_debut: string;
  date_fin: string;
  created_at?: string;
  updated_at?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T[] | T;
  errors?: Record<string, string[]>;
}

export interface SubmitResponse {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
}

export interface Admin {
  id?: number;
  username: string;
  password?: string;
  role?: 'admin' | 'super_admin';
  created_at?: string;
  updated_at?: string;
}
