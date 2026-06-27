import { TypeService } from "./type-service.model";

export class MachinerySpeciality {
    id?: number;
    tipo_servicio_id?: TypeService;
    tipo_trabajo?: string;
    creadoEn?: Date;
    actualizadoEn?: Date;
}
