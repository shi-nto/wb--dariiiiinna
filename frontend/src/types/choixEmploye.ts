export interface Employe {
  id: number;
  nom: string;
  prenom: string;
  matricule: string;
  username?: string;
  type_id?: number;
}

export interface Estivage {
  id: number;
  libelle: string;
}

export interface Periode {
  id: number;
  libelle: string;
  date_debut: string;
  date_fin: string;
}

export interface Place {
  id: number;
  estivage_id: number;
  nom: string;
  created_at: string;
  updated_at: string;
}

export interface ChoixEmploye {
  id: number;
  employe_id: number;
  place_1_id: number | null;
  place_2_id: number | null;
  place_3_id: number | null;
  periode_1_id: number;
  periode_2_id: number;
  periode_3_id: number;
  estivage_id: number;
  employe: Employe;
  place1: Place | null;
  place2: Place | null;
  place3: Place | null;
  periode1: Periode;
  periode2: Periode;
  periode3: Periode;
  estivage: Estivage;
  created_at: string;
  updated_at: string;
}
