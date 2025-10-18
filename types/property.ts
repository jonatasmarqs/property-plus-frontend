export interface PlusCode {
  global_code: string;
  compound_code?: string;
  provider?: 'google';
}

export interface PropertyGeometry {
  type: 'Polygon';
  coordinates: number[][][];
}

export interface PropertyProperties {
  cod_tema?: string;
  nom_tema?: string;
  cod_imovel?: string;
  mod_fiscal?: number;
  num_area?: number;
  ind_status?: string;
  ind_tipo?: string;
  des_condic?: string;
  municipio?: string;
  cod_estado?: string;
  dat_criaca?: string;
  dat_atuali?: string;
  cod_cpf?: string;
  plus_code?: string | PlusCode;
}

export interface Property {
  _id: string;
  type?: 'Feature';
  geometry: PropertyGeometry;
  properties: PropertyProperties;
}

export interface PropertyFormData {
  name?: string;
  address?: string;
  plus_code?: string;
  municipio?: string;
  cod_estado?: string;
  num_area?: number;
}

