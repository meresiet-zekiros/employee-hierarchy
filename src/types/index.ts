export interface Position {
  id: string;
  name: string;
  description: string;
  parentId: string | null;
  children?: Position[];
  createdAt?: string; 
  updatedAt?: string; 
}

export interface PositionFormData {
  name: string;
  description: string;
  parentId: string | null;
}
