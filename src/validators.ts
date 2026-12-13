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
export function isNonBlankString(name: unknown): boolean{
    if (typeof name !== 'string') return false;
    return name.trim() !== ""
}
export function isValidEvent(event: unknown): boolean {
    if (typeof event !== 'object' || event === null) {
        return false;
    }

    if (
        !('code' in event) ||
        !('name' in event) ||
        !('venue' in event) ||
        !('category' in event) ||
        !('date_time' in event) ||
        !('price' in event) ||
        !('seats_available' in event)
    ) {
        return false;
    }

    if (
        !isNonBlankString(event.code) ||
        !isNonBlankString(event.name) ||
        !isNonBlankString(event.venue) ||
        !isNonBlankString(event.category)
    ) {
        return false;
    }

    if (typeof event.price !== 'number' || event.price < 0) {
        return false;
    }

    if (
        typeof event.seats_available !== 'number' ||
        !Number.isInteger(event.seats_available) ||
        event.seats_available < 0
    ) {
        return false;
    }

    if (
        typeof event.date_time !== 'string' ||
        Number.isNaN(Date.parse(event.date_time))
    ) {
        return false;
    }
    return true;
}