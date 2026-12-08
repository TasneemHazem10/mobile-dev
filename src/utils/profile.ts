export function validateProfile(input: { name: string; email: string }) {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const email = input.email.trim();
  if (!name) {
    errors.name = "Name is required";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters";
  }
  if (!email) {
    errors.email = "Email is required";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = "Enter a valid email address";
  }
  return errors;
}
