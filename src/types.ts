export interface Reserve {
  id: string;
  name: string;
  percentage: number;
}

export interface ReserveSet {
  id: string;
  name: string;
  reserves: Reserve[];
  createdAt: number;
}

/** Um capital distribuído por uma carteira em determinado momento. */
export interface AllocationRecord {
  id: string;
  date: number;
  capital: number;
  setName: string;
  reserves: Reserve[];
  /** Quando foi para a lixeira. Ausente = registro ativo. */
  deletedAt?: number;
}
