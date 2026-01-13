export interface ResizeOptions {
    width: number;
    height: number;
    fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside';
}

export interface CropOptions {
    width: number;
    height: number;
    left: number;
    top: number;
}

export interface RotateOptions {
    angle: number;
}

export interface FilterOptions {
    type: 'grayscale' | 'blur' | 'sharpen';
}

export interface FormatOptions {
    format: 'jpg' | 'png' | 'webp' | 'avif' | 'tiff';
}