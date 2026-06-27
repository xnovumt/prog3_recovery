import { Combo } from "./combo.model";
import { Quotas } from "./quotas.model";

export class Service {
    id?: number;
    costo?: number;
    fecha_inicio?: Date;
    fecha_fin?: Date;
    prioridad?: string;
    tipo?: string;
    estado?: string;
    ubicacion?: string;
    resumen?: string;
    quota?: Quotas[];
    combo?: Combo;
    createdAt?: Date;
    updatedAt?: Date;

}
