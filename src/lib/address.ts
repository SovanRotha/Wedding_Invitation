/** A web address from the host's settings, which is often pasted without its https://. */
export const webAddress = (value: string | undefined, otherwise: string): string => {
  const address = (value ?? "").trim().replace(/\/+$/, "") || otherwise;
  return address.includes("://") ? address : `https://${address}`;
};

/** The Laravel API, as seen from the website's server. */
export const apiAddress = webAddress(process.env.API_URL, "http://127.0.0.1:8000");
