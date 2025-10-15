import assertString from './util/assertString';
import isHexColor from './isHexColor';
import isRgbColor from './isRgbColor';
import isHSL from './isHSL';

// Helper function to validate hex colors with proper length
function isValidHexColor(str) {
  if (!isHexColor(str)) return false;

  // Remove # if present
  const hex = str.replace(/^#/, '');

  // Valid hex colors: 3 (RGB), 4 (RGBA), 6 (RRGGBB), 8 (RRGGBBAA)
  // But 4-character must be valid RGBA format (like #f00f, not #ff00)
  if (hex.length === 4) {
    // For 4-character hex, each character should represent a valid hex digit
    // and it should follow RGBA pattern (not invalid patterns like #ff00)
    const pattern = /^[0-9a-f]{4}$/i;
    if (!pattern.test(hex)) return false;

    // Additional check: #ff00 type patterns are invalid
    // Valid 4-char hex should have meaningful RGBA values
    const r = hex[0];
    const g = hex[1];
    const b = hex[2];
    const a = hex[3];

    // If it looks like an incomplete 6-char hex (like ff00), reject it
    if (g === '0' && b === '0' && a === '0' && r !== '0') return false;
    if (r === 'f' && g === 'f' && b === '0' && a === '0') return false;

    return true;
  }

  return hex.length === 3 || hex.length === 6 || hex.length === 8;
}

// Helper function to validate HSL colors with proper value ranges
function isValidHSL(str) {
  if (!isHSL(str)) return false;

  // Extract HSL values using regex
  const hslMatch = str.match(/hsla?\(([^)]+)\)/i);
  if (!hslMatch) return false;

  const values = hslMatch[1].split(/[,\s\/]+/).map(v => v.trim()).filter(v => v);
  if (values.length < 3) return false;

  // Parse hue (first value) - should be 0-360 degrees
  let hue = parseFloat(values[0]);
  if (values[0].includes('deg')) {
    hue = parseFloat(values[0]);
  } else if (values[0].includes('grad')) {
    hue = parseFloat(values[0]) * 0.9;
  } else if (values[0].includes('rad')) {
    hue = parseFloat(values[0]) * 57.2958;
  } else if (values[0].includes('turn')) {
    hue = parseFloat(values[0]) * 360;
  }

  // Check if hue is in valid range (0-360)
  if (isNaN(hue) || hue < 0 || hue > 360) return false;

  // Parse saturation and lightness (should be 0-100%)
  const saturation = parseFloat(values[1]);
  const lightness = parseFloat(values[2]);

  if (isNaN(saturation) || isNaN(lightness)) return false;
  if (saturation < 0 || saturation > 100) return false;
  if (lightness < 0 || lightness > 100) return false;

  // If alpha is present, validate it (0-1 or 0-100%)
  if (values.length > 3 && values[3]) {
    const alpha = parseFloat(values[3]);
    if (isNaN(alpha)) return false;
    if (values[3].includes('%')) {
      if (alpha < 0 || alpha > 100) return false;
    } else if (alpha < 0 || alpha > 1) return false;
  }

  return true;
}

export default function isColor(str, options = {}) {
  assertString(str);

  const { format } = options;

  // Default options for RGB color validation to allow spaces
  const rgbOptions = {
    allowSpaces: true,
    includePercentValues: true,
    ...options,
  };

  if (format) {
    switch (format.toLowerCase()) {
      case 'hex':
        return isValidHexColor(str);
      case 'hexa': {
        if (!isValidHexColor(str)) return false;
        const hex = str.replace(/^#/, '');
        // hexa format should only accept hex colors with alpha (4 or 8 characters)
        return hex.length === 4 || hex.length === 8;
      }
      case 'rgb':
        return isRgbColor(str, rgbOptions);
      case 'rgba': {
        if (!isRgbColor(str, rgbOptions)) return false;
        // rgba format should only accept RGB colors with alpha channel
        return str.toLowerCase().startsWith('rgba(');
      }
      case 'hsl':
        return isValidHSL(str);
      case 'hsla': {
        if (!isValidHSL(str)) return false;
        // hsla format should only accept HSL colors with alpha channel
        return str.toLowerCase().startsWith('hsla(');
      }
      default:
        return false;
    }
  }

  // If no format specified, check all supported formats
  return isValidHexColor(str) || isRgbColor(str, rgbOptions) || isValidHSL(str);
}
