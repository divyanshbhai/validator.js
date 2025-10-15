import assertString from './util/assertString';

const rgRegex = /^\d{2}\.\d{3}\.\d{3}-\d$/;

export default function isRG(str) {
  assertString(str);
  return rgRegex.test(str);
}
