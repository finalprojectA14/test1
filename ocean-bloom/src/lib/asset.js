// Path to a file in the public folder, e.g. asset('photos/model.webp')
export const asset = (path) => import.meta.env.BASE_URL + path
