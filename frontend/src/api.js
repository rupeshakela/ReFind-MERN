// Backend ke error response se sirf readable message nikalta hai
export async function errorMessage(response, fallback) {
  try {
    const data = await response.json();
    return data.message || fallback;
  } catch {
    return fallback;
  }
}
