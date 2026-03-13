import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type CalculationId = string;
export interface Calculation {
    kilometers: bigint;
    days: bigint;
    totalCost: bigint;
    district: string;
    state: string;
    carType: string;
    startPoint: string;
}
export interface backendInterface {
    getAllCalculations(): Promise<Array<Calculation>>;
    getCalculation(id: CalculationId): Promise<Calculation>;
    saveCalculation(id: CalculationId, carType: string, startPoint: string, state: string, district: string, days: bigint, kilometers: bigint, totalCost: bigint): Promise<void>;
}
