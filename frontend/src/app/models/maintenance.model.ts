import { Machinery } from "./machinery.model";
import { Procedure } from "./procedure.model";

export class Maintenance {
    id?: number;
    fecha?: Date;
    estado?: string;
    maquinaria_id?: number;
    procedimientos?: Procedure;
    maquinaria?: Machinery;
    creadoEn?: Date;
    actualizadoEn?: Date;
}
