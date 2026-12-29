export class NotionRequestError extends Error {
  constructor(
    public readonly status: number | null,
    options?: ErrorOptions,
  ) {
    super(status === null ? "Notion request failed" : `Notion request failed with status ${status}`, options);
    this.name = "NotionRequestError";
  }

  get retryable(): boolean {
    return this.status === null || this.status === 429 || this.status >= 500;
  }
}

export class NotionPayloadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotionPayloadError";
  }
}
