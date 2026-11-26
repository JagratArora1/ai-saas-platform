// Logs a failure in an API route without printing the error object itself.
// SDK errors can carry the request that failed: Replicate's ApiError keeps the
// whole Request, so console.error(error) wrote its
// `Authorization: Bearer <REPLICATE_API_TOKEN>` header into the server logs.
// The stack already starts with the error's name and message.
export const logError = (label: string, error: unknown) => {
    if (!(error instanceof Error)) {
        console.error(label, typeof error === "string" ? error : "Non-Error value thrown");
        return;
    }
    const status = "status" in error && typeof error.status === "number" ? error.status : undefined;
    console.error(
        label,
        error.stack ?? `${error.name}: ${error.message}`,
        ...(status === undefined ? [] : [`(status ${status})`]),
    );
};
