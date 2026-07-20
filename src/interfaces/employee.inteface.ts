export type Gender = 'male' | 'female' | 'other';

export interface Employee {
    id: string | number;
    name: string;
    phoneNumber: string;
    address: string;
    gender: Gender;
    isActive: boolean;
}