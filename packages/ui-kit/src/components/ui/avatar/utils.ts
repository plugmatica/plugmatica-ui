/**
 * Small helper to generate initials with at least `minimumCharacters` when possible.
 * Keeps Avatar itself free from opinionated logic.
 *
 *
 * Priority:
 * 1. Take the first character of each word.
 * 2. If there are not enough words, take additional characters
 *    from the first word.
 *
 * Examples:
 * - getInitials("Acme Corporation", 2) => "AC"
 * - getInitials("Acme", 2) => "AC"
 * - getInitials("A", 2) => "A"
 * - getInitials("Acme Corporation Limited", 3) => "ACL"
 */
export function getInitials(input: string, minimumCharacters = 2): string {
  const words = input.trim().split(/\s+/).filter(Boolean);

  if (words.length === 0 || minimumCharacters <= 0) {
    return "";
  }

  const initials = words
    .slice(0, minimumCharacters)
    .map((word) => firstCharacter(word));

  if (initials.length >= minimumCharacters) {
    return initials.join("").toUpperCase();
  }

  const firstWordCharacters = Array.from(words[0]);

  for (
    let index = 1;
    initials.length < minimumCharacters && index < firstWordCharacters.length;
    index += 1
  ) {
    initials.push(firstWordCharacters[index]);
  }

  return initials.join("").toUpperCase();
}

function firstCharacter(value: string): string {
  return Array.from(value)[0] ?? "";
}
