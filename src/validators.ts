export function isValidEmail(email: unknown): boolean{
    const emailRegex = /^[a-zA-Z0-9_%+-]+(?:\.[a-zA-Z0-9_%+-]+)*@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;
        if (typeof email !== 'string') return false;
    return emailRegex.test(email.trim());
}
export function isValidPassword(password: unknown): boolean{
    if(typeof password !== 'string' || password.length < 6) return false
    if(!/[a-z]/.test(password)) return false
    if(!/[A-Z]/.test(password)) return false
    if(!/[0-9]/.test(password)) return false
    if(!/[!@#$%&*]/.test(password)) return false
    return true
}
export function isValidName(name: unknown): boolean{
    if (typeof name !== 'string') return false;
    return name.trim() !== ""
}