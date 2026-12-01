export const removeSpaces = (text = "") => String(text).replace(/\s+/g, "");

export const cleanName = (text = "") => String(text).trim().replace(/\s+/g, " ");