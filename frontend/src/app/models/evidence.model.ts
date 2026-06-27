import { Novelty } from "./novelty.model";
import { Service } from "./service.model";

export class Evidence {
    id?: number;
    tipo_archivo?: string;
    contenido_archivo?: string;
    fecha_carga?: Date;
    servicio_id?: number;
    novedad_id?: number;
    servicio?: any;
    novedad?: Novelty;
    creadoEn?: Date;
    actualizadoEn?: Date;
}
