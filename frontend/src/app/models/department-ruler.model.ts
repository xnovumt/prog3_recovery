import { Department } from "./department.model";
import { Ruler } from "./ruler.model";

export class DepartmentRuler {
    id?: number;
    fecha_inicio?: Date;
    fecha_fin?: Date;
    gobernante_id?: Ruler;
    departamento_id?: Department;
    departamento?: Department;
    gobernante?: Ruler;
    creadoEn?: Date;
    actualizadoEn?: Date;
}
