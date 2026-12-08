export function validateProfile(input: { name: string; email: string }) {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const email = input.email.trim();

  if (!name) {
    errors.name = "Name is required";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters";
  }

  return errors;
}
