import { errors, type ApiError, type NetworkError } from "./errors";
export type { ApiError, NetworkError } from "./errors";
export { errors };

/**
 * Extracts error details from an API response text.
 *
 * This function parses the response text and attempts to extract structured
 * error information.
 * It handles various error formats including those with 'error', 'errors', or
 * 'message' properties.
 *
 * @param responseText - The raw response text from the API, usually in JSON
 * format
 *
 * @returns An object containing:
 *   - message: A human-readable error message extracted from the response
 *   - data: Optional additional error data if available in the response
 *   - errorCode: Optional error code if available in the response
 *
 * @example
 * ```ts
 * const errorDetails = extractErrorDetails('{"error": "Invalid token", "code": "AUTH_ERROR"}');
 * // Returns: { message: "Invalid token", data: {error: "Invalid token", code: "AUTH_ERROR"}, errorCode: "AUTH_ERROR" }
 * ```
 */
function extractErrorDetails(responseText: string): {
  message: string;
  data?: any;
  errorCode?: string;
} {
  let errorMessage = "Unknown error occurred";
  let errorData: any = undefined;
  let errorCode: string | undefined = undefined;

  try {
    const parsedError = JSON.parse(responseText);

    if (parsedError.error) {
      errorMessage =
        typeof parsedError.error === "string"
          ? parsedError.error
          : JSON.stringify(parsedError.error);
      errorData = parsedError;
      errorCode = parsedError.code || parsedError.errorCode;
    } else if (parsedError.errors) {
      if (Array.isArray(parsedError.errors)) {
        errorMessage = parsedError.errors.join(", ");
      } else if (typeof parsedError.errors === "object") {
        errorMessage = "Validation failed";
        errorData = parsedError.errors;
      } else {
        errorMessage = String(parsedError.errors);
      }
      errorCode = parsedError.code || parsedError.errorCode;
    } else if (parsedError.message) {
      errorMessage = parsedError.message;
      errorData = parsedError;
      errorCode = parsedError.code || parsedError.errorCode;
    } else {
      errorMessage = JSON.stringify(parsedError);
      errorData = parsedError;
    }
  } catch (e) {
    // If parsing fails, use the raw text
    errorMessage = responseText || "Server returned an error";
  }

  return { message: errorMessage, data: errorData, errorCode };
}

// Function to notify Slack on server errors
async function notifySlackOnServerError(error: ApiError): Promise<void> {
  if (error.statusCode >= 500) {
    try {
      // Implement your Slack notification logic here
      // Example with fetch:
      /*
      await fetch('YOUR_SLACK_WEBHOOK_URL', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: `⚠️ Server Error: ${error.message}`,
          blocks: [
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: `*Server Error*\n\n*Status:* ${error.statusCode}\n*Message:* ${error.message}\n*Error Code:* ${error.errorCode || 'N/A'}`
              }
            },
            {
              type: 'section',
              text: {
                type: 'mrkdwn',
                text: `*Error Data:*\n\`\`\`${JSON.stringify(error.data, null, 2)}\`\`\``
              }
            }
          ]
        }),
      });
      */
      console.log("[Slack Notification] Server error reported:", error.message);
    } catch (notificationError) {
      console.error(
        "Failed to send error notification to Slack:",
        notificationError
      );
    }
  }
}

/**
 * Enhanced response parser that uses our error classes
 * to handle errors and notify Slack for server errors (500 range).
 */
export async function parseJsonResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const responseText = await response.text();

    const { message, data, errorCode } = extractErrorDetails(responseText);
    console.log(
      "\n\n🚨🚨ERROR RESPONSE🚨🚨\nmessage: ",
      message,
      "\ndata:",
      data,
      "\nerrorCode: ",
      errorCode
    );
    const error = errors.createErrorFromStatus(
      response.status,
      message,
      errorCode,
      data
    );

    // Notify Slack for server errors
    await notifySlackOnServerError(error);

    throw error;
  }

  return response.json() as Promise<T>;
}

/**
 * Utility to handle network timeouts using AbortController.
 *
 * @param promiseFactory - A function that accepts an AbortSignal and returns a Promise
 * @param timeoutMs - Timeout duration in milliseconds (default: 30000)
 * @returns A Promise that will reject with TimeoutError if the timeout is exceeded
 *
 * @example
 * ```ts
 * const result = await withTimeout(
 *   (signal) => fetch('/api/data', { signal }),
 *   5000
 * );
 * ```
 */
export function withTimeout<T>(
  promiseFactory: (signal: AbortSignal) => Promise<T>,
  timeoutMs = 30000
): Promise<T> {
  const controller = new AbortController();
  let timeoutHandle: ReturnType<typeof setTimeout>;

  const timeoutPromise = new Promise<T>((_, reject) => {
    timeoutHandle = setTimeout(() => {
      controller.abort();
      reject(new errors.TimeoutError(`Request timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  const fetchPromise = promiseFactory(controller.signal)
    .then((result) => {
      clearTimeout(timeoutHandle);
      return result;
    })
    .catch((error) => {
      clearTimeout(timeoutHandle);
      // If the error is due to abort, throw our timeout error instead
      if (error.name === "AbortError") {
        throw new errors.TimeoutError(`Request timed out after ${timeoutMs}ms`);
      }
      throw error;
    });

  return Promise.race([fetchPromise, timeoutPromise]);
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  options: {
    retries?: number;
    retryDelay?: number;
    shouldRetry?: (error: any) => boolean;
  } = {}
): Promise<T> {
  const {
    retries = 3,
    retryDelay = 1000,
    shouldRetry = (error) => {
      // Default retry on network errors or server errors
      return (
        error instanceof errors.NetworkError ||
        (error instanceof errors.ApiError && error.statusCode >= 500)
      );
    },
  } = options;

  let lastError: any;

  for (let attempt = 0; attempt < retries + 1; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt < retries && shouldRetry(error)) {
        // Wait before retrying
        await new Promise((resolve) =>
          setTimeout(resolve, retryDelay * Math.pow(2, attempt))
        );
        continue;
      }

      throw error;
    }
  }

  throw lastError;
}
