import { isAxiosError } from 'axios'

/** Pulls the backend's envelope `message` out of a failed API call (axios
 * error), falling back to a generic message when the error isn't from axios
 * or the response has no `message` field. */
export function extractErrorMessage(err: unknown, fallback: string) {
  if (isAxiosError<{ message?: string }>(err)) {
    return err.response?.data?.message ?? fallback
  }
  return fallback
}
