import { Service } from "./service.model";
import { Factura } from "./bill.model";

export class Quotas {
    id?: number;
    service_id?: number;
    quantity?: number;
    email?: string;
    client_name?: string;
    payment_reference?: string;
    expiration_date?: Date;
    paid?: boolean;
    factura?: Factura;
    service?: Service;
    createdAt?: Date;
    updatedAt?: Date;
}
