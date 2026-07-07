export type ID = string | number;

export type BaseEntity = {
  id: ID;
  createdAt: string;
  updatedAt: string;
};

export type Coordinate = {
  latitude: number;
  longitude: number;
};
