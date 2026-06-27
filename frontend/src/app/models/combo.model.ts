import { Construction } from "./construction.model";

export class Combo {
    id?: number;
    servicio_id?: number;
    construcciones?: Construction[];
    creadoEn?: Date;
    actualizadoEn?: Date;
}
