export function formatINR(amount) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount || 0);
}

export function reduceError(error) {
    return error?.body?.message || error?.message || 'Unexpected error';
}
