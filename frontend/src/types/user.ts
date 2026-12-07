export type UserRole = 'CUSTOMER' | 'EMPLOYEE' | 'ADMIN'
export type AssignableUserRole = Exclude<UserRole, 'ADMIN'>

export interface User {
    id: number
    name: string
    email: string
    role: UserRole
}

export interface UserPayload {
    name: string
    email: string
    role: AssignableUserRole
    password?: string
}

export interface CreateUserPayload extends UserPayload {
    password: string
}

export interface UserProfileUpdatePayload {
    name: string
    email: string
    currentPassword?: string
    newPassword?: string
}