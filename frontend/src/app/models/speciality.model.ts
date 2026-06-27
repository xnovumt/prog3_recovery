import { Operario } from "./operator.model";

export class Speciality {
    id?: number;
    nombre?: string;
    operarios?: Operario[];
    creadoEn?: Date;
    actualizadoEn?: Date;
}
