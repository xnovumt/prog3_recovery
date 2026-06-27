import { Maintenance } from "./maintenance.model";

export class Procedure {
    id?: number;
    nombre?: string;
    descripcion?: string;
    mantenimientos?: Maintenance[];
    creadoEn?: Date;
    actualizadoEn?: Date;
}
