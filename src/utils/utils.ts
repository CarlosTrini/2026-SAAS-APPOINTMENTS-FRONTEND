export const formatCurrency = (amount: number, currency: string = "MXN") =>
    new Intl.NumberFormat("es-MX", {
        style: "currency",
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(amount);

// Genera una contraseña aleatoria segura (mín. 8 caracteres: mayús, minús, número y especial)
export const generateRandomPassword = (length: number = 12): string => {
    const size = Math.max(8, length);
    const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    const lower = "abcdefghijkmnopqrstuvwxyz";
    const digits = "23456789";
    const specials = "!@#$%^&*_-";
    const all = upper + lower + digits + specials;

    const pickRandom = (charset: string): string => {
        const buf = new Uint32Array(1);
        crypto.getRandomValues(buf);
        return charset[buf[0] % charset.length];
    };

    const chars = [
        pickRandom(upper),
        pickRandom(lower),
        pickRandom(digits),
        pickRandom(specials),
    ];

    while (chars.length < size) {
        chars.push(pickRandom(all));
    }

    // Mezcla Fisher-Yates para no dejar los tipos obligatorios siempre al inicio
    for (let i = chars.length - 1; i > 0; i--) {
        const buf = new Uint32Array(1);
        crypto.getRandomValues(buf);
        const j = buf[0] % (i + 1);
        [chars[i], chars[j]] = [chars[j], chars[i]];
    }

    return chars.join("");
};